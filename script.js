const barsEl = document.getElementById("bars");
const algorithmEl = document.getElementById("algorithm");
const sizeEl = document.getElementById("size");
const sizeValueEl = document.getElementById("size-value");
const speedEl = document.getElementById("speed");
const startBtn = document.getElementById("start");
const stepBtn = document.getElementById("step");
const shuffleBtn = document.getElementById("shuffle");
const resetBtn = document.getElementById("reset");
const comparisonsEl = document.getElementById("comparisons");
const swapsEl = document.getElementById("swaps");

let values = [];        // the array being shown
let startValues = [];   // copy of the array before sorting, used by Reset
let steps = null;       // generator for the current sort
let work = [];          // copy the generator sorts
let timer = null;
let finished = false;
let comparisons = 0;
let swaps = 0;
let sortedIndices = new Set();

function randomArray(size) {
  const a = [];
  for (let i = 0; i < size; i++) {
    a.push(Math.floor(Math.random() * 95) + 5);
  }
  return a;
}

function draw(highlight = {}) {
  barsEl.innerHTML = "";
  const max = Math.max(...values);
  values.forEach((v, i) => {
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = (v / max) * 100 + "%";
    if (sortedIndices.has(i)) bar.classList.add("sorted");
    if (highlight.compare && highlight.compare.includes(i)) bar.classList.add("compare");
    if (highlight.swap && highlight.swap.includes(i)) bar.classList.add("swap");
    barsEl.appendChild(bar);
  });
}

function updateCounters() {
  comparisonsEl.textContent = comparisons;
  swapsEl.textContent = swaps;
}

function stopTimer() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
  startBtn.textContent = "Start";
}

// Go back to the unsorted array but keep the same values.
function resetSort() {
  stopTimer();
  values = startValues.slice();
  steps = null;
  finished = false;
  comparisons = 0;
  swaps = 0;
  sortedIndices = new Set();
  updateCounters();
  draw();
}

function newArray() {
  startValues = randomArray(Number(sizeEl.value));
  resetSort();
}

function prepare() {
  if (steps === null) {
    work = values.slice();
    steps = sorts[algorithmEl.value](work);
  }
}

// Apply one step from the generator. Returns false when the sort is done.
function doStep() {
  if (finished) return false;
  prepare();
  const { value: step, done } = steps.next();
  if (done) {
    finished = true;
    stopTimer();
    draw();
    return false;
  }

  let highlight = {};
  if (step.type === "compare") {
    comparisons++;
    highlight = { compare: step.indices };
  } else if (step.type === "swap") {
    swaps++;
    highlight = { swap: step.indices };
  } else if (step.type === "write") {
    swaps++;
    highlight = { swap: [step.index] };
  } else if (step.type === "sorted") {
    sortedIndices.add(step.index);
  }
  values = work.slice();
  updateCounters();
  draw(highlight);
  return true;
}

function delay() {
  // Slider goes 1 to 100, delay goes from about 500ms down to 5ms.
  const speed = Number(speedEl.value);
  return Math.round(500 - (speed - 1) * 5);
}

function start() {
  if (finished) return;
  timer = setInterval(() => {
    if (!doStep()) stopTimer();
  }, delay());
  startBtn.textContent = "Pause";
}

startBtn.addEventListener("click", () => {
  if (timer !== null) {
    stopTimer();
  } else {
    start();
  }
});

stepBtn.addEventListener("click", () => {
  stopTimer();
  doStep();
});

shuffleBtn.addEventListener("click", newArray);

resetBtn.addEventListener("click", resetSort);

sizeEl.addEventListener("input", () => {
  sizeValueEl.textContent = sizeEl.value;
  newArray();
});

algorithmEl.addEventListener("change", resetSort);

speedEl.addEventListener("input", () => {
  // Restart the timer so a speed change takes effect straight away.
  if (timer !== null) {
    stopTimer();
    start();
  }
});

newArray();
