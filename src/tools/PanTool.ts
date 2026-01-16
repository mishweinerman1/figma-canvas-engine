import { Tool } from './Tool';
import { Vector2, Vector2Utils } from '../math/Vector2';

/**
 * Pan tool for moving the viewport
 */
export class PanTool extends Tool {
  private isPanning: boolean = false;
  private panStart: Vector2 | null = null;
  private viewportStartPan: Vector2 | null = null;

  getCursor(): string {
    return this.isPanning ? 'grabbing' : 'grab';
  }

  onMouseDown(point: Vector2, event: MouseEvent): void {
    this.isPanning = true;
    this.panStart = point;
    this.viewportStartPan = this.viewport.getPan();
  }

  onMouseMove(point: Vector2, event: MouseEvent): void {
    if (this.isPanning && this.panStart && this.viewportStartPan) {
      const delta = Vector2Utils.subtract(point, this.panStart);
      const newPan = Vector2Utils.add(this.viewportStartPan, delta);
      this.viewport.setPan(newPan);
    }
  }

  onMouseUp(point: Vector2, event: MouseEvent): void {
    this.isPanning = false;
    this.panStart = null;
    this.viewportStartPan = null;
  }
}

