// Canvas and Context setup
const gameBoard = document.getElementById('gameBoard');
const canvas = document.createElement('canvas');
canvas.width = 600;
canvas.height = 400;
gameBoard.appendChild(canvas);

const ctx = canvas.getContext('2d');

// Game variables
const PADDLE_WIDTH = 10;
const PADDLE_HEIGHT = 80;
const BALL_SIZE = 8;
const BALL_SPEED = 5;
const PADDLE_SPEED = 6;
const AI_SPEED = 4.5;

let gameRunning = false;
let gameStarted = false;

// Player paddle (left)
const player = {
    x: 10,
    y: canvas.height / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    dy: 0,
    score: 0
};

// Computer paddle (right)
const computer = {
    x: canvas.width - PADDLE_WIDTH - 10,
    y: canvas.height / 2 - PADDLE_HEIGHT / 2,
    width: PADDLE_WIDTH,
    height: PADDLE_HEIGHT,
    dy: 0,
    score: 0
};

// Ball
const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    width: BALL_SIZE,
    height: BALL_SIZE,
    dx: BALL_SPEED,
    dy: BALL_SPEED,
    speed: BALL_SPEED
};

// Keyboard input
const keys = {};

window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    
    // Start game with spacebar
    if (e.key === ' ') {
        e.preventDefault();
        if (!gameStarted) {
            gameStarted = true;
            gameRunning = true;
            resetBall();
        } else if (!gameRunning) {
            gameRunning = true;
        }
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Mouse control
document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    
    // Move paddle towards mouse position
    const paddle = player;
    const paddleCenter = paddle.y + paddle.height / 2;
    const distance = mouseY - paddleCenter;
    
    if (Math.abs(distance) > 5) {
        paddle.dy = distance > 0 ? PADDLE_SPEED : -PADDLE_SPEED;
    } else {
        paddle.dy = 0;
    }
});

// Update functions
function updatePlayerPaddle() {
    if (keys['ArrowUp']) {
        player.y -= PADDLE_SPEED;
    }
    if (keys['ArrowDown']) {
        player.y += PADDLE_SPEED;
    }
    
    // Add mouse dy if mouse was moved
    if (Math.abs(player.dy) > 0) {
        player.y += player.dy;
    }
    
    // Boundary collision for player paddle
    if (player.y < 0) player.y = 0;
    if (player.y + player.height > canvas.height) {
        player.y = canvas.height - player.height;
    }
}

function updateComputerPaddle() {
    const computerCenter = computer.y + computer.height / 2;
    const ballCenter = ball.y + ball.height / 2;
    
    // AI moves towards the ball
    if (computerCenter < ballCenter - 15) {
        computer.y += AI_SPEED;
    } else if (computerCenter > ballCenter + 15) {
        computer.y -= AI_SPEED;
    }
    
    // Boundary collision for computer paddle
    if (computer.y < 0) computer.y = 0;
    if (computer.y + computer.height > canvas.height) {
        computer.y = canvas.height - computer.height;
    }
}

function updateBall() {
    if (!gameRunning) return;
    
    ball.x += ball.dx;
    ball.y += ball.dy;
    
    // Top and bottom wall collision
    if (ball.y < 0 || ball.y + ball.height > canvas.height) {
        ball.dy = -ball.dy;
        ball.y = ball.y < 0 ? 0 : canvas.height - ball.height;
    }
    
    // Paddle collision - Player
    if (
        ball.x < player.x + player.width &&
        ball.y + ball.height > player.y &&
        ball.y < player.y + player.height
    ) {
        ball.dx = -ball.dx;
        ball.x = player.x + player.width;
        
        // Add spin based on where ball hits the paddle
        const hitPos = (ball.y + ball.height / 2 - (player.y + player.height / 2)) / (player.height / 2);
        ball.dy += hitPos * 3;
        
        // Increase ball speed slightly
        ball.speed = Math.min(ball.speed + 0.3, 8);
        ball.dx = -ball.dx > 0 ? ball.speed : -ball.speed;
    }
    
    // Paddle collision - Computer
    if (
        ball.x + ball.width > computer.x &&
        ball.y + ball.height > computer.y &&
        ball.y < computer.y + computer.height
    ) {
        ball.dx = -ball.dx;
        ball.x = computer.x - ball.width;
        
        // Add spin based on where ball hits the paddle
        const hitPos = (ball.y + ball.height / 2 - (computer.y + computer.height / 2)) / (computer.height / 2);
        ball.dy += hitPos * 3;
        
        // Increase ball speed slightly
        ball.speed = Math.min(ball.speed + 0.3, 8);
        ball.dx = ball.dx > 0 ? ball.speed : -ball.speed;
    }
    
    // Scoring
    if (ball.x < 0) {
        computer.score++;
        resetBall();
        updateScore();
    }
    if (ball.x > canvas.width) {
        player.score++;
        resetBall();
        updateScore();
    }
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.speed = BALL_SPEED;
    ball.dx = BALL_SPEED * (Math.random() > 0.5 ? 1 : -1);
    ball.dy = BALL_SPEED * (Math.random() - 0.5) * 2;
}

function updateScore() {
    document.getElementById('playerScore').textContent = player.score;
    document.getElementById('computerScore').textContent = computer.score;
}

// Draw functions
function drawRect(x, y, width, height, color = '#00ff88') {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
}

function drawCircle(x, y, radius, color = '#00ff88') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x + radius, y + radius, radius, 0, Math.PI * 2);
    ctx.fill();
}

function drawCenterLine() {
    ctx.strokeStyle = '#00ff88';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawGame() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw center line
    drawCenterLine();
    
    // Draw paddles
    drawRect(player.x, player.y, player.width, player.height);
    drawRect(computer.x, computer.y, computer.width, computer.height);
    
    // Draw ball
    drawCircle(ball.x, ball.y, ball.width / 2);
    
    // Draw start message
    if (!gameStarted) {
        ctx.fillStyle = '#00ff88';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0, 255, 136, 0.5)';
        ctx.shadowBlur = 10;
        ctx.fillText('Press SPACE to Start', canvas.width / 2, canvas.height / 2 - 30);
        ctx.font = '14px Arial';
        ctx.fillText('Use Arrow Keys or Mouse to Move', canvas.width / 2, canvas.height / 2 + 20);
        ctx.shadowColor = 'transparent';
    } else if (!gameRunning) {
        ctx.fillStyle = '#00ff88';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(0, 255, 136, 0.5)';
        ctx.shadowBlur = 10;
        ctx.fillText('Press SPACE to Resume', canvas.width / 2, canvas.height / 2);
        ctx.shadowColor = 'transparent';
    }
}

// Game loop
function gameLoop() {
    if (gameStarted) {
        updatePlayerPaddle();
        updateComputerPaddle();
        updateBall();
    }
    
    drawGame();
    requestAnimationFrame(gameLoop);
}

// Start the game loop
gameLoop();