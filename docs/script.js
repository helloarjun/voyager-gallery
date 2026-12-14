const image = document.getElementById('voyager-image');
let lastImageIndex = 0;

function showImage(index) {
  lastImageIndex = (index + frames.length) % frames.length;
  const frame = frames[lastImageIndex];
  image.src = frame.file;
  image.alt = frame.alt;
  document.getElementById('title').textContent = frame.title;
  document.getElementById('source').href = frame.source;
  const number = String(lastImageIndex + 1).padStart(2, '0');
  document.getElementById('counter').textContent =
    number + ' / ' + String(frames.length).padStart(2, '0');
}

// Pick any frame except the one already on screen.
function getRandomImageIndex() {
  const offset = 1 + Math.floor(Math.random() * (frames.length - 1));
  return (lastImageIndex + offset) % frames.length;
}

function nextImage() {
  showImage(lastImageIndex + 1);
}

function previousImage() {
  showImage(lastImageIndex - 1);
}

document.getElementById('advance').addEventListener('click', nextImage);
document.getElementById('next').addEventListener('click', nextImage);
document.getElementById('previous').addEventListener('click', previousImage);
document.getElementById('random').addEventListener('click', () => showImage(getRandomImageIndex()));

document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === 'ArrowLeft') previousImage();
  if (event.key === 'ArrowRight') nextImage();
});

showImage(0);
