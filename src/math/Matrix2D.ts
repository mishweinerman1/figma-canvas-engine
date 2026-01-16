import { Vector2 } from './Vector2';

/**
 * 2D Transformation Matrix
 * Uses column-major order (as per Canvas API)
 * [a c e]
 * [b d f]
 * [0 0 1]
 */
export class Matrix2D {
  private a: number = 1; // scaleX
  private b: number = 0; // skewY
  private c: number = 0; // skewX
  private d: number = 1; // scaleY
  private e: number = 0; // translateX
  private f: number = 0; // translateY

  constructor(
    a: number = 1,
    b: number = 0,
    c: number = 0,
    d: number = 1,
    e: number = 0,
    f: number = 0
  ) {
    this.a = a;
    this.b = b;
    this.c = c;
    this.d = d;
    this.e = e;
    this.f = f;
  }

  /**
   * Create identity matrix
   */
  static identity(): Matrix2D {
    return new Matrix2D();
  }

  /**
   * Create translation matrix
   */
  static translation(x: number, y: number): Matrix2D {
    return new Matrix2D(1, 0, 0, 1, x, y);
  }

  /**
   * Create scale matrix
   */
  static scale(sx: number, sy: number = sx): Matrix2D {
    return new Matrix2D(sx, 0, 0, sy, 0, 0);
  }

  /**
   * Create rotation matrix (angle in radians)
   */
  static rotation(angle: number): Matrix2D {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return new Matrix2D(cos, sin, -sin, cos, 0, 0);
  }

  /**
   * Multiply this matrix by another matrix
   */
  multiply(other: Matrix2D): Matrix2D {
    return new Matrix2D(
      this.a * other.a + this.c * other.b,
      this.b * other.a + this.d * other.b,
      this.a * other.c + this.c * other.d,
      this.b * other.c + this.d * other.d,
      this.a * other.e + this.c * other.f + this.e,
      this.b * other.e + this.d * other.f + this.f
    );
  }

  /**
   * Transform a point by this matrix
   */
  transformPoint(point: Vector2): Vector2 {
    return {
      x: this.a * point.x + this.c * point.y + this.e,
      y: this.b * point.x + this.d * point.y + this.f,
    };
  }

  /**
   * Get inverse matrix
   */
  inverse(): Matrix2D {
    const det = this.a * this.d - this.b * this.c;
    if (Math.abs(det) < 0.0001) {
      // Singular matrix, return identity
      return Matrix2D.identity();
    }

    const invDet = 1 / det;
    return new Matrix2D(
      this.d * invDet,
      -this.b * invDet,
      -this.c * invDet,
      this.a * invDet,
      (this.c * this.f - this.d * this.e) * invDet,
      (this.b * this.e - this.a * this.f) * invDet
    );
  }

  /**
   * Translate the matrix
   */
  translate(x: number, y: number): Matrix2D {
    return this.multiply(Matrix2D.translation(x, y));
  }

  /**
   * Scale the matrix
   */
  scale(sx: number, sy: number = sx): Matrix2D {
    return this.multiply(Matrix2D.scale(sx, sy));
  }

  /**
   * Rotate the matrix (angle in radians)
   */
  rotate(angle: number): Matrix2D {
    return this.multiply(Matrix2D.rotation(angle));
  }

  /**
   * Get the transform values as an array for Canvas API
   */
  toArray(): [number, number, number, number, number, number] {
    return [this.a, this.b, this.c, this.d, this.e, this.f];
  }

  /**
   * Apply this matrix to a canvas context
   */
  applyToContext(ctx: CanvasRenderingContext2D): void {
    ctx.setTransform(this.a, this.b, this.c, this.d, this.e, this.f);
  }

  /**
   * Clone the matrix
   */
  clone(): Matrix2D {
    return new Matrix2D(this.a, this.b, this.c, this.d, this.e, this.f);
  }

  /**
   * Get translation component
   */
  getTranslation(): Vector2 {
    return { x: this.e, y: this.f };
  }

  /**
   * Get scale component
   */
  getScale(): Vector2 {
    return {
      x: Math.sqrt(this.a * this.a + this.b * this.b),
      y: Math.sqrt(this.c * this.c + this.d * this.d),
    };
  }

  /**
   * Get rotation angle (in radians)
   */
  getRotation(): number {
    return Math.atan2(this.b, this.a);
  }
}

