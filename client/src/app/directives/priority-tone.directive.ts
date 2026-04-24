import { Directive, ElementRef, Input, Renderer2 } from '@angular/core';
import { TaskPriority } from '../models/task-item';

@Directive({
  selector: '[appPriorityTone]',
  standalone: false
})
export class PriorityToneDirective {
  constructor(
    private readonly elementRef: ElementRef<HTMLElement>,
    private readonly renderer: Renderer2
  ) {}

  @Input()
  set appPriorityTone(priority: TaskPriority) {
    const palette = this.getPalette(priority);
    const element = this.elementRef.nativeElement;

    this.renderer.setStyle(element, 'background', palette.background);
    this.renderer.setStyle(element, 'color', palette.color);
    this.renderer.setStyle(element, 'border', `1px solid ${palette.border}`);
  }

  private getPalette(priority: TaskPriority): { background: string; color: string; border: string } {
    switch (priority) {
      case 'High':
        return {
          background: 'rgba(158, 34, 17, 0.14)',
          color: '#7c2d12',
          border: 'rgba(194, 65, 12, 0.35)'
        };
      case 'Medium':
        return {
          background: 'rgba(202, 138, 4, 0.14)',
          color: '#854d0e',
          border: 'rgba(202, 138, 4, 0.35)'
        };
      default:
        return {
          background: 'rgba(8, 145, 178, 0.14)',
          color: '#155e75',
          border: 'rgba(8, 145, 178, 0.35)'
        };
    }
  }
}
