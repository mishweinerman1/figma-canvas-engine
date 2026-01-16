/**
 * Main entry point for the canvas engine
 */

// Core
export { CanvasEngine } from './core/CanvasEngine';
export { Viewport } from './core/Viewport';
export { Renderer } from './core/Renderer';
export { EventSystem, Events } from './core/EventSystem';

// Layers
export { Layer } from './layers/Layer';
export { LayerManager } from './layers/LayerManager';
export { ImageLayer } from './layers/ImageLayer';
export { TextLayer } from './layers/TextLayer';

// Tools
export { Tool } from './tools/Tool';
export { SelectTool } from './tools/SelectTool';
export { PanTool } from './tools/PanTool';
export { ZoomTool } from './tools/ZoomTool';
export { ImageEditTool } from './tools/ImageEditTool';

// Grid
export { GridSystem } from './grid/GridSystem';
export { SnapManager } from './grid/SnapManager';

// Math
export { Vector2, Vector2Utils } from './math/Vector2';
export { Matrix2D } from './math/Matrix2D';
export { Geometry, BoundingBox } from './math/Geometry';

// Utils
export { ImageProcessor } from './utils/ImageProcessor';
export { PerformanceMonitor } from './utils/PerformanceMonitor';

// UI
export { LayerPanel } from './ui/LayerPanel';
export { Toolbar } from './ui/Toolbar';
export { PropertiesPanel } from './ui/PropertiesPanel';

// Types
export * from './types';

