const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const timerElement = document.getElementById("timer");
const livesElement = document.getElementById("lives");
const levelElement = document.getElementById("level");
const scoreElement = document.getElementById("score");

const answerInput = document.getElementById("answerInput");
const submitBtn = document.getElementById("submitBtn");
const restartBtn = document.getElementById("restartBtn");
const messageElement = document.getElementById("message");

const player = {
    x: 50,
    y: 50,
    width: 30,
    height: 30,
    color: "deepskyblue",
    speed: 4
};

let timeLeft = 60;
let lives = 3;
let score = 0;
let currentLevel = 1;

let gameOver = false;
let gameWon = false;
let exitUnlocked = false;
let answerCorrect = false;

let timerInterval;

let keys = {};

let correctAnswer = 5;

let equationTerminal = {
    x: 600,
    y: 300,
    width: 50,
    height: 50
};

let exitDoor = {
    x: canvas.width - 70,
    y: 50,
    width: 40,
    height: 60
};

let obstacles = [
    { x: 200, y: 100, width: 40, height: 100 },
    { x: 350, y: 250, width: 100, height: 40 },
    { x: 500, y: 100, width: 40, height: 120 }
];
let wasteItems = [
    { x: 150, y: 50, width: 20, height: 20 },
    { x: 300, y: 180, width: 20, height: 20 },
    { x: 550, y: 250, width: 20, height: 20 }
];

function drawBackground() {
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#334155";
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

function drawPlayer() {
    ctx.fillStyle = player.color;
    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.strokeRect(
        player.x,
        player.y,
        player.width,
        player.height
    );
}

function drawObstacles() {
    ctx.fillStyle = "gray";

    for (let obstacle of obstacles) {
        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );
    }
}
function drawWaste() {
    ctx.fillStyle = "orange";

    for (let waste of wasteItems) {
        ctx.fillRect(
            waste.x,
            waste.y,
            waste.width,
            waste.height
        );
    }
}

function drawEquationTerminal() {
    ctx.fillStyle = "yellow";
    ctx.fillRect(
        equationTerminal.x,
        equationTerminal.y,
        equationTerminal.width,
        equationTerminal.height
    );

    ctx.fillStyle = "black";
    ctx.font = "20px Arial";
    ctx.fillText(
        "?",
        equationTerminal.x + 17,
        equationTerminal.y + 32
    );
}

function drawExitDoor() {
    if (exitUnlocked) {
        ctx.fillStyle = "green";
    } else {
        ctx.fillStyle = "red";
    }

    ctx.fillRect(
        exitDoor.x,
        exitDoor.y,
        exitDoor.width,
        exitDoor.height
    );

    ctx.fillStyle = "white";
    ctx.font = "14px Arial";
    ctx.fillText(
        "EXIT",
        exitDoor.x - 2,
        exitDoor.y - 8
    );
}

function isColliding(a, b) {
    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

function movePlayer() {
    let oldX = player.x;
    let oldY = player.y;

    let moveX = 0;
    let moveY = 0;

    if (keys["ArrowUp"] || keys["w"] || keys["W"]) {
        moveY = -1;
    }

    if (keys["ArrowDown"] || keys["s"] || keys["S"]) {
        moveY = 1;
    }

    if (keys["ArrowLeft"] || keys["a"] || keys["A"]) {
        moveX = -1;
    }

    if (keys["ArrowRight"] || keys["d"] || keys["D"]) {
        moveX = 1;
    }

    if (moveX !== 0 && moveY !== 0) {
        moveX *= 0.707;
        moveY *= 0.707;
    }

    player.x += moveX * player.speed;
    player.y += moveY * player.speed;

    // Canvas boundary
    if (player.x < 0) {
        player.x = 0;
    }

    if (player.y < 0) {
        player.y = 0;
    }

    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }

    if (player.y + player.height > canvas.height) {
        player.y = canvas.height - player.height;
    }

    // Obstacle collision
    for (let obstacle of obstacles) {
        if (isColliding(player, obstacle)) {
            player.x = oldX;
            player.y = oldY;
            break;
        }
    }

    // Terminal touch message
    if (isColliding(player, equationTerminal)) {
        messageElement.textContent =
            "Enter the answer to unlock the exit!";
    }

    // Exit collision
    if (isColliding(player, exitDoor) && exitUnlocked) {
        if (currentLevel === 1) {
            startLevel2();
        } else {
            winGame();
        }
    }
}
function collectWaste() {
    for (let i = wasteItems.length - 1; i >= 0; i--) {
        if (isColliding(player, wasteItems[i])) {
            wasteItems.splice(i, 1);

            score += 10;
            scoreElement.textContent = score;

            messageElement.textContent = "Waste collected! +10 points";
        }
    }
}

function startLevel2() {
    currentLevel = 2;
    levelElement.textContent = currentLevel;

    exitUnlocked = false;
    answerCorrect = false;

    correctAnswer = 12;

    player.x = 50;
    player.y = 50;

    equationTerminal.x = 500;
    equationTerminal.y = 300;

    exitDoor.x = canvas.width - 70;
    exitDoor.y = 50;

    obstacles = [
        { x: 150, y: 150, width: 40, height: 150 },
        { x: 300, y: 80, width: 100, height: 40 },
        { x: 450, y: 200, width: 40, height: 150 },
        { x: 550, y: 100, width: 40, height: 100 }
    ];

    timeLeft = 60;
    timerElement.textContent = timeLeft;

    clearInterval(timerInterval);
    startTimer();

    messageElement.textContent =
        "Level 2! Solve 6 + 6 = ?";
}

function winGame() {
    gameWon = true;
    gameOver = true;

    score += 200;
    scoreElement.textContent = score;

    messageElement.textContent =
        "You Win! All levels completed!";
}

function startTimer() {
    timerInterval = setInterval(function () {
        if (gameOver) {
            clearInterval(timerInterval);
            return;
        }

        timeLeft--;
        timerElement.textContent = timeLeft;

        if (timeLeft <= 0) {
            endGame("Time's up! Game Over!");
        }
    }, 1000);
}

function endGame(text) {
    gameOver = true;
    clearInterval(timerInterval);
    messageElement.textContent = text;
}

function drawGame() {
    drawBackground();
    drawObstacles();
    drawWaste();
    drawEquationTerminal();
    drawExitDoor();

    if (!gameOver) {
        movePlayer();
        collectWaste();
    }

    drawPlayer();

    if (gameOver) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "white";
        ctx.font = "30px Arial";
        ctx.textAlign = "center";

        if (gameWon) {
            ctx.fillText(
                "YOU WIN!",
                canvas.width / 2,
                canvas.height / 2
            );
        } else {
            ctx.fillText(
                "GAME OVER",
                canvas.width / 2,
                canvas.height / 2
            );
        }

        ctx.textAlign = "left";
    }

    requestAnimationFrame(drawGame);
}

document.addEventListener("keydown", function (event) {
    keys[event.key] = true;

    if (
        event.key === "ArrowUp" ||
        event.key === "ArrowDown" ||
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight" ||
        event.key === " "
    ) {
        event.preventDefault();
    }
});

document.addEventListener("keyup", function (event) {
    keys[event.key] = false;
});

submitBtn.addEventListener("click", function () {
    if (gameOver) {
        return;
    }

    let answer = Number(answerInput.value);

    if (answer === correctAnswer) {
        answerCorrect = true;
        exitUnlocked = true;

        score += 100;
        scoreElement.textContent = score;

        messageElement.textContent =
            "Correct answer! Exit is unlocked!";
    } else {
        lives--;
        livesElement.textContent = lives;

        messageElement.textContent =
            "Wrong answer! Try again.";

        if (lives <= 0) {
            endGame("No lives left! Game Over!");
        }
    }

    answerInput.value = "";
});

restartBtn.addEventListener("click", function () {
    clearInterval(timerInterval);

    timeLeft = 60;
    lives = 3;
    score = 0;
    currentLevel = 1;

    gameOver = false;
    gameWon = false;
    exitUnlocked = false;
    answerCorrect = false;

    correctAnswer = 5;

    player.x = 50;
    player.y = 50;

    equationTerminal.x = 600;
    equationTerminal.y = 300;

    exitDoor.x = canvas.width - 70;
    exitDoor.y = 50;

    obstacles = [
        { x: 200, y: 100, width: 40, height: 100 },
        { x: 350, y: 250, width: 100, height: 40 },
        { x: 500, y: 100, width: 40, height: 120 }
    ];
    wasteItems = [
    { x: 150, y: 50, width: 20, height: 20 },
    { x: 300, y: 180, width: 20, height: 20 },
    { x: 550, y: 250, width: 20, height: 20 }
];

    timerElement.textContent = timeLeft;
    livesElement.textContent = lives;
    scoreElement.textContent = score;
    levelElement.textContent = currentLevel;

    messageElement.textContent = "Game restarted!";

    startTimer();
});

startTimer();
drawGame();