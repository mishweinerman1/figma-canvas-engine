import { Viewport } from './Viewport';
import { Layer } from '../layers/Layer';
import { BoundingBox } from '../math/Geometry';
import { EventSystem, Events } from './EventSystem';

/**
 * Canvas rendering pipeline with performance optimizations
 */
export class Renderer {
  private mainCanvas: HTMLCanvasElement;
  private offscreenCanvas: HTMLCanvasElement;
  private hitTestCanvas: HTMLCanvasElement;
  private mainCtx: CanvasRenderingContext2D;
  private offscreenCtx: CanvasRenderingContext2D;
  private hitTestCtx: CanvasRenderingContext2D;
  private eventSystem: EventSystem;

  // Performance optimizations
  private dirtyRects: BoundingBox[] = [];
  private layerCache: Map<string, HTMLCanvasElement> = new Map();
  private needsFullRender: boolean = true;
  private animationFrameId: number | null = null;
  private isRendering: boolean = false;

  // Background
  private backgroundColor: string = '#ffffff';
  private showGrid: boolean = false;

  constructor(
    canvas: HTMLCanvasElement,
    eventSystem: EventSystem,
    width: number = 0,
    height: number = 0
  ) {
    this.mainCanvas = canvas;
    this.eventSystem = eventSystem;

    // Set canvas size
    if (width > 0 && height > 0) {
      this.setSize(width, height);
    } else {
      this.setSize(canvas.width || 800, canvas.height || 600);
    }

    // Get contexts
    const mainCtx = canvas.getContext('2d', { alpha: false });
    if (!mainCtx) {
      throw new Error('Failed to get 2D context from canvas');
    }
    this.mainCtx = mainCtx;

    // Create offscreen canvas for layer caching
    this.offscreenCanvas = document.createElement('canvas');
    this.offscreenCanvas.width = this.mainCanvas.width;
    this.offscreenCanvas.height = this.mainCanvas.height;
    const offscreenCtx = this.offscreenCanvas.getContext('2d');
    if (!offscreenCtx) {
      throw new Error('Failed to get 2D context from offscreen canvas');
    }
    this.offscreenCtx = offscreenCtx;

    // Create hit test canvas (for mouse interaction)
    this.hitTestCanvas = document.createElement('canvas');
    this.hitTestCanvas.width = this.mainCanvas.width;
    this.hitTestCanvas.height = this.mainCanvas.height;
    const hitTestCtx = this.hitTestCanvas.getContext('2d');
    if (!hitTestCtx) {
      throw new Error('Failed to get 2D context from hit test canvas');
    }
    this.hitTestCtx = hitTestCtx;
  }

  /**
   * Set canvas size
   */
  setSize(width: number, height: number): void {
    this.mainCanvas.width = width;
    this.mainCanvas.height = height;
    this.offscreenCanvas.width = width;
    this.offscreenCanvas.height = height;
    this.hitTestCanvas.width = width;
    this.hitTestCanvas.height = height;
    this.needsFullRender = true;
  }

  /**
   * Set background color
   */
  setBackgroundColor(color: string): void {
    this.backgroundColor = color;
    this.needsFullRender = true;
  }

  /**
   * Render layers with viewport
   */
  render(viewport: Viewport, layers: Layer[], gridSystem?: any): void {
    if (this.isRendering) return;
    this.isRendering = true;

    const startTime = performance.now();

    // Clear main canvas
    this.mainCtx.fillStyle = this.backgroundColor;
    this.mainCtx.fillRect(0, 0, this.mainCanvas.width, this.mainCanvas.height);

    // Apply viewport transform
    this.mainCtx.save();
    const transform = viewport.getTransformMatrix();
    transform.applyToContext(this.mainCtx);

    // Cull layers outside viewport
    const visibleLayers = this.cullLayers(layers, viewport);

    // Render visible layers
    visibleLayers.forEach((layer) => {
      if (!layer.visible) return;

      this.mainCtx.save();

      // Apply layer transform
      const layerTransform = layer.getTransformMatrix();
      layerTransform.applyToContext(this.mainCtx);

      // Set opacity
      this.mainCtx.globalAlpha = layer.opacity;

      // Set blend mode
      this.mainCtx.globalCompositeOperation = layer.blendMode;

      // Render layer
      layer.render(this.mainCtx, viewport);

      this.mainCtx.restore();
    });

    // Render grid if provided
    if (gridSystem && gridSystem.visible) {
      this.mainCtx.save();
      gridSystem.render(this.mainCtx, viewport);
      this.mainCtx.restore();
    }

    this.mainCtx.restore();

    // Render selection overlays
    this.renderSelectionOverlays(viewport, layers);

    const renderTime = performance.now() - startTime;
    this.eventSystem.emit(Events.CANVAS_RENDERED, { renderTime });

    this.isRendering = false;
  }

  /**
   * Render with requestAnimationFrame (for smooth updates)
   */
  renderAsync(viewport: Viewport, layers: Layer[], gridSystem?: any): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }

    this.animationFrameId = requestAnimationFrame(() => {
      this.render(viewport, layers, gridSystem);
      this.animationFrameId = null;
    });
  }

  /**
   * Cull layers outside viewport
   */
  private cullLayers(layers: Layer[], viewport: Viewport): Layer[] {
    const viewportBounds = viewport.getViewportBounds();
    return layers.filter((layer) => layer.isVisibleInViewport(viewport));
  }

  /**
   * Render selection overlays (handles, bounding boxes, etc.)
   */
  private renderSelectionOverlays(viewport: Viewport, layers: Layer[]): void {
    // This will be enhanced by tools system
    // For now, just a placeholder
  }

  /**
   * Mark a region as dirty (needs re-render)
   */
  markDirty(bounds: BoundingBox): void {
    this.dirtyRects.push(bounds);
    this.needsFullRender = false;
  }

  /**
   * Clear dirty regions
   */
  clearDirty(): void {
    this.dirtyRects = [];
    this.needsFullRender = true;
  }

  /**
   * Cache a layer to offscreen canvas
   */
  cacheLayer(layer: Layer, viewport: Viewport): void {
    // Clear cache for this layer
    this.layerCache.delete(layer.id);

    // Create cache canvas
    const cacheCanvas = document.createElement('canvas');
    cacheCanvas.width = layer.width;
    cacheCanvas.height = layer.height;
    const cacheCtx = cacheCanvas.getContext('2d');
    if (!cacheCtx) return;

    // Render layer to cache
    cacheCtx.save();
    layer.render(cacheCtx, viewport);
    cacheCtx.restore();

    this.layerCache.set(layer.id, cacheCanvas);
  }

  /**
   * Get cached layer
   */
  getCachedLayer(layerId: string): HTMLCanvasElement | null {
    return this.layerCache.get(layerId) || null;
  }

  /**
   * Clear layer cache
   */
  clearCache(): void {
    this.layerCache.clear();
  }

  /**
   * Get canvas element
   */
  getCanvas(): HTMLCanvasElement {
    return this.mainCanvas;
  }

  /**
   * Get rendering context
   */
  getContext(): CanvasRenderingContext2D {
    return this.mainCtx;
  }

  /**
   * Export canvas as image
   */
  exportAsImage(format: 'png' | 'jpeg' = 'png', quality: number = 0.92): string {
    return this.mainCanvas.toDataURL(`image/${format}`, quality);
  }

  /**
   * Export canvas as blob
   */
  async exportAsBlob(format: 'png' | 'jpeg' = 'png', quality: number = 0.92): Promise<Blob> {
    return new Promise((resolve, reject) => {
      this.mainCanvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to export canvas as blob'));
          }
        },
        `image/${format}`,
        quality
      );
    });
  }
}

