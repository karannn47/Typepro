
const sampleText =
  "The quick brown fox jumps over the lazy dog. " +
  "Practice every day to improve your typing speed and accuracy. " +
  "Focus on precision and consistency while learning to type faster.";

const input = document.getElementById("typing-input");
const display = document.getElementById("text-display");

let duration = 60;
let timeLeft = duration;
let started = false;
let finished = false;
let timer = null;
let startTime = null;

const timeDisplay = document.getElementById("time");
const wpmDisplay = document.getElementById("wpm");
const accuracyDisplay = document.getElementById("accuracy");
const errorsDisplay = document.getElementById("errors");
const progress = document.getElementById("progress");
const status = document.getElementById("status");
const result = document.getElementById("result");

function renderText() {
  display.innerHTML = "";

  [...sampleText].forEach((character, index) => {
    const span = document.createElement("span");
    span.textContent = character;
    span.dataset.index = index;
    display.appendChild(span);
  });

  display.querySelector("span")?.classList.add("current");
}

function calculateStats() {
  const typed = input.value;
  let correct = 0;
  let mistakes = 0;

  for (let i = 0; i < typed.length; i++) {
    if (typed[i] === sampleText[i]) {
      correct++;
    } else {
      mistakes++;
    }

    const character = display.children[i];

    if (character) {
      character.className =
        typed[i] === sampleText[i] ? "correct" : "incorrect";
    }
  }

  const current = display.children[typed.length];

  if (current) {
    current.classList.add("current");
  }

  const elapsedMinutes = startTime
    ? Math.max((Date.now() - startTime) / 60000, 1 / 60000)
    : 1;

  const wpm = Math.round((correct / 5) / elapsedMinutes);
  const accuracy = typed.length
    ? Math.round((correct / typed.length) * 100)
    : 100;

  wpmDisplay.innerHTML = `${wpm} <small>WPM</small>`;
  accuracyDisplay.textContent = accuracy + "%";
  errorsDisplay.textContent = mistakes;

  progress.style.width =
    Math.min((typed.length / sampleText.length) * 100, 100) + "%";

  return { wpm, accuracy, mistakes, correct };
}

function startTimer() {
  if (started || finished) return;

  started = true;
  startTime = Date.now();
  status.textContent = "Typing test in progress...";

  timer = setInterval(() => {
    timeLeft--;
    timeDisplay.textContent = timeLeft + "s";

    calculateStats();

    if (timeLeft <= 0) {
      finishTest();
    }
  }, 1000);
}

input.addEventListener("input", () => {
  if (finished) return;

  if (input.value.length > sampleText.length) {
    input.value = input.value.slice(0, sampleText.length);
  }

  if (input.value.length > 0) {
    startTimer();
  }

  calculateStats();

  if (input.value.length >= sampleText.length) {
    finishTest();
  }
});

function finishTest() {
  if (finished) return;

  finished = true;
  clearInterval(timer);
  input.disabled = true;

  const stats = calculateStats();

  status.textContent = "Test completed!";
  result.classList.remove("hidden");

  result.innerHTML = `
    <h3>🎉 Test Completed!</h3>
    <p>Your typing speed: <strong>${stats.wpm} WPM</strong></p>
    <p>Your accuracy: <strong>${stats.accuracy}%</strong></p>
    <p>Total mistakes: <strong>${stats.mistakes}</strong></p>
    <p>Keep practicing to improve your results!</p>
  `;
}

function restartTest() {
  clearInterval(timer);

  timeLeft = duration;
  started = false;
  finished = false;
  startTime = null;

  input.value = "";
  input.disabled = false;

  timeDisplay.textContent = duration + "s";
  wpmDisplay.innerHTML = '0 <small>WPM</small>';
  accuracyDisplay.textContent = "100%";
  errorsDisplay.textContent = "0";

  progress.style.width = "0%";
  status.textContent = "Ready when you are!";

  result.classList.add("hidden");
  result.innerHTML = "";

  renderText();
  input.focus();
}

document.querySelectorAll(".time-btn").forEach(button => {
  button.addEventListener("click", () => {
    duration = Number(button.dataset.time);

    document.querySelectorAll(".time-btn").forEach(btn => {
      btn.classList.remove("active");
    });

    button.classList.add("active");
    restartTest();
  });
});

document.getElementById("restart").addEventListener(
  "click", restartTest
);

renderText();
