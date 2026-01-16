import { Vector2 } from '../math/Vector2';
import { BoundingBox } from '../math/Geometry';
import { Matrix2D } from '../math/Matrix2D';
import { Viewport } from '../core/Viewport';
import { BlendMode } from '../types';

/**
 * Base layer class that all layer types extend
 */
export abstract class Layer {
  id: string;
  name: string;
  x: number = 0;
  y: number = 0;
  width: number = 0;
  height: number = 0;
  rotation: number = 0; // degrees
  scaleX: number = 1;
  scaleY: number = 1;
  opacity: number = 1;
  visible: boolean = true;
  locked: boolean = false;
  blendMode: BlendMode = 'normal';

  constructor(id: string, name: string = 'Layer') {
    this.id = id;
    this.name = name;
  }

  /**
   * Get bounding box
   */
  getBounds(): BoundingBox {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
    };
  }

  /**
   * Set position
   */
  setPosition(x: number, y: number): void {
    this.x = x;
    this.y = y;
  }

  /**
   * Set size
   */
  setSize(width: number, height: number): void {
    this.width = width;
    this.height = height;
  }

  /**
   * Set rotation (in degrees)
   */
  setRotation(degrees: number): void {
    this.rotation = degrees;
  }

  /**
   * Set scale
   */
  setScale(scaleX: number, scaleY?: number): void {
    this.scaleX = scaleX;
    this.scaleY = scaleY !== undefined ? scaleY : scaleX;
  }

  /**
   * Get transformation matrix for this layer
   */
  getTransformMatrix(): Matrix2D {
    const centerX = this.x + this.width / 2;
    const centerY = this.y + this.height / 2;

    return Matrix2D.translation(centerX, centerY)
      .rotate((this.rotation * Math.PI) / 180)
      .scale(this.scaleX, this.scaleY)
      .translate(-this.width / 2, -this.height / 2);
  }

  /**
   * Check if a point (in world coordinates) hits this layer
   */
  abstract hitTest(point: Vector2): boolean;

  /**
   * Render the layer
   */
  abstract render(ctx: CanvasRenderingContext2D, viewport: Viewport): void;

  /**
   * Get center point of layer
   */
  getCenter(): Vector2 {
    return {
      x: this.x + this.width / 2,
      y: this.y + this.height / 2,
    };
  }

  /**
   * Check if layer is visible in viewport
   */
  isVisibleInViewport(viewport: Viewport): boolean {
    if (!this.visible) return false;

    const viewportBounds = viewport.getViewportBounds();
    const bounds = this.getBounds();

    return !(
      bounds.x + bounds.width < viewportBounds.x ||
      bounds.x > viewportBounds.x + viewportBounds.width ||
      bounds.y + bounds.height < viewportBounds.y ||
      bounds.y > viewportBounds.y + viewportBounds.height
    );
  }

  /**
   * Clone the layer (must be implemented by subclasses)
   */
  abstract clone(): Layer;

  /**
   * Serialize layer to JSON
   */
  toJSON(): any {
    return {
      id: this.id,
      name: this.name,
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
      rotation: this.rotation,
      scaleX: this.scaleX,
      scaleY: this.scaleY,
      opacity: this.opacity,
      visible: this.visible,
      locked: this.locked,
      blendMode: this.blendMode,
    };
  }
}

