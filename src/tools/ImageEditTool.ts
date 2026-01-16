import { Tool } from './Tool';
import { Vector2 } from '../math/Vector2';
import { ImageLayer } from '../layers/ImageLayer';

/**
 * Image editing tool for crop, resize, etc.
 */
export class ImageEditTool extends Tool {
  private editingLayer: ImageLayer | null = null;
  private editMode: 'crop' | 'resize' | null = null;

  getCursor(): string {
    return 'crosshair';
  }

  onMouseDown(point: Vector2, event: MouseEvent): void {
    const worldPoint = this.viewport.screenToWorld(point);
    const layer = this.layerManager.getLayerAtPoint(worldPoint);
    
    if (layer instanceof ImageLayer) {
      this.editingLayer = layer;
      this.layerManager.selectLayer(layer.id);
      // TODO: Implement crop/resize handles
    }
  }

  onMouseMove(point: Vector2, event: MouseEvent): void {
    // TODO: Implement drag handles for crop/resize
  }

  onMouseUp(point: Vector2, event: MouseEvent): void {
    // TODO: Complete edit operation
  }

  protected onDeactivate(): void {
    this.editingLayer = null;
    this.editMode = null;
  }
}

