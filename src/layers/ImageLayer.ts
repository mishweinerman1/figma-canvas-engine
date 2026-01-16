import { Layer } from './Layer';
import { Vector2 } from '../math/Vector2';
import { BoundingBox } from '../math/Geometry';
import { Viewport } from '../core/Viewport';
import { ImageProcessor } from '../utils/ImageProcessor';
import { ImageFilters } from '../types';

/**
 * Image layer with editing capabilities
 */
export class ImageLayer extends Layer {
  image: HTMLImageElement | ImageBitmap | null = null;
  originalImage: HTMLImageElement | ImageBitmap | null = null;
  cropRect: BoundingBox | null = null;
  filters: ImageFilters = {};
  maintainAspectRatio: boolean = true;

  constructor(id: string, name: string = 'Image') {
    super(id, name);
  }

  /**
   * Load image from URL
   */
  async loadImage(url: string): Promise<void> {
    const img = await ImageProcessor.loadImage(url);
    this.originalImage = img;
    this.image = img;
    this.width = img.width;
    this.height = img.height;
  }

  /**
   * Set image directly
   */
  setImage(image: HTMLImageElement | ImageBitmap): void {
    this.originalImage = image;
    this.image = image;
    this.width = image.width;
    this.height = image.height;
  }

  /**
   * Apply crop
   */
  async applyCrop(rect: BoundingBox): Promise<void> {
    if (!this.originalImage) return;

    this.cropRect = rect;
    const cropped = await ImageProcessor.crop(this.originalImage, rect);
    
    // Apply filters if any
    if (Object.keys(this.filters).length > 0) {
      this.image = await ImageProcessor.applyFilters(cropped, this.filters);
    } else {
      this.image = cropped;
    }

    this.width = rect.width;
    this.height = rect.height;
  }

  /**
   * Remove crop
   */
  async removeCrop(): Promise<void> {
    if (!this.originalImage) return;

    this.cropRect = null;
    
    // Apply filters if any
    if (Object.keys(this.filters).length > 0) {
      this.image = await ImageProcessor.applyFilters(this.originalImage, this.filters);
    } else {
      this.image = this.originalImage;
    }

    this.width = this.originalImage.width;
    this.height = this.originalImage.height;
  }

  /**
   * Apply filter
   */
  async applyFilter(filterType: keyof ImageFilters, value: number): Promise<void> {
    if (!this.originalImage) return;

    this.filters[filterType] = value;

    const imageToFilter = this.cropRect
      ? await ImageProcessor.crop(this.originalImage, this.cropRect)
      : this.originalImage;

    this.image = await ImageProcessor.applyFilters(imageToFilter, this.filters);
  }

  /**
   * Remove all filters
   */
  async removeFilters(): Promise<void> {
    if (!this.originalImage) return;

    this.filters = {};

    if (this.cropRect) {
      this.image = await ImageProcessor.crop(this.originalImage, this.cropRect);
    } else {
      this.image = this.originalImage;
    }
  }

  /**
   * Resize image
   */
  async resize(newWidth: number, newHeight: number): Promise<void> {
    if (!this.image) return;

    const resized = await ImageProcessor.resize(
      this.image,
      newWidth,
      newHeight,
      this.maintainAspectRatio
    );

    this.image = resized;
    this.width = resized.width;
    this.height = resized.height;
  }

  /**
   * Rotate image
   */
  async rotate(angle: number): Promise<void> {
    if (!this.image) return;

    const rotated = await ImageProcessor.rotate(this.image, angle);
    this.image = rotated;
    this.width = rotated.width;
    this.height = rotated.height;
  }

  /**
   * Get edited image
   */
  getEditedImage(): HTMLImageElement | ImageBitmap | null {
    return this.image;
  }

  /**
   * Hit test
   */
  hitTest(point: Vector2): boolean {
    const bounds = this.getBounds();
    return (
      point.x >= bounds.x &&
      point.x <= bounds.x + bounds.width &&
      point.y >= bounds.y &&
      point.y <= bounds.y + bounds.height
    );
  }

  /**
   * Render the layer
   */
  render(ctx: CanvasRenderingContext2D, viewport: Viewport): void {
    if (!this.image) return;

    ctx.drawImage(this.image, 0, 0, this.width, this.height);
  }

  /**
   * Clone the layer
   */
  clone(): Layer {
    const cloned = new ImageLayer(this.id + '_clone', this.name + ' Copy');
    cloned.x = this.x;
    cloned.y = this.y;
    cloned.width = this.width;
    cloned.height = this.height;
    cloned.rotation = this.rotation;
    cloned.scaleX = this.scaleX;
    cloned.scaleY = this.scaleY;
    cloned.opacity = this.opacity;
    cloned.visible = this.visible;
    cloned.locked = this.locked;
    cloned.blendMode = this.blendMode;
    
    // Note: Images are not deep cloned - they share the same reference
    // For true cloning, you'd need to copy the image data
    cloned.image = this.image;
    cloned.originalImage = this.originalImage;
    cloned.cropRect = this.cropRect ? { ...this.cropRect } : null;
    cloned.filters = { ...this.filters };
    cloned.maintainAspectRatio = this.maintainAspectRatio;

    return cloned;
  }

  /**
   * Serialize to JSON
   */
  toJSON(): any {
    const base = super.toJSON();
    return {
      ...base,
      type: 'image',
      imageUrl: this.image instanceof HTMLImageElement ? this.image.src : null,
      cropRect: this.cropRect,
      filters: this.filters,
      maintainAspectRatio: this.maintainAspectRatio,
    };
  }
}

