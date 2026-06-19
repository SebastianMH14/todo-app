import { Category } from './category.model';

export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  categoryId?: string | null;
  priority: TaskPriority;
  dueDate?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskDto {
  title: string;
  description?: string;
  categoryId?: string | null;
  priority?: TaskPriority;
  dueDate?: string | Date | null;
}

export interface UpdateTaskDto extends Partial<CreateTaskDto> {
  completed?: boolean;
}

export interface TaskWithCategory extends Task {
  category: Category | null;
}
