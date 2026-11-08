const display = document.querySelector("#display");
const expression = document.querySelector("#expression");
const keys = document.querySelector(".keys");

let currentInput = "0";
let previousValue = null;
let pendingOperator = null;
let shouldResetInput = false;
let hasError = false;

const operatorSymbols = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷"
};

function formatInput(value) {
    const [integer, decimal] = value.split(".");
    const groupedInteger = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return decimal === undefined ? groupedInteger : `${groupedInteger}.${decimal}`;
}

function formatNumber(value) {
    if (!Number.isFinite(value)) {
        return "Error";
    }

    const rounded = Number(value.toPrecision(12));
    return formatInput(String(Object.is(rounded, -0) ? 0 : rounded));
}

function render() {
    display.textContent = hasError ? "Error" : formatInput(currentInput);
    display.classList.toggle("display__value--error", hasError);
    keys.querySelectorAll("[data-operator]").forEach((button) => {
        button.classList.toggle("key--selected", button.dataset.operator === pendingOperator);
    });
}

function clearCalculator() {
    currentInput = "0";
    previousValue = null;
    pendingOperator = null;
    shouldResetInput = false;
    hasError = false;
    expression.textContent = "";
    render();
}

function showError() {
    currentInput = "0";
    previousValue = null;
    pendingOperator = null;
    shouldResetInput = false;
    hasError = true;
    expression.textContent = "Cannot divide by zero";
    render();
}

function enterDigit(digit) {
    if (hasError) {
        clearCalculator();
    }

    if (shouldResetInput) {
        currentInput = digit;
        shouldResetInput = false;
    } else if (currentInput === "0") {
        currentInput = digit;
    } else if (currentInput === "-0") {
        currentInput = `-${digit}`;
    } else if (currentInput.replace("-", "").replace(".", "").length < 15) {
        currentInput += digit;
    }

    render();
}

function enterDecimal() {
    if (hasError) {
        clearCalculator();
    }

    if (shouldResetInput) {
        currentInput = "0.";
        shouldResetInput = false;
    } else if (!currentInput.includes(".")) {
        currentInput += ".";
    }

    render();
}

function calculate(left, right, operator) {
    switch (operator) {
        case "+":
            return left + right;
        case "-":
            return left - right;
        case "*":
            return left * right;
        case "/":
            return right === 0 ? null : left / right;
        default:
            return right;
    }
}

function chooseOperator(operator) {
    if (hasError) {
        return;
    }

    const inputValue = Number(currentInput);
    if (pendingOperator && !shouldResetInput) {
        const result = calculate(previousValue, inputValue, pendingOperator);
        if (result === null) {
            showError();
            return;
        }
        previousValue = Number(result.toPrecision(12));
        currentInput = String(previousValue);
    } else if (previousValue === null || !pendingOperator) {
        previousValue = inputValue;
    }

    pendingOperator = operator;
    shouldResetInput = true;
    expression.textContent = `${formatNumber(previousValue)} ${operatorSymbols[operator]}`;
    render();
}

function showResult() {
    if (hasError || !pendingOperator || shouldResetInput) {
        return;
    }

    const rightValue = Number(currentInput);
    const leftValue = previousValue;
    const operator = pendingOperator;
    const result = calculate(leftValue, rightValue, operator);

    if (result === null) {
        showError();
        return;
    }

    expression.textContent = `${formatNumber(leftValue)} ${operatorSymbols[operator]} ${formatNumber(rightValue)} =`;
    currentInput = String(Number(result.toPrecision(12)));
    previousValue = null;
    pendingOperator = null;
    shouldResetInput = true;
    render();
}

function performAction(action) {
    if (action === "clear") {
        clearCalculator();
        return;
    }
    if (hasError) {
        return;
    }

    switch (action) {
        case "decimal":
            enterDecimal();
            break;
        case "equals":
            showResult();
            break;
        case "sign":
            currentInput = String(Number(currentInput) * -1);
            render();
            break;
        case "percent":
            currentInput = String(Number(currentInput) / 100);
            render();
            break;
        case "backspace":
            if (!shouldResetInput) {
                currentInput = currentInput.length > 1
                    ? currentInput.slice(0, -1)
                    : "0";
                if (currentInput === "-") {
                    currentInput = "0";
                }
                render();
            }
            break;
    }
}

keys.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) {
        return;
    }

    if (button.dataset.digit !== undefined) {
        enterDigit(button.dataset.digit);
    } else if (button.dataset.operator) {
        chooseOperator(button.dataset.operator);
    } else if (button.dataset.action) {
        performAction(button.dataset.action);
    }
});

document.addEventListener("keydown", (event) => {
    if (/^\d$/.test(event.key)) {
        enterDigit(event.key);
    } else if (event.key === ".") {
        enterDecimal();
    } else if (["+", "-", "*", "/"].includes(event.key)) {
        chooseOperator(event.key);
    } else if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        showResult();
    } else if (event.key === "Escape") {
        clearCalculator();
    } else if (event.key === "Backspace") {
        performAction("backspace");
    } else if (event.key === "%") {
        performAction("percent");
    }
});

render();
