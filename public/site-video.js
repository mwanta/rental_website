document.querySelectorAll('.site-video').forEach((video) => {
    const headingId = video.getAttribute('aria-labelledby');
    const title = document.getElementById(headingId).textContent;

    function updateInteraction() {
        if (video.paused || video.muted) {
            video.removeAttribute('aria-labelledby');
            video.setAttribute('aria-label', video.paused ? `Play ${title}` : `Turn on sound for ${title}`);
            video.setAttribute('role', 'button');
            video.tabIndex = 0;
        } else {
            video.removeAttribute('role');
            video.removeAttribute('tabindex');
            video.removeAttribute('aria-label');
            video.setAttribute('aria-labelledby', headingId);
        }
    }

    function playWithSound() {
        if (!video.paused && !video.muted) return;
        video.muted = false;
        video.play().catch(updateInteraction);
    }

    function handleKeydown(event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            if (!event.repeat) playWithSound();
        }
    }

    video.addEventListener('click', playWithSound);
    video.addEventListener('keydown', handleKeydown);
    video.addEventListener('play', updateInteraction);
    video.addEventListener('pause', updateInteraction);
    video.addEventListener('volumechange', updateInteraction);
    updateInteraction();

    if (video.paused) video.play().catch(updateInteraction);
});
