const timerElement = document.getElementById("timer");

let timeLeft = 60;
let timerInterval;
let gameOver = false;
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");


let lives = 3;

const livesElement = document.getElementById("lives");

// Player
const player = {
    x: 50,
    y: 50,
    width: 30,
    height: 30,
    color: "blue",
    speed: 5
};

// Obstacles
const obstacles = [
    { x: 180, y: 120, width: 100, height: 40 },
    { x: 350, y: 250, width: 60, height: 120 },
    { x: 550, y: 100, width: 120, height: 50 }
];

// Equation terminal
const equationTerminal = {
    x: 650,
    y: 350,
    width: 50,
    height: 50,
    color: "#facc15"
};

// Keyboard controls
const keys = {};

document.addEventListener("keydown", function(event) {
    keys[event.key.toLowerCase()] = true;

    if (event.key.startsWith("Arrow")) {
        event.preventDefault();
    }
});

document.addEventListener("keyup", function(event) {
    keys[event.key.toLowerCase()] = false;
});

// Draw player
function drawPlayer() {
    ctx.fillStyle = player.color;

    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );
}

// Draw obstacles
function drawObstacles() {
    ctx.fillStyle = "#64748b";

    for (let obstacle of obstacles) {
        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );
    }
}

// Check collision with obstacles
function isColliding(x, y) {
    for (let obstacle of obstacles) {
        if (
            x < obstacle.x + obstacle.width &&
            x + player.width > obstacle.x &&
            y < obstacle.y + obstacle.height &&
            y + player.height > obstacle.y
        ) {
            return true;
        }
    }

    return false;
}

// Draw equation terminal
function drawEquationTerminal() {
    ctx.fillStyle = equationTerminal.color;

    ctx.fillRect(
        equationTerminal.x,
        equationTerminal.y,
        equationTerminal.width,
        equationTerminal.height
    );

    ctx.fillStyle = "#000000";
    ctx.font = "20px Arial";

    ctx.fillText(
        "?",
        equationTerminal.x + 17,
        equationTerminal.y + 32
    );
}

// Move player
function movePlayer() {
    if (gameOver || answerCorrect) {
        return;
    }
    let dx = 0;
    let dy = 0;

    if (keys["arrowup"] || keys["w"]) {
        dy -= 1;
    }

    if (keys["arrowdown"] || keys["s"]) {
        dy += 1;
    }

    if (keys["arrowleft"] || keys["a"]) {
        dx -= 1;
    }

    if (keys["arrowright"] || keys["d"]) {
        dx += 1;
    }

    // Normalize diagonal movement
    if (dx !== 0 && dy !== 0) {
        dx *= 0.7071;
        dy *= 0.7071;
    }

    let nextX = player.x + dx * player.speed;
    let nextY = player.y + dy * player.speed;

    // Canvas boundaries
    if (nextX < 0) {
        nextX = 0;
    }

    if (nextY < 0) {
        nextY = 0;
    }

    if (nextX + player.width > canvas.width) {
        nextX = canvas.width - player.width;
    }

    if (nextY + player.height > canvas.height) {
        nextY = canvas.height - player.height;
    }

    // Move if no obstacle collision
    if (!isColliding(nextX, nextY)) {
        if (isColliding()) {
            lives--;

livesElement.textContent = lives;

if (lives <= 0) {
    gameOver = true;
    clearInterval(timerInterval);

    message.textContent = "Game Over! No lives left";
    message.style.color = "red";
}
        player.x = nextX;
        player.y = nextY;
    }
}

// Draw game background and grid
function drawBackground() {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;

    // Vertical grid lines
    for (let x = 0; x <= canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    // Horizontal grid lines
    for (let y = 0; y <= canvas.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(function () {
        if (gameOver || answerCorrect) {
            clearInterval(timerInterval);
            return;
        }

        timeLeft--;

        timerElement.textContent = timeLeft;

        if (timeLeft <= 0) {
            timeLeft = 0;
            timerElement.textContent = 0;

            gameOver = true;

            message.textContent = "Time's up! Game Over";
            message.style.color = "red";

            clearInterval(timerInterval);
        }
    }, 1000);
}
// Game loop
function drawGame() {
    drawBackground();
    drawObstacles();
    drawEquationTerminal();

    movePlayer();
    drawPlayer();

    if (gameOver) {
    ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "red";
    ctx.font = "bold 40px Arial";
    ctx.textAlign = "center";

    ctx.fillText("GAME OVER", canvas.width / 2, canvas.height / 2);
}
    requestAnimationFrame(drawGame);
}

// Answer validation
const answerInput = document.getElementById("answerInput");
const submitBtn = document.getElementById("submitBtn");
const message = document.getElementById("message");
const scoreDisplay = document.getElementById("score");

const correctAnswer = 5;
let answerCorrect = false;

submitBtn.addEventListener("click", function() {
    const userAnswer = Number(answerInput.value);

    if (answerInput.value.trim() === "") {
        message.textContent = "Please enter your answer!";
        message.style.color = "white";
    } else if (userAnswer === correctAnswer) {
        gameOver=true;
        clearInterval(timerInterval);
        message.textContent = "Correct answer! Exit unlocked!";
        message.style.color = "green";

        if (!answerCorrect) {
            scoreDisplay.textContent = "100";
            answerCorrect = true;
        }
    } else {
        message.textContent = "Wrong answer! Try again.";
        message.style.color = "red";
    }
});

// Restart game
const restartBtn = document.getElementById("restartBtn");

restartBtn.addEventListener("click", function() {
    lives = 3;
livesElement.textContent = lives;
    timeLeft = 60;
    timerElement.textContent = timeLeft;

    gameOver = false;
    answerCorrect = false;

    clearInterval(timerInterval);
    startTimer();
    player.x = 50;
    player.y = 50;

    answerInput.value = "";
    message.textContent = "Solve the equation and escape!";
    message.style.color = "white";

    scoreDisplay.textContent = "0";
    answerCorrect = false;
});

// Start game
startTimer();
drawGame();