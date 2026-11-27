const cards = Array.from(document.querySelectorAll('.photo-card'));
const photos = cards.map((card) => ({
    src: card.href,
    alt: card.querySelector('img').alt,
    caption: card.querySelector('span').textContent,
}));
const viewer = document.querySelector('.photo-viewer');
const image = viewer.querySelector('img');
const caption = viewer.querySelector('figcaption');
let viewerIndex = 0;
let openingLink;

document.querySelectorAll('.photo-group-extra').forEach((item) => { item.hidden = true; });
document.querySelectorAll('.photo-group-count').forEach((count) => { count.hidden = false; });

function showPhoto(index) {
    viewerIndex = index;
    const photo = photos[viewerIndex];
    image.alt = photo.alt;
    image.src = photo.src;
    caption.textContent = photo.caption;
}

viewer.querySelector('.photo-viewer-next').addEventListener('click', () => {
    showPhoto((viewerIndex + 1) % photos.length);
});

cards.forEach((card, index) => {
    if (card.parentElement.hidden) return;

    const thumbnail = card.querySelector('img');
    const label = card.querySelector('span');
    let groupEnd = index + 1;
    while (cards[groupEnd]?.parentElement.hidden) groupEnd += 1;
    const hasGroup = groupEnd > index + 1;
    let displayed = index;

    function advanceThumbnail() {
        displayed = displayed + 1 === groupEnd ? index : displayed + 1;
        const photo = photos[displayed];
        thumbnail.src = photo.src;
        thumbnail.alt = photo.alt;
        label.textContent = photo.caption;
        card.href = photo.src;
    }

    card.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (hasGroup && event.target === thumbnail) {
            advanceThumbnail();
            return;
        }
        openingLink = card;
        showPhoto(displayed);
        viewer.showModal();
    });

    card.addEventListener('keydown', (event) => {
        if (hasGroup && event.key === 'ArrowRight') {
            event.preventDefault();
            advanceThumbnail();
        }
    });
});

viewer.addEventListener('close', () => openingLink?.focus());
