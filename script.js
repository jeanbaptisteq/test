const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const overlay = document.getElementById("overlay");
const startButton = document.getElementById("start");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");

const state = {
  running: false,
  score: 0,
  best: 0,
  speed: 2.4,
  lanes: [-120, -60, 0, 60, 120],
  obstacles: [],
  lastSpawn: 0,
  spawnRate: 900,
  input: 0,
};

const player = {
  x: canvas.width / 2,
  y: canvas.height - 120,
  radius: 18,
  targetX: canvas.width / 2,
};

function resetGame() {
  state.running = true;
  state.score = 0;
  state.speed = 2.4;
  state.spawnRate = 900;
  state.obstacles = [];
  player.x = canvas.width / 2;
  player.targetX = player.x;
  overlay.classList.add("hidden");
}

function randomLane() {
  const offset = state.lanes[Math.floor(Math.random() * state.lanes.length)];
  return canvas.width / 2 + offset;
}

function spawnObstacle(timestamp) {
  if (timestamp - state.lastSpawn < state.spawnRate) return;
  state.lastSpawn = timestamp;
  state.obstacles.push({
    x: randomLane(),
    y: -40,
    radius: 16 + Math.random() * 8,
    glow: 0.6 + Math.random() * 0.4,
  });
  if (state.spawnRate > 420) {
    state.spawnRate -= 8;
  }
  state.speed += 0.03;
}

function updatePlayer() {
  const diff = player.targetX - player.x;
  player.x += diff * 0.18;
}

function updateObstacles() {
  state.obstacles.forEach((obstacle) => {
    obstacle.y += state.speed;
  });
  state.obstacles = state.obstacles.filter((obstacle) => obstacle.y < canvas.height + 60);
}

function checkCollisions() {
  return state.obstacles.some((obstacle) => {
    const dx = obstacle.x - player.x;
    const dy = obstacle.y - player.y;
    const distance = Math.hypot(dx, dy);
    return distance < obstacle.radius + player.radius;
  });
}

function drawBackground() {
  ctx.fillStyle = "#0b0f1f";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(86, 120, 255, 0.25)";
  ctx.lineWidth = 2;
  for (let i = 0; i < state.lanes.length; i += 1) {
    const x = canvas.width / 2 + state.lanes[i];
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
}

function drawPlayer() {
  ctx.beginPath();
  ctx.fillStyle = "#9fe1ff";
  ctx.shadowColor = "rgba(159, 225, 255, 0.8)";
  ctx.shadowBlur = 16;
  ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}

function drawObstacles() {
  state.obstacles.forEach((obstacle) => {
    ctx.beginPath();
    ctx.fillStyle = `rgba(255, 116, 189, ${obstacle.glow})`;
    ctx.shadowColor = "rgba(255, 116, 189, 0.6)";
    ctx.shadowBlur = 18;
    ctx.arc(obstacle.x, obstacle.y, obstacle.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  });
}

function drawScore() {
  ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
  ctx.font = "20px 'Segoe UI', sans-serif";
  ctx.fillText(`Score ${Math.floor(state.score)}`, 20, 40);
}

function render(timestamp) {
  if (!state.running) return;

  drawBackground();
  spawnObstacle(timestamp);
  updatePlayer();
  updateObstacles();
  drawObstacles();
  drawPlayer();
  drawScore();

  state.score += 0.4 + state.speed * 0.1;
  scoreEl.textContent = Math.floor(state.score);

  if (checkCollisions()) {
    endGame();
    return;
  }

  requestAnimationFrame(render);
}

function endGame() {
  state.running = false;
  overlay.classList.remove("hidden");
  overlay.querySelector("p").textContent = "Nice run! Tap to try again.";
  if (state.score > state.best) {
    state.best = Math.floor(state.score);
    bestEl.textContent = state.best;
  }
}

function handleInput(direction) {
  const laneIndex = state.lanes.findIndex((lane) => player.targetX === canvas.width / 2 + lane);
  let newIndex = laneIndex + direction;
  if (laneIndex === -1) {
    newIndex = Math.floor(state.lanes.length / 2);
  }
  newIndex = Math.max(0, Math.min(state.lanes.length - 1, newIndex));
  player.targetX = canvas.width / 2 + state.lanes[newIndex];
}

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    handleInput(-1);
  }
  if (event.key === "ArrowRight") {
    handleInput(1);
  }
  if (!state.running && event.key === " ") {
    resetGame();
    requestAnimationFrame(render);
  }
});

canvas.addEventListener("pointerdown", (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const direction = x < rect.width / 2 ? -1 : 1;
  handleInput(direction);
  if (!state.running) {
    resetGame();
    requestAnimationFrame(render);
  }
});

startButton.addEventListener("click", () => {
  resetGame();
  requestAnimationFrame(render);
});

bestEl.textContent = state.best;
