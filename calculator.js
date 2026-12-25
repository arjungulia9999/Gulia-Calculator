(() => {
  const main = document.querySelector("main");
  const buttons = document.querySelectorAll("main > section button");
  if (!main || buttons.length === 0) return;

  let display = document.getElementById("display");
  if (!display) {
    display = document.createElement("div");
    display.id = "display";
    display.textContent = "0";
    display.style.cssText =
      "color:#ffffff;font-size:clamp(1.8rem,7vw,2.6rem);text-align:right;padding:12px 6px 22px;overflow-x:auto;overflow-wrap:anywhere;";
    main.prepend(display);
  }

  let currentInput = "0";
  let previousInput = null;
  let operator = null;
  let operatorLabel = "";
  let shouldResetDisplay = false;

  function formatNumber(value) {
    if (value === "Error") return "Error";
    const num = Number(value);
    if (!Number.isFinite(num)) return "Error";
    return String(Number(num.toPrecision(12)));
  }

  function updateDisplay() {
    if (previousInput !== null && operatorLabel) {
      display.textContent = shouldResetDisplay
        ? `${previousInput} ${operatorLabel}`
        : `${previousInput} ${operatorLabel} ${currentInput}`;
    } else {
      display.textContent = currentInput;
    }
    display.scrollLeft = display.scrollWidth;
  }

  function appendValue(value) {
    if (currentInput === "Error") {
      clearAll();
    }

    if (shouldResetDisplay) {
      currentInput = value === "." ? "0." : value === "00" ? "0" : value;
      shouldResetDisplay = false;
      updateDisplay();
      return;
    }

    if (value === "." && currentInput.includes(".")) return;

    if (currentInput === "0" && value !== ".") {
      currentInput = value === "00" ? "0" : value;
    } else {
      currentInput += value;
    }
    updateDisplay();
  }

  function applyPercent() {
    if (currentInput === "Error") return;
    const num = parseFloat(currentInput);
    if (Number.isNaN(num)) return;
    currentInput = formatNumber(num / 100);
    shouldResetDisplay = false;
    updateDisplay();
  }

  function deleteLast() {
    if (currentInput === "Error") {
      clearAll();
      return;
    }

    if (shouldResetDisplay) {
      operator = null;
      operatorLabel = "";
      previousInput = null;
      shouldResetDisplay = false;
      updateDisplay();
      return;
    }

    currentInput = currentInput.length > 1 ? currentInput.slice(0, -1) : "0";
    if (currentInput === "-") currentInput = "0";
    updateDisplay();
  }

  function clearAll() {
    currentInput = "0";
    previousInput = null;
    operator = null;
    operatorLabel = "";
    shouldResetDisplay = false;
    updateDisplay();
  }

  function calculate(a, op, b) {
    const numA = parseFloat(a);
    const numB = parseFloat(b);
    if (Number.isNaN(numA) || Number.isNaN(numB)) return "Error";

    switch (op) {
      case "+":
        return formatNumber(numA + numB);
      case "-":
        return formatNumber(numA - numB);
      case "*":
        return formatNumber(numA * numB);
      case "/":
        return numB === 0 ? "Error" : formatNumber(numA / numB);
      default:
        return formatNumber(numB);
    }
  }

  function setOperator(nextOperator, label) {
    if (currentInput === "Error") {
      clearAll();
      return;
    }

    if (operator !== null && previousInput !== null && !shouldResetDisplay) {
      const result = calculate(previousInput, operator, currentInput);
      if (result === "Error") {
        currentInput = "Error";
        previousInput = null;
        operator = null;
        operatorLabel = "";
        shouldResetDisplay = true;
        updateDisplay();
        return;
      }
      previousInput = result;
      currentInput = result;
    } else if (previousInput === null) {
      previousInput = currentInput;
    }

    operator = nextOperator;
    operatorLabel = label;
    shouldResetDisplay = true;
    updateDisplay();
  }

  function evaluateEquals() {
    if (operator === null || previousInput === null) return;

    const operandB = shouldResetDisplay ? previousInput : currentInput;
    const result = calculate(previousInput, operator, operandB);

    currentInput = result;
    previousInput = null;
    operator = null;
    operatorLabel = "";
    shouldResetDisplay = true;
    updateDisplay();
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const label = button.textContent.trim();

      if (label === "AC") return clearAll();
      if (label === "%") return applyPercent();
      if (label === "⌫") return deleteLast();
      if (label === "=") return evaluateEquals();

      if (label === "÷") return setOperator("/", "÷");
      if (label === "×") return setOperator("*", "×");
      if (label === "-" || label === "−") return setOperator("-", "−");
      if (label === "+") return setOperator("+", "+");

      appendValue(label);
    });
  });

  updateDisplay();
})();