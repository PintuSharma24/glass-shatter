const canvas = document.getElementById('glassCanvas');
const ctx = canvas.getContext('2d');
const resetBtn = document.getElementById('resetBtn');
const uiBar = document.getElementById('uiBar');
const statusText = document.getElementById('statusText');

let width, height;
let cracks = [];
let shards = [];
let lastX = null, lastY = null;
let lastShatterTime = 0;

// Slow-motion state
let isSlowMo = false;
let timeScale = 1.0;

// Resize canvas to fill window
function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// Trigger a brief screen shake on heavy impact
function triggerShake() {
    canvas.classList.remove('shake');
    void canvas.offsetWidth; // Force reflow so rapid clicks re-trigger animation
    canvas.classList.add('shake');
}

// Synthesize a glass clink using Web Audio API (pitch shifts in slow-mo)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playGlassSound() {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'triangle';

    // Lower frequency and longer decay when in slow-motion
    const pitchFactor = isSlowMo ? 0.35 : 1.0;
    const duration = isSlowMo ? 0.25 : 0.08;

    osc.frequency.setValueAtTime((2200 + Math.random() * 2500) * pitchFactor, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400 * pitchFactor, audioCtx.currentTime + duration);

    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

// Create a spiderweb crack and falling shards at (x, y)
function shatterAt(x, y, intensity = 1, heavyImpact = false) {
    const numRays = Math.floor(6 + Math.random() * 6 * intensity);
    const rayAngles = [];

    for (let i = 0; i < numRays; i++) {
        rayAngles.push((Math.PI * 2 * i) / numRays + (Math.random() - 0.5) * 0.4);
    }
    rayAngles.sort((a, b) => a - b);

    const maxRadius = (40 + Math.random() * 60) * intensity;
    const rays = rayAngles.map(angle => {
        const segments = [];
        let currX = x, currY = y;
        const steps = 3;
        for (let s = 1; s <= steps; s++) {
            const dist = (maxRadius / steps) * s;
            const jitter = (Math.random() - 0.5) * 0.25;
            currX = x + Math.cos(angle + jitter) * dist;
            currY = y + Math.sin(angle + jitter) * dist;
            segments.push({ x: currX, y: currY });
        }
        return segments;
    });

    cracks.push({ x, y, rays });

    // Spawn falling glass triangle shards
    const shardCount = Math.floor(5 * intensity);
    for (let i = 0; i < shardCount; i++) {
        const size = 8 + Math.random() * 16;
        shards.push({
            x: x + (Math.random() - 0.5) * 20,
            y: y + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.8) * 5,
            size: size,
            angle: Math.random() * Math.PI * 2,
            vAngle: (Math.random() - 0.5) * 0.2,
            alpha: 0.7 + Math.random() * 0.3,
            p1: { x: 0, y: -size },
            p2: { x: size * 0.8, y: size * 0.6 },
            p3: { x: -size * 0.7, y: size * 0.8 }
        });
    }

    if (heavyImpact) {
        triggerShake();
    }

    playGlassSound();
}

// Track cursor movement speed
window.addEventListener('mousemove', (e) => {
    if (lastX !== null && lastY !== null) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        const speed = Math.hypot(dx, dy);
        const now = Date.now();

        if (speed > 18 && now - lastShatterTime > 45) {
            const intensity = Math.min(speed / 45, 1.8);
            // Shake on ultra-fast swipes too
            shatterAt(e.clientX, e.clientY, intensity, speed > 75);
            lastShatterTime = now;
        }
    }
    lastX = e.clientX;
    lastY = e.clientY;
});

// Click to cause a heavy impact shatter with screen shake
window.addEventListener('mousedown', (e) => {
    if (e.target.tagName !== 'BUTTON') {
        shatterAt(e.clientX, e.clientY, 1.8, true);
    }
});

// Spacebar Slow-Motion controls
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !isSlowMo) {
        e.preventDefault(); // Prevent page scroll or accidental button click
        isSlowMo = true;
        timeScale = 0.15;
        uiBar.classList.add('slowmo-active');
        statusText.innerHTML = '❄️ <b>SLOW-MOTION ACTIVE</b> — Release Space to resume';
    }
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') {
        isSlowMo = false;
        timeScale = 1.0;
        uiBar.classList.remove('slowmo-active');
        statusText.innerHTML = 'Swipe fast or click to shatter • Hold <b>Space</b> for Slow-Mo';
    }
});

// Reset screen
resetBtn.addEventListener('click', () => {
    cracks = [];
    shards = [];
    resetBtn.blur(); // Remove focus so Spacebar doesn't trigger the button
});

// Main animation loop
function animate() {
    ctx.clearRect(0, 0, width, height);

    // 1. Draw persistent spiderweb cracks
    ctx.lineWidth = 1.2;
    for (const crack of cracks) {
        for (const ray of crack.rays) {
            ctx.beginPath();
            ctx.moveTo(crack.x, crack.y);
            for (const pt of ray) {
                ctx.lineTo(pt.x, pt.y);
            }
            ctx.strokeStyle = 'rgba(220, 240, 255, 0.45)';
            ctx.stroke();
        }

        for (let step = 0; step < 2; step++) {
            ctx.beginPath();
            for (let i = 0; i <= crack.rays.length; i++) {
                const ray = crack.rays[i % crack.rays.length];
                const pt = ray[step];
                if (i === 0) ctx.moveTo(pt.x, pt.y);
                else ctx.lineTo(pt.x, pt.y);
            }
            ctx.strokeStyle = 'rgba(200, 230, 255, 0.25)';
            ctx.stroke();
        }
    }

    // 2. Update and draw falling glass shards scaled by timeScale
    for (let i = shards.length - 1; i >= 0; i--) {
        const s = shards[i];
        s.vy += 0.35 * timeScale;
        s.x += s.vx * timeScale;
        s.y += s.vy * timeScale;
        s.angle += s.vAngle * timeScale;

        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);

        ctx.beginPath();
        ctx.moveTo(s.p1.x, s.p1.y);
        ctx.lineTo(s.p2.x, s.p2.y);
        ctx.lineTo(s.p3.x, s.p3.y);
        ctx.closePath();

        ctx.fillStyle = `rgba(210, 240, 255, ${s.alpha * 0.35})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(255, 255, 255, ${s.alpha * 0.8})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        if (s.y > height + 50) {
            shards.splice(i, 1);
        }
    }

    requestAnimationFrame(animate);
}

animate();