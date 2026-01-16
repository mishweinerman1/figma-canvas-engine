import { ToolType } from '../types';
import { EventSystem, Events } from '../core/EventSystem';

/**
 * Toolbar UI component
 */
export class Toolbar {
  private container: HTMLElement;
  private eventSystem: EventSystem;
  private currentTool: ToolType = 'select';
  private tools: Map<ToolType, { name: string; icon: string }> = new Map([
    ['select', { name: 'Select', icon: '👆' }],
    ['pan', { name: 'Pan', icon: '✋' }],
    ['zoom', { name: 'Zoom', icon: '🔍' }],
    ['image-edit', { name: 'Edit Image', icon: '✂️' }],
  ]);

  constructor(container: HTMLElement, eventSystem: EventSystem) {
    this.container = container;
    this.eventSystem = eventSystem;
    this.setup();
  }

  private setup(): void {
    this.container.innerHTML = `
      <div class="toolbar">
        ${Array.from(this.tools.entries()).map(([type, tool]) => `
          <button 
            class="tool-button ${type === this.currentTool ? 'active' : ''}" 
            data-tool="${type}"
            title="${tool.name}"
          >
            ${tool.icon}
          </button>
        `).join('')}
      </div>
    `;

    this.container.querySelectorAll('.tool-button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tool = btn.getAttribute('data-tool') as ToolType;
        if (tool) {
          this.selectTool(tool);
        }
      });
    });
  }

  selectTool(tool: ToolType): void {
    this.currentTool = tool;
    this.container.querySelectorAll('.tool-button').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-tool') === tool);
    });
    this.eventSystem.emit(Events.TOOL_CHANGED, { tool });
  }

  getCurrentTool(): ToolType {
    return this.currentTool;
  }
}

