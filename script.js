let board = [];
let emptyIndex = 11;
let timerInterval = null;
let seconds = 0;
let steps = 0;
let playing = false;

const timeDisplay = document.getElementById("timer");
const startBtn = document.getElementById("startBtn");
const boardDiv = document.getElementById("board");
const historyTable = document.getElementById("history");

if (!timeDisplay || !startBtn || !boardDiv || !historyTable) {
  console.error("Missing DOM elements: kiểm tra lại id timer/startBtn/board/history trong HTML");
}

function initBoard() {
  board = [...Array(11).keys()].map(n => n + 1);
  board.push("");
  emptyIndex = 11;
  renderBoard();
}

function renderBoard() {
  boardDiv.innerHTML = "";
  const colorClass = [
    "bg-green-100 text-green-500",
    "bg-red-100 text-red-500",
    "bg-blue-100 text-blue-500",
    "bg-purple-100 text-purple-500",
    "bg-yellow-100 text-yellow-500",
    "bg-pink-100 text-pink-500",
    "bg-indigo-100 text-indigo-500",
    "bg-gray-100 text-gray-500",
    "bg-emerald-100 text-emerald-500",
    "bg-amber-100 text-amber-500",
    "bg-lime-100 text-lime-500"
  ];

  board.forEach((value, index) => {
    const tile = document.createElement("div");
    tile.setAttribute("data-index", index);

    if (value === "") {
      tile.className = "w-24 h-24 flex items-center justify-center text-xl font-bold bg-black text-white rounded";
    } else {
      tile.className = `w-24 h-24 flex items-center justify-center text-xl font-bold rounded ${colorClass[value - 1]}`;
      tile.textContent = value;
    }
    boardDiv.appendChild(tile);
  });
}

function shuffleBoard() {
  for (let i = 0; i < 100; i++) moveRandom();
  steps = 0;
  renderBoard();
}

function moveRandom() {
  const moves = [-4, 4, -1, 1];
  const direction = moves[Math.floor(Math.random() * moves.length)];
  move(direction, false);
}

function move(direction, countStep = true) {
  if (!playing && countStep) return;

  const newIndex = emptyIndex + direction;


  if (direction === -1 && emptyIndex % 4 === 0) return; 
  if (direction === 1 && emptyIndex % 4 === 3) return; 
  if (direction === -4 && emptyIndex < 4) return; 
  if (direction === 4 && emptyIndex > 7) return; 

  [board[emptyIndex], board[newIndex]] = [board[newIndex], board[emptyIndex]];
  emptyIndex = newIndex;

  if (countStep) steps++;

  renderBoard();

  if (countStep) checkWin();
}

function launchConfetti() {
  if (typeof confetti === 'undefined') {
    console.error("canvas-confetti is not loaded. Please include the script tag.");
    return;
  }

  const defaults = {
    spread: 360,
    ticks: 60,
    gravity: 0,
    decay: 0.94,
    startVelocity: 30,
    colors: ['#00FF00', '#FF0000', '#0000FF', '#FFFF00', '#FF00FF']
  };

  function shoot(particleCount, scalar, shapes) {
    confetti({
      ...defaults,
      particleCount: particleCount,
      scalar: scalar,
      shapes: shapes
    });
  }

  setTimeout(() => shoot(30, 1.2, ['star']), 0);
  setTimeout(() => shoot(20, 0.75, ['circle']), 100);
  setTimeout(() => shoot(40, 1.0, ['square']), 200);
}


function checkWin() {
  for (let i = 0; i < 11; i++) {
    if (board[i] !== i + 1) return false;
  }

  clearInterval(timerInterval);
  playing = false;
  startBtn.textContent = "Chơi lại";

  launchConfetti();

  setTimeout(() => alert("YOU WIN!"), 50);

  addHistory();
  return true;
}

function addHistory() {
  const row = document.createElement("tr");
  row.innerHTML = `
    <td class="border p-2">${historyTable.children.length + 1}</td>
    <td class="border p-2">${steps}</td>
    <td class="border p-2">${formatTime(seconds)}</td>
  `;
  historyTable.appendChild(row);
}

function formatTime(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const s = String(sec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function startTimer() {
  clearInterval(timerInterval);
  seconds = 0;

  timerInterval = setInterval(() => {
    seconds++;
    timeDisplay.textContent = formatTime(seconds);
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

startBtn.addEventListener("click", () => {
  if (!playing) {
    playing = true;
    steps = 0;
    seconds = 0;

    timeDisplay.textContent = "00:00";
    startBtn.textContent = "Kết thúc";

    initBoard();
    shuffleBoard();

    startTimer();
  } else {
    playing = false;
    stopTimer();
    startBtn.textContent = "Bắt đầu";

    initBoard();
    seconds = 0;
    timeDisplay.textContent = "00:00";
  }
});

document.addEventListener("keydown", (event) => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
    event.preventDefault();
  }

  const map = {
    arrowup: -4,
    arrowdown: 4,
    arrowleft: -1,
    arrowright: 1,
    w: -4,
    s: 4,
    a: -1,
    d: 1
  };

  const key = event.key.toLowerCase();

  if (map[key] !== undefined) {
    move(map[key], true);
  }
});

initBoard();