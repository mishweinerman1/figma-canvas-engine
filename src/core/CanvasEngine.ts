import { Viewport } from './Viewport';
import { Renderer } from './Renderer';
import { EventSystem } from './EventSystem';
import { LayerManager } from '../layers/LayerManager';
import { GridSystem } from '../grid/GridSystem';
import { Tool } from '../tools/Tool';
import { SelectTool } from '../tools/SelectTool';
import { PanTool } from '../tools/PanTool';
import { ZoomTool } from '../tools/ZoomTool';
import { ToolType } from '../types';
import { Vector2 } from '../math/Vector2';
import { PerformanceMonitor } from '../utils/PerformanceMonitor';

/**
 * Main canvas engine class that orchestrates all components
 */
export class CanvasEngine {
  private canvas: HTMLCanvasElement;
  private viewport: Viewport;
  private renderer: Renderer;
  private eventSystem: EventSystem;
  private layerManager: LayerManager;
  private gridSystem: GridSystem;
  private currentTool: Tool | null = null;
  private tools: Map<ToolType, Tool> = new Map();
  private performanceMonitor: PerformanceMonitor;
  private animationFrameId: number | null = null;
  private isRunning: boolean = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.eventSystem = new EventSystem();
    this.viewport = new Viewport(this.eventSystem, canvas.width, canvas.height);
    this.renderer = new Renderer(canvas, this.eventSystem, canvas.width, canvas.height);
    this.layerManager = new LayerManager(this.eventSystem);
    this.gridSystem = new GridSystem(this.eventSystem);
    this.performanceMonitor = new PerformanceMonitor();

    // Initialize tools
    this.tools.set('select', new SelectTool(this.layerManager, this.viewport, this.eventSystem));
    this.tools.set('pan', new PanTool(this.layerManager, this.viewport, this.eventSystem));
    this.tools.set('zoom', new ZoomTool(this.layerManager, this.viewport, this.eventSystem));
    this.selectTool('select');

    // Setup event listeners
    this.setupEventListeners();
    this.setupCanvasListeners();
  }

  /**
   * Start the render loop
   */
  start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.renderLoop();
  }

  /**
   * Stop the render loop
   */
  stop(): void {
    this.isRunning = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  /**
   * Render loop
   */
  private renderLoop(): void {
    if (!this.isRunning) return;

    const startTime = performance.now();

    // Render
    this.renderer.render(this.viewport, this.layerManager.getLayers(), this.gridSystem);

    // Update performance monitor
    const renderTime = performance.now() - startTime;
    this.performanceMonitor.recordRenderTime(renderTime);
    this.performanceMonitor.update();

    this.animationFrameId = requestAnimationFrame(() => this.renderLoop());
  }

  /**
   * Setup event listeners
   */
  private setupEventListeners(): void {
    // Listen for viewport changes to trigger re-render
    this.eventSystem.on('viewport:changed', () => {
      // Render will happen in next frame
    });

    // Listen for layer changes to trigger re-render
    this.eventSystem.on('layer:added', () => {});
    this.eventSystem.on('layer:removed', () => {});
    this.eventSystem.on('layer:updated', () => {});
  }

  /**
   * Setup canvas mouse/touch listeners
   */
  private setupCanvasListeners(): void {
    // Mouse events
    this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
    this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
    this.canvas.addEventListener('wheel', (e) => this.handleWheel(e));

    // Touch events
    this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e));
    this.canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e));
    this.canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e));

    // Keyboard events
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));
  }

  /**
   * Get mouse position relative to canvas
   */
  private getMousePos(e: MouseEvent): Vector2 {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }

  /**
   * Handle mouse down
   */
  private handleMouseDown(e: MouseEvent): void {
    if (!this.currentTool) return;
    const pos = this.getMousePos(e);
    this.currentTool.onMouseDown(pos, e);
  }

  /**
   * Handle mouse move
   */
  private handleMouseMove(e: MouseEvent): void {
    if (!this.currentTool) return;
    const pos = this.getMousePos(e);
    this.currentTool.onMouseMove(pos, e);
  }

  /**
   * Handle mouse up
   */
  private handleMouseUp(e: MouseEvent): void {
    if (!this.currentTool) return;
    const pos = this.getMousePos(e);
    this.currentTool.onMouseUp(pos, e);
  }

  /**
   * Handle mouse wheel
   */
  private handleWheel(e: WheelEvent): void {
    e.preventDefault();
    if (!this.currentTool) return;
    const pos = this.getMousePos(e);
    this.currentTool.onMouseWheel(pos, e.deltaY, e);
  }

  /**
   * Handle touch start
   */
  private handleTouchStart(e: TouchEvent): void {
    if (e.touches.length !== 1) return;
    e.preventDefault();
    const touch = e.touches[0];
    const pos = {
      x: touch.clientX - this.canvas.getBoundingClientRect().left,
      y: touch.clientY - this.canvas.getBoundingClientRect().top,
    };
    // Convert to mouse event for tool
    const mouseEvent = new MouseEvent('mousedown', {
      clientX: touch.clientX,
      clientY: touch.clientY,
    });
    this.handleMouseDown(mouseEvent);
  }

  /**
   * Handle touch move
   */
  private handleTouchMove(e: TouchEvent): void {
    if (e.touches.length !== 1) return;
    e.preventDefault();
    const touch = e.touches[0];
    const pos = {
      x: touch.clientX - this.canvas.getBoundingClientRect().left,
      y: touch.clientY - this.canvas.getBoundingClientRect().top,
    };
    const mouseEvent = new MouseEvent('mousemove', {
      clientX: touch.clientX,
      clientY: touch.clientY,
    });
    this.handleMouseMove(mouseEvent);
  }

  /**
   * Handle touch end
   */
  private handleTouchEnd(e: TouchEvent): void {
    e.preventDefault();
    const mouseEvent = new MouseEvent('mouseup', {});
    this.handleMouseUp(mouseEvent);
  }

  /**
   * Handle key down
   */
  private handleKeyDown(e: KeyboardEvent): void {
    // Space + drag for pan
    if (e.code === 'Space' && !e.repeat) {
      this.selectTool('pan');
    }

    // Delete key
    if (e.key === 'Delete' || e.key === 'Backspace') {
      const selected = this.layerManager.getSelectedLayers();
      selected.forEach((layer) => {
        if (!layer.locked) {
          this.layerManager.removeLayer(layer.id);
        }
      });
    }

    // G key to toggle grid
    if (e.key === 'g' || e.key === 'G') {
      this.gridSystem.toggle();
    }
  }

  /**
   * Handle key up
   */
  private handleKeyUp(e: KeyboardEvent): void {
    if (e.code === 'Space') {
      this.selectTool('select');
    }
  }

  /**
   * Select a tool
   */
  selectTool(toolType: ToolType): void {
    if (this.currentTool) {
      this.currentTool.deactivate();
    }

    const tool = this.tools.get(toolType);
    if (tool) {
      this.currentTool = tool;
      tool.activate();
    }
  }

  /**
   * Get viewport
   */
  getViewport(): Viewport {
    return this.viewport;
  }

  /**
   * Get layer manager
   */
  getLayerManager(): LayerManager {
    return this.layerManager;
  }

  /**
   * Get grid system
   */
  getGridSystem(): GridSystem {
    return this.gridSystem;
  }

  /**
   * Get event system
   */
  getEventSystem(): EventSystem {
    return this.eventSystem;
  }

  /**
   * Get renderer
   */
  getRenderer(): Renderer {
    return this.renderer;
  }

  /**
   * Get performance monitor
   */
  getPerformanceMonitor(): PerformanceMonitor {
    return this.performanceMonitor;
  }

  /**
   * Resize canvas
   */
  resize(width: number, height: number): void {
    this.canvas.width = width;
    this.canvas.height = height;
    this.viewport.setCanvasSize(width, height);
    this.renderer.setSize(width, height);
  }
}

