const photos = Array.from(document.querySelectorAll('.photo-card'));
const viewer = document.querySelector('.photo-viewer');
const image = viewer.querySelector('img');
const caption = viewer.querySelector('figcaption');
let currentPhoto = 0;
let openingLink;

document.querySelectorAll('.photo-group-extra').forEach((item) => { item.hidden = true; });
document.querySelectorAll('.photo-group-count').forEach((count) => { count.hidden = false; });

function showPhoto(index) {
    currentPhoto = (index + photos.length) % photos.length;
    const photo = photos[currentPhoto];
    image.alt = photo.querySelector('img').alt;
    image.src = photo.href;
    caption.textContent = photo.querySelector('span').textContent;
}

photos.forEach((photo, index) => {
    photo.addEventListener('click', (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openingLink = photo;
        showPhoto(index);
        viewer.showModal();
    });
});

viewer.querySelector('.photo-previous').addEventListener('click', () => showPhoto(currentPhoto - 1));
viewer.querySelector('.photo-next').addEventListener('click', () => showPhoto(currentPhoto + 1));

viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        showPhoto(currentPhoto + (event.key === 'ArrowLeft' ? -1 : 1));
    }
});

viewer.addEventListener('close', () => openingLink?.focus());
