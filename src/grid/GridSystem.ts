import { Vector2, Vector2Utils } from '../math/Vector2';
import { Viewport } from '../core/Viewport';
import { EventSystem, Events } from '../core/EventSystem';

/**
 * Grid system with visual grid rendering and snap-to-grid functionality
 */
export class GridSystem {
  size: number = 16;
  subDivisions: number = 4;
  visible: boolean = true;
  snapEnabled: boolean = true;
  snapTolerance: number = 4;
  color: string = '#e0e0e0';
  subColor: string = '#f0f0f0';
  private eventSystem: EventSystem;

  constructor(eventSystem: EventSystem) {
    this.eventSystem = eventSystem;
  }

  /**
   * Snap a point to the grid
   */
  snapPoint(point: Vector2): Vector2 {
    if (!this.snapEnabled) {
      return Vector2Utils.clone(point);
    }

    const snappedX = Math.round(point.x / this.size) * this.size;
    const snappedY = Math.round(point.y / this.size) * this.size;

    // Only snap if within tolerance
    const distX = Math.abs(point.x - snappedX);
    const distY = Math.abs(point.y - snappedY);

    return {
      x: distX <= this.snapTolerance ? snappedX : point.x,
      y: distY <= this.snapTolerance ? snappedY : point.y,
    };
  }

  /**
   * Snap a value to grid
   */
  snapValue(value: number): number {
    if (!this.snapEnabled) {
      return value;
    }
    return Math.round(value / this.size) * this.size;
  }

  /**
   * Render the grid
   */
  render(ctx: CanvasRenderingContext2D, viewport: Viewport): void {
    if (!this.visible) return;

    const viewportBounds = viewport.getViewportBounds();
    const zoom = viewport.getZoom();

    // Don't render grid if zoomed out too far
    if (zoom < 0.1) return;

    // Calculate grid spacing in world coordinates
    const gridSize = this.size;
    const subSize = gridSize / this.subDivisions;

    // Calculate visible grid bounds
    const startX = Math.floor(viewportBounds.x / gridSize) * gridSize;
    const endX = Math.ceil((viewportBounds.x + viewportBounds.width) / gridSize) * gridSize;
    const startY = Math.floor(viewportBounds.y / gridSize) * gridSize;
    const endY = Math.ceil((viewportBounds.y + viewportBounds.height) / gridSize) * gridSize;

    ctx.save();

    // Draw sub-grid lines (lighter)
    if (zoom > 0.5) {
      ctx.strokeStyle = this.subColor;
      ctx.lineWidth = 0.5 / zoom;
      ctx.beginPath();

      for (let x = startX; x <= endX; x += subSize) {
        ctx.moveTo(x, startY);
        ctx.lineTo(x, endY);
      }

      for (let y = startY; y <= endY; y += subSize) {
        ctx.moveTo(startX, y);
        ctx.lineTo(endX, y);
      }

      ctx.stroke();
    }

    // Draw main grid lines
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 1 / zoom;
    ctx.beginPath();

    for (let x = startX; x <= endX; x += gridSize) {
      ctx.moveTo(x, startY);
      ctx.lineTo(x, endY);
    }

    for (let y = startY; y <= endY; y += gridSize) {
      ctx.moveTo(startX, y);
      ctx.lineTo(endX, y);
    }

    ctx.stroke();

    ctx.restore();
  }

  /**
   * Toggle grid visibility
   */
  toggle(): void {
    this.visible = !this.visible;
    this.eventSystem.emit(Events.GRID_TOGGLED, { visible: this.visible });
  }

  /**
   * Set grid size
   */
  setSize(size: number): void {
    this.size = Math.max(1, size);
    this.eventSystem.emit(Events.GRID_SIZE_CHANGED, { size: this.size });
  }

  /**
   * Toggle snap
   */
  toggleSnap(): void {
    this.snapEnabled = !this.snapEnabled;
    this.eventSystem.emit(Events.GRID_SNAP_TOGGLED, { snapEnabled: this.snapEnabled });
  }

  /**
   * Set snap tolerance
   */
  setSnapTolerance(tolerance: number): void {
    this.snapTolerance = Math.max(0, tolerance);
  }

  /**
   * Set grid colors
   */
  setColors(mainColor: string, subColor?: string): void {
    this.color = mainColor;
    if (subColor) {
      this.subColor = subColor;
    }
  }
}

