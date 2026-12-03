const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const timerElement = document.getElementById("timer");
const livesElement = document.getElementById("lives");
const levelElement = document.getElementById("level");
const scoreElement = document.getElementById("score");
const wasteCountElement = document.getElementById("wasteCount");

const answerInput = document.getElementById("answerInput");
const submitBtn = document.getElementById("submitBtn");
const restartBtn = document.getElementById("restartBtn");
const messageElement = document.getElementById("message");

const player = {
    x: 40,
    y: 40,
    width: 28,
    height: 28,
    speed: 3.5,
    color: "blue"
};

let level = 1;
let score = 0;
let lives = 3;
let timeLeft = 60;
let wasteCount = 0;

let gameRunning = true;
let gameWon = false;
let gameOver = false;
let terminalUnlocked = false;

const keys = {};

const levels = {
    1: {
        question: "2 + 3",
        answer: 5,
        playerStart: { x: 40, y: 40 },
        terminal: { x: 580, y: 50, width: 70, height: 50 },
        exit: { x: 620, y: 370, width: 45, height: 45 },
        obstacles: [
            { x: 150, y: 80, width: 35, height: 120 },
            { x: 280, y: 200, width: 120, height: 30 },
            { x: 450, y: 100, width: 30, height: 130 }
        ],
        energyCells: [
            { x: 120, y: 300, collected: false },
            { x: 350, y: 100, collected: false },
            { x: 500, y: 300, collected: false }
        ]
    },

    2: {
        question: "6 + 6",
        answer: 12,
        playerStart: { x: 40, y: 40 },
        terminal: { x: 580, y: 50, width: 70, height: 50 },
        exit: { x: 620, y: 370, width: 45, height: 45 },
        obstacles: [
            { x: 120, y: 100, width: 30, height: 150 },
            { x: 250, y: 50, width: 100, height: 30 },
            { x: 400, y: 200, width: 30, height: 150 },
            { x: 500, y: 100, width: 100, height: 30 }
        ],
        energyCells: [
            { x: 180, y: 320, collected: false },
            { x: 350, y: 150, collected: false },
            { x: 520, y: 320, collected: false }
        ]
    }
};

let currentLevel = levels[level];
function isColliding(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

// Keyboard controls
document.addEventListener("keydown", function (event) {
    keys[event.key.toLowerCase()] = true;

    if (
        event.key === "ArrowUp" ||
        event.key === "ArrowDown" ||
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight"
    ) {
        event.preventDefault();
    }
});

document.addEventListener("keyup", function (event) {
    keys[event.key.toLowerCase()] = false;
});

// Move player and prevent obstacle collision
function movePlayer() {
    if (!gameRunning) return;

    let dx = 0;
    let dy = 0;

    if (keys["arrowleft"] || keys["a"]) {
        dx = -1;
    }

    if (keys["arrowright"] || keys["d"]) {
        dx = 1;
    }

    if (keys["arrowup"] || keys["w"]) {
        dy = -1;
    }

    if (keys["arrowdown"] || keys["s"]) {
        dy = 1;
    }

    // Normalize diagonal movement
    if (dx !== 0 && dy !== 0) {
        dx *= Math.SQRT1_2;
        dy *= Math.SQRT1_2;
    }

    dx *= player.speed;
    dy *= player.speed;

    // Move horizontally first
    player.x += dx;

    // Canvas boundary
    if (player.x < 0) {
        player.x = 0;
    }

    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }

    // Obstacle collision horizontally
    for (const obstacle of currentLevel.obstacles) {
        if (isColliding(player, obstacle)) {
            player.x -= dx;
            break;
        }
    }

    // Move vertically
    player.y += dy;

    // Canvas boundary
    if (player.y < 0) {
        player.y = 0;
    }

    if (player.y + player.height > canvas.height) {
        player.y = canvas.height - player.height;
    }

    // Obstacle collision vertically
    for (const obstacle of currentLevel.obstacles) {
        if (isColliding(player, obstacle)) {
            player.y -= dy;
            break;
        }
    }
}

// Collect energy cells
function collectEnergyCells() {
    for (const cell of currentLevel.energyCells) {
        if (cell.collected) continue;

        const cellBox = {
            x: cell.x,
            y: cell.y,
            width: 20,
            height: 20
        };

        if (isColliding(player, cellBox)) {
            cell.collected = true;
            wasteCount++;
            score += 10;

            updateHUD();
            messageElement.textContent = "Energy cell collected! +10 points";
        }
    }
}
function drawBackground() {
    ctx.fillStyle = "#071d35";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid lines
    ctx.strokeStyle = "#123653";
    ctx.lineWidth = 1;

    for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    for (let y = 0; y < canvas.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

function drawObstacles() {
    for (const obstacle of currentLevel.obstacles) {
        ctx.fillStyle = "#64748b";
        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );

        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.strokeRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );
    }
}

function drawEnergyCells() {
    for (const cell of currentLevel.energyCells) {
        if (cell.collected) continue;

        ctx.fillStyle = "#facc15";
        ctx.fillRect(cell.x, cell.y, 20, 20);

        ctx.strokeStyle = "#fff7ae";
        ctx.lineWidth = 2;
        ctx.strokeRect(cell.x, cell.y, 20, 20);

        ctx.fillStyle = "#713f12";
        ctx.font = "bold 15px Arial";
        ctx.fillText("E", cell.x + 5, cell.y + 15);
    }
}

function drawTerminal() {
    const terminal = currentLevel.terminal;

    ctx.fillStyle = terminalUnlocked ? "#16a34a" : "#dc2626";
    ctx.fillRect(
        terminal.x,
        terminal.y,
        terminal.width,
        terminal.height
    );

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(
        terminal.x,
        terminal.y,
        terminal.width,
        terminal.height
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 14px Arial";
    ctx.fillText("TERMINAL", terminal.x - 5, terminal.y - 8);
}

function drawExit() {
    const exit = currentLevel.exit;

    ctx.fillStyle = terminalUnlocked ? "#22c55e" : "#991b1b";
    ctx.fillRect(
        exit.x,
        exit.y,
        exit.width,
        exit.height
    );

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(
        exit.x,
        exit.y,
        exit.width,
        exit.height
    );

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 12px Arial";
    ctx.fillText(
        terminalUnlocked ? "OPEN" : "LOCK",
        exit.x + 5,
        exit.y + 25
    );
}

function drawPlayer() {
    // Blue player
    ctx.fillStyle = player.color;
    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    // Player outline
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(
        player.x,
        player.y,
        player.width,
        player.height
    );
}

function drawGame() {
    drawBackground();
    drawObstacles();
    drawEnergyCells();
    drawTerminal();
    drawExit();

    // Draw player last so the player stays visible
    drawPlayer();
}

function updateHUD() {
    timerElement.textContent = timeLeft;
    livesElement.textContent = lives;
    levelElement.textContent = level;
    scoreElement.textContent = score;
    wasteCountElement.textContent = wasteCount;
}
function isPlayerNearTerminal() {
    const terminal = currentLevel.terminal;

    const playerCenterX = player.x + player.width / 2;
    const playerCenterY = player.y + player.height / 2;

    const terminalCenterX = terminal.x + terminal.width / 2;
    const terminalCenterY = terminal.y + terminal.height / 2;

    const distanceX = playerCenterX - terminalCenterX;
    const distanceY = playerCenterY - terminalCenterY;

    const distance = Math.sqrt(
        distanceX * distanceX + distanceY * distanceY
    );

    return distance < 90;
}

function checkTerminalProximity() {
    if (!gameRunning || terminalUnlocked) return;

    if (isPlayerNearTerminal()) {
        const collectedCount = currentLevel.energyCells.filter(
            cell => cell.collected
        ).length;

        if (collectedCount < currentLevel.energyCells.length) {
            messageElement.textContent =
                "Collect all energy cells before solving!";
        } else {
            messageElement.textContent =
                "Equation: " + currentLevel.question +
                " = ? Enter your answer!";
        }
    }
}

submitBtn.addEventListener("click", function () {
    if (!gameRunning) return;

    if (terminalUnlocked) {
        messageElement.textContent = "Terminal already unlocked!";
        return;
    }

    if (!isPlayerNearTerminal()) {
        messageElement.textContent =
            "Move near the terminal to answer!";
        return;
    }

    const collectedCount = currentLevel.energyCells.filter(
        cell => cell.collected
    ).length;

    if (collectedCount < currentLevel.energyCells.length) {
        messageElement.textContent =
            "Collect all energy cells first!";
        return;
    }

    const userAnswer = answerInput.value.trim();

    if (userAnswer === "") {
        messageElement.textContent = "Enter your answer!";
        return;
    }

    if (Number(userAnswer) === currentLevel.answer) {
        terminalUnlocked = true;
        score += 50;

        messageElement.textContent =
            "Correct answer! Exit unlocked!";

        updateHUD();
        answerInput.value = "";
    } else {
        lives--;

        messageElement.textContent =
            "Wrong answer! You lost 1 life.";

        updateHUD();
        answerInput.value = "";

        if (lives <= 0) {
            endGame(false);
        }
    }
});

// Press Enter to submit the answer
answerInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        submitBtn.click();
    }
});
let timerInterval;

function checkExit() {
    if (!gameRunning) return;

    const exit = currentLevel.exit;

    if (isColliding(player, exit)) {
        if (!terminalUnlocked) {
            messageElement.textContent =
                "Solve the equation to unlock the exit!";
            return;
        }

        if (level === 1) {
            // Move to Level 2
            level = 2;
            currentLevel = levels[level];

            player.x = currentLevel.playerStart.x;
            player.y = currentLevel.playerStart.y;

            terminalUnlocked = false;

            messageElement.textContent =
                "Level 2! Collect energy cells and solve the equation.";

            updateHUD();
        } else {
            // Level 2 completed
            score += 100;
            updateHUD();
            endGame(true);
        }
    }
}

function endGame(won) {
    gameRunning = false;

    if (won) {
        gameWon = true;
        gameOver = false;
        messageElement.textContent =
            "You escaped! You won Equation Escape!";
    } else {
        gameOver = true;
        gameWon = false;
        messageElement.textContent =
            "Game Over! Press Restart to play again.";
    }
}

function startTimer() {
    clearInterval(timerInterval);

    timerInterval = setInterval(function () {
        if (!gameRunning) return;

        timeLeft--;

        updateHUD();

        if (timeLeft <= 0) {
            timeLeft = 0;
            updateHUD();
            endGame(false);
        }
    }, 1000);
}

function resetGame() {
    level = 1;
    score = 0;
    lives = 3;
    timeLeft = 60;
    wasteCount = 0;

    gameRunning = true;
    gameWon = false;
    gameOver = false;
    terminalUnlocked = false;

    currentLevel = levels[level];

    player.x = currentLevel.playerStart.x;
    player.y = currentLevel.playerStart.y;

    // Reset collected energy cells
    for (const levelData of Object.values(levels)) {
        for (const cell of levelData.energyCells) {
            cell.collected = false;
        }
    }

    answerInput.value = "";
    messageElement.textContent =
        "Collect all energy cells and solve the equation!";

    updateHUD();
    startTimer();
}

restartBtn.addEventListener("click", function () {
    resetGame();
});

function gameLoop() {
    if (gameRunning) {
        movePlayer();
        collectEnergyCells();
        checkTerminalProximity();
        checkExit();
    }

    drawGame();

    if (gameOver || gameWon) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = gameWon ? "#22c55e" : "#ef4444";
        ctx.font = "bold 36px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            gameWon ? "YOU WIN!" : "GAME OVER",
            canvas.width / 2,
            canvas.height / 2
        );

        ctx.font = "20px Arial";
        ctx.fillStyle = "#ffffff";
        ctx.fillText(
            "Press Restart to play again",
            canvas.width / 2,
            canvas.height / 2 + 45
        );

        ctx.textAlign = "left";
    }

    requestAnimationFrame(gameLoop);
}

// Start the game
updateHUD();
startTimer();
gameLoop();