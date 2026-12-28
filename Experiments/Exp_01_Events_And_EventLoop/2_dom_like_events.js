const EventEmitter = require("events");

// Minimal DOM-like node implemented with EventEmitter supporting bubbling
class MockElement {
  constructor(tag, id = "") {
    this.tag = tag.toUpperCase();
    this.id = id;
    this.parentNode = null;
    this.bus = new EventEmitter();
  }

  append(childNode) {
    childNode.parentNode = this;
    return childNode;
  }

  addEventListener(type, listener) {
    this.bus.on(type, listener);
  }

  removeEventListener(type, listener) {
    this.bus.off(type, listener);
  }

  dispatchEvent(type, payload = {}) {
    let stopped = false;
    const evt = {
      type,
      target: this,
      currentTarget: this,
      payload,
      stopPropagation() {
        stopped = true;
      }
    };

    let node = this;
    while (node && !stopped) {
      evt.currentTarget = node;
      node.bus.emit(type, evt);
      node = node.parentNode;
    }

    return evt;
  }
}

function runDomEventExample() {
  console.log("--- Part 2: DOM-like Event Handling & Bubbling ---");
  const card = new MockElement("section", "registrationCard");
  const rollInput = new MockElement("input", "rollInput");
  const saveBtn = new MockElement("button", "saveBtn");

  card.append(rollInput);
  card.append(saveBtn);

  card.addEventListener("click", (e) => {
    console.log(`[bubble] <${e.currentTarget.tag}#${e.currentTarget.id}> caught click from #${e.target.id}`);
  });

  saveBtn.addEventListener("click", (e) => {
    console.log(`[target] Save button clicked (action=${e.payload.action})`);
  });

  const inputLogger = (e) => {
    console.log(`[input] Value updated to "${e.payload.value}"`);
  };
  rollInput.addEventListener("change", inputLogger);
  rollInput.dispatchEvent("change", { value: "25003201001" });

  // Remove listener and verify it no longer fires
  rollInput.removeEventListener("change", inputLogger);
  rollInput.dispatchEvent("change", { value: "25003201002" });

  saveBtn.dispatchEvent("click", { action: "submit-form" });

  // Example stopping event propagation
  const cancelBtn = new MockElement("button", "cancelBtn");
  card.append(cancelBtn);
  cancelBtn.addEventListener("click", (e) => {
    console.log("[target] Cancel clicked -> stopping propagation");
    e.stopPropagation();
  });
  cancelBtn.dispatchEvent("click", { action: "cancel" });
}

if (require.main === module) {
  runDomEventExample();
}

module.exports = { MockElement, runDomEventExample };
