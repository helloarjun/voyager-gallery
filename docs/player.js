const images = frames.map(frame => frame.file);
const musicTracks = ['bach.mp3', 'beethoven.mp3'];
const audioPlayer = document.getElementById('background-music');
const musicControl = document.getElementById('music-control');
const musicControlIcon = document.querySelector('.music-control-icon');
const statementOverlay = document.getElementById('statement-overlay');
const openStatement = document.getElementById('open-statement');
const closeStatement = document.getElementById('close-statement');

let currentTrackIndex = Math.floor(Math.random() * musicTracks.length);
function playTrack() {
    audioPlayer.src = 'golden-record/' + musicTracks[currentTrackIndex];
    // Browsers can require a user gesture before the first playback.
    audioPlayer.play().catch(() => {});
}

audioPlayer.addEventListener('ended', () => {
    currentTrackIndex = (currentTrackIndex + 1) % musicTracks.length;
    playTrack();
});
audioPlayer.addEventListener('play', () => {
    musicControlIcon.classList.add('playing');
    musicControlIcon.classList.remove('paused');
    musicControl.setAttribute('aria-label', 'Pause music');
});
audioPlayer.addEventListener('pause', () => {
    musicControlIcon.classList.add('paused');
    musicControl.setAttribute('aria-label', 'Play music');
});

function startMusic() {
    if (audioPlayer.paused) audioPlayer.play().catch(() => {});
}
musicControl.addEventListener('click', () => {
    document.removeEventListener('click', startMusic);
    if (audioPlayer.paused) startMusic();
    else audioPlayer.pause();
});
document.addEventListener('click', startMusic, { once: true });
playTrack();

function setStatement(open) {
    statementOverlay.inert = !open;
    statementOverlay.classList.toggle('active', open);
    for (const control of [openStatement, musicControl, document.querySelector('.container')]) {
        control.inert = open;
    }
    if (open) {
        justifyStatementText();
        closeStatement.focus({ preventScroll: true });
    } else {
        openStatement.focus({ preventScroll: true });
    }
}

openStatement.addEventListener('click', () => setStatement(true));
closeStatement.addEventListener('click', () => setStatement(false));
statementOverlay.addEventListener('click', event => {
    if (event.target === statementOverlay) setStatement(false);
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !statementOverlay.inert) setStatement(false);
});

function loadFrame(element, index) {
    const frame = frames[index];
    if (element.id === 'voyager-image') {
        // Match the width of each original scan, including the smaller Mercury frame.
        element.style.width = frame.file === 'images/009.png' ? '512px' : '640px';
        element.setAttribute('aria-label', frame.title + '. Show another image');
    }
    element.alt = frame.alt;
    element.src = frame.file;
    return element.decode();
}

let fadeTimer;
function fadeTo(elements, indices, position) {
    clearTimeout(fadeTimer);
    for (const element of elements) element.style.opacity = '0';
    fadeTimer = setTimeout(async () => {
        const timer = fadeTimer;
        if (position) position();
        await Promise.allSettled(elements.map((element, i) => loadFrame(element, indices[i])));
        if (timer !== fadeTimer) return;
        for (const element of elements) element.style.opacity = '1';
    }, 200);
}

for (const file of images) {
    const preload = new Image();
    preload.src = file;
}
