/* ===================================================
   BACKGROUND: PETALS + GLITTER
=================================================== */
(function () {
    const canvas = document.getElementById('bgCanvas');
    const ctx = canvas.getContext('2d');
    let W, H;

    const PETAL_EMOJIS = ['❤️', '💕', '💗', '💖', '💓', '💞', '🩷', '💝', '💘', '✨', '💫', '🌸'];
    const GLITTER_COLORS = ['#ff85b3', '#ffc2d9', '#e8599a', '#ffb3d1', '#ff6b9e', '#ffd6e7'];

    const particles = [];

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }

    class Petal {
        constructor() { this.reset(true); }
        reset(init) {
            this.x = Math.random() * W;
            this.y = init ? Math.random() * -H : -60;
            this.size = 18 + Math.random() * 30;
            this.speedY = 0.5 + Math.random() * 0.9;
            this.speedX = (Math.random() - 0.5) * 0.6;
            this.rot = Math.random() * Math.PI * 2;
            this.rotSpd = (Math.random() - 0.5) * 0.018;
            this.emoji = PETAL_EMOJIS[Math.floor(Math.random() * PETAL_EMOJIS.length)];
            this.alpha = 0.35 + Math.random() * 0.5;
            this.swing = Math.random() * Math.PI * 2;
        }
        update() {
            this.swing += 0.025;
            this.x += this.speedX + Math.sin(this.swing) * 0.55;
            this.y += this.speedY;
            this.rot += this.rotSpd;
            if (this.y > H + 60) this.reset(false);
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = this.alpha;
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rot);
            ctx.font = `${this.size}px serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(this.emoji, 0, 0);
            ctx.restore();
        }
    }

    class Glitter {
        constructor() { this.reset(true); }
        reset(init) {
            this.x = Math.random() * W;
            this.y = init ? Math.random() * H : -10;
            this.r = 1.5 + Math.random() * 2.5;
            this.speedY = 0.4 + Math.random() * 0.7;
            this.color = GLITTER_COLORS[Math.floor(Math.random() * GLITTER_COLORS.length)];
            this.maxAlpha = 0.4 + Math.random() * 0.6;
            this.alpha = this.maxAlpha;
            this.blink = Math.random() * Math.PI * 2;
        }
        update() {
            this.blink += 0.07;
            this.y += this.speedY;
            this.alpha = this.maxAlpha * (0.5 + 0.5 * Math.sin(this.blink));
            if (this.y > H + 10) this.reset(false);
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = this.alpha;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    function init() {
        particles.length = 0;
        for (let i = 0; i < 42; i++) particles.push(new Petal());
        for (let i = 0; i < 50; i++) particles.push(new Glitter());
    }

    function loop() {
        ctx.clearRect(0, 0, W, H);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(loop);
    }

    resize();
    init();
    loop();
    window.addEventListener('resize', () => { resize(); init(); });
})();


/* ===================================================
   SCREEN TRANSITIONS
=================================================== */
const screens = ['s1', 's2', 's3', 's4'];
let currentScreen = 0;

function goTo(idx) {
    document.getElementById(screens[currentScreen]).classList.remove('active');
    currentScreen = idx;
    document.getElementById(screens[currentScreen]).classList.add('active');
}


/* ===================================================
   SCREEN 1 — START
=================================================== */
document.getElementById('btn-start').addEventListener('click', () => goTo(1));


/* ===================================================
   SCREEN 2 — FLIP CARDS
=================================================== */
const flipData = [
    { icon: '🌺', text: 'Твой стиль 👗' },
    { icon: '💖', text: 'Твоя улыбка 💖' },
    { icon: '🧸', text: 'Твоя доброта 🧸' },
    { icon: '📚', text: 'Ты очень умная 📚' },
    { icon: '✨', text: 'С тобой весело ✨' },
    { icon: '☁️', text: 'Ты особенная ☁️' },
];

const flipGrid = document.getElementById('flipGrid');
let openCount = 0;

flipData.forEach(item => {
    const card = document.createElement('div');
    card.className = 'flip-card';
    card.innerHTML = `
    <div class="flip-inner">
      <div class="flip-face flip-front">${item.icon}</div>
      <div class="flip-face flip-back">${item.text}</div>
    </div>`;
    card.addEventListener('click', () => {
        if (card.classList.contains('flipped')) return;
        card.classList.add('flipped');
        openCount++;
        if (openCount === flipData.length) {
            setTimeout(() => {
                document.getElementById('s2-hint').style.opacity = '0';
                setTimeout(() => {
                    document.getElementById('btn-next2').classList.remove('hidden');
                }, 300);
            }, 400);
        }
    });
    flipGrid.appendChild(card);
});

document.getElementById('btn-next2').addEventListener('click', () => {
    initMemory();
    goTo(2);
});


/* ===================================================
   SCREEN 3 — MEMORY GAME
=================================================== */
const ICONS = ['🌸', '🎀', '🐱', '🍭', '💎', '🦄'];
let memCards = [];
let flipped = [];
let matched = 0;
let moves = 0;
let locked = false;

function initMemory() {
    const grid = document.getElementById('memGrid');
    grid.innerHTML = '';
    const deck = [...ICONS, ...ICONS].sort(() => Math.random() - 0.5);
    memCards = [];
    flipped = [];
    matched = 0;
    moves = 0;
    locked = false;
    document.getElementById('moveCount').textContent = '0';
    document.getElementById('btn-next3').classList.add('hidden');

    deck.forEach(icon => {
        const card = document.createElement('div');
        card.className = 'mem-card';
        card.dataset.icon = icon;
        card.innerHTML = `
      <div class="mem-inner">
        <div class="mem-face mem-front">❓</div>
        <div class="mem-face mem-back">${icon}</div>
      </div>`;
        card.addEventListener('click', () => flipMem(card));
        grid.appendChild(card);
        memCards.push(card);
    });
}

function flipMem(card) {
    if (locked) return;
    if (card.classList.contains('flipped') || card.classList.contains('matched')) return;

    card.classList.add('flipped');
    flipped.push(card);

    if (flipped.length === 2) {
        locked = true;
        moves++;
        document.getElementById('moveCount').textContent = moves;

        const [a, b] = flipped;
        if (a.dataset.icon === b.dataset.icon) {
            a.classList.add('matched');
            b.classList.add('matched');
            matched++;
            flipped = [];
            locked = false;
            if (matched === ICONS.length) {
                setTimeout(() => {
                    launchConfetti();
                    document.getElementById('btn-next3').classList.remove('hidden');
                }, 400);
            }
        } else {
            setTimeout(() => {
                a.classList.remove('flipped');
                b.classList.remove('flipped');
                flipped = [];
                locked = false;
            }, 900);
        }
    }
}


/* ===================================================
   CONFETTI
=================================================== */
(function () {
    const cc = document.getElementById('confettiCanvas');
    const cctx = cc.getContext('2d');
    let animId;

    const COLORS = [
        '#ff85b3', '#ffd6e7', '#e8599a', '#ffb3d1',
        '#a855f7', '#fb923c', '#facc15', '#4ade80'
    ];

    class Piece {
        constructor() {
            this.x = Math.random() * cc.width;
            this.y = -20;
            this.w = 7 + Math.random() * 7;
            this.h = 4 + Math.random() * 4;
            this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
            this.rot = Math.random() * Math.PI * 2;
            this.rotS = (Math.random() - 0.5) * 0.2;
            this.speedY = 2.5 + Math.random() * 3.5;
            this.speedX = (Math.random() - 0.5) * 2;
            this.alpha = 1;
        }
        update() {
            this.y += this.speedY;
            this.x += this.speedX;
            this.rot += this.rotS;
            if (this.y > cc.height) this.alpha = Math.max(0, this.alpha - 0.05);
        }
        draw() {
            cctx.save();
            cctx.globalAlpha = this.alpha;
            cctx.fillStyle = this.color;
            cctx.translate(this.x, this.y);
            cctx.rotate(this.rot);
            cctx.fillRect(-this.w / 2, -this.h / 2, this.w, this.h);
            cctx.restore();
        }
    }

    window.launchConfetti = function () {
        cc.width = window.innerWidth;
        cc.height = window.innerHeight;
        cc.style.display = 'block';

        let pieces = [];
        for (let i = 0; i < 180; i++) pieces.push(new Piece());

        if (animId) cancelAnimationFrame(animId);
        let t = 0;

        function loop() {
            cctx.clearRect(0, 0, cc.width, cc.height);
            t++;
            if (t < 80 && t % 5 === 0) {
                for (let i = 0; i < 10; i++) pieces.push(new Piece());
            }
            pieces.forEach(p => { p.update(); p.draw(); });
            pieces = pieces.filter(p => p.alpha > 0);

            if (pieces.length > 0) {
                animId = requestAnimationFrame(loop);
            } else {
                cc.style.display = 'none';
            }
        }
        loop();
    };
})();

document.getElementById('btn-next3').addEventListener('click', () => goTo(3));
