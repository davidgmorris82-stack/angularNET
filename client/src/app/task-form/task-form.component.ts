import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TaskPriority } from '../models/task-item';
import { TaskApiService } from '../services/task-api.service';

@Component({
  selector: 'app-task-form',
  templateUrl: './task-form.component.html',
  styleUrl: './task-form.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class TaskFormComponent implements OnInit {
  private readonly taskApi = inject(TaskApiService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly priorities: TaskPriority[] = ['High', 'Medium', 'Low'];
  isSaving = false;
  isEditing = false;
  taskId: number | null = null;
  saveMessage = 'Use the template-driven form below to add a new task.';

  formModel = {
    title: '',
    owner: '',
    priority: 'Medium' as TaskPriority,
    completed: false,
    dueDateUtc: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    notes: ''
  };

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      return;
    }

    this.isEditing = true;
    this.taskId = Number(id);
    this.saveMessage = 'Loading task details from the API...';

    this.taskApi.getTask(this.taskId).subscribe({
      next: (task) => {
        this.formModel = {
          title: task.title,
          owner: task.owner,
          priority: task.priority,
          completed: task.completed,
          dueDateUtc: task.dueDateUtc.slice(0, 10),
          notes: task.notes
        };
        this.saveMessage = 'Update the fields below and save your changes.';
        this.cdr.markForCheck();
      },
      error: () => {
        this.saveMessage = 'Unable to load that task. It may have been deleted.';
        this.cdr.markForCheck();
      }
    });
  }

  submit(form: NgForm): void {
    if (form.invalid || this.isSaving) {
      return;
    }

    this.isSaving = true;
    this.saveMessage = this.isEditing ? 'Updating task in the API...' : 'Saving task to the API...';
    this.cdr.markForCheck();

    const request = {
      title: this.formModel.title,
      owner: this.formModel.owner,
      priority: this.formModel.priority,
      completed: this.formModel.completed,
      dueDateUtc: new Date(this.formModel.dueDateUtc).toISOString(),
      notes: this.formModel.notes
    };

    const operation = this.isEditing && this.taskId !== null
      ? this.taskApi.updateTask(this.taskId, request)
      : this.taskApi.addTask(request);

    operation.subscribe({
      next: () => {
        this.isSaving = false;
        this.saveMessage = this.isEditing ? 'Task updated. Redirecting back to the dashboard.' : 'Task saved. Redirecting back to the dashboard.';
        this.cdr.markForCheck();
        void this.router.navigate(['/']);
      },
      error: () => {
        this.isSaving = false;
        this.saveMessage = 'The API request failed. Check that the ASP.NET Core server is running.';
        this.cdr.markForCheck();
      }
    });
  }
}
