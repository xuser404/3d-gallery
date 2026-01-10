const carousel = document.getElementById('carousel');
const items = document.querySelectorAll('.item');
const body = document.body;

let isDragging = false, isZoomed = false, canSwipe = true;
let startX = 0, startY = 0, initialPinchDist = 0;
let rotationY = 0, targetRotationY = 0;
let rotationX = -10, targetRotationX = -10;
let zoom = -250, targetZoom = -250; 
let autoRotateSpeed = 0.08; 
let zoomSlideTimer;

function updateActive() {
    let activeIndex = (Math.round(-targetRotationY / 72) % 5 + 5) % 5;
    items.forEach((item, idx) => {
        if (idx === activeIndex) {
            item.classList.add('active-card');
        } else {
            item.classList.remove('active-card');
        }
    });
}

function startZoomSlide() {
    clearInterval(zoomSlideTimer);
    zoomSlideTimer = setInterval(() => {
        if (isZoomed && !isDragging) {
            targetRotationY += 72;
            updateActive();
        }
    }, 5500);
}

window.addEventListener('touchstart', e => {
    if (e.touches.length === 2) {
        initialPinchDist = Math.hypot(e.touches[0].pageX - e.touches[1].pageX, e.touches[0].pageY - e.touches[1].pageY);
    } else {
        isDragging = true;
        canSwipe = true;
        startX = e.touches[0].pageX;
        startY = e.touches[0].pageY;
        clearInterval(zoomSlideTimer);
    }
}, {passive: false});

window.addEventListener('touchmove', e => {
    if (e.touches.length === 2) {
        let currentDist = Math.hypot(e.touches[0].pageX - e.touches[1].pageX, e.touches[0].pageY - e.touches[1].pageY);
        let diff = currentDist - initialPinchDist;
        if (diff > 45 && !isZoomed) toggleZoom(true);
        else if (diff < -45 && isZoomed) toggleZoom(false);
    } else if (isDragging) {
        let currentX = e.touches[0].pageX;
        let currentY = e.touches[0].pageY;
        let deltaX = currentX - startX;
        let deltaY = currentY - startY;

        if (isZoomed) {
            if (Math.abs(deltaX) > 65 && canSwipe) {
                targetRotationY += (deltaX > 0 ? 72 : -72);
                canSwipe = false; 
                startX = currentX;
                updateActive();
            }
        } else {
            targetRotationY += deltaX * 0.15;
            targetRotationX -= deltaY * 0.15;
            targetRotationX = Math.max(-30, Math.min(30, targetRotationX));
            startX = currentX;
            startY = currentY;
        }
    }
}, {passive: false});

window.addEventListener('touchend', () => {
    isDragging = false;
    if (isZoomed) {
        targetRotationY = Math.round(targetRotationY / 72) * 72;
        updateActive();
        startZoomSlide();
    }
});

function toggleZoom(status) {
    isZoomed = status;
    if (isZoomed) {
        // জুম ৩৫০ থেকে কমিয়ে ১২০ করা হয়েছে, এখন পারফেক্ট হবে
        targetZoom = 120; 
        body.classList.add('is-zoomed');
        targetRotationY = Math.round(targetRotationY / 72) * 72;
        targetRotationX = 0;
        updateActive();
        startZoomSlide();
    } else {
        targetZoom = -250;
        body.classList.remove('is-zoomed');
        clearInterval(zoomSlideTimer);
        targetRotationX = -10;
        // জুম আউটের সময় ঝটকা বন্ধ করতে setTimeout ব্যবহার
        setTimeout(() => {
            if(!isZoomed) items.forEach(i => i.classList.remove('active-card'));
        }, 500);
    }
}

function animate() {
    if (!isZoomed && !isDragging) {
        targetRotationY += autoRotateSpeed;
    }

    let lerpRot = isZoomed ? 0.03 : 0.08;
    let lerpZoom = isZoomed ? 0.025 : 0.06;

    rotationY += (targetRotationY - rotationY) * lerpRot;
    rotationX += (targetRotationX - rotationX) * 0.08;
    zoom += (targetZoom - zoom) * 0.06;

    carousel.style.transform = `translateZ(${zoom}px) rotateX(${rotationX}deg) rotateY(${rotationY}deg)`;
    requestAnimationFrame(animate);
}

window.addEventListener('wheel', e => {
    if (e.deltaY < 0 && !isZoomed) toggleZoom(true);
    else if (e.deltaY > 0 && isZoomed) toggleZoom(false);
});

animate();