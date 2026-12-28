const EventEmitter = require("events");

const emitter = new EventEmitter();

emitter.on("greet", (name = "Student") => {
  console.log(`Hello, ${name}! Welcome to the EventEmitter example.`);
});

emitter.once("sessionEnd", () => {
  console.log("Session ended (once listener triggered).");
});

emitter.emit("greet", "Medha");
emitter.emit("sessionEnd");
emitter.emit("sessionEnd"); // ignored because .once() was used
