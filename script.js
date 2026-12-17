const game = document.getElementById("game");
const player = document.getElementById("player");
const scoreId = document.getElementById("score");
const musikBtn = document.getElementById("musikBtn");

let playerX = window.innerWidth / 2;
let score = 0;
let lives = 3;
let laeuft = false;
let spawner;

const ofen = document.getElementById("ofen");
const musik = new Audio("audio/musik.wav");
const fangTon = new Audio("audio/fang.wav");
const goldTon = new Audio("audio/gold.wav");
const fehlerTon = new Audio("audio/fehler.wav");
musik.loop = true;
musik.volume = 0.3;

function spieleTon(ton) {
    ton.currentTime = 0;
    ton.play();
}

document.getElementById("startBtn").addEventListener("click", () => {
    document.getElementById("start").classList.add("versteckt");
    laeuft = true;
    musik.play();
    spawner = setInterval(spawnItem, 1000);
});

musikBtn.addEventListener("click", () => {
    if (musik.muted) {
        musik.muted = false;
        musikBtn.textContent = "🔊";
    } else {
        musik.muted = true;
        musikBtn.textContent = "🔇";
    }
});
document.getElementById("neuBtn").addEventListener("click", () => {
    location.reload();
});

function verliereLeben() {
    if (!laeuft) return;
    lives--;
    document.getElementById("lives").textContent = lives;
    spieleTon(fehlerTon);
    if (lives === 0) {
        laeuft = false;
        clearInterval(spawner);
        musik.pause();
        document.getElementById("endScore").textContent = score;
        document.getElementById("ende").classList.remove("versteckt");
    }
}

game.addEventListener("touchmove", (event) => {
    // Position der Berührung (des Fingers)
    playerX = event.touches[0].clientX - game.getBoundingClientRect().left;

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
    let zufall = Math.random();
    if (zufall < 0.25) {
        item.classList.add("verbrannt");
    } else if (zufall < 0.35) {
        item.classList.add("gold");
    }
    // Ofen fährt an eine zufällige Stelle, der Keks fällt heraus
    let x = 20 + Math.random() * (game.offsetWidth - 90);
    ofen.style.left = (x - 20) + "px";
    item.style.left = x + "px";
    item.style.top = "110px";
    game.appendChild(item);
    moveItem(item);
}

function moveItem(item) {
    let y = 110;

    const interval = setInterval(() => {
        if (!laeuft) {
            item.remove();
            clearInterval(interval);
            return;
        }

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
                verliereLeben();
            } else {
                if (item.classList.contains("gold")) {
                    score += 3;
                    spieleTon(goldTon);
                } else {
                    score++;
                    spieleTon(fangTon);
                }
                scoreId.textContent = score;
                player.classList.remove("pop");
                void player.offsetWidth; // Animation neu starten
                player.classList.add("pop");
            }
            return;
        }

        // Keks verpasst
        if (y > game.offsetHeight) {
            item.remove();
            clearInterval(interval);
            if (!item.classList.contains("verbrannt")) {
                verliereLeben();
            }
        }
    }, 20);
}

document.addEventListener("touchmove", (event) => {
    event.preventDefault();
}, { passive: false });