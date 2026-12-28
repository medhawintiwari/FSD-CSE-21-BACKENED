const { runEmitterExample } = require("./1_custom_event_emitter");
const { runDomEventExample } = require("./2_dom_like_events");
const { runEventLoopDemo } = require("./3_event_loop_visualization");

async function main() {
  runEmitterExample();
  console.log("");
  runDomEventExample();
  console.log("");
  await runEventLoopDemo();
}

main();
