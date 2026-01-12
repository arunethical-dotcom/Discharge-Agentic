console.log("Debug: Starting imports...");
try {
    const { AgentController } = await import('./controller.js');
    console.log("Debug: Controller imported.");
    const agent = new AgentController();
    console.log("Debug: Controller instantiated.");
} catch (e) {
    console.error("Debug: Import failed:", e);
}
