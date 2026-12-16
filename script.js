const game = document.getElementById("game");
const player = document.getElementById("player");
const scoreId = document.getElementById("score");

let playerX = window.innerWidth / 2;
let score = 0;
let lives = 3;

game.addEventListener("touchmove", (event) => {
    // Position der Berührung (des Fingers)
    playerX = event.touches[0].clientX;

    // Mittige Positionerung
    const maxX = game.offsetWidth - player.offsetWidth;
    let x = playerX - player.offsetWidth / 2;

    // Grenzen-Check
    if (x < 0) x = 0;
    if (x > maxX) x = maxX;

    // Aktualisiere Spieler-Position
    player.style.left = x + "px";
});

let tempo = 1000;

function spawnItem() {
    let neuesTempo = 1000;
    if (score >= 20) {
        neuesTempo = 500;
    } else if (score >= 10) {
        neuesTempo = 750;
    }

    if (neuesTempo !== tempo) {
        tempo = neuesTempo;
        clearInterval(spawner);
        spawner = setInterval(spawnItem, tempo);
    }

    const item = document.createElement("div");
    item.classList.add("item");
    if (Math.random() < 0.25) {
        item.classList.add("verbrannt");
    } else if (Math.random() < 0.35) {
        item.classList.add("gold");
    }
    item.style.left = Math.random() * (game.offsetWidth - 50) + "px";
    item.style.top = "-50px";
    game.appendChild(item);
    moveItem(item);
}

function moveItem(item) {
    let y = -50;

    const interval = setInterval(() => {
        if (score >= 20) {
            y += 9;
        } else if (score >= 10) {
            y += 7;
        } else {
            y += 5;
        }
        item.style.top = y + "px";

        const itemRect = item.getBoundingClientRect();
        const playerRect = player.getBoundingClientRect();

        // Keks gefangen
        if (
            itemRect.left < playerRect.right &&
            itemRect.right > playerRect.left &&
            itemRect.top < playerRect.bottom &&
            itemRect.bottom > playerRect.top
        ) {
            item.remove();
            clearInterval(interval);
            if (item.classList.contains("verbrannt")) {
                if (lives > 0) {
                    lives--;
                    scoreId.textContent = lives;
                    if (lives === 0) clearInterval(spawner);
                }
            } else if (item.classList.contains("gold")) {
                score += 3;
                scoreId.textContent = score;
            } else {
                score++;
                scoreId.textContent = score;
            }
            return;
        }

        // Keks verpasst
        if (y > game.offsetHeight) {
            item.remove();
            clearInterval(interval);
            if (lives > 0 && !item.classList.contains("verbrannt")) {
                lives--;
                document.getElementById("lives").textContent = lives;
                if (lives === 0) clearInterval(spawner);
            }
        }
    }, 20);
}

let spawner = setInterval(spawnItem, 1000);

document.addEventListener("touchmove", (event) => {
    event.preventDefault();
}, { passive: false });