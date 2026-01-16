import { Layer } from './Layer';
import { Vector2 } from '../math/Vector2';
import { EventSystem, Events } from '../core/EventSystem';

/**
 * Manages layer ordering, selection, and operations
 */
export class LayerManager {
  private layers: Layer[] = [];
  private selectedLayerIds: Set<string> = new Set();
  private eventSystem: EventSystem;

  constructor(eventSystem: EventSystem) {
    this.eventSystem = eventSystem;
  }

  /**
   * Add a layer
   */
  addLayer(layer: Layer, index?: number): void {
    if (index !== undefined && index >= 0 && index <= this.layers.length) {
      this.layers.splice(index, 0, layer);
    } else {
      this.layers.push(layer);
    }

    this.eventSystem.emit(Events.LAYER_ADDED, {
      layerId: layer.id,
      layer,
    });
  }

  /**
   * Remove a layer
   */
  removeLayer(layerId: string): boolean {
    const index = this.layers.findIndex((l) => l.id === layerId);
    if (index === -1) return false;

    this.layers.splice(index, 1);
    this.selectedLayerIds.delete(layerId);

    this.eventSystem.emit(Events.LAYER_REMOVED, {
      layerId,
    });

    return true;
  }

  /**
   * Get layer by ID
   */
  getLayer(layerId: string): Layer | null {
    return this.layers.find((l) => l.id === layerId) || null;
  }

  /**
   * Get all layers
   */
  getLayers(): Layer[] {
    return [...this.layers];
  }

  /**
   * Get layer count
   */
  getLayerCount(): number {
    return this.layers.length;
  }

  /**
   * Reorder layer
   */
  reorderLayer(layerId: string, newIndex: number): boolean {
    const currentIndex = this.layers.findIndex((l) => l.id === layerId);
    if (currentIndex === -1) return false;

    if (newIndex < 0 || newIndex >= this.layers.length) return false;

    const layer = this.layers.splice(currentIndex, 1)[0];
    this.layers.splice(newIndex, 0, layer);

    this.eventSystem.emit(Events.LAYER_UPDATED, {
      layerId,
      layer,
    });

    return true;
  }

  /**
   * Move layer up (towards front)
   */
  moveLayerUp(layerId: string): boolean {
    const index = this.layers.findIndex((l) => l.id === layerId);
    if (index === -1 || index === this.layers.length - 1) return false;

    return this.reorderLayer(layerId, index + 1);
  }

  /**
   * Move layer down (towards back)
   */
  moveLayerDown(layerId: string): boolean {
    const index = this.layers.findIndex((l) => l.id === layerId);
    if (index === -1 || index === 0) return false;

    return this.reorderLayer(layerId, index - 1);
  }

  /**
   * Move layer to front
   */
  moveLayerToFront(layerId: string): boolean {
    return this.reorderLayer(layerId, this.layers.length - 1);
  }

  /**
   * Move layer to back
   */
  moveLayerToBack(layerId: string): boolean {
    return this.reorderLayer(layerId, 0);
  }

  /**
   * Get layer at a point (in world coordinates)
   * Returns the topmost visible layer
   */
  getLayerAtPoint(point: Vector2): Layer | null {
    // Iterate in reverse to check top layers first
    for (let i = this.layers.length - 1; i >= 0; i--) {
      const layer = this.layers[i];
      if (layer.visible && layer.hitTest(point)) {
        return layer;
      }
    }
    return null;
  }

  /**
   * Get all layers at a point
   */
  getLayersAtPoint(point: Vector2): Layer[] {
    const result: Layer[] = [];
    for (let i = this.layers.length - 1; i >= 0; i--) {
      const layer = this.layers[i];
      if (layer.visible && layer.hitTest(point)) {
        result.push(layer);
      }
    }
    return result;
  }

  /**
   * Select a layer
   */
  selectLayer(layerId: string, addToSelection: boolean = false): void {
    if (!addToSelection) {
      this.selectedLayerIds.clear();
    }

    if (this.getLayer(layerId)) {
      this.selectedLayerIds.add(layerId);
      this.eventSystem.emit(Events.LAYER_SELECTED, {
        layerId,
      });
    }
  }

  /**
   * Deselect a layer
   */
  deselectLayer(layerId: string): void {
    if (this.selectedLayerIds.delete(layerId)) {
      this.eventSystem.emit(Events.LAYER_DESELECTED, {
        layerId,
      });
    }
  }

  /**
   * Clear selection
   */
  clearSelection(): void {
    const ids = Array.from(this.selectedLayerIds);
    this.selectedLayerIds.clear();
    ids.forEach((id) => {
      this.eventSystem.emit(Events.LAYER_DESELECTED, { layerId: id });
    });
  }

  /**
   * Select all layers
   */
  selectAll(): void {
    this.layers.forEach((layer) => {
      this.selectedLayerIds.add(layer.id);
    });
    this.eventSystem.emit(Events.LAYER_SELECTED, {
      layerId: 'all',
    });
  }

  /**
   * Get selected layers
   */
  getSelectedLayers(): Layer[] {
    return this.layers.filter((layer) => this.selectedLayerIds.has(layer.id));
  }

  /**
   * Get selected layer IDs
   */
  getSelectedLayerIds(): string[] {
    return Array.from(this.selectedLayerIds);
  }

  /**
   * Check if layer is selected
   */
  isSelected(layerId: string): boolean {
    return this.selectedLayerIds.has(layerId);
  }

  /**
   * Update layer (triggers update event)
   */
  updateLayer(layerId: string): void {
    const layer = this.getLayer(layerId);
    if (layer) {
      this.eventSystem.emit(Events.LAYER_UPDATED, {
        layerId,
        layer,
      });
    }
  }

  /**
   * Clear all layers
   */
  clear(): void {
    const ids = this.layers.map((l) => l.id);
    this.layers = [];
    this.selectedLayerIds.clear();
    
    ids.forEach((id) => {
      this.eventSystem.emit(Events.LAYER_REMOVED, { layerId: id });
    });
  }

  /**
   * Get layers in z-order (back to front)
   */
  getLayersInOrder(): Layer[] {
    return [...this.layers];
  }

  /**
   * Get layers in reverse z-order (front to back)
   */
  getLayersInReverseOrder(): Layer[] {
    return [...this.layers].reverse();
  }
}

