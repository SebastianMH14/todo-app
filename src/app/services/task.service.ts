import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

import { Task, CreateTaskDto, TaskPriority, TaskWithCategory, UpdateTaskDto } from '../models/task.model';
import { CategoryService } from './category.service';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private readonly storage = inject(StorageService);
  private readonly categoryService = inject(CategoryService);
  private readonly storageKey = 'tasks';
  private readonly tasksSubject = new BehaviorSubject<Task[]>([]);

  readonly tasks$: Observable<Task[]> = this.tasksSubject.asObservable();


  async getAll(): Promise<Task[]> {
    const tasks = await this.storage.get<Task[]>(this.storageKey, []);
    const normalized = tasks.map((task) => this.normalizeTask(task));
    const ordered = this.orderTasks(normalized);
    this.tasksSubject.next(ordered);
    return ordered;
  }

  async getById(id: string): Promise<Task | undefined> {
    const tasks = await this.getAll();
    return tasks.find((task) => task.id === id);
  }

  async getWithCategory(): Promise<TaskWithCategory[]> {
    const [tasks, categories] = await Promise.all([
      this.getAll(),
      this.categoryService.getAll()
    ]);

    return tasks.map((task) => ({
      ...task,
      category: categories.find((category) => category.id === task.categoryId) ?? null
    }));
  }

  async getByCategory(categoryId?: string | null): Promise<TaskWithCategory[]> {
    const tasks = await this.getWithCategory();

    if (!categoryId || categoryId === 'all') {
      return tasks;
    }

    if (categoryId === 'none') {
      return tasks.filter((task) => !task.categoryId);
    }

    return tasks.filter((task) => task.categoryId === categoryId);
  }

  async create(dto: CreateTaskDto): Promise<Task> {
    const title = dto.title.trim();
    if (!title) {
      throw new Error('El título de la tarea es obligatorio.');
    }

    const now = new Date().toISOString();
    const tasks = await this.getAll();
    const task: Task = {
      id: this.generateId(),
      title,
      description: dto.description?.trim() || undefined,
      completed: false,
      categoryId: dto.categoryId || null,
      priority: this.normalizePriority(dto.priority),
      dueDate: this.normalizeDate(dto.dueDate),
      createdAt: now,
      updatedAt: now
    };

    await this.persist(this.orderTasks([...tasks, task]));
    return task;
  }

  async update(id: string, dto: UpdateTaskDto): Promise<Task | null> {
    const tasks = await this.getAll();
    const index = tasks.findIndex((task) => task.id === id);

    if (index === -1) {
      return null;
    }

    const current = tasks[index];
    const updatedTask: Task = {
      ...current,
      ...dto,
      title: dto.title?.trim() || current.title,
      description: dto.description?.trim() || undefined,
      categoryId: dto.categoryId === undefined ? current.categoryId : dto.categoryId || null,
      priority: this.normalizePriority(dto.priority ?? current.priority),
      dueDate: dto.dueDate === undefined ? current.dueDate ?? null : this.normalizeDate(dto.dueDate),
      updatedAt: new Date().toISOString()
    };

    const updated = [...tasks];
    updated[index] = updatedTask;
    await this.persist(this.orderTasks(updated));
    return updatedTask;
  }

  async toggleComplete(id: string): Promise<Task | null> {
    const task = await this.getById(id);
    return task ? this.update(id, { completed: !task.completed }) : null;
  }

  async delete(id: string): Promise<boolean> {
    const tasks = await this.getAll();
    const updated = tasks.filter((task) => task.id !== id);

    if (updated.length === tasks.length) {
      return false;
    }

    await this.persist(updated);
    return true;
  }

  async clearCategory(categoryId: string): Promise<void> {
    const tasks = await this.getAll();
    const updated = tasks.map((task) => (
      task.categoryId === categoryId
        ? { ...task, categoryId: null, updatedAt: new Date().toISOString() }
        : task
    ));

    await this.persist(this.orderTasks(updated));
  }

  private async persist(tasks: Task[]): Promise<void> {
    await this.storage.set(this.storageKey, tasks);
    this.tasksSubject.next(tasks);
  }

  private normalizeTask(task: Task): Task {
    const now = new Date().toISOString();
    return {
      ...task,
      title: task.title?.trim() || 'Tarea sin título',
      description: task.description?.trim() || undefined,
      completed: Boolean(task.completed),
      categoryId: task.categoryId || null,
      priority: this.normalizePriority(task.priority),
      dueDate: this.normalizeDate(task.dueDate),
      createdAt: String(task.createdAt || now),
      updatedAt: String(task.updatedAt || task.createdAt || now)
    };
  }

  private normalizePriority(priority?: TaskPriority): TaskPriority {
    return priority === 'low' || priority === 'high' ? priority : 'medium';
  }

  private normalizeDate(date?: string | Date | null): string | null {
    if (!date) {
      return null;
    }

    const parsedDate = date instanceof Date ? date : new Date(date);
    return Number.isNaN(parsedDate.getTime()) ? null : parsedDate.toISOString();
  }

  private orderTasks(tasks: Task[]): Task[] {
    return [...tasks].sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }

      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }

  private generateId(): string {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}
