import { BoundingBox } from '../math/Geometry';
import { ImageFilters, FilterType } from '../types';

/**
 * Image manipulation utilities
 */
export class ImageProcessor {
  /**
   * Apply filters to an image
   */
  static async applyFilters(
    image: HTMLImageElement | ImageBitmap,
    filters: ImageFilters
  ): Promise<ImageBitmap> {
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get canvas context');
    }

    ctx.drawImage(image, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    // Apply filters
    if (filters.brightness !== undefined) {
      this.applyBrightness(data, filters.brightness);
    }

    if (filters.contrast !== undefined) {
      this.applyContrast(data, filters.contrast);
    }

    if (filters.saturation !== undefined) {
      this.applySaturation(data, filters.saturation);
    }

    if (filters.hue !== undefined) {
      this.applyHue(data, filters.hue);
    }

    ctx.putImageData(imageData, 0, 0);

    // Apply blur if needed
    if (filters.blur !== undefined && filters.blur > 0) {
      ctx.filter = `blur(${filters.blur}px)`;
      ctx.drawImage(canvas, 0, 0);
      ctx.filter = 'none';
    }

    return await createImageBitmap(canvas);
  }

  /**
   * Crop an image
   */
  static async crop(
    image: HTMLImageElement | ImageBitmap,
    cropRect: BoundingBox
  ): Promise<ImageBitmap> {
    const canvas = document.createElement('canvas');
    canvas.width = cropRect.width;
    canvas.height = cropRect.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get canvas context');
    }

    ctx.drawImage(
      image,
      cropRect.x,
      cropRect.y,
      cropRect.width,
      cropRect.height,
      0,
      0,
      cropRect.width,
      cropRect.height
    );

    return await createImageBitmap(canvas);
  }

  /**
   * Resize an image
   */
  static async resize(
    image: HTMLImageElement | ImageBitmap,
    width: number,
    height: number,
    maintainAspectRatio: boolean = true
  ): Promise<ImageBitmap> {
    let targetWidth = width;
    let targetHeight = height;

    if (maintainAspectRatio) {
      const aspectRatio = image.width / image.height;
      if (width / height > aspectRatio) {
        targetWidth = height * aspectRatio;
      } else {
        targetHeight = width / aspectRatio;
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get canvas context');
    }

    ctx.drawImage(image, 0, 0, targetWidth, targetHeight);
    return await createImageBitmap(canvas);
  }

  /**
   * Rotate an image
   */
  static async rotate(
    image: HTMLImageElement | ImageBitmap,
    angle: number // degrees
  ): Promise<ImageBitmap> {
    const radians = (angle * Math.PI) / 180;
    const cos = Math.abs(Math.cos(radians));
    const sin = Math.abs(Math.sin(radians));

    const newWidth = image.width * cos + image.height * sin;
    const newHeight = image.width * sin + image.height * cos;

    const canvas = document.createElement('canvas');
    canvas.width = newWidth;
    canvas.height = newHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Failed to get canvas context');
    }

    ctx.translate(newWidth / 2, newHeight / 2);
    ctx.rotate(radians);
    ctx.drawImage(image, -image.width / 2, -image.height / 2);

    return await createImageBitmap(canvas);
  }

  /**
   * Load image from URL
   */
  static loadImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  }

  /**
   * Convert image to ImageBitmap
   */
  static async toImageBitmap(
    image: HTMLImageElement | HTMLCanvasElement
  ): Promise<ImageBitmap> {
    return await createImageBitmap(image);
  }

  // Private filter implementations

  private static applyBrightness(data: Uint8ClampedArray, value: number): void {
    const factor = (value + 100) / 100;
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.min(255, data[i] * factor); // R
      data[i + 1] = Math.min(255, data[i + 1] * factor); // G
      data[i + 2] = Math.min(255, data[i + 2] * factor); // B
    }
  }

  private static applyContrast(data: Uint8ClampedArray, value: number): void {
    const factor = (value + 100) / 100;
    const intercept = 128 * (1 - factor);
    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.min(255, Math.max(0, data[i] * factor + intercept)); // R
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] * factor + intercept)); // G
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] * factor + intercept)); // B
    }
  }

  private static applySaturation(data: Uint8ClampedArray, value: number): void {
    const factor = (value + 100) / 100;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;

      data[i] = Math.min(255, Math.max(0, gray + (r - gray) * factor)); // R
      data[i + 1] = Math.min(255, Math.max(0, gray + (g - gray) * factor)); // G
      data[i + 2] = Math.min(255, Math.max(0, gray + (b - gray) * factor)); // B
    }
  }

  private static applyHue(data: Uint8ClampedArray, value: number): void {
    const hue = (value * Math.PI) / 180;
    const cos = Math.cos(hue);
    const sin = Math.sin(hue);

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      data[i] = Math.min(255, Math.max(0, r * (cos + (1 - cos) / 3) + g * ((1 - cos) / 3 - Math.sqrt(3) * sin / 3) + b * ((1 - cos) / 3 + Math.sqrt(3) * sin / 3))); // R
      data[i + 1] = Math.min(255, Math.max(0, r * ((1 - cos) / 3 + Math.sqrt(3) * sin / 3) + g * (cos + (1 - cos) / 3) + b * ((1 - cos) / 3 - Math.sqrt(3) * sin / 3))); // G
      data[i + 2] = Math.min(255, Math.max(0, r * ((1 - cos) / 3 - Math.sqrt(3) * sin / 3) + g * ((1 - cos) / 3 + Math.sqrt(3) * sin / 3) + b * (cos + (1 - cos) / 3))); // B
    }
  }
}

