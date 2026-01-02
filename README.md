# PDF Comparison Tool

A vanilla JavaScript tool for comparing two PDF files side-by-side with visual difference highlighting.

## Features

- **Drag & Drop Interface**: Drop PDF files into designated zones
- **Side-by-Side Comparison**: View both PDFs simultaneously
- **Difference Highlighting**: Automatically highlights differences in red
- **Page Navigation**: Browse through multiple pages
- **Pixel-Perfect Detection**: Compares PDFs at the pixel level
- **No Dependencies**: Pure vanilla JavaScript (except PDF.js)

## Usage

1. Open `index.html` in a modern web browser
2. Drag and drop your first PDF into the left drop zone
3. Drag and drop your second PDF into the right drop zone
4. The tool will automatically display both PDFs and highlight differences
5. Use Previous/Next buttons to navigate through pages

## Technologies

- **PDF.js**: Mozilla's PDF rendering library
- **Canvas API**: For rendering and pixel comparison
- **Vanilla JavaScript**: No frameworks required

## How It Works

1. **PDF Loading**: Uses PDF.js to load and parse PDF files
2. **Canvas Rendering**: Renders each PDF page to a canvas element at 1.5x scale
3. **Pixel Comparison**: Compares RGB values of each pixel between the two canvases
4. **Difference Visualization**: Highlights differing pixels in semi-transparent red
5. **Statistics**: Shows percentage and count of different pixels

## Browser Compatibility

Requires a modern browser with support for:
- HTML5 Canvas
- ES6+ JavaScript
- FileReader API
- Drag and Drop API

## Notes

- Compares up to the minimum number of pages between both PDFs
- Uses a threshold of 10 for color difference detection (adjustable in code)
- Differences are highlighted with 150 alpha transparency for visibility
