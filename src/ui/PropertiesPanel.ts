import { LayerManager } from '../layers/LayerManager';
import { Layer } from '../layers/Layer';
import { ImageLayer } from '../layers/ImageLayer';
import { TextLayer } from '../layers/TextLayer';
import { EventSystem, Events } from '../core/EventSystem';

/**
 * Properties panel UI component
 */
export class PropertiesPanel {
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
      <div class="properties-panel">
        <div class="properties-header">
          <h3>Properties</h3>
        </div>
        <div class="properties-content" id="propertiesContent">
          <div class="properties-empty">Select a layer to edit properties</div>
        </div>
      </div>
    `;
  }

  private attachListeners(): void {
    this.eventSystem.on(Events.LAYER_SELECTED, () => this.render());
    this.eventSystem.on(Events.LAYER_DESELECTED, () => this.render());
    this.eventSystem.on(Events.LAYER_UPDATED, () => this.render());
  }

  render(): void {
    const content = this.container.querySelector('#propertiesContent') as HTMLElement;
    if (!content) return;

    const selectedLayers = this.layerManager.getSelectedLayers();
    
    if (selectedLayers.length === 0) {
      content.innerHTML = '<div class="properties-empty">Select a layer to edit properties</div>';
      return;
    }

    if (selectedLayers.length > 1) {
      content.innerHTML = '<div class="properties-empty">Multiple layers selected</div>';
      return;
    }

    const layer = selectedLayers[0];
    content.innerHTML = this.renderLayerProperties(layer);
    this.attachPropertyListeners(layer);
  }

  private renderLayerProperties(layer: Layer): string {
    const baseProps = `
      <div class="property-group">
        <label>Name</label>
        <input type="text" class="property-input" data-property="name" value="${layer.name}">
      </div>
      <div class="property-group">
        <label>Position</label>
        <div class="property-row">
          <input type="number" class="property-input" data-property="x" value="${layer.x}" step="1">
          <input type="number" class="property-input" data-property="y" value="${layer.y}" step="1">
        </div>
      </div>
      <div class="property-group">
        <label>Size</label>
        <div class="property-row">
          <input type="number" class="property-input" data-property="width" value="${layer.width}" step="1">
          <input type="number" class="property-input" data-property="height" value="${layer.height}" step="1">
        </div>
      </div>
      <div class="property-group">
        <label>Rotation</label>
        <input type="number" class="property-input" data-property="rotation" value="${layer.rotation}" step="1">
      </div>
      <div class="property-group">
        <label>Opacity</label>
        <input type="range" class="property-slider" data-property="opacity" min="0" max="1" step="0.01" value="${layer.opacity}">
        <span class="property-value">${Math.round(layer.opacity * 100)}%</span>
      </div>
    `;

    let typeSpecificProps = '';

    if (layer instanceof ImageLayer) {
      typeSpecificProps = this.renderImageProperties(layer);
    } else if (layer instanceof TextLayer) {
      typeSpecificProps = this.renderTextProperties(layer);
    }

    return baseProps + typeSpecificProps;
  }

  private renderImageProperties(layer: ImageLayer): string {
    return `
      <div class="property-group">
        <label>Maintain Aspect Ratio</label>
        <input type="checkbox" class="property-checkbox" data-property="maintainAspectRatio" ${layer.maintainAspectRatio ? 'checked' : ''}>
      </div>
    `;
  }

  private renderTextProperties(layer: TextLayer): string {
    return `
      <div class="property-group">
        <label>Content</label>
        <textarea class="property-textarea" data-property="content">${layer.content}</textarea>
      </div>
      <div class="property-group">
        <label>Font Family</label>
        <select class="property-select" data-property="fontFamily">
          <option value="Arial" ${layer.fontFamily === 'Arial' ? 'selected' : ''}>Arial</option>
          <option value="Helvetica" ${layer.fontFamily === 'Helvetica' ? 'selected' : ''}>Helvetica</option>
          <option value="Times New Roman" ${layer.fontFamily === 'Times New Roman' ? 'selected' : ''}>Times New Roman</option>
          <option value="Courier New" ${layer.fontFamily === 'Courier New' ? 'selected' : ''}>Courier New</option>
        </select>
      </div>
      <div class="property-group">
        <label>Font Size</label>
        <input type="number" class="property-input" data-property="fontSize" value="${layer.fontSize}" step="1" min="8" max="200">
      </div>
      <div class="property-group">
        <label>Color</label>
        <input type="color" class="property-color" data-property="color" value="${layer.color}">
      </div>
    `;
  }

  private attachPropertyListeners(layer: Layer): void {
    const content = this.container.querySelector('#propertiesContent') as HTMLElement;
    if (!content) return;

    content.querySelectorAll('[data-property]').forEach((input) => {
      const property = input.getAttribute('data-property');
      if (!property) return;

      input.addEventListener('input', () => {
        const value = this.getInputValue(input);
        this.updateLayerProperty(layer, property, value);
      });

      input.addEventListener('change', () => {
        const value = this.getInputValue(input);
        this.updateLayerProperty(layer, property, value);
      });
    });
  }

  private getInputValue(input: Element): any {
    if (input instanceof HTMLInputElement) {
      if (input.type === 'checkbox') return input.checked;
      if (input.type === 'number') return parseFloat(input.value) || 0;
      if (input.type === 'range') return parseFloat(input.value) || 0;
      return input.value;
    }
    if (input instanceof HTMLTextAreaElement) return input.value;
    if (input instanceof HTMLSelectElement) return input.value;
    return null;
  }

  private updateLayerProperty(layer: Layer, property: string, value: any): void {
    if (property === 'name') {
      layer.name = value;
    } else if (property === 'x') {
      layer.setPosition(value, layer.y);
    } else if (property === 'y') {
      layer.setPosition(layer.x, value);
    } else if (property === 'width') {
      layer.setSize(value, layer.height);
    } else if (property === 'height') {
      layer.setSize(layer.width, value);
    } else if (property === 'rotation') {
      layer.setRotation(value);
    } else if (property === 'opacity') {
      layer.opacity = value;
    } else if (layer instanceof ImageLayer) {
      if (property === 'maintainAspectRatio') {
        layer.maintainAspectRatio = value;
      }
    } else if (layer instanceof TextLayer) {
      if (property === 'content') {
        layer.updateText(value);
      } else if (property === 'fontFamily') {
        layer.setFontFamily(value);
      } else if (property === 'fontSize') {
        layer.setFontSize(value);
      } else if (property === 'color') {
        layer.setColor(value);
      }
    }

    this.layerManager.updateLayer(layer.id);
    this.render(); // Re-render to update sliders, etc.
  }
}

