import { Vector2 } from '../math/Vector2';
import { BoundingBox } from '../math/Geometry';

/**
 * Layer blend modes
 */
export type BlendMode =
  | 'normal'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'
  | 'color-dodge'
  | 'color-burn'
  | 'hard-light'
  | 'soft-light'
  | 'difference'
  | 'exclusion';

/**
 * Image filter types
 */
export type FilterType = 'brightness' | 'contrast' | 'saturation' | 'hue' | 'blur';

/**
 * Image filters
 */
export interface ImageFilters {
  brightness?: number; // -100 to 100
  contrast?: number; // -100 to 100
  saturation?: number; // -100 to 100
  hue?: number; // -180 to 180
  blur?: number; // 0 to 100
}

/**
 * Text alignment
 */
export type TextAlign = 'left' | 'center' | 'right' | 'justify';

/**
 * Tool types
 */
export type ToolType = 'select' | 'pan' | 'zoom' | 'image-edit' | 'text' | 'shape';

/**
 * Canvas state for serialization
 */
export interface CanvasState {
  layers: LayerState[];
  viewport: ViewportState;
  grid: GridState;
  selection: string[];
}

/**
 * Layer state for serialization
 */
export interface LayerState {
  id: string;
  type: 'image' | 'text' | 'shape' | 'group';
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
  blendMode: BlendMode;
  // Type-specific properties
  [key: string]: any;
}

/**
 * Viewport state for serialization
 */
export interface ViewportState {
  zoom: number;
  panX: number;
  panY: number;
}

/**
 * Grid state for serialization
 */
export interface GridState {
  size: number;
  subDivisions: number;
  visible: boolean;
  snapEnabled: boolean;
  snapTolerance: number;
}

/**
 * Event data types
 */
export interface LayerEventData {
  layerId: string;
  layer?: any;
}

export interface ViewportEventData {
  zoom: number;
  pan: Vector2;
}

export interface GridEventData {
  visible?: boolean;
  snapEnabled?: boolean;
  size?: number;
}

