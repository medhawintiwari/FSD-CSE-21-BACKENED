const EventEmitter = require("events");

// Custom emitter extending Node's built-in EventEmitter
class CampusNotifier extends EventEmitter {
  welcome(studentName = "Student") {
    this.emit("greet", {
      studentName,
      time: new Date().toLocaleTimeString("en-IN")
    });
  }

  closeSession(note = "Lab session finished") {
    this.emit("exit", {
      note,
      statusCode: 0,
      time: new Date().toLocaleTimeString("en-IN")
    });
  }
}

function runEmitterExample() {
  console.log("--- Part 1: Custom EventEmitter (greet & exit) ---");
  const notifier = new CampusNotifier();

  notifier.on("greet", ({ studentName, time }) => {
    console.log(`[greet] Welcome, ${studentName}! (CSE-21 FSD Lab @ ${time})`);
  });

  // once() ensures the exit handler runs only the first time
  notifier.once("exit", ({ note, statusCode, time }) => {
    console.log(`[exit] ${note} | code=${statusCode} @ ${time}`);
  });

  notifier.welcome("Medha");
  notifier.welcome("Aarav");
  notifier.closeSession("Completed greeting events");
  notifier.closeSession("Second exit event is ignored");
}

if (require.main === module) {
  runEmitterExample();
}

module.exports = { CampusNotifier, runEmitterExample };
