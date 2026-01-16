/**
 * 2D Vector operations for canvas transformations
 */
export interface Vector2 {
  x: number;
  y: number;
}

export class Vector2Utils {
  /**
   * Create a new vector
   */
  static create(x: number = 0, y: number = 0): Vector2 {
    return { x, y };
  }

  /**
   * Add two vectors
   */
  static add(a: Vector2, b: Vector2): Vector2 {
    return { x: a.x + b.x, y: a.y + b.y };
  }

  /**
   * Subtract vector b from vector a
   */
  static subtract(a: Vector2, b: Vector2): Vector2 {
    return { x: a.x - b.x, y: a.y - b.y };
  }

  /**
   * Multiply vector by scalar
   */
  static multiply(v: Vector2, scalar: number): Vector2 {
    return { x: v.x * scalar, y: v.y * scalar };
  }

  /**
   * Divide vector by scalar
   */
  static divide(v: Vector2, scalar: number): Vector2 {
    return { x: v.x / scalar, y: v.y / scalar };
  }

  /**
   * Calculate dot product
   */
  static dot(a: Vector2, b: Vector2): number {
    return a.x * b.x + a.y * b.y;
  }

  /**
   * Calculate magnitude (length)
   */
  static magnitude(v: Vector2): number {
    return Math.sqrt(v.x * v.x + v.y * v.y);
  }

  /**
   * Normalize vector (unit vector)
   */
  static normalize(v: Vector2): Vector2 {
    const mag = this.magnitude(v);
    if (mag === 0) return { x: 0, y: 0 };
    return { x: v.x / mag, y: v.y / mag };
  }

  /**
   * Calculate distance between two points
   */
  static distance(a: Vector2, b: Vector2): number {
    return this.magnitude(this.subtract(b, a));
  }

  /**
   * Linear interpolation between two vectors
   */
  static lerp(a: Vector2, b: Vector2, t: number): Vector2 {
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
    };
  }

  /**
   * Rotate vector by angle (in radians)
   */
  static rotate(v: Vector2, angle: number): Vector2 {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
      x: v.x * cos - v.y * sin,
      y: v.x * sin + v.y * cos,
    };
  }

  /**
   * Check if two vectors are equal (within epsilon)
   */
  static equals(a: Vector2, b: Vector2, epsilon: number = 0.0001): boolean {
    return Math.abs(a.x - b.x) < epsilon && Math.abs(a.y - b.y) < epsilon;
  }

  /**
   * Clone vector
   */
  static clone(v: Vector2): Vector2 {
    return { x: v.x, y: v.y };
  }
}

