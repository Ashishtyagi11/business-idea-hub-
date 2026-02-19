// ===== PARTICLE SYSTEM =====
const canvas = document.getElementById('particleCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let animFrame;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

class Particle {
    constructor() {
        this.reset();
    }
    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.vx = (Math.random() - 0.5) * 0.4;
        this.vy = (Math.random() - 0.5) * 0.4;
        this.size = Math.random() * 2 + 0.5;
        this.opacity = Math.random() * 0.5 + 0.1;
        const colors = ['0, 212, 255', '139, 92, 246', '224, 64, 251', '0, 255, 136'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
        this.life = 0;
        this.maxLife = Math.random() * 300 + 200;
    }
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life++;
        if (this.x < 0 || this.x > canvas.width || this.y < 0 || this.y > canvas.height || this.life > this.maxLife) {
            this.reset();
        }
    }
    draw() {
        const alpha = this.life < 30 ? this.life / 30 : this.life > this.maxLife - 30 ? (this.maxLife - this.life) / 30 : 1;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${this.color}, ${this.opacity * alpha})`;
        ctx.fill();
    }
}

function initParticles() {
    particles = [];
    const count = Math.min(Math.floor(canvas.width * canvas.height / 18000), 120);
    for (let i = 0; i < count; i++) {
        const p = new Particle();
        p.life = Math.floor(Math.random() * p.maxLife);
        particles.push(p);
    }
}

function drawConnections() {
    const maxDist = 120;
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < maxDist) {
                const alpha = (1 - dist / maxDist) * 0.12;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = `rgba(0, 212, 255, ${alpha})`;
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }
        }
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    animFrame = requestAnimationFrame(animateParticles);
}

initParticles();
animateParticles();
window.addEventListener('resize', () => { resizeCanvas(); initParticles(); });

// ===== NAVBAR SCROLL =====
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
}, { passive: true });

// ===== HAMBURGER MENU =====
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');
hamburger.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
    document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
});
document.querySelectorAll('.mlink').forEach(link => {
    link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        document.body.style.overflow = '';
    });
});

// ===== INTERSECTION OBSERVER (Scroll animations) =====
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const el = entry.target;
            const delay = el.dataset.delay || 0;
            setTimeout(() => {
                el.classList.add('visible');
            }, parseInt(delay));
            observer.unobserve(el);
        }
    });
}, observerOptions);

// Observe all animatable cards
const animatableSelectors = [
    '.module-card', '.audience-card', '.idea-card',
    '.industry-card', '.pricing-card', '.tech-layer', '.vision-card'
];
document.querySelectorAll(animatableSelectors.join(', ')).forEach((el, i) => {
    if (!el.dataset.delay) {
        el.dataset.delay = (i % 6) * 80;
    }
    observer.observe(el);
});

// ===== IDEA FILTER =====
const filterBtns = document.querySelectorAll('.filter-btn');
const ideaCards = document.querySelectorAll('.idea-card');

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Update active button
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;

        ideaCards.forEach(card => {
            if (filter === 'all' || card.dataset.feasibility === filter) {
                card.classList.remove('hidden');
                // Re-trigger animation
                card.style.opacity = '0';
                card.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'translateY(0)';
                    card.style.transition = 'all 0.4s ease';
                }, 50);
            } else {
                card.classList.add('hidden');
            }
        });
    });
});

// ===== SMOOTH SCROLL FOR ANCHOR LINKS =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#') return;
        const target = document.querySelector(href);
        if (target) {
            e.preventDefault();
            const navHeight = 70;
            const offsetTop = target.getBoundingClientRect().top + window.scrollY - navHeight;
            window.scrollTo({ top: offsetTop, behavior: 'smooth' });
        }
    });
});

// ===== FORM SUBMISSION =====
function handleFormSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('formName').value;
    const email = document.getElementById('formEmail').value;
    const role = document.getElementById('formRole').value;
    if (!name || !email) return;

    const form = document.getElementById('joinForm');
    const success = document.getElementById('ctaSuccess');
    form.style.display = 'none';
    success.style.display = 'block';

    // Animate success icon
    const icon = success.querySelector('.success-icon');
    icon.style.animation = 'successPop 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
    const style = document.createElement('style');
    style.textContent = `
    @keyframes successPop {
      0% { transform: scale(0); opacity: 0; }
      60% { transform: scale(1.2); }
      100% { transform: scale(1); opacity: 1; }
    }
  `;
    document.head.appendChild(style);
}

// ===== FLOATING ORBS MOUSE PARALLAX =====
let mouseX = 0, mouseY = 0;
const gravityOrb = document.querySelector('.gravity-orb');

document.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    if (gravityOrb) {
        gravityOrb.style.transform = `translate(${mouseX * 15}px, ${mouseY * 10}px)`;
    }
});

// ===== TYPEWRITER EFFECT FOR HERO TAGLINE =====
const taglineEl = document.querySelector('.hero-tagline');
if (taglineEl) {
    const texts = [
        'Where Applied Physics Meets Venture Capital',
        'Commercializing the Science of Levitation',
        'Intelligence for Zero-G Entrepreneurs',
        'The Frontier Starts Here'
    ];
    let textIdx = 0, charIdx = 0, isDeleting = false;
    const typeSpeed = 60, deleteSpeed = 35, pauseTime = 2500;

    function typewrite() {
        const current = texts[textIdx];
        if (!isDeleting) {
            taglineEl.textContent = current.slice(0, charIdx + 1);
            charIdx++;
            if (charIdx === current.length) {
                isDeleting = true;
                setTimeout(typewrite, pauseTime);
                return;
            }
        } else {
            taglineEl.textContent = current.slice(0, charIdx - 1);
            charIdx--;
            if (charIdx === 0) {
                isDeleting = false;
                textIdx = (textIdx + 1) % texts.length;
            }
        }
        setTimeout(typewrite, isDeleting ? deleteSpeed : typeSpeed);
    }
    setTimeout(typewrite, 1500);
}

// ===== COUNTER ANIMATION FOR STATS =====
function animateCounter(el, target, suffix = '', duration = 2000) {
    const start = performance.now();
    const startVal = 0;

    function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(startVal + (target - startVal) * eased);
        el.textContent = current + suffix;
        if (progress < 1) requestAnimationFrame(update);
        else el.textContent = target + suffix;
    }
    requestAnimationFrame(update);
}

const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const statNums = document.querySelectorAll('.stat-num');
            const configs = [
                { target: 847, suffix: 'B' },
                { target: 20, suffix: '+' },
                { target: 340, suffix: '+' }
            ];
            statNums.forEach((el, i) => {
                if (configs[i]) {
                    const original = el.textContent;
                    animateCounter(el, configs[i].target, configs[i].suffix);
                }
            });
            statsObserver.disconnect();
        }
    });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);
