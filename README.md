# Canvas Engine

A high-performance canvas-based graphic design editor similar to Figma, built with vanilla TypeScript.

## Features

- **Seamless Zoom & Pan**: Smooth viewport navigation with zoom range 0.01x to 100x
- **Layer Management**: Full layer system with ordering, visibility, locking, and groups
- **Grid System**: Configurable grid with snap-to-grid functionality
- **Image Editing**: Crop, resize, rotate, and apply filters to images
- **Text Editing**: Rich text with typography controls
- **Performance Optimized**: Viewport culling, layer caching, and dirty rect tracking

## Architecture

The engine is built with a modular architecture:

- **Core**: CanvasEngine, Viewport, Renderer, EventSystem
- **Layers**: Base Layer class with ImageLayer and TextLayer implementations
- **Tools**: SelectTool, PanTool, ZoomTool, ImageEditTool
- **Grid**: GridSystem with snap-to-grid
- **Math**: Vector2, Matrix2D, Geometry utilities
- **UI**: LayerPanel, Toolbar, PropertiesPanel

## Usage

```typescript
import { CanvasEngine } from './canvas-engine';

const canvas = document.getElementById('canvas') as HTMLCanvasElement;
const engine = new CanvasEngine(canvas);

// Start the engine
engine.start();

// Add layers
const layerManager = engine.getLayerManager();
const imageLayer = new ImageLayer('img1', 'My Image');
await imageLayer.loadImage('https://example.com/image.jpg');
layerManager.addLayer(imageLayer);

// Select tool
engine.selectTool('select');

// Access viewport
const viewport = engine.getViewport();
viewport.zoomTo(2, { x: 400, y: 300 });
```

## Building

```bash
npm install
npm run build
```

## License

MIT

