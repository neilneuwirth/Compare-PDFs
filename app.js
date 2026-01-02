// Initialize PDF.js
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// State management
const state = {
    pdf1: null,
    pdf2: null,
    currentPage: 1,
    totalPages: 0
};

// DOM elements
const dropZone1 = document.getElementById('dropZone1');
const dropZone2 = document.getElementById('dropZone2');
const fileName1 = document.getElementById('fileName1');
const fileName2 = document.getElementById('fileName2');
const canvas1 = document.getElementById('canvas1');
const canvas2 = document.getElementById('canvas2');
const canvasDiff = document.getElementById('canvasDiff');
const prevPageBtn = document.getElementById('prevPage');
const nextPageBtn = document.getElementById('nextPage');
const pageInfo = document.getElementById('pageInfo');
const diffStatus = document.getElementById('diffStatus');

// Drag and drop handlers
function setupDropZone(dropZone, pdfKey, fileNameElement) {
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('drag-over');
    });

    dropZone.addEventListener('drop', async (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');

        const files = e.dataTransfer.files;
        if (files.length > 0 && files[0].type === 'application/pdf') {
            await loadPDF(files[0], pdfKey, dropZone, fileNameElement);
        } else {
            alert('Please drop a valid PDF file');
        }
    });

    // Also allow click to select file
    dropZone.addEventListener('click', () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'application/pdf';
        input.onchange = async (e) => {
            if (e.target.files.length > 0) {
                await loadPDF(e.target.files[0], pdfKey, dropZone, fileNameElement);
            }
        };
        input.click();
    });
}

// Load PDF file
async function loadPDF(file, pdfKey, dropZone, fileNameElement) {
    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

        state[pdfKey] = pdf;
        fileNameElement.textContent = file.name;
        dropZone.classList.add('loaded');

        // Update total pages (use minimum of both PDFs if both loaded)
        updatePageCount();

        // Render current page
        await renderPages();
    } catch (error) {
        console.error('Error loading PDF:', error);
        alert('Error loading PDF: ' + error.message);
    }
}

// Update page count and buttons
function updatePageCount() {
    if (state.pdf1 && state.pdf2) {
        state.totalPages = Math.min(state.pdf1.numPages, state.pdf2.numPages);
        state.currentPage = 1;
        prevPageBtn.disabled = false;
        nextPageBtn.disabled = false;
        updatePageInfo();
    } else if (state.pdf1 || state.pdf2) {
        const pdf = state.pdf1 || state.pdf2;
        state.totalPages = pdf.numPages;
        state.currentPage = 1;
        prevPageBtn.disabled = true;
        nextPageBtn.disabled = true;
        updatePageInfo();
    }
}

// Update page info display
function updatePageInfo() {
    if (state.totalPages > 0) {
        pageInfo.textContent = `Page ${state.currentPage} of ${state.totalPages}`;
    } else {
        pageInfo.textContent = 'No PDFs loaded';
    }
}

// Render pages
async function renderPages() {
    if (state.pdf1) {
        await renderPDFPage(state.pdf1, state.currentPage, canvas1);
    }

    if (state.pdf2) {
        await renderPDFPage(state.pdf2, state.currentPage, canvas2);
    }

    // Compare if both PDFs are loaded
    if (state.pdf1 && state.pdf2) {
        await comparePagesAndHighlightDifferences();
    } else {
        // Clear diff canvas if only one PDF
        const ctx = canvasDiff.getContext('2d');
        ctx.clearRect(0, 0, canvasDiff.width, canvasDiff.height);
        diffStatus.textContent = '';
    }

    updatePageInfo();
}

// Render a single PDF page to canvas
async function renderPDFPage(pdf, pageNumber, canvas) {
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 1.5 });

    canvas.width = viewport.width;
    canvas.height = viewport.height;

    const context = canvas.getContext('2d');
    const renderContext = {
        canvasContext: context,
        viewport: viewport
    };

    await page.render(renderContext).promise;
}

// Compare pages and highlight differences
async function comparePagesAndHighlightDifferences() {
    // Get image data from both canvases
    const ctx1 = canvas1.getContext('2d');
    const ctx2 = canvas2.getContext('2d');

    // Make sure canvases are the same size for comparison
    const width = Math.max(canvas1.width, canvas2.width);
    const height = Math.max(canvas1.height, canvas2.height);

    // Resize diff canvas
    canvasDiff.width = width;
    canvasDiff.height = height;

    const ctxDiff = canvasDiff.getContext('2d');

    // Get image data
    const imageData1 = ctx1.getImageData(0, 0, canvas1.width, canvas1.height);
    const imageData2 = ctx2.getImageData(0, 0, canvas2.width, canvas2.height);

    // Create diff image data
    const diffImageData = ctxDiff.createImageData(width, height);

    let differenceCount = 0;
    const threshold = 10; // Sensitivity threshold for color difference

    // Compare pixels
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const index = (y * width + x) * 4;
            const index1 = (y * canvas1.width + x) * 4;
            const index2 = (y * canvas2.width + x) * 4;

            // Check if pixel is within bounds of both canvases
            const inBounds1 = x < canvas1.width && y < canvas1.height;
            const inBounds2 = x < canvas2.width && y < canvas2.height;

            if (!inBounds1 || !inBounds2) {
                // Different sizes - highlight in red
                diffImageData.data[index] = 255;     // Red
                diffImageData.data[index + 1] = 0;   // Green
                diffImageData.data[index + 2] = 0;   // Blue
                diffImageData.data[index + 3] = 100; // Alpha
                differenceCount++;
                continue;
            }

            const r1 = imageData1.data[index1];
            const g1 = imageData1.data[index1 + 1];
            const b1 = imageData1.data[index1 + 2];

            const r2 = imageData2.data[index2];
            const g2 = imageData2.data[index2 + 1];
            const b2 = imageData2.data[index2 + 2];

            // Calculate difference
            const diffR = Math.abs(r1 - r2);
            const diffG = Math.abs(g1 - g2);
            const diffB = Math.abs(b1 - b2);
            const totalDiff = diffR + diffG + diffB;

            if (totalDiff > threshold) {
                // Highlight difference in red
                diffImageData.data[index] = 255;     // Red
                diffImageData.data[index + 1] = 0;   // Green
                diffImageData.data[index + 2] = 0;   // Blue
                diffImageData.data[index + 3] = 150; // Alpha (semi-transparent)
                differenceCount++;
            } else {
                // No difference - make transparent
                diffImageData.data[index] = 0;
                diffImageData.data[index + 1] = 0;
                diffImageData.data[index + 2] = 0;
                diffImageData.data[index + 3] = 0;
            }
        }
    }

    // Draw the diff image
    ctxDiff.putImageData(diffImageData, 0, 0);

    // Update status
    const totalPixels = width * height;
    const diffPercentage = ((differenceCount / totalPixels) * 100).toFixed(2);

    if (differenceCount > 0) {
        diffStatus.textContent = `${diffPercentage}% different (${differenceCount.toLocaleString()} pixels)`;
        diffStatus.className = 'has-diff';
    } else {
        diffStatus.textContent = 'No differences detected';
        diffStatus.className = 'no-diff';
    }
}

// Page navigation
prevPageBtn.addEventListener('click', async () => {
    if (state.currentPage > 1) {
        state.currentPage--;
        await renderPages();
        updateNavigationButtons();
    }
});

nextPageBtn.addEventListener('click', async () => {
    if (state.currentPage < state.totalPages) {
        state.currentPage++;
        await renderPages();
        updateNavigationButtons();
    }
});

function updateNavigationButtons() {
    prevPageBtn.disabled = state.currentPage <= 1;
    nextPageBtn.disabled = state.currentPage >= state.totalPages;
}

// Initialize drop zones
setupDropZone(dropZone1, 'pdf1', fileName1);
setupDropZone(dropZone2, 'pdf2', fileName2);

console.log('PDF Comparison Tool initialized');
