import { Vector2, Vector2Utils } from '../math/Vector2';
import { Matrix2D } from '../math/Matrix2D';
import { Geometry } from '../math/Geometry';
import { EventSystem, Events } from './EventSystem';

/**
 * Viewport handles seamless zoom and pan with smooth interpolation
 */
export class Viewport {
  private zoom: number = 1;
  private pan: Vector2 = { x: 0, y: 0 };
  private canvasWidth: number = 0;
  private canvasHeight: number = 0;
  private minZoom: number = 0.01;
  private maxZoom: number = 100;
  private eventSystem: EventSystem;

  // Animation state
  private zoomAnimation: {
    startZoom: number;
    targetZoom: number;
    startTime: number;
    duration: number;
    centerPoint: Vector2 | null;
  } | null = null;

  private panAnimation: {
    startPan: Vector2;
    targetPan: Vector2;
    startTime: number;
    duration: number;
    withMomentum: boolean;
  } | null = null;

  private animationFrameId: number | null = null;

  constructor(eventSystem: EventSystem, canvasWidth: number = 0, canvasHeight: number = 0) {
    this.eventSystem = eventSystem;
    this.canvasWidth = canvasWidth;
    this.canvasHeight = canvasHeight;
  }

  /**
   * Set canvas dimensions
   */
  setCanvasSize(width: number, height: number): void {
    this.canvasWidth = width;
    this.canvasHeight = height;
  }

  /**
   * Get current zoom level
   */
  getZoom(): number {
    return this.zoom;
  }

  /**
   * Get current pan offset
   */
  getPan(): Vector2 {
    return Vector2Utils.clone(this.pan);
  }

  /**
   * Set zoom level immediately
   */
  setZoom(zoom: number, centerPoint?: Vector2): void {
    const clampedZoom = Geometry.clamp(zoom, this.minZoom, this.maxZoom);
    
    if (centerPoint) {
      // Zoom towards a specific point
      const worldPoint = this.screenToWorld(centerPoint);
      this.zoom = clampedZoom;
      const newScreenPoint = this.worldToScreen(worldPoint);
      const offset = Vector2Utils.subtract(centerPoint, newScreenPoint);
      this.pan = Vector2Utils.add(this.pan, offset);
    } else {
      this.zoom = clampedZoom;
    }

    this.eventSystem.emit(Events.VIEWPORT_CHANGED, {
      zoom: this.zoom,
      pan: this.pan,
    });
    this.eventSystem.emit(Events.VIEWPORT_ZOOMED, { zoom: this.zoom });
  }

  /**
   * Smooth zoom to target
   */
  zoomTo(targetZoom: number, centerPoint: Vector2, duration: number = 300): void {
    const clampedZoom = Geometry.clamp(targetZoom, this.minZoom, this.maxZoom);
    
    this.zoomAnimation = {
      startZoom: this.zoom,
      targetZoom: clampedZoom,
      startTime: performance.now(),
      duration,
      centerPoint: Vector2Utils.clone(centerPoint),
    };

    this.startAnimation();
  }

  /**
   * Zoom by delta (for mouse wheel)
   */
  zoomBy(delta: number, centerPoint: Vector2): void {
    const zoomFactor = delta > 0 ? 1.1 : 0.9;
    const newZoom = this.zoom * zoomFactor;
    this.setZoom(newZoom, centerPoint);
  }

  /**
   * Set pan immediately
   */
  setPan(pan: Vector2): void {
    this.pan = Vector2Utils.clone(pan);
    this.eventSystem.emit(Events.VIEWPORT_CHANGED, {
      zoom: this.zoom,
      pan: this.pan,
    });
    this.eventSystem.emit(Events.VIEWPORT_PANNED, { pan: this.pan });
  }

  /**
   * Pan with optional momentum
   */
  panTo(targetPan: Vector2, withMomentum: boolean = false, duration: number = 300): void {
    this.panAnimation = {
      startPan: Vector2Utils.clone(this.pan),
      targetPan: Vector2Utils.clone(targetPan),
      startTime: performance.now(),
      duration: withMomentum ? duration * 1.5 : duration,
      withMomentum,
    };

    this.startAnimation();
  }

  /**
   * Pan by delta
   */
  panBy(delta: Vector2): void {
    this.setPan(Vector2Utils.add(this.pan, delta));
  }

  /**
   * Convert screen coordinates to world coordinates
   */
  screenToWorld(screenPoint: Vector2): Vector2 {
    const worldX = (screenPoint.x - this.pan.x) / this.zoom;
    const worldY = (screenPoint.y - this.pan.y) / this.zoom;
    return { x: worldX, y: worldY };
  }

  /**
   * Convert world coordinates to screen coordinates
   */
  worldToScreen(worldPoint: Vector2): Vector2 {
    const screenX = worldPoint.x * this.zoom + this.pan.x;
    const screenY = worldPoint.y * this.zoom + this.pan.y;
    return { x: screenX, y: screenY };
  }

  /**
   * Get transformation matrix for canvas context
   */
  getTransformMatrix(): Matrix2D {
    return Matrix2D.translation(this.pan.x, this.pan.y)
      .scale(this.zoom, this.zoom);
  }

  /**
   * Get viewport bounds in world coordinates
   */
  getViewportBounds(): { x: number; y: number; width: number; height: number } {
    const topLeft = this.screenToWorld({ x: 0, y: 0 });
    const bottomRight = this.screenToWorld({ x: this.canvasWidth, y: this.canvasHeight });
    
    return {
      x: topLeft.x,
      y: topLeft.y,
      width: bottomRight.x - topLeft.x,
      height: bottomRight.y - topLeft.y,
    };
  }

  /**
   * Reset viewport to default
   */
  reset(): void {
    this.zoom = 1;
    this.pan = { x: 0, y: 0 };
    this.stopAnimation();
    this.eventSystem.emit(Events.VIEWPORT_CHANGED, {
      zoom: this.zoom,
      pan: this.pan,
    });
  }

  /**
   * Fit viewport to show a bounding box
   */
  fitToBounds(
    bounds: { x: number; y: number; width: number; height: number },
    padding: number = 50
  ): void {
    const scaleX = (this.canvasWidth - padding * 2) / bounds.width;
    const scaleY = (this.canvasHeight - padding * 2) / bounds.height;
    const newZoom = Math.min(scaleX, scaleY, this.maxZoom);
    
    const centerX = bounds.x + bounds.width / 2;
    const centerY = bounds.y + bounds.height / 2;
    
    this.zoom = newZoom;
    this.pan = {
      x: this.canvasWidth / 2 - centerX * newZoom,
      y: this.canvasHeight / 2 - centerY * newZoom,
    };

    this.eventSystem.emit(Events.VIEWPORT_CHANGED, {
      zoom: this.zoom,
      pan: this.pan,
    });
  }

  /**
   * Start animation loop
   */
  private startAnimation(): void {
    if (this.animationFrameId !== null) {
      return; // Already animating
    }

    const animate = (currentTime: number) => {
      let needsUpdate = false;

      // Handle zoom animation
      if (this.zoomAnimation) {
        const elapsed = currentTime - this.zoomAnimation.startTime;
        const progress = Math.min(elapsed / this.zoomAnimation.duration, 1);
        const eased = Geometry.easeOutCubic(progress);

        const currentZoom = Geometry.lerp(
          this.zoomAnimation.startZoom,
          this.zoomAnimation.targetZoom,
          eased
        );

        if (this.zoomAnimation.centerPoint) {
          const worldPoint = this.screenToWorld(this.zoomAnimation.centerPoint);
          this.zoom = currentZoom;
          const newScreenPoint = this.worldToScreen(worldPoint);
          const offset = Vector2Utils.subtract(
            this.zoomAnimation.centerPoint,
            newScreenPoint
          );
          this.pan = Vector2Utils.add(this.pan, offset);
        } else {
          this.zoom = currentZoom;
        }

        if (progress < 1) {
          needsUpdate = true;
        } else {
          this.zoomAnimation = null;
        }
      }

      // Handle pan animation
      if (this.panAnimation) {
        const elapsed = currentTime - this.panAnimation.startTime;
        const progress = Math.min(elapsed / this.panAnimation.duration, 1);
        const eased = this.panAnimation.withMomentum
          ? Geometry.easeOutCubic(progress)
          : Geometry.easeInOutCubic(progress);

        this.pan = Vector2Utils.lerp(
          this.panAnimation.startPan,
          this.panAnimation.targetPan,
          eased
        );

        if (progress < 1) {
          needsUpdate = true;
        } else {
          this.panAnimation = null;
        }
      }

      if (needsUpdate) {
        this.animationFrameId = requestAnimationFrame(animate);
        this.eventSystem.emit(Events.VIEWPORT_CHANGED, {
          zoom: this.zoom,
          pan: this.pan,
        });
      } else {
        this.animationFrameId = null;
      }
    };

    this.animationFrameId = requestAnimationFrame(animate);
  }

  /**
   * Stop animation
   */
  private stopAnimation(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.zoomAnimation = null;
    this.panAnimation = null;
  }

  /**
   * Set zoom limits
   */
  setZoomLimits(min: number, max: number): void {
    this.minZoom = min;
    this.maxZoom = max;
    this.zoom = Geometry.clamp(this.zoom, min, max);
  }
}

