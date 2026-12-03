const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const player = {
    x: 50,
    y: 50,
    width: 30,
    height: 30,
    color: "blue",
    speed: 5
};

// Obstacles code inga add pannanum
const obstacles = [
    { x: 180, y: 120, width: 100, height: 40 },
    { x: 350, y: 250, width: 60, height: 120 },
    { x: 550, y: 100, width: 120, height: 50 }
];

// Keyboard controls
const keys = {};

document.addEventListener("keydown", function(event) {
    keys[event.key.toLowerCase()] = true;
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

// Move player
function movePlayer() {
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

    // Calculate next position
    let nextX = player.x + dx * player.speed;
    let nextY = player.y + dy * player.speed;

    // Keep player inside canvas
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

    // Move only if no obstacle collision
    if (!isColliding(nextX, nextY)) {
        player.x = nextX;
        player.y = nextY;
    }
}

// Draw game screen
function drawGame() {
    // Draw game background
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Draw game grid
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

    drawObstacles();
    const equationTerminal = {
    x: 650,
    y: 350,
    width: 50,
    height: 50,
    color: "#facc15"
};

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

// Draw game screen
function drawGame() {
    // Background
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Existing grid code inga irukkanum

    drawObstacles();

    // Draw equation terminal
    drawEquationTerminal();

    // Move and draw player
    movePlayer();
    drawPlayer();

    requestAnimationFrame(drawGame);
}

// Start the game
drawGame();

    movePlayer();
    drawPlayer();

    requestAnimationFrame(drawGame);
}

// Start the game
drawGame();