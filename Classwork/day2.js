// Day 2: Synchronous vs Asynchronous JS and Callbacks

// 1. Synchronous execution
console.log("1. [Sync] Start");
console.log("2. [Sync] JavaScript runs line by line");

// 2. Callback exercise (ABES CSE-21)
function display(callback) {
  console.log("3. [Callback] Welcome to ABES");
  callback();
}

function learn() {
  console.log("4. [Callback] Learning FSD in CSE-21");
}

display(learn);

// 3. Multiple callbacks
function computeSum(a, b, onResult, onNotice) {
  onResult(a + b);
  onNotice();
}

computeSum(
  10,
  59,
  (sum) => console.log("5. [Callback] Sum =", sum),
  () => console.log("6. [Callback] Public Notice: Calculation complete")
);

// 4. Asynchronous execution (non-blocking timer)
setTimeout(() => {
  console.log("8. [Async] Hello from setTimeout after 500ms");
}, 500);

console.log("7. [Sync] End of script (async timer runs later)");
