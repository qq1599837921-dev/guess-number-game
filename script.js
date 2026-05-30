const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlayTitle');
const overlayMessage = document.getElementById('overlayMessage');
const restartButton = document.getElementById('restartButton');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const GROUND_HEIGHT = 92;
const PLAY_HEIGHT = HEIGHT - GROUND_HEIGHT;
const PIPE_WIDTH = 72;
const PIPE_GAP = 168;
const PIPE_INTERVAL = 1380;
const GRAVITY = 0.42;
const JUMP_FORCE = -7.8;
const PIPE_SPEED = 2.65;

let bird;
let pipes;
let score;
let lastPipeTime;
let animationId;
let gameState;
let groundOffset;

function resetGame() {
  bird = {
    x: WIDTH * 0.28,
    y: HEIGHT * 0.4,
    radius: 18,
    velocity: 0,
    rotation: 0,
  };
  pipes = [];
  score = 0;
  lastPipeTime = 0;
  gameState = 'ready';
  groundOffset = 0;
  scoreEl.textContent = score;
  showOverlay('Flappy Bird', '按空格键或点击屏幕让小鸟飞起来', 'Start Game');
  draw();
}

function startGame() {
  if (gameState === 'playing') {
    flap();
    return;
  }

  bird.y = HEIGHT * 0.4;
  bird.velocity = JUMP_FORCE;
  pipes = [];
  score = 0;
  lastPipeTime = performance.now();
  gameState = 'playing';
  scoreEl.textContent = score;
  hideOverlay();
  cancelAnimationFrame(animationId);
  animationId = requestAnimationFrame(update);
}

function restartGame() {
  resetGame();
  startGame();
}

function flap() {
  if (gameState === 'gameover') {
    return;
  }
  bird.velocity = JUMP_FORCE;
}

function showOverlay(title, message, buttonText) {
  overlayTitle.textContent = title;
  overlayMessage.textContent = message;
  restartButton.textContent = buttonText;
  overlay.classList.add('is-visible');
}

function hideOverlay() {
  overlay.classList.remove('is-visible');
}

function update(timestamp) {
  if (gameState !== 'playing') {
    return;
  }

  if (timestamp - lastPipeTime > PIPE_INTERVAL) {
    addPipe();
    lastPipeTime = timestamp;
  }

  bird.velocity += GRAVITY;
  bird.y += bird.velocity;

  if (bird.y - bird.radius < 0) {
    bird.y = bird.radius;
    bird.velocity = 0;
  }

  bird.rotation = Math.max(-0.55, Math.min(1.15, bird.velocity / 10));

  groundOffset = (groundOffset + PIPE_SPEED) % 32;

  pipes.forEach((pipe) => {
    pipe.x -= PIPE_SPEED;

    if (!pipe.passed && pipe.x + PIPE_WIDTH < bird.x - bird.radius) {
      pipe.passed = true;
      score += 1;
      scoreEl.textContent = score;
    }
  });

  pipes = pipes.filter((pipe) => pipe.x + PIPE_WIDTH > -10);

  if (checkCollision()) {
    endGame();
    return;
  }

  draw();
  animationId = requestAnimationFrame(update);
}

function addPipe() {
  const minTopHeight = 72;
  const maxTopHeight = PLAY_HEIGHT - PIPE_GAP - 72;
  const topHeight = Math.random() * (maxTopHeight - minTopHeight) + minTopHeight;

  pipes.push({
    x: WIDTH + 10,
    topHeight,
    bottomY: topHeight + PIPE_GAP,
    passed: false,
  });
}

function checkCollision() {
  if (bird.y + bird.radius >= PLAY_HEIGHT) {
    return true;
  }

  return pipes.some((pipe) => {
    const withinPipeX = bird.x + bird.radius > pipe.x && bird.x - bird.radius < pipe.x + PIPE_WIDTH;
    const hitsPipeY = bird.y - bird.radius < pipe.topHeight || bird.y + bird.radius > pipe.bottomY;
    return withinPipeX && hitsPipeY;
  });
}

function endGame() {
  gameState = 'gameover';
  cancelAnimationFrame(animationId);
  draw();
  showOverlay('Game Over', `最终得分：${score}`, 'Restart');
}

function draw() {
  drawSky();
  drawClouds();
  pipes.forEach(drawPipe);
  drawGround();
  drawBird();
}

function drawSky() {
  const sky = ctx.createLinearGradient(0, 0, 0, PLAY_HEIGHT);
  sky.addColorStop(0, '#70d8ff');
  sky.addColorStop(1, '#c7f4ff');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, PLAY_HEIGHT);
}

function drawClouds() {
  drawCloud(72, 112, 1.05);
  drawCloud(292, 78, 0.82);
  drawCloud(350, 205, 1.18);
}

function drawCloud(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
  ctx.beginPath();
  ctx.arc(-26, 10, 18, 0, Math.PI * 2);
  ctx.arc(-5, -2, 25, 0, Math.PI * 2);
  ctx.arc(22, 9, 19, 0, Math.PI * 2);
  ctx.rect(-42, 8, 82, 22);
  ctx.fill();
  ctx.restore();
}

function drawPipe(pipe) {
  drawPipeSection(pipe.x, 0, pipe.topHeight, true);
  drawPipeSection(pipe.x, pipe.bottomY, PLAY_HEIGHT - pipe.bottomY, false);
}

function drawPipeSection(x, y, height, isTop) {
  ctx.fillStyle = '#26a641';
  ctx.fillRect(x, y, PIPE_WIDTH, height);

  ctx.fillStyle = '#37c955';
  ctx.fillRect(x + 8, y, 14, height);

  const capHeight = 28;
  const capY = isTop ? y + height - capHeight : y;
  ctx.fillStyle = '#168932';
  ctx.fillRect(x - 8, capY, PIPE_WIDTH + 16, capHeight);
  ctx.fillStyle = '#38d65b';
  ctx.fillRect(x - 1, capY + 5, 13, capHeight - 8);
}

function drawGround() {
  ctx.fillStyle = '#60c951';
  ctx.fillRect(0, PLAY_HEIGHT, WIDTH, GROUND_HEIGHT);

  ctx.fillStyle = '#3fa63d';
  ctx.fillRect(0, PLAY_HEIGHT, WIDTH, 12);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  for (let x = -32; x < WIDTH + 32; x += 32) {
    ctx.fillRect(x - groundOffset, PLAY_HEIGHT + 24, 18, 6);
    ctx.fillRect(x + 10 - groundOffset, PLAY_HEIGHT + 56, 14, 5);
  }
}

function drawBird() {
  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate(bird.rotation);

  ctx.fillStyle = '#ffd83d';
  ctx.beginPath();
  ctx.arc(0, 0, bird.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f5b82e';
  ctx.beginPath();
  ctx.ellipse(-8, 6, 13, 8, -0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(7, -7, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1d2b34';
  ctx.beginPath();
  ctx.arc(9, -7, 2.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ff8f24';
  ctx.beginPath();
  ctx.moveTo(17, -1);
  ctx.lineTo(32, 5);
  ctx.lineTo(17, 11);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function handlePlayerAction(event) {
  event.preventDefault();

  if (gameState === 'ready') {
    startGame();
  } else if (gameState === 'playing') {
    flap();
  }
}

restartButton.addEventListener('click', (event) => {
  event.stopPropagation();
  if (gameState === 'gameover') {
    restartGame();
  } else {
    startGame();
  }
});

canvas.addEventListener('pointerdown', handlePlayerAction);
overlay.addEventListener('pointerdown', (event) => {
  if (event.target === restartButton) {
    return;
  }

  if (gameState === 'ready') {
    handlePlayerAction(event);
  } else if (gameState === 'gameover') {
    event.preventDefault();
    restartGame();
  }
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space') {
    handlePlayerAction(event);
  }

  if (event.code === 'Enter' && gameState === 'gameover') {
    restartGame();
  }
});

resetGame();
