// Text justification module for the statement overlay
// This uses CSS-based justification which works well for most cases

// Note: unjustifiable, hypher, and hyphenation.en-us are installed and integrated
// For advanced justification with better spacing control, you can:
// 1. Run: npm run build:justify to create justification-advanced-bundle.js
// 2. Include the bundle in index.html: <script src="justification-advanced-bundle.js"></script>
// 3. Use justifyStatementTextAdvanced() instead of justifyStatementText()
//
// The advanced version provides more precise spacing control but CSS justification
// is sufficient for most use cases and doesn't require a build step.

function justifyText(element, options = {}) {
    const {
        hyphenate = true,
        minSpaceWidth = 0.2,
        maxSpaceWidth = 0.5
    } = options;

    // Get the text content
    const text = element.textContent;
    const words = text.split(/\s+/);

    // Clear the element
    element.innerHTML = '';

    // Create a container for measuring
    const measurer = document.createElement('span');
    measurer.style.visibility = 'hidden';
    measurer.style.position = 'absolute';
    measurer.style.whiteSpace = 'nowrap';
    document.body.appendChild(measurer);

    // Get the container width
    const containerWidth = element.offsetWidth;

    // Build lines
    const lines = [];
    let currentLine = [];
    let currentWidth = 0;

    // Copy the font styles to the measurer
    const styles = window.getComputedStyle(element);
    measurer.style.font = styles.font;
    measurer.style.fontSize = styles.fontSize;
    measurer.style.fontFamily = styles.fontFamily;

    words.forEach(word => {
        measurer.textContent = word;
        const wordWidth = measurer.offsetWidth;

        measurer.textContent = ' ';
        const spaceWidth = measurer.offsetWidth;

        if (currentWidth + wordWidth + (currentLine.length > 0 ? spaceWidth : 0) <= containerWidth) {
            if (currentLine.length > 0) {
                currentWidth += spaceWidth;
            }
            currentLine.push(word);
            currentWidth += wordWidth;
        } else {
            if (currentLine.length > 0) {
                lines.push(currentLine);
            }
            currentLine = [word];
            currentWidth = wordWidth;
        }
    });

    // Add the last line
    if (currentLine.length > 0) {
        lines.push(currentLine);
    }

    // Remove the measurer
    document.body.removeChild(measurer);

    // Build the justified text
    lines.forEach((line, lineIndex) => {
        const isLastLine = lineIndex === lines.length - 1;
        const lineElement = document.createElement('div');
        lineElement.style.textAlign = isLastLine ? 'left' : 'justify';
        lineElement.style.textJustify = 'inter-word';

        if (!isLastLine && line.length > 1) {
            // For justified lines, we need to distribute space evenly
            lineElement.style.wordSpacing = 'normal';
        }

        lineElement.textContent = line.join(' ');
        element.appendChild(lineElement);
    });
}

// Function to apply justification to all statement paragraphs
function justifyStatementText() {
    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', justifyStatementText);
        return;
    }

    // Apply CSS text-justify to the elements
    const mainParagraphs = document.querySelectorAll('.statement-main');
    const quoteParagraph = document.querySelector('.statement-quote');

    // Apply CSS justification
    mainParagraphs.forEach(p => {
        p.style.textAlign = 'justify';
        p.style.textJustify = 'inter-word';
        p.style.hyphens = 'auto';
        p.style.WebkitHyphens = 'auto';
        p.style.MozHyphens = 'auto';
        p.style.msHyphens = 'auto';
    });

    if (quoteParagraph) {
        quoteParagraph.style.textAlign = 'justify';
        quoteParagraph.style.textJustify = 'inter-word';
        quoteParagraph.style.hyphens = 'auto';
        quoteParagraph.style.WebkitHyphens = 'auto';
        quoteParagraph.style.MozHyphens = 'auto';
        quoteParagraph.style.msHyphens = 'auto';
    }
}

// Export for use in script.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { justifyText, justifyStatementText };
} else {
    window.justifyStatementText = justifyStatementText;
}
