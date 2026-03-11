const SCROLLER = document.getElementById('SCROLL');
const GRID = document.getElementById('GRID');
let scrollCurrent = 0, scrollTarget = 0;
const EASE = 0.28;

function lerp(a, b, t) { return a + (b - a) * t; }

SCROLLER.addEventListener('scroll', () => {
    // Keep in sync when user uses keyboard/trackpad directly
    scrollTarget = SCROLLER.scrollTop;
}, { passive: true });

SCROLLER.addEventListener('wheel', e => {
    e.preventDefault();
    scrollTarget = Math.max(0, Math.min(
        scrollTarget + e.deltaY * 2.4,
        SCROLLER.scrollHeight - SCROLLER.clientHeight
    ));
}, { passive: false });

let touchStartY = 0, touchStartScroll = 0;
SCROLLER.addEventListener('touchstart', e => {
    touchStartY = e.touches[0].clientY;
    touchStartScroll = scrollTarget;
}, { passive: true });
SCROLLER.addEventListener('touchmove', e => {
    const dy = touchStartY - e.touches[0].clientY;
    scrollTarget = Math.max(0, Math.min(
        touchStartScroll + dy * 2.4,
        SCROLLER.scrollHeight - SCROLLER.clientHeight
    ));
}, { passive: true });

let lastScroll = 0;
function smoothScrollTick() {
    scrollCurrent = lerp(scrollCurrent, scrollTarget, EASE);
    if (Math.abs(scrollTarget - scrollCurrent) < 0.1) scrollCurrent = scrollTarget;

    const velocity = Math.abs(scrollCurrent - lastScroll);
    lastScroll = scrollCurrent;

    // Warp grid
    const stretch = 1 + Math.min(velocity * 0.006, 0.14);
    GRID.style.backgroundSize = `80px ${80 * stretch}px`;

    // Update shader scroll vel
    if (window.scrollVelCB) window.scrollVelCB(Math.min(velocity * 0.05, 3));

    SCROLLER.scrollTop = scrollCurrent;
    requestAnimationFrame(smoothScrollTick);
}
smoothScrollTick();

// Allow external triggers to update scrollCurrent for jump-less nav
window.setScrollTarget = (val) => {
    scrollTarget = val;
};
window.getScrollCurrent = () => scrollCurrent;
