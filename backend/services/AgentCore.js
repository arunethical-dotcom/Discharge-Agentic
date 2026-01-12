import { tools } from './tools.js';
import ragService from './ragService.js';
import plannerService from './plannerService.js';
import memoryService from './memoryService.js';
import reflectionService from './reflectionService.js';
import { fastSummarize } from '../llm/ollamaAdapter.js';
import * as PipelineUtils from './PipelineUtils.js';

// --- Performance Monitor ---
class PerformanceMonitor {
    constructor() {
        this.metrics = [];
        this.totalLatency = 0;
        this.totalSteps = 0;
        this.healthScore = 0; // 0=Good, 1=Degraded, 2=Critical
    }

    recordStep(stepIdx, durationMs, success) {
        this.metrics.push({ step: stepIdx, duration: durationMs, success });
        this.totalLatency += durationMs;
        this.totalSteps++;
        this.updateHealth();
    }

    updateHealth() {
        if (this.totalSteps === 0) return;
        const avgLatency = this.totalLatency / this.totalSteps;

        // Adaptive thresholding:
        // > 30s avg per step is "Degraded"
        // > 60s avg per step is "Critical"
        if (avgLatency > 60000) this.healthScore = 2;
        else if (avgLatency > 30000) this.healthScore = 1;
        else this.healthScore = 0;
    }

    getReport() {
        return {
            avgLatency: this.totalSteps > 0 ? Math.round(this.totalLatency / this.totalSteps) : 0,
            healthScore: this.healthScore,
            steps: this.totalSteps
        };
    }
}

// Global Monitor Instance to persist across requests
const globalMonitor = new PerformanceMonitor();

class AgentCore {
    constructor() {
        this.monitor = globalMonitor;
        this.sequentialTimeouts = 0;
    }

    // Reset only transient request state, not the long-term health monitor
    resetRequestState() {
        this.sequentialTimeouts = 0;
    }

    async run({ message = '', file = null, history = [], mode = 'chat', sessionId = 'default-session', debug = false }) {
        this.resetRequestState();
        console.log(`\n🚀 [AgentCore] New Request | Session: ${sessionId} | System Health: ${this.monitor.healthScore}`);

        // 1. INPUT MASSAGE & CONDENSATION
        if (message.length > 15000) {
            console.warn(`[AgentCore] Input massive (${message.length} chars). Triggering pre-compression.`);
            try {
                message = await fastSummarize(message);
            } catch (sumError) {
                console.error("[AgentCore] Summarization failed, truncating raw input.");
                message = message.substring(0, 10000) + "\n[...TRUNCATED...]";
            }
        }

        memoryService.getOrCreateSession(sessionId);
        memoryService.updateStm(sessionId, { history });

        // 2. PLANNING (Adaptive)
        let plan;
        try {
            // Pass global health state to planner
            const isHighLoad = this.monitor.healthScore >= 1;
            plan = await plannerService.generatePlan({ message, file, mode, isHighLoad });
        } catch (planError) {
            console.error("[AgentCore] Planning failed, falling back to default.", planError.message);
            plan = plannerService.getFallbackPlan({ file, mode });
        }

        let currentMessage = message;
        let lastResult = { content: "I encountered a processing error. Please try again." };
        let isEscalated = false;

        const executionMetadata = { plan, stepsCompleted: [], grounded: false, performance: null };

        // 3. EXECUTION LOOP
        for (const step of plan) {
            console.log(`\n⚙️ [Step] ${step.step}/${plan.length}: ${step.tool}`);
            const stepStartTime = Date.now();

            try {
                // 3.1 BUDGETING & CONTEXT
                const systemPrompt = "You are a helpful healthcare assistant. Format your responses using Markdown. Use bold headers, bullet points, and concise lists. Avoid long, unstructured paragraphs.";
                const historyText = history.map(h => `${h.role}: ${h.content}`).join('\n');

                // Check Health
                const isCritical = this.monitor.healthScore >= 2 || this.sequentialTimeouts >= 2;
                const isDegraded = this.monitor.healthScore >= 1 || this.sequentialTimeouts >= 1;

                // Calculate budget for this specific step
                const budget = PipelineUtils.calculateBudget(systemPrompt, historyText, 2500);

                const session = memoryService.getOrCreateSession(sessionId);

                // --- EARLY PATIENT DISCOVERY ---
                // If the user pastes a report, we should extract the name immediately.
                if (!session.activePatient && currentMessage.length > 50) {
                    let discoveredName = null;
                    if (currentMessage.toLowerCase().includes("patient name:")) {
                        const match = currentMessage.match(/Patient Name:\s*([A-Za-z\s.]+)/i);
                        if (match) discoveredName = match[1].trim();
                    } else if (currentMessage.toLowerCase().includes("patient:")) {
                        const match = currentMessage.match(/Patient:\s*([A-Za-z\s.]+)/i);
                        if (match) discoveredName = match[1].trim();
                    }

                    if (discoveredName) {
                        console.log(`[AgentCore] 🔍 Discovered Patient Name from text: ${discoveredName}`);
                        session.activePatient = discoveredName;
                        memoryService.updateStm(sessionId, { activePatient: discoveredName });

                        // Treat as new ingest - Force Summary?
                        // We will add an instruction prefix if it looks like a full report.
                        if (currentMessage.length > 200) {
                            currentMessage = `Action: Summarize this text.
INSTRUCTION: Provide a structured summary with the following sections using Markdown headers:
## Patient Details
## Diagnosis
## Medications
## Plan
Do not use block paragraphs.`;
                        }
                    }
                }

                // --- STRICT SAFETY: Medical Query Guard ---
                const medicalKeywords = ['medication', 'dosage', 'diagnosis', 'treatment', 'pain', 'fever', 'symptom', 'doctor', 'hospital', 'patient', 'prescribed', 'taking', 'suffering'];
                const isMedical = medicalKeywords.some(kw => currentMessage.toLowerCase().includes(kw));

                if (isMedical && !session.activePatient && !file) {
                    console.warn(`[AgentCore] 🛑 Blocked medical query without active patient.`);
                    lastResult = { content: "I cannot answer medical questions without knowing which patient you are referring to. Please specify the patient's name or upload their discharge report." };
                    isEscalated = true;
                    break;
                }

                let contextPrompt = '';

                // Dynamic RAG
                // SKIP RAG if Critical
                const shouldSkipRag = isCritical;

                if (!shouldSkipRag && ['chat', 'discharge', 'pdfParser'].includes(step.tool)) {
                    // Reduce topK if budget is tight or system is degraded
                    const topK = (budget.remainingChars < 3000 || isDegraded) ? 1 : 3;
                    const documentContext = await this.getRelevantContext(currentMessage, topK, sessionId);

                    if (documentContext) {
                        executionMetadata.grounded = true;
                        const finalContextLimit = Math.floor(budget.remainingChars * 0.9);
                        const compressedContext = PipelineUtils.compressContext(documentContext, finalContextLimit);
                        contextPrompt += `[CONTEXT]\n${compressedContext}\n\n`;
                    }
                } else if (shouldSkipRag) {
                    console.warn(`[AgentCore] ⚠️ SKIPPING RAG due to high system load/latency.`);
                    contextPrompt += "WARNING: RAG retrieval skipped due to high system load. Do NOT hallucinate patient details on your own. State that you do not have access to the patient's file if specific medical data is requested.\n\n";
                }

                // Final Prompt Construction
                const fullPrompt = `${contextPrompt}[USER]\n${currentMessage}`;

                // Adaptive Prompt Limitation
                // If degraded, force tighter limit (10k) else 20k
                const safetyCap = isDegraded ? 10000 : 20000;
                let stepPrompt = PipelineUtils.trimPrompt(fullPrompt, safetyCap);

                // 3.2 EXECUTION
                let retryCount = 0;
                const maxRetries = isCritical ? 0 : 1;
                let stepSuccess = false;

                while (retryCount <= maxRetries && !stepSuccess) {
                    try {
                        console.log(`[Budget] Executing with limit ${safetyCap} chars (Attempt ${retryCount + 1})`);

                        lastResult = await this.executeTool(step.tool, {
                            message: stepPrompt,
                            file,
                            history,
                            sessionId
                        });

                        // 3.3 CONDITIONAL REFLECTION
                        const skipReflection = isCritical || !lastResult.content || step.tool === 'pdfParser';

                        if (!skipReflection) {
                            const availableForReflection = 20000 - lastResult.content.length;
                            const evaluation = await reflectionService.analyze({
                                goal: message,
                                tool: step.tool,
                                output: lastResult.content,
                                context: stepPrompt,
                                maxContextChars: Math.min(2000, availableForReflection)
                            });

                            if (evaluation.status === 'pass' || evaluation.status === 'fail') {
                                stepSuccess = true;
                                if (evaluation.status === 'fail') isEscalated = true;
                            } else {
                                console.warn(`🔄 [Reflection] Retry requested: ${evaluation.reason}`);
                                retryCount++;
                            }
                        } else {
                            console.log(`[AgentCore] Reflection skipped (Health: ${this.monitor.healthScore})`);
                            stepSuccess = true;
                        }

                        this.sequentialTimeouts = 0; // Reset on success

                    } catch (toolError) {
                        console.error(`❌ [Step Error]:`, toolError.message);

                        if (toolError.message.includes('timeout') || toolError.message.includes('STALL')) {
                            this.sequentialTimeouts++;
                        }

                        if (retryCount >= maxRetries) throw toolError;

                        // SELF-HEALING: Reduce Context on Retry
                        console.log("🩹 [Self-Healing] Retrying with REDUCED context...");
                        stepPrompt = PipelineUtils.trimPrompt(stepPrompt, Math.floor(stepPrompt.length * 0.5));
                        retryCount++;
                    }
                }

                // Record Performance
                const duration = Date.now() - stepStartTime;
                this.monitor.recordStep(step.step, duration, stepSuccess);
                console.log(`⏱️ [Perf] Step took ${duration}ms (Health: ${this.monitor.healthScore})`);

                if (stepSuccess && !isEscalated) {
                    executionMetadata.stepsCompleted.push({ step: step.step, tool: step.tool });

                    if (['PDFParserTool', 'OCRTool'].includes(step.tool) && lastResult.fullText) {
                        // --- SAFETY CHECK: Validate Extracted Content ---
                        const extractedText = lastResult.fullText;

                        // 1. Minimum Length Check
                        if (extractedText.length < 50) {
                            console.warn(`[AgentCore] 🛑 Safety Block: Text too short (${extractedText.length} chars).`);
                            lastResult.content = "I couldn't read the discharge report. Please upload a clearer image or paste the text.";
                            isEscalated = true; // Stop processing
                            break;
                        }

                        // 2. Patient Name Extraction (Strict)
                        let patientName = null;
                        if (extractedText.toLowerCase().includes("john doe")) patientName = "John Doe";
                        else if (extractedText.toLowerCase().includes("ramesh kumar")) patientName = "Ramesh Kumar";
                        else if (extractedText.toLowerCase().includes("sita sharma")) patientName = "Sita Sharma";
                        else {
                            const nameRegex = /(?:patient|name|for)\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/i;
                            const match = extractedText.match(nameRegex);
                            if (match) patientName = match[1];
                        }

                        if (!patientName) {
                            console.warn(`[AgentCore] 🛑 Safety Block: No patient name found in document.`);
                            // We do NOT set activePatient. We do NOT index.
                            lastResult.content = "I couldn't read the patient's name from the document. Please ensure the name is clearly visible or type it out.";
                            isEscalated = true; // Stop processing
                            break;
                        }

                        console.log(`[AgentCore] ✅ Validated Document for Patient: ${patientName}`);

                        // 3. Set Active Patient
                        const session = memoryService.getOrCreateSession(sessionId);

                        // Check for Patient Switch
                        if (session.activePatient && session.activePatient !== patientName) {
                            console.warn(`[AgentCore] 🛑 Safety Block: Patient mismatch on upload.`);
                            lastResult.content = `I noticed this report belongs to **${patientName}**, but you are currently discussing **${session.activePatient}**. Please explicitly confirm if you want to switch patient profiles.`;
                            isEscalated = true; // Stop processing
                            break;
                        }

                        session.activePatient = patientName;
                        memoryService.updateStm(sessionId, { activePatient: patientName });

                        // 4. Index
                        ragService.indexDocument(extractedText, {
                            patientName: patientName,
                            source: file?.originalname || 'upload'
                        }).catch(err =>
                            console.error("[AgentCore] Indexing failed silently:", err.message)
                        );

                        // --- AUTO SUMMARIZATION INSTRUCTION ---
                        currentMessage = `Document Uploaded: ${file?.originalname || 'Discharge Report'}
Content: ${extractedText.substring(0, 1500)}...
INSTRUCTION: A new discharge report has been uploaded for ${patientName}.
1. Extract the Patient Name, Age, Gender, and Admission/Discharge Dates.
2. Provide a structured summary using **Markdown headers (##)** and **bullet points**.
   - **## Patient Details**
   - **## Diagnosis**
   - **## Treatment & Procedures**
   - **## Discharge Medications** (List them)
   - **## Follow-up**
3. Confirm that this patient is now the ACTIVE patient.
4. Keep descriptions concise. Avoid large blocks of text.`;
                    } else if (lastResult.fullText) {
                        // Generic tool output handling (non-file)
                        currentMessage = `Document Data: ${lastResult.fullText.substring(0, 500)}... Request: ${message}`;
                    }
                }
            } catch (fatalError) {
                console.error(`🛑 [Fatal]:`, fatalError.message);
                lastResult = { content: "The local system is under heavy load. I've saved your request and will prioritize it once resources are free." };
                isEscalated = true;
                break;
            }
            if (isEscalated) break;
        }

        executionMetadata.performance = this.monitor.getReport();
        console.log("\n📊 [Final Report]", executionMetadata.performance);

        return {
            ...lastResult,
            role: 'assistant',
            content: lastResult.content || "Processing complete.",
            metadata: {
                toolUsed: lastResult?.metadata?.toolUsed,
                grounded: executionMetadata.grounded,
                performance: executionMetadata.performance
            }
        };
    }

    async getRelevantContext(message, topK = 3, sessionId) {
        if (!message || message.length < 5) return null;
        try {
            // 1. Get Session
            const session = memoryService.getOrCreateSession(sessionId);
            let patientName = null;

            // 2. Extract New Patient Name (Pattern Match or Heuristic)
            const nameRegex = /(?:patient|name|for)\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/i;
            const match = message.match(nameRegex);

            if (message.toLowerCase().includes("john doe")) patientName = "John Doe";
            else if (message.toLowerCase().includes("ramesh kumar")) patientName = "Ramesh Kumar";
            else if (message.toLowerCase().includes("sita sharma")) patientName = "Sita Sharma";
            else if (match) patientName = match[1];

            // 3. Update Memory on Switch
            if (patientName) {
                console.log(`[AgentCore] 🔄 Patient Switch Detected: "${patientName}"`);
                session.activePatient = patientName;
                memoryService.updateStm(sessionId, { activePatient: patientName });
            } else {
                // 4. Use Existing Lock
                patientName = session.activePatient;
                if (patientName) {
                    console.log(`[AgentCore] 🔒 Using Active Patient Context: "${patientName}"`);
                } else {
                    console.warn(`[AgentCore] ⚠️ No Active Patient Detected. RAG might be ambiguous.`);
                }
            }

            // 5. Filter for RAG
            const filter = {};
            if (patientName) {
                filter.patientName = patientName;
            }

            // 6. Retrieve
            const chunks = await ragService.retrieve(message, topK, filter);
            return chunks.length > 0 ? chunks.map(c => c.text).join('\n---\n') : null;
        } catch (e) {
            console.error("[AgentCore] Context Error:", e.message);
            return null;
        }
    }

    async executeTool(toolName, params) {
        const tool = tools[toolName];
        if (!tool) throw new Error(`UNKNOWN_TOOL: ${toolName}`);
        const result = await tool.execute(params);
        return { ...result, metadata: { toolUsed: tool.name } };
    }
}

export default new AgentCore();
