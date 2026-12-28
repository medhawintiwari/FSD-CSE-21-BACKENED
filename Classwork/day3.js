// Day 3: JavaScript Promises (resolve, reject, chaining)

function checkTask(success = true) {
  return new Promise((resolve, reject) => {
    console.log("Promise created...");
    if (success) {
      resolve("Operation successful");
    } else {
      reject(new Error("Operation failed"));
    }
  });
}

checkTask(true)
  .then((result) => {
    console.log("Resolved:", result);
    return `${result} -> chained next step`;
  })
  .then((next) => console.log("Chained:", next))
  .catch((err) => console.error("Rejected:", err.message))
  .finally(() => console.log("Promise settled."));
