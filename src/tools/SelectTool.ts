import { Tool } from './Tool';
import { Vector2, Vector2Utils } from '../math/Vector2';
import { Events } from '../core/EventSystem';

/**
 * Selection and transform tool
 */
export class SelectTool extends Tool {
  private isDragging: boolean = false;
  private dragStart: Vector2 | null = null;
  private selectedLayerStartPos: Vector2 | null = null;

  getCursor(): string {
    return this.isDragging ? 'grabbing' : 'default';
  }

  onMouseDown(point: Vector2, event: MouseEvent): void {
    const worldPoint = this.viewport.screenToWorld(point);
    const layer = this.layerManager.getLayerAtPoint(worldPoint);

    if (layer && !layer.locked) {
      // Select layer
      const addToSelection = event.shiftKey;
      this.layerManager.selectLayer(layer.id, addToSelection);
      
      // Start dragging
      this.isDragging = true;
      this.dragStart = point;
      this.selectedLayerStartPos = { x: layer.x, y: layer.y };
    } else {
      // Deselect all
      this.layerManager.clearSelection();
    }
  }

  onMouseMove(point: Vector2, event: MouseEvent): void {
    if (this.isDragging && this.dragStart && this.selectedLayerStartPos) {
      const delta = Vector2Utils.subtract(point, this.dragStart);
      const worldDelta = {
        x: delta.x / this.viewport.getZoom(),
        y: delta.y / this.viewport.getZoom(),
      };

      const selectedLayers = this.layerManager.getSelectedLayers();
      selectedLayers.forEach((layer) => {
        layer.setPosition(
          this.selectedLayerStartPos!.x + worldDelta.x,
          this.selectedLayerStartPos!.y + worldDelta.y
        );
        this.layerManager.updateLayer(layer.id);
      });
    }
  }

  onMouseUp(point: Vector2, event: MouseEvent): void {
    if (this.isDragging) {
      this.isDragging = false;
      this.dragStart = null;
      this.selectedLayerStartPos = null;
    }
  }
}

