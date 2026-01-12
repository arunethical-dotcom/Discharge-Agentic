/**
 * Re-index Database Script
 * Wipes vectorDb.json and repopulates it with structured sample data for testing.
 */
import ragService from './services/ragService.js';
import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'vectorDb.json');

const SAMPLE_DATA = [
    {
        patientName: "John Doe",
        patientId: "1234567890",
        text: `DISCHARGE SUMMARY
Patient Name: John Doe
Patient ID: 1234567890
Admission Date: June 1, 2024
Discharge Date: June 5, 2024
Diagnosis: Chronic Cholecystitis
Procedure: Laparoscopic Cholecystectomy
Medications:
1. Tab Amoxicillin 500mg - TDS for 5 days
2. Tab Paracetamol 650mg - SOS for pain
Follow-up: Visit surgery OPD after 1 week.`
    },
    {
        patientName: "Ramesh Kumar",
        patientId: "9876543210",
        text: `DISCHARGE SUMMARY
Patient Name: Ramesh Kumar
Patient ID: 9876543210
Admission Date: Jan 10, 2024
Discharge Date: Jan 15, 2024
Diagnosis: Acute Dengue Fever with Thrombocytopenia
History: High grade fever, retro-orbital pain, myalgia.
Labs: Platelets 45,000 (at admission) -> 1,20,000 (at discharge).
Medications:
1. Tab Dolo 650mg - QID for fever
2. Cap Omez 20mg - OD before breakfast
3. Oral Rehydration Solution - Ad Lib
Follow-up: Repeat CBC after 3 days. Review in Medicine OPD.`
    },
    {
        patientName: "Sita Sharma",
        patientId: "5566778899",
        text: `DISCHARGE SUMMARY
Patient Name: Sita Sharma
Patient ID: 5566778899
Admission Date: Feb 20, 2024
Discharge Date: Feb 25, 2024
Diagnosis: Uncontrolled Type 2 Diabetes Mellitus with Foot Ulcer
History: Non-healing ulcer on left foot great toe for 2 weeks. Random Blood Sugar: 350 mg/dL.
Procedures: Debridement of wound.
Medications:
1. Inj. Human Insulin (Mixtard 30/70) - 15 units (M) - 10 units (N)
2. Tab Metformin 1000mg - BD after meals
3. Tab Augmentin 625mg - TDS for 7 days
Diet: Diabetic Diet (1800 kcal).
Follow-up: Daily dressing. Review in Surgery OPD after 5 days.`
    }
];

async function runReindex() {
    console.log('🚀 Starting Re-indexing...');

    // 1. Clear existing DB
    if (fs.existsSync(DB_PATH)) {
        console.log('🗑️ Clearing existing vectorDb.json...');
        fs.unlinkSync(DB_PATH);
    }

    // 2. Index Sample Data
    for (const record of SAMPLE_DATA) {
        console.log(`\n📄 Indexing record for: ${record.patientName}`);
        await ragService.indexDocument(record.text, {
            patientName: record.patientName,
            patientId: record.patientId,
            source: 'reindex-script'
        });
    }

    // 3. Verify
    const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    console.log(`\n✅ Database re-indexed. Total chunks: ${db.length}`);
    console.log('First chunk metadata:', db[0].metadata);
}

runReindex().catch(console.error);
