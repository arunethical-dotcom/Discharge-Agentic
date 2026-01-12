console.log("1. Starting Debug Script");

async function testImports() {
    try {
        console.log("2. Importing State...");
        await import('./state.js');
        console.log("✅ State imported.");

        console.log("3. Importing Tools...");
        await import('./tools.js');
        console.log("✅ Tools imported.");

        console.log("4. Importing Planner...");
        await import('./planner.js');
        console.log("✅ Planner imported.");

        console.log("5. Importing Controller...");
        await import('./controller.js');
        console.log("✅ Controller imported.");

    } catch (error) {
        console.error("❌ Import Failed:", error);
    }
}

testImports();
