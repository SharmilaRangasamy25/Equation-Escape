const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const timerElement = document.getElementById("timer");
const livesElement = document.getElementById("lives");
const answerInput = document.getElementById("answerInput");
const submitBtn = document.getElementById("submitBtn");
const message = document.getElementById("message");
const scoreDisplay = document.getElementById("score");
const restartBtn = document.getElementById("restartBtn");

// Game variables
let timeLeft = 60;
let timerInterval;

let gameOver = false;
let answerCorrect = false;
let exitUnlocked = false;
let gameWon = false;

let lives = 3;
let score = 0;

const correctAnswer = 5;
let currentLevel=1;
let level2Started=false;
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
    { x: 500, y: 140, width: 100, height: 50 }
];

// Equation terminal
const equationTerminal = {
    x: 650,
    y: 350,
    width: 50,
    height: 50,
    color: "#facc15"
};

// Exit door
const exitDoor = {
    x: canvas.width - 70,
    y: 50,
    width: 40,
    height: 60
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

// Check obstacle collision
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

// Check terminal proximity
function isNearTerminal() {
    return (
        player.x < equationTerminal.x + equationTerminal.width &&
        player.x + player.width > equationTerminal.x &&
        player.y < equationTerminal.y + equationTerminal.height &&
        player.y + player.height > equationTerminal.y
    );
}

// Draw equation terminal
function drawEquationTerminal() {
    const nearTerminal = isNearTerminal();

    ctx.shadowBlur = nearTerminal ? 25 : 8;
    ctx.shadowColor = "#facc15";

    ctx.fillStyle = equationTerminal.color;

    ctx.fillRect(
        equationTerminal.x,
        equationTerminal.y,
        equationTerminal.width,
        equationTerminal.height
    );

    ctx.shadowBlur = 0;

    ctx.fillStyle = "black";
    ctx.font = "bold 25px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "?",
        equationTerminal.x + equationTerminal.width / 2,
        equationTerminal.y + 33
    );

    ctx.textAlign = "left";
}

// Draw exit door
function drawExitDoor() {
    ctx.fillStyle = exitUnlocked ? "green" : "red";

    ctx.fillRect(
        exitDoor.x,
        exitDoor.y,
        exitDoor.width,
        exitDoor.height
    );

    ctx.fillStyle = "white";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "EXIT",
        exitDoor.x + exitDoor.width / 2,
        exitDoor.y - 10
    );

    ctx.textAlign = "left";

    // Door handle
    ctx.fillStyle = "yellow";

    ctx.fillRect(
        exitDoor.x + exitDoor.width - 10,
        exitDoor.y + 30,
        5,
        5
    );
}

// Check if player reached exit
function checkExitCollision() {
    return (
        player.x < exitDoor.x + exitDoor.width &&
        player.x + player.width > exitDoor.x &&
        player.y < exitDoor.y + exitDoor.height &&
        player.y + player.height > exitDoor.y
    );
}

// Move player
function movePlayer() {
    if (gameOver || gameWon) {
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
    nextX = Math.max(
        0,
        Math.min(nextX, canvas.width - player.width)
    );

    nextY = Math.max(
        0,
        Math.min(nextY, canvas.height - player.height)
    );

    // Obstacle collision
    if (isColliding(nextX, nextY)) {
        if (dx !== 0 || dy !== 0) {
            lives--;

            livesElement.textContent = lives;

            message.textContent = "You hit an obstacle!";
            message.style.color = "red";

            player.x = 50;
            player.y = 50;

            // Stop movement keys
            for (let key in keys) {
                keys[key] = false;
            }

            if (lives <= 0) {
                gameOver = true;
                clearInterval(timerInterval);

                message.textContent = "Game Over! No lives left";
            }
        }

        return;
    }

    player.x = nextX;
    player.y = nextY;

    // Terminal message
    if (isNearTerminal() && !answerCorrect) {
        message.textContent = "Terminal reached! Enter your answer.";
        message.style.color = "yellow";
    }

    // Exit door
    if (exitUnlocked && checkExitCollision()) {
        gameWon = true;
        clearInterval(timerInterval);

        score = 100;
        scoreDisplay.textContent = score;

        message.textContent = "You escaped successfully!";
        message.style.color = "lime";
    }
}

// Draw background and grid
function drawBackground() {
    ctx.fillStyle = "#0f172a";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.strokeStyle = "#334155";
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

// Start timer
function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(function() {
        if (gameOver || gameWon) {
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

// Draw game
function drawGame() {
    drawBackground();

    drawObstacles();
    drawEquationTerminal();
    drawExitDoor();

    movePlayer();
    drawPlayer();

    // Game over screen
    if (gameOver) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        ctx.fillStyle = "red";
        ctx.font = "bold 40px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "GAME OVER",
            canvas.width / 2,
            canvas.height / 2
        );

        ctx.textAlign = "left";
    }

    // Win screen
    if (gameWon) {
        ctx.fillStyle = "rgba(0, 100, 0, 0.7)";
        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        ctx.fillStyle = "lime";
        ctx.font = "bold 40px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            "YOU WIN!",
            canvas.width / 2,
            canvas.height / 2
        );

        ctx.textAlign = "left";
    }

    requestAnimationFrame(drawGame);
}

// Submit answer
submitBtn.addEventListener("click", function() {
    if (gameOver || gameWon || answerCorrect) {
        return;
    }

    if (answerInput.value.trim() === "") {
        message.textContent = "Please enter your answer!";
        message.style.color = "white";
        return;
    }

    if (!isNearTerminal()) {
        message.textContent = "Move near the yellow terminal first!";
        message.style.color = "yellow";
        return;
    }

    const userAnswer = Number(answerInput.value);

    if (userAnswer === correctAnswer) {
        answerCorrect = true;
        exitUnlocked = true;

        message.textContent = "Exit door unlocked! Reach the green door!";
        message.style.color = "lime";
    } else {
        message.textContent = "Wrong answer! Try again.";
        message.style.color = "red";
    }
});

// Restart game
restartBtn.addEventListener("click", function() {
    lives = 3;
    livesElement.textContent = lives;

    timeLeft = 60;
    timerElement.textContent = timeLeft;

    gameOver = false;
    answerCorrect = false;
    exitUnlocked = false;
    gameWon = false;

    score = 0;
    scoreDisplay.textContent = score;

    clearInterval(timerInterval);

    player.x = 50;
    player.y = 50;

    answerInput.value = "";

    message.textContent = "Solve the equation and escape!";
    message.style.color = "white";

    // Reset keyboard
    for (let key in keys) {
        keys[key] = false;
    }

    startTimer();
});

// Start game
timerElement.textContent = timeLeft;
livesElement.textContent = lives;
scoreDisplay.textContent = score;

startTimer();
drawGame();