import { Layer } from './Layer';
import { Vector2 } from '../math/Vector2';
import { Viewport } from '../core/Viewport';
import { TextAlign } from '../types';

/**
 * Text layer with typography controls
 */
export class TextLayer extends Layer {
  content: string = '';
  fontFamily: string = 'Arial';
  fontSize: number = 16;
  fontWeight: string = 'normal';
  fontStyle: string = 'normal';
  color: string = '#000000';
  align: TextAlign = 'left';
  lineHeight: number = 1.2;
  letterSpacing: number = 0;
  textDecoration: string = 'none';
  isEditing: boolean = false;

  // Cached measurements
  private cachedMetrics: TextMetrics | null = null;
  private cachedText: string = '';

  constructor(id: string, name: string = 'Text', content: string = '') {
    super(id, name);
    this.content = content;
    this.updateBounds();
  }

  /**
   * Update text content
   */
  updateText(newText: string): void {
    this.content = newText;
    this.updateBounds();
  }

  /**
   * Set font family
   */
  setFontFamily(family: string): void {
    this.fontFamily = family;
    this.updateBounds();
  }

  /**
   * Set font size
   */
  setFontSize(size: number): void {
    this.fontSize = size;
    this.updateBounds();
  }

  /**
   * Set font weight
   */
  setFontWeight(weight: string): void {
    this.fontWeight = weight;
    this.updateBounds();
  }

  /**
   * Set font style
   */
  setFontStyle(style: string): void {
    this.fontStyle = style;
    this.updateBounds();
  }

  /**
   * Set text color
   */
  setColor(color: string): void {
    this.color = color;
  }

  /**
   * Set text alignment
   */
  setAlign(align: TextAlign): void {
    this.align = align;
  }

  /**
   * Set line height
   */
  setLineHeight(height: number): void {
    this.lineHeight = height;
    this.updateBounds();
  }

  /**
   * Set letter spacing
   */
  setLetterSpacing(spacing: number): void {
    this.letterSpacing = spacing;
    this.updateBounds();
  }

  /**
   * Start editing mode
   */
  startEditing(): void {
    this.isEditing = true;
  }

  /**
   * Stop editing mode
   */
  stopEditing(): void {
    this.isEditing = false;
  }

  /**
   * Get font string for canvas context
   */
  private getFontString(): string {
    return `${this.fontStyle} ${this.fontWeight} ${this.fontSize}px ${this.fontFamily}`;
  }

  /**
   * Measure text
   */
  measureText(ctx: CanvasRenderingContext2D): TextMetrics {
    // Use cache if text hasn't changed
    if (this.cachedMetrics && this.cachedText === this.content) {
      return this.cachedMetrics;
    }

    ctx.font = this.getFontString();
    ctx.textBaseline = 'top';
    ctx.textAlign = this.align === 'justify' ? 'left' : this.align;

    const metrics = ctx.measureText(this.content);
    
    // Calculate multi-line height if text contains newlines
    const lines = this.content.split('\n');
    const lineHeight = this.fontSize * this.lineHeight;
    const totalHeight = lines.length * lineHeight;

    // Update cache
    this.cachedMetrics = metrics;
    this.cachedText = this.content;

    // Create extended metrics with height
    return {
      ...metrics,
      // Add custom properties
      height: totalHeight,
      lineHeight: lineHeight,
    } as TextMetrics & { height: number; lineHeight: number };
  }

  /**
   * Update bounds based on text content
   */
  private updateBounds(): void {
    // Create temporary canvas for measurement
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.font = this.getFontString();
    const metrics = this.measureText(ctx);

    // Calculate width (handle multi-line)
    const lines = this.content.split('\n');
    let maxWidth = 0;
    lines.forEach((line) => {
      const width = ctx.measureText(line).width;
      maxWidth = Math.max(maxWidth, width);
    });

    // Calculate height
    const lineHeight = this.fontSize * this.lineHeight;
    const totalHeight = lines.length * lineHeight;

    this.width = maxWidth || 100; // Minimum width
    this.height = totalHeight || this.fontSize; // Minimum height

    // Invalidate cache
    this.cachedMetrics = null;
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
    if (!this.content) return;

    ctx.font = this.getFontString();
    ctx.fillStyle = this.color;
    ctx.textBaseline = 'top';
    ctx.textAlign = this.align === 'justify' ? 'left' : this.align;
    ctx.letterSpacing = `${this.letterSpacing}px`;

    const lines = this.content.split('\n');
    const lineHeight = this.fontSize * this.lineHeight;

    lines.forEach((line, index) => {
      const y = index * lineHeight;
      
      if (this.align === 'justify' && lines.length > 1 && index < lines.length - 1) {
        // Justify text (stretch to fit width)
        const words = line.split(' ');
        if (words.length > 1) {
          const totalWidth = ctx.measureText(line.replace(/\s/g, '')).width;
          const spaceWidth = (this.width - totalWidth) / (words.length - 1);
          let x = 0;
          
          words.forEach((word, wordIndex) => {
            ctx.fillText(word, x, y);
            x += ctx.measureText(word).width + spaceWidth;
          });
        } else {
          ctx.fillText(line, 0, y);
        }
      } else {
        // Regular alignment
        const x = this.align === 'center' 
          ? this.width / 2 
          : this.align === 'right' 
          ? this.width 
          : 0;
        ctx.fillText(line, x, y);
      }
    });

    // Draw text decoration
    if (this.textDecoration !== 'none') {
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 1;
      
      if (this.textDecoration === 'underline') {
        const metrics = this.measureText(ctx);
        ctx.beginPath();
        ctx.moveTo(0, this.height - 2);
        ctx.lineTo(this.width, this.height - 2);
        ctx.stroke();
      } else if (this.textDecoration === 'line-through') {
        ctx.beginPath();
        ctx.moveTo(0, this.height / 2);
        ctx.lineTo(this.width, this.height / 2);
        ctx.stroke();
      }
    }
  }

  /**
   * Clone the layer
   */
  clone(): Layer {
    const cloned = new TextLayer(this.id + '_clone', this.name + ' Copy', this.content);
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
    
    cloned.fontFamily = this.fontFamily;
    cloned.fontSize = this.fontSize;
    cloned.fontWeight = this.fontWeight;
    cloned.fontStyle = this.fontStyle;
    cloned.color = this.color;
    cloned.align = this.align;
    cloned.lineHeight = this.lineHeight;
    cloned.letterSpacing = this.letterSpacing;
    cloned.textDecoration = this.textDecoration;

    return cloned;
  }

  /**
   * Serialize to JSON
   */
  toJSON(): any {
    const base = super.toJSON();
    return {
      ...base,
      type: 'text',
      content: this.content,
      fontFamily: this.fontFamily,
      fontSize: this.fontSize,
      fontWeight: this.fontWeight,
      fontStyle: this.fontStyle,
      color: this.color,
      align: this.align,
      lineHeight: this.lineHeight,
      letterSpacing: this.letterSpacing,
      textDecoration: this.textDecoration,
    };
  }
}

