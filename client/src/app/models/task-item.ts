export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface TaskItem {
  id: number;
  title: string;
  owner: string;
  priority: TaskPriority;
  completed: boolean;
  dueDateUtc: string;
  notes: string;
}

export interface TaskSummary {
  total: number;
  completed: number;
  open: number;
  highPriority: number;
}

export interface TaskRequest {
  title: string;
  owner: string;
  priority: TaskPriority;
  dueDateUtc: string;
  notes: string;
}

export interface CreateTaskRequest extends TaskRequest {}

export interface UpdateTaskRequest extends TaskRequest {
  completed: boolean;
}
