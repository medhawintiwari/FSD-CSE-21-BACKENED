const fs = require("fs");

// Visualizes execution priority across Node.js event loop phases
function runEventLoopDemo() {
  return new Promise((resolve) => {
    console.log("--- Part 3: Node.js Event Loop Execution Order ---");
    console.log("1. [Sync] Start of script");

    setTimeout(() => {
      console.log("5. [Timers] setTimeout(0) in top-level script");
    }, 0);

    setImmediate(() => {
      console.log("6. [Check] setImmediate() in top-level script");
    });

    Promise.resolve().then(() => {
      console.log("4. [Microtask] Promise.then() resolved");
    });

    process.nextTick(() => {
      console.log("3. [nextTick] process.nextTick() runs before Promises");
    });

    fs.readFile(__filename, "utf8", () => {
      console.log("7. [Poll / I/O] fs.readFile callback started");

      setTimeout(() => {
        console.log("10. [Timers inside I/O] setTimeout(0) runs after setImmediate");
        resolve();
      }, 0);

      setImmediate(() => {
        console.log("9. [Check inside I/O] setImmediate() always beats setTimeout(0)");
      });

      process.nextTick(() => {
        console.log("8. [nextTick inside I/O] Runs right after I/O callback");
      });
    });

    console.log("2. [Sync] End of script (call stack empty)");
  });
}

if (require.main === module) {
  runEventLoopDemo();
}

module.exports = { runEventLoopDemo };
