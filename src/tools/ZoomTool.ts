import { Tool } from './Tool';
import { Vector2 } from '../math/Vector2';

/**
 * Zoom tool
 */
export class ZoomTool extends Tool {
  getCursor(): string {
    return 'zoom-in';
  }

  onMouseDown(point: Vector2, event: MouseEvent): void {
    const currentZoom = this.viewport.getZoom();
    const newZoom = event.shiftKey ? currentZoom * 0.9 : currentZoom * 1.1;
    this.viewport.zoomTo(newZoom, point, 200);
  }

  onMouseWheel(point: Vector2, delta: number, event: WheelEvent): void {
    this.viewport.zoomBy(delta, point);
  }
}

