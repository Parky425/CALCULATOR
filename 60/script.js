const expressionDisplay = document.querySelector("#expression");
const resultDisplay = document.querySelector("#result");
const keypad = document.querySelector(".keypad");

let expression = "";
let lastResult = "0";
let justCalculated = false;
let hasError = false;

function formatExpression(value) {
  return value.replace(/\*/g, "×").replace(/\//g, "÷").replace(/-/g, "−");
}

function formatNumber(value) {
  if (!Number.isFinite(value)) {
    throw new Error("Результат не является числом");
  }

  return String(Number(value.toPrecision(12)));
}

function calculate(value) {
  const tokens = value.match(/\d+(?:\.\d+)?|[+\-*/]/g);

  if (!tokens || tokens.join("") !== value || tokens.length % 2 === 0) {
    throw new Error("Некорректное выражение");
  }

  const numbers = [];
  const operators = [];

  for (let index = 0; index < tokens.length; index += 1) {
    if (index % 2 === 0) {
      numbers.push(Number(tokens[index]));
    } else {
      operators.push(tokens[index]);
    }
  }

  for (let index = 0; index < operators.length;) {
    if (operators[index] === "*" || operators[index] === "/") {
      if (operators[index] === "/" && numbers[index + 1] === 0) {
        throw new Error("На ноль делить нельзя");
      }

      const result = operators[index] === "*"
        ? numbers[index] * numbers[index + 1]
        : numbers[index] / numbers[index + 1];

      numbers.splice(index, 2, result);
      operators.splice(index, 1);
    } else {
      index += 1;
    }
  }

  let result = numbers[0];

  for (let index = 0; index < operators.length; index += 1) {
    result = operators[index] === "+"
      ? result + numbers[index + 1]
      : result - numbers[index + 1];
  }

  return result;
}

function updateDisplay() {
  expressionDisplay.textContent = expression
    ? formatExpression(expression)
    : "0";

  if (!expression) {
    resultDisplay.textContent = lastResult;
    return;
  }

  try {
    lastResult = formatNumber(calculate(expression));
    resultDisplay.textContent = lastResult;
  } catch (error) {
    if (error.message === "На ноль делить нельзя") {
      resultDisplay.textContent = "На ноль делить нельзя";
    } else {
      resultDisplay.textContent = lastResult;
    }
  }
}

function addDigit(digit) {
  if (hasError || justCalculated) {
    expression = "";
    hasError = false;
    justCalculated = false;
  }

  const lastNumber = expression.split(/[+\-*/]/).pop();

  if (digit === "0" && lastNumber === "0") {
    return;
  }

  if (lastNumber === "0") {
    expression = expression.slice(0, -1) + digit;
  } else {
    expression += digit;
  }

  updateDisplay();
}

function addOperator(operator) {
  if (hasError) {
    expression = "";
    hasError = false;
  }

  if (!expression) {
    if (operator === "-") {
      expression = "0-";
    } else {
      return;
    }
  } else if (/[+\-*/]$/.test(expression)) {
    expression = expression.slice(0, -1) + operator;
  } else {
    expression += operator;
  }

  justCalculated = false;
  updateDisplay();
}

function clearCalculator() {
  expression = "";
  lastResult = "0";
  justCalculated = false;
  hasError = false;
  updateDisplay();
}

function deleteLastCharacter() {
  if (hasError) {
    clearCalculator();
    return;
  }

  justCalculated = false;
  expression = expression.slice(0, -1);
  if (!expression) {
    lastResult = "0";
  }
  updateDisplay();
}

function showResult() {
  try {
    const result = formatNumber(calculate(expression));
    expressionDisplay.textContent = `${formatExpression(expression)} =`;
    resultDisplay.textContent = result;
    expression = result;
    lastResult = result;
    justCalculated = true;
    hasError = false;
  } catch (error) {
    if (error.message === "На ноль делить нельзя") {
      expressionDisplay.textContent = formatExpression(expression);
      resultDisplay.textContent = "На ноль делить нельзя";
      hasError = true;
    }
  }
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  if (button.dataset.value !== undefined) {
    if (/^\d$/.test(button.dataset.value)) {
      addDigit(button.dataset.value);
    } else {
      addOperator(button.dataset.value);
    }
  } else if (button.dataset.action === "clear") {
    clearCalculator();
  } else if (button.dataset.action === "backspace") {
    deleteLastCharacter();
  } else if (button.dataset.action === "equals") {
    showResult();
  }
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key)) {
    addDigit(event.key);
  } else if (["+", "-", "*", "/"].includes(event.key)) {
    addOperator(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    showResult();
  } else if (event.key === "Backspace") {
    deleteLastCharacter();
  } else if (event.key === "Escape") {
    clearCalculator();
  } else {
    return;
  }

  event.preventDefault();
});

updateDisplay();
