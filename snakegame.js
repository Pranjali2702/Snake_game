const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const eatSound = document.getElementById("eatSound");
const gameOverSound = document.getElementById("gameOverSound");

let muted = false;

const box = 20;
const gridCount = canvas.width / box;

let snake;
let direction;
let food;
let obstacles = [];
let score = 0;
let level = 1;
let speed = 150;
let gameOver = false;

let lastMove = 0;
let highScore = localStorage.getItem("snakeHighScore") || 0;
document.getElementById("highScore").textContent = highScore;

// ================= INIT =================
function initGame() {
  snake = [{ x: 10, y: 10 }];
  direction = "RIGHT";
  score = 0;
  level = 1;
  speed = 150;
  gameOver = false;

  food = randomPosition();
  obstacles = generateObstacles();

  document.getElementById("score").textContent = score;
  document.getElementById("level").textContent = level;
  document.getElementById("gameOverScreen").classList.add("hidden");

  requestAnimationFrame(loop);
}

// ================= GAME LOOP =================
function loop(time) {
  if (gameOver) return;

  if (time - lastMove > speed) {
    update();
    lastMove = time;
  }

  draw();
  requestAnimationFrame(loop);
}

// ================= UPDATE =================
function update() {
  const head = { ...snake[0] };

  if (direction === "LEFT") head.x--;
  if (direction === "RIGHT") head.x++;
  if (direction === "UP") head.y--;
  if (direction === "DOWN") head.y++;

  // WALL
  if (head.x < 0 || head.y < 0 || head.x >= gridCount || head.y >= gridCount) {
    endGame();
    return;
  }

  // SELF
  for (let part of snake) {
    if (part.x === head.x && part.y === head.y) {
      endGame();
      return;
    }
  }

  // OBSTACLES
  for (let o of obstacles) {
    if (o.x === head.x && o.y === head.y) {
      endGame();
      return;
    }
  }

  snake.unshift(head);

  // FOOD
  if (head.x === food.x && head.y === food.y) {
    score++;
    if (!muted) {
      eatSound.currentTime = 0;
      eatSound.play();
    }

    food = randomPosition();

    if (score % 5 === 0) {
      level++;
      speed = Math.max(60, speed - 15);
      obstacles = generateObstacles();
    }
  } else {
    snake.pop();
  }

  document.getElementById("score").textContent = score;
  document.getElementById("level").textContent = level;
}

// ================= DRAW =================
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawGrid();
  drawFood();
  drawObstacles();
  drawSnake();
}

function drawGrid() {
  ctx.strokeStyle = "#020617";
  for (let i = 0; i <= canvas.width; i += box) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(canvas.width, i);
    ctx.stroke();
  }
}

function drawSnake() {
  snake.forEach((part, i) => {
    const x = part.x * box;
    const y = part.y * box;

    const grad = ctx.createLinearGradient(x, y, x + box, y + box);
    grad.addColorStop(0, i === 0 ? "#4ade80" : "#22c55e");
    grad.addColorStop(1, "#166534");

    ctx.fillStyle = grad;
    drawRoundedRect(x, y, box, box, 6);

    if (i === 0) drawEyes(x, y);
  });
}

function drawEyes(x, y) {
  ctx.fillStyle = "black";
  ctx.beginPath();
  ctx.arc(x + 6, y + 6, 2, 0, Math.PI * 2);
  ctx.arc(x + 14, y + 6, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawFood() {
  const cx = food.x * box + box / 2;
  const cy = food.y * box + box / 2;

  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, box / 2);
  g.addColorStop(0, "#fecaca");
  g.addColorStop(1, "#dc2626");

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, box / 2 - 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawObstacles() {
  ctx.fillStyle = "#64748b";
  obstacles.forEach(o =>
    drawRoundedRect(o.x * box, o.y * box, box, box, 4)
  );
}

// ================= HELPERS =================
function randomPosition() {
  return {
    x: Math.floor(Math.random() * gridCount),
    y: Math.floor(Math.random() * gridCount)
  };
}

function generateObstacles() {
  const obs = [];
  for (let i = 0; i < level + 2; i++) {
    obs.push(randomPosition());
  }
  return obs;
}

function drawRoundedRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.fill();
}

// ================= CONTROLS =================
document.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft" && direction !== "RIGHT") direction = "LEFT";
  if (e.key === "ArrowRight" && direction !== "LEFT") direction = "RIGHT";
  if (e.key === "ArrowUp" && direction !== "DOWN") direction = "UP";
  if (e.key === "ArrowDown" && direction !== "UP") direction = "DOWN";
});

// ================= MUTE =================
function toggleMute() {
  muted = !muted;
  document.getElementById("muteBtn").textContent = muted ? "🔇 Muted" : "🔊 Sound";
}

// ================= GAME OVER =================
function endGame() {
  gameOver = true;

  if (!muted) {
    gameOverSound.currentTime = 0;
    gameOverSound.play();
  }

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("snakeHighScore", highScore);
  }

  document.getElementById("finalScore").textContent = score;
  document.getElementById("highScore").textContent = highScore;
  document.getElementById("gameOverScreen").classList.remove("hidden");
}

function restartGame() {
  initGame();
}

// ================= START =================
initGame();
