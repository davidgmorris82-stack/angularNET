import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, shareReplay, switchMap, tap } from 'rxjs/operators';
import { CreateTaskRequest, TaskItem, UpdateTaskRequest } from '../models/task-item';

@Injectable({
  providedIn: 'root'
})
export class TaskApiService {
  private readonly http = inject(HttpClient);
  private readonly refreshTrigger$ = new BehaviorSubject<void>(undefined);

  readonly tasks$ = this.refreshTrigger$.pipe(
    switchMap(() => this.http.get<TaskItem[]>('/api/tasks')),
    shareReplay({ bufferSize: 1, refCount: true })
  );

  readonly summary$ = this.tasks$.pipe(
    map((tasks) => ({
      total: tasks.length,
      completed: tasks.filter((task) => task.completed).length,
      open: tasks.filter((task) => !task.completed).length,
      highPriority: tasks.filter((task) => task.priority === 'High').length
    }))
  );

  getTask(id: number): Observable<TaskItem> {
    return this.http.get<TaskItem>(`/api/tasks/${id}`);
  }

  addTask(request: CreateTaskRequest): Observable<TaskItem> {
    return this.http.post<TaskItem>('/api/tasks', request).pipe(
      tap(() => this.refresh())
    );
  }

  updateTask(id: number, request: UpdateTaskRequest): Observable<TaskItem> {
    return this.http.put<TaskItem>(`/api/tasks/${id}`, request).pipe(
      tap(() => this.refresh())
    );
  }

  toggleTask(id: number): Observable<TaskItem> {
    return this.http.patch<TaskItem>(`/api/tasks/${id}/toggle`, {}).pipe(
      tap(() => this.refresh())
    );
  }

  deleteTask(id: number): Observable<void> {
    return this.http.delete<void>(`/api/tasks/${id}`).pipe(
      tap(() => this.refresh())
    );
  }

  refresh(): void {
    this.refreshTrigger$.next();
  }
}
