import { Vector2 } from '../math/Vector2';
import { Viewport } from '../core/Viewport';
import { LayerManager } from '../layers/LayerManager';
import { EventSystem } from '../core/EventSystem';

/**
 * Base tool interface
 */
export abstract class Tool {
  protected layerManager: LayerManager;
  protected viewport: Viewport;
  protected eventSystem: EventSystem;
  protected isActive: boolean = false;

  constructor(
    layerManager: LayerManager,
    viewport: Viewport,
    eventSystem: EventSystem
  ) {
    this.layerManager = layerManager;
    this.viewport = viewport;
    this.eventSystem = eventSystem;
  }

  /**
   * Activate the tool
   */
  activate(): void {
    this.isActive = true;
    this.onActivate();
  }

  /**
   * Deactivate the tool
   */
  deactivate(): void {
    this.isActive = false;
    this.onDeactivate();
  }

  /**
   * Handle mouse down
   */
  abstract onMouseDown(point: Vector2, event: MouseEvent): void;

  /**
   * Handle mouse move
   */
  abstract onMouseMove(point: Vector2, event: MouseEvent): void;

  /**
   * Handle mouse up
   */
  abstract onMouseUp(point: Vector2, event: MouseEvent): void;

  /**
   * Handle mouse wheel (for zoom)
   */
  onMouseWheel(point: Vector2, delta: number, event: WheelEvent): void {
    // Default: zoom at point
    this.viewport.zoomBy(delta, point);
  }

  /**
   * Called when tool is activated
   */
  protected onActivate(): void {
    // Override in subclasses
  }

  /**
   * Called when tool is deactivated
   */
  protected onDeactivate(): void {
    // Override in subclasses
  }

  /**
   * Get cursor style for this tool
   */
  getCursor(): string {
    return 'default';
  }
}

