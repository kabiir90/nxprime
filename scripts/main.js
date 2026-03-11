// ── Smooth nav scroll ────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        e.preventDefault();
        const id = a.getAttribute('href').slice(1);
        const el = document.getElementById(id);
        if (el) {
            const scrollCurrent = window.getScrollCurrent ? window.getScrollCurrent() : 0;
            const offset = el.getBoundingClientRect().top + scrollCurrent - 88;
            const scroller = document.getElementById('SCROLL');
            if (window.setScrollTarget) {
                window.setScrollTarget(Math.max(0, Math.min(offset, scroller.scrollHeight - scroller.clientHeight)));
            }
        }
    });
});

// ── Cursor ───────────────────────────────────────────────
const CUR = document.getElementById('CUR');
const CSVG = document.getElementById('cur-svg');
let cx = 0, cy = 0, tx = 0, ty = 0;
document.addEventListener('mousemove', e => { tx = e.clientX; ty = e.clientY; });
(function curTick() {
    cx += (tx - cx) * 0.16; cy += (ty - cy) * 0.16;
    CUR.style.transform = `translate(${cx - 11}px, ${cy - 11}px)`;
    requestAnimationFrame(curTick);
})();
const hovEls = document.querySelectorAll('a, button, .bp, .t-card, .how-step, .perf-card, .ps-item, .logo-item, .n-btn, .nlink');
hovEls.forEach(el => {
    el.addEventListener('mouseenter', () => { document.body.classList.add('hov'); CSVG.style.width = '48px'; CSVG.style.height = '48px'; });
    el.addEventListener('mouseleave', () => { document.body.classList.remove('hov'); CSVG.style.width = '22px'; CSVG.style.height = '22px'; });
});

// ── Nav indicator + active section ──────────────────────
const NLINKS = document.getElementById('NLINKS');
const NBAR = document.getElementById('NBAR');
const nlinks = document.querySelectorAll('.nlink');
function setBar(link) {
    const pr = NLINKS.getBoundingClientRect(), lr = link.getBoundingClientRect();
    NBAR.style.left = (lr.left - pr.left) + 'px';
    NBAR.style.width = lr.width + 'px';
}
const firstAct = document.querySelector('.nlink.act');
if (firstAct) setTimeout(() => setBar(firstAct), 150);
nlinks.forEach(l => { l.addEventListener('mouseenter', () => setBar(l)); });
NLINKS.addEventListener('mouseleave', () => { const a = document.querySelector('.nlink.act'); if (a) setBar(a); });

const sectionIds = ['S-HERO', 'S-CAP', 'S-HOW', 'S-PERF', 'S-CLIENTS', 'S-CTA', 'S-INIT'];
const scroller = document.getElementById('SCROLL');
const secObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
        if (en.isIntersecting) {
            const sid = en.target.id;
            nlinks.forEach(l => {
                const isAct = l.dataset.sec === sid;
                l.classList.toggle('act', isAct);
                if (isAct) setBar(l);
            });
        }
    });
}, { root: scroller, threshold: 0.4 });
sectionIds.forEach(id => { const el = document.getElementById(id); if (el) secObs.observe(el); });

// ── Initiate button scroll ────────────────────────────────
document.getElementById('INIT_BTN')?.addEventListener('click', () => {
    const el = document.getElementById('S-INIT');
    if (el) {
        const scrollCurrent = window.getScrollCurrent ? window.getScrollCurrent() : 0;
        const offset = el.getBoundingClientRect().top + scrollCurrent - 88;
        const scroller = document.getElementById('SCROLL');
        if (window.setScrollTarget) {
            window.setScrollTarget(Math.max(0, Math.min(offset, scroller.scrollHeight - scroller.clientHeight)));
        }
    }
});

// ── Reveal on scroll ─────────────────────────────────────
const revEls = document.querySelectorAll('.rev');
const revObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
        if (en.isIntersecting) {
            // stagger within parent
            const sibs = [...(en.target.parentElement?.querySelectorAll('.rev:not(.vis)') || [])];
            const idx = sibs.indexOf(en.target);
            en.target.style.transitionDelay = Math.max(0, idx * 0.065) + 's';
            en.target.classList.add('vis');
        }
    });
}, { root: scroller, threshold: 0.1 });
revEls.forEach(r => revObs.observe(r));

// ── Counters ─────────────────────────────────────────────
function animCount(el, target, dec, dur = 1600) {
    const start = performance.now();
    (function step(now) {
        const p = Math.min((now - start) / dur, 1);
        const e = 1 - Math.pow(1 - p, 4);
        el.textContent = (target * e).toFixed(dec);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target.toFixed(dec);
    })(start);
}
const cntObs = new IntersectionObserver(en => {
    en.forEach(e => {
        if (e.isIntersecting) {
            animCount(e.target, parseFloat(e.target.dataset.t), parseInt(e.target.dataset.d || 0));
            cntObs.unobserve(e.target);
        }
    });
}, { root: scroller, threshold: 0.5 });
document.querySelectorAll('.cnt').forEach(c => cntObs.observe(c));

// ── Bar fills ─────────────────────────────────────────────
const bObs = new IntersectionObserver(en => {
    en.forEach(e => {
        if (e.isIntersecting) {
            e.target.querySelectorAll('.b-fill').forEach((b, i) => {
                setTimeout(() => { b.style.width = b.dataset.w + '%'; }, i * 130);
            });
            bObs.unobserve(e.target);
        }
    });
}, { root: scroller, threshold: 0.3 });
document.querySelectorAll('.bch').forEach(b => bObs.observe(b));

// ── Panel mouse gradient ──────────────────────────────────
document.querySelectorAll('.bp').forEach(p => {
    p.addEventListener('mousemove', e => {
        const r = p.getBoundingClientRect();
        p.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
        p.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
});

// ── Scramble text ─────────────────────────────────────────
const CHARS = '0123456789ABCDEF#$@!%&*';
function scramble(el, orig, dur = 480) {
    let f = 0, tot = Math.round(dur / 28);
    const iv = setInterval(() => {
        const p = f / tot;
        el.textContent = orig.split('').map((c, i) => {
            if (i < Math.floor(p * orig.length)) return c;
            return c === ' ' ? ' ' : CHARS[Math.floor(Math.random() * CHARS.length)];
        }).join('');
        if (++f > tot) { el.textContent = orig; clearInterval(iv); }
    }, 28);
}
document.querySelectorAll('.bp .p-ttl').forEach(pt => {
    const orig = pt.textContent.trim();
    pt.closest('.bp').addEventListener('mouseenter', () => scramble(pt, orig));
});
