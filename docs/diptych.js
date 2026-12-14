let lastImageIndex1 = -1;
let lastImageIndex2 = -1;

function getTwoRandomImageIndices() {
    let newIndex1, newIndex2;

    // Get first image index
    do {
        newIndex1 = Math.floor(Math.random() * images.length);
    } while (newIndex1 === lastImageIndex1 && images.length > 2);

    // Get second image index (different from first and last indices)
    do {
        newIndex2 = Math.floor(Math.random() * images.length);
    } while ((newIndex2 === newIndex1 || newIndex2 === lastImageIndex2) && images.length > 2);

    lastImageIndex1 = newIndex1;
    lastImageIndex2 = newIndex2;

    return [newIndex1, newIndex2];
}

function doRectanglesOverlap(rect1, rect2) {
    return !(rect1.right < rect2.left ||
             rect2.right < rect1.left ||
             rect1.bottom < rect2.top ||
             rect2.bottom < rect1.top);
}

// Function to get random positions for two images that don't overlap
function getRandomPositions() {
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const sideMargin = 20;
    const topPadding = Math.min(120, viewportHeight * 0.2);
    const bottomPadding = Math.min(100, viewportHeight * 0.2);
    const availableWidth = viewportWidth - 2 * sideMargin;
    const availableHeight = viewportHeight - topPadding - bottomPadding;
    const estimatedWidth = Math.min(640, (availableWidth - 20) / 2, availableHeight * 4 / 3);
    const estimatedHeight = estimatedWidth * 3 / 4;

    let positions = [];
    let attempts = 0;
    const maxAttempts = 100;

    // Try to find non-overlapping positions
    while (attempts < maxAttempts) {
        // Random position for first image
        const x1 = sideMargin + Math.random() * (availableWidth - estimatedWidth);
        const y1 = topPadding + Math.random() * (availableHeight - estimatedHeight);

        // Random position for second image
        const x2 = sideMargin + Math.random() * (availableWidth - estimatedWidth);
        const y2 = topPadding + Math.random() * (availableHeight - estimatedHeight);

        // Create rectangles to check overlap
        const rect1 = {
            left: x1,
            top: y1,
            right: x1 + estimatedWidth,
            bottom: y1 + estimatedHeight
        };

        const rect2 = {
            left: x2,
            top: y2,
            right: x2 + estimatedWidth,
            bottom: y2 + estimatedHeight
        };

        // Check if they don't overlap
        if (!doRectanglesOverlap(rect1, rect2)) {
            positions = [
                { x: x1, y: y1 },
                { x: x2, y: y2 }
            ];
            break;
        }

        attempts++;
    }

    // Fallback to diagonal arrangement if can't find non-overlapping random positions
    if (positions.length === 0) {
        positions = [
            { x: sideMargin, y: topPadding },
            { x: sideMargin + availableWidth - estimatedWidth, y: availableHeight - estimatedHeight + topPadding }
        ];
    }

    return { positions, width: estimatedWidth };
}

const pair = Array.from(document.querySelectorAll('.voyager-image'));

function positionImages() {
    if (window.innerWidth <= 768) {
        for (const element of pair) {
            element.style.left = '';
            element.style.top = '';
            element.style.width = '';
        }
        return;
    }
    const { positions, width } = getRandomPositions();
    pair.forEach((element, i) => {
        element.style.left = positions[i].x + 'px';
        element.style.top = positions[i].y + 'px';
        element.style.width = width + 'px';
    });
}

function showRandomImages() {
    fadeTo(pair, getTwoRandomImageIndices(), positionImages);
}

document.querySelector('.container').addEventListener('click', showRandomImages);
window.addEventListener('resize', positionImages);
showRandomImages();
