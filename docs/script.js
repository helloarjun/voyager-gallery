const imageElement = document.getElementById('voyager-image');
let lastImageIndex = -1;

function getRandomImageIndex() {
    let newIndex;
    do {
        newIndex = Math.floor(Math.random() * images.length);
    } while (newIndex === lastImageIndex && images.length > 1);

    lastImageIndex = newIndex;
    return newIndex;
}

function showRandomImage() {
    const index = getRandomImageIndex();
    fadeTo([imageElement], [index]);
}

imageElement.addEventListener('click', showRandomImage);
imageElement.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        showRandomImage();
    }
});
showRandomImage();
