import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { combineLatest, BehaviorSubject, interval } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { TaskPriority } from '../models/task-item';
import { TaskApiService } from '../services/task-api.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class DashboardComponent {
  private readonly taskApi = inject(TaskApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly router = inject(Router);
  private readonly searchTerm$ = new BehaviorSubject<string>('');
  private readonly showCompleted$ = new BehaviorSubject<boolean>(true);
  private readonly priorityFilter$ = new BehaviorSubject<'All' | TaskPriority>('All');
  private readonly clock$ = interval(1000).pipe(
    startWith(0),
    map(() => new Date().toLocaleTimeString())
  );

  readonly priorities: Array<'All' | TaskPriority> = ['All', 'High', 'Medium', 'Low'];
  statusMessage = 'Live task data is streaming from the ASP.NET Core API.';

  readonly viewModel$ = combineLatest([
    this.taskApi.tasks$,
    this.taskApi.summary$,
    this.searchTerm$,
    this.showCompleted$,
    this.priorityFilter$,
    this.clock$
  ]).pipe(
    map(([tasks, summary, searchTerm, showCompleted, priorityFilter, currentTime]) => {
      const normalizedSearch = searchTerm.trim().toLowerCase();
      const filteredTasks = tasks.filter((task) => {
        const matchesSearch = !normalizedSearch
          || task.title.toLowerCase().includes(normalizedSearch)
          || task.owner.toLowerCase().includes(normalizedSearch)
          || task.notes.toLowerCase().includes(normalizedSearch);
        const matchesCompleted = showCompleted || !task.completed;
        const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;

        return matchesSearch && matchesCompleted && matchesPriority;
      });

      return {
        summary,
        filteredTasks,
        currentTime,
        filters: {
          searchTerm,
          showCompleted,
          priorityFilter
        }
      };
    })
  );

  updateSearch(term: string): void {
    this.searchTerm$.next(term);
  }

  updateCompletedFilter(showCompleted: boolean): void {
    this.showCompleted$.next(showCompleted);
  }

  updatePriority(priority: 'All' | TaskPriority): void {
    this.priorityFilter$.next(priority);
  }

  editTask(id: number): void {
    void this.router.navigate(['/edit', id]);
  }

  toggleTask(id: number): void {
    this.taskApi.toggleTask(id).subscribe({
      next: (task) => {
        this.statusMessage = task.completed
          ? `Marked "${task.title}" complete.`
          : `Reopened "${task.title}" for follow-up.`;
        this.cdr.markForCheck();
      }
    });
  }

  deleteTask(id: number, title: string): void {
    const shouldDelete = window.confirm(`Delete "${title}"?`);
    if (!shouldDelete) {
      return;
    }

    this.taskApi.deleteTask(id).subscribe({
      next: () => {
        this.statusMessage = `Deleted "${title}".`;
        this.cdr.markForCheck();
      }
    });
  }

  trackByTaskId(index: number, task: { id: number }): number {
    return task.id;
  }
}
