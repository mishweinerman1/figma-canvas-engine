import { LayerManager } from '../layers/LayerManager';
import { Layer } from '../layers/Layer';
import { EventSystem, Events } from '../core/EventSystem';

/**
 * Layer panel UI component
 */
export class LayerPanel {
  private container: HTMLElement;
  private layerManager: LayerManager;
  private eventSystem: EventSystem;

  constructor(container: HTMLElement, layerManager: LayerManager, eventSystem: EventSystem) {
    this.container = container;
    this.layerManager = layerManager;
    this.eventSystem = eventSystem;
    this.setup();
    this.attachListeners();
  }

  private setup(): void {
    this.container.innerHTML = `
      <div class="layer-panel">
        <div class="layer-panel-header">
          <h3>Layers</h3>
        </div>
        <div class="layer-list" id="layerList"></div>
      </div>
    `;
  }

  private attachListeners(): void {
    this.eventSystem.on(Events.LAYER_ADDED, () => this.render());
    this.eventSystem.on(Events.LAYER_REMOVED, () => this.render());
    this.eventSystem.on(Events.LAYER_SELECTED, () => this.render());
    this.eventSystem.on(Events.LAYER_DESELECTED, () => this.render());
    this.eventSystem.on(Events.LAYER_UPDATED, () => this.render());
  }

  render(): void {
    const list = this.container.querySelector('#layerList') as HTMLElement;
    if (!list) return;

    const layers = this.layerManager.getLayersInReverseOrder();
    const selectedIds = new Set(this.layerManager.getSelectedLayerIds());

    list.innerHTML = layers.map((layer) => {
      const isSelected = selectedIds.has(layer.id);
      const visibilityIcon = layer.visible ? '👁️' : '🚫';
      const lockIcon = layer.locked ? '🔒' : '🔓';

      return `
        <div class="layer-item ${isSelected ? 'selected' : ''}" data-layer-id="${layer.id}">
          <div class="layer-item-content">
            <span class="layer-icon">${this.getLayerIcon(layer)}</span>
            <span class="layer-name">${layer.name}</span>
          </div>
          <div class="layer-controls">
            <button class="layer-toggle" data-action="visibility" title="${layer.visible ? 'Hide' : 'Show'}">
              ${visibilityIcon}
            </button>
            <button class="layer-toggle" data-action="lock" title="${layer.locked ? 'Unlock' : 'Lock'}">
              ${lockIcon}
            </button>
          </div>
        </div>
      `;
    }).join('');

    // Attach event listeners
    list.querySelectorAll('.layer-item').forEach((item) => {
      const layerId = item.getAttribute('data-layer-id');
      if (!layerId) return;

      item.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('.layer-controls')) return;
        const shiftKey = (e as MouseEvent).shiftKey;
        this.layerManager.selectLayer(layerId, shiftKey);
      });

      item.querySelectorAll('.layer-toggle').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const action = btn.getAttribute('data-action');
          const layer = this.layerManager.getLayer(layerId);
          if (!layer) return;

          if (action === 'visibility') {
            layer.visible = !layer.visible;
            this.layerManager.updateLayer(layerId);
          } else if (action === 'lock') {
            layer.locked = !layer.locked;
            this.layerManager.updateLayer(layerId);
          }
        });
      });
    });
  }

  private getLayerIcon(layer: Layer): string {
    if (layer.constructor.name === 'ImageLayer') return '🖼️';
    if (layer.constructor.name === 'TextLayer') return '📝';
    return '📄';
  }
}

