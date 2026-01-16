import { Vector2 } from '../math/Vector2';
import { GridSystem } from './GridSystem';

/**
 * Snap manager for advanced snapping logic
 * Can be extended for snap-to-object, snap-to-guides, etc.
 */
export class SnapManager {
  private gridSystem: GridSystem;
  private snapToObjects: boolean = false;
  private snapToGuides: boolean = false;

  constructor(gridSystem: GridSystem) {
    this.gridSystem = gridSystem;
  }

  /**
   * Snap a point using all enabled snap modes
   */
  snapPoint(point: Vector2, options?: {
    objects?: any[];
    guides?: Vector2[];
  }): Vector2 {
    let snapped = this.gridSystem.snapPoint(point);

    // Future: Add object snapping
    if (this.snapToObjects && options?.objects) {
      // TODO: Implement object snapping
    }

    // Future: Add guide snapping
    if (this.snapToGuides && options?.guides) {
      // TODO: Implement guide snapping
    }

    return snapped;
  }

  /**
   * Enable/disable snap to objects
   */
  setSnapToObjects(enabled: boolean): void {
    this.snapToObjects = enabled;
  }

  /**
   * Enable/disable snap to guides
   */
  setSnapToGuides(enabled: boolean): void {
    this.snapToGuides = enabled;
  }
}

