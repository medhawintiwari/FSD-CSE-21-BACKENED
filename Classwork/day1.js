// Day 1: JavaScript functions (declaration, arrow functions, rest parameters)

function add(num1, num2) {
  return num1 + num2;
}

const greetArrow = () => {
  console.log("Hello from an arrow function!");
};

const multiply = (a, b) => a * b;

function sumAll(...numbers) {
  return numbers.reduce((total, n) => total + n, 0);
}

console.log("add(65, 4) =", add(65, 4));
greetArrow();
console.log("multiply(6, 7) =", multiply(6, 7));
console.log("sumAll(2, 1, 2, 3, 4, 2, 5, 6) =", sumAll(2, 1, 2, 3, 4, 2, 5, 6));
