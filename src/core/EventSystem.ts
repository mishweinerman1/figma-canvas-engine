/**
 * Event-driven system for state change notifications
 * Designed for future WebSocket integration
 */
export class EventSystem {
  private listeners: Map<string, Set<Function>> = new Map();

  /**
   * Emit an event
   */
  emit(event: string, data?: any): void {
    const handlers = this.listeners.get(event);
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          handler(data);
        } catch (error) {
          console.error(`Error in event handler for ${event}:`, error);
        }
      });
    }
  }

  /**
   * Subscribe to an event
   */
  on(event: string, handler: Function): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(handler);

    // Return unsubscribe function
    return () => this.off(event, handler);
  }

  /**
   * Unsubscribe from an event
   */
  off(event: string, handler: Function): void {
    const handlers = this.listeners.get(event);
    if (handlers) {
      handlers.delete(handler);
      if (handlers.size === 0) {
        this.listeners.delete(event);
      }
    }
  }

  /**
   * Subscribe to an event once
   */
  once(event: string, handler: Function): void {
    const onceHandler = (data: any) => {
      handler(data);
      this.off(event, onceHandler);
    };
    this.on(event, onceHandler);
  }

  /**
   * Remove all listeners for an event
   */
  removeAllListeners(event?: string): void {
    if (event) {
      this.listeners.delete(event);
    } else {
      this.listeners.clear();
    }
  }

  /**
   * Get listener count for an event
   */
  listenerCount(event: string): number {
    return this.listeners.get(event)?.size || 0;
  }
}

/**
 * Event names used throughout the system
 */
export const Events = {
  // Layer events
  LAYER_ADDED: 'layer:added',
  LAYER_REMOVED: 'layer:removed',
  LAYER_UPDATED: 'layer:updated',
  LAYER_SELECTED: 'layer:selected',
  LAYER_DESELECTED: 'layer:deselected',
  LAYER_MOVED: 'layer:moved',
  LAYER_RESIZED: 'layer:resized',
  LAYER_ROTATED: 'layer:rotated',

  // Viewport events
  VIEWPORT_CHANGED: 'viewport:changed',
  VIEWPORT_ZOOMED: 'viewport:zoomed',
  VIEWPORT_PANNED: 'viewport:panned',

  // Grid events
  GRID_TOGGLED: 'grid:toggled',
  GRID_SIZE_CHANGED: 'grid:size-changed',
  GRID_SNAP_TOGGLED: 'grid:snap-toggled',

  // Tool events
  TOOL_CHANGED: 'tool:changed',

  // Canvas events
  CANVAS_CLEARED: 'canvas:cleared',
  CANVAS_RENDERED: 'canvas:rendered',
} as const;

