# PDF Comparison Tool

A vanilla JavaScript tool for comparing two PDF files side-by-side with visual difference highlighting.

## Features

- **Drag & Drop Interface**: Drop PDF files into designated zones
- **Side-by-Side Comparison**: View both PDFs simultaneously
- **Difference Highlighting**: Automatically highlights differences in red
- **Page Navigation**: Browse through multiple pages
- **Pixel-Perfect Detection**: Compares PDFs at the pixel level
- **No Dependencies**: Pure vanilla JavaScript (except PDF.js)

## How to Run

### Option 1: Direct File Opening (Simplest)
1. Simply double-click `index.html` to open it in your default browser
2. Start comparing PDFs immediately

### Option 2: Local Web Server (Recommended)
For better compatibility and to avoid CORS issues, use a local web server:

**Using Python:**
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

**Using Node.js:**
```bash
npx http-server -p 8000
```

**Using PHP:**
```bash
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

### Option 3: VS Code Live Server
1. Install the "Live Server" extension in VS Code
2. Right-click `index.html` and select "Open with Live Server"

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
