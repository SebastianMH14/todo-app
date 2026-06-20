import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCheckbox,
  IonChip,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToolbar
} from '@ionic/angular/standalone';

import { Category } from '../models/category.model';
import { DEFAULT_FEATURE_FLAGS, FeatureFlags } from '../models/feature-flags.model';
import { TaskPriority, TaskWithCategory } from '../models/task.model';
import { CategoryService } from '../services/category.service';
import { FeatureFlagService } from '../services/feature-flag.service';
import { TaskService } from '../services/task.service';

interface TaskFormState {
  title: string;
  description: string;
  categoryId: string;
  priority: TaskPriority;
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonBadge,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
    IonCheckbox,
    IonChip,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonNote,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonTitle,
    IonToolbar
  ]
})
export class HomePage implements OnInit {
  private readonly taskService = inject(TaskService);
  private readonly categoryService = inject(CategoryService);
  private readonly featureFlagService = inject(FeatureFlagService);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  tasks: TaskWithCategory[] = [];
  filteredTasks: TaskWithCategory[] = [];
  categories: Category[] = [];
  flags: FeatureFlags = DEFAULT_FEATURE_FLAGS;
  filterCategoryId = 'all';
  editingTaskId: string | null = null;
  loading = false;
  feedbackMessage = '';

  taskForm: TaskFormState = this.getEmptyForm();


  async ngOnInit(): Promise<void> {
    this.flags = await this.featureFlagService.load();

    this.categoryService.categories$.subscribe(categories => {
      this.categories = categories;
      this.changeDetectorRef.markForCheck();
    });

    await this.loadData();
  }

  async loadData(): Promise<void> {
    this.loading = true;
    this.changeDetectorRef.markForCheck();

    try {
      const [categories, tasks] = await Promise.all([
        this.categoryService.getAll(),
        this.taskService.getWithCategory()
      ]);

      this.categories = categories;
      this.tasks = tasks;
      this.applyFilter();
    } finally {
      this.loading = false;
      this.changeDetectorRef.markForCheck();
    }
  }

  async saveTask(): Promise<void> {
    const title = this.taskForm.title.trim();
    if (!title) {
      this.setFeedback('Escribe un título para la tarea.');
      return;
    }

    const payload = {
      title,
      description: this.flags.advancedTaskFormEnabled ? this.taskForm.description : '',
      categoryId: this.flags.categoriesEnabled ? this.getSelectedCategoryId() : null,
      priority: this.flags.advancedTaskFormEnabled ? this.taskForm.priority : 'medium'
    };

    if (this.editingTaskId) {
      await this.taskService.update(this.editingTaskId, payload);
      this.setFeedback('Tarea actualizada.');
    } else {
      await this.taskService.create(payload);
      this.setFeedback('Tarea creada.');
    }

    this.resetForm();
    await this.loadData();
  }

  async toggleTask(task: TaskWithCategory): Promise<void> {
    await this.taskService.toggleComplete(task.id);
    await this.loadData();
  }

  editTask(task: TaskWithCategory): void {
    this.editingTaskId = task.id;
    this.taskForm = {
      title: task.title,
      description: task.description ?? '',
      categoryId: task.categoryId ?? 'none',
      priority: task.priority
    };
    this.setFeedback('Modo edición activo.');
  }

  async deleteTask(task: TaskWithCategory): Promise<void> {
    await this.taskService.delete(task.id);
    this.setFeedback('Tarea eliminada.');

    if (this.editingTaskId === task.id) {
      this.resetForm();
    }

    await this.loadData();
  }

  cancelEdit(): void {
    this.resetForm();
    this.setFeedback('Edición cancelada.');
  }

  onFilterChange(): void {
    this.applyFilter();
    this.changeDetectorRef.markForCheck();
  }

  trackByTaskId(_index: number, task: TaskWithCategory): string {
    return task.id;
  }

  trackByCategoryId(_index: number, category: Category): string {
    return category.id;
  }

  getPriorityLabel(priority: TaskPriority): string {
    const labels: Record<TaskPriority, string> = {
      low: 'Baja',
      medium: 'Media',
      high: 'Alta'
    };

    return labels[priority];
  }

  get completedTasksCount(): number {
    return this.tasks.filter((task) => task.completed).length;
  }

  get pendingTasksCount(): number {
    return this.tasks.length - this.completedTasksCount;
  }

  private applyFilter(): void {
    if (!this.flags.categoriesEnabled || this.filterCategoryId === 'all') {
      this.filteredTasks = this.tasks;
      return;
    }

    if (this.filterCategoryId === 'none') {
      this.filteredTasks = this.tasks.filter((task) => !task.categoryId);
      return;
    }

    this.filteredTasks = this.tasks.filter((task) => task.categoryId === this.filterCategoryId);
  }

  private getSelectedCategoryId(): string | null {
    return this.taskForm.categoryId && this.taskForm.categoryId !== 'none'
      ? this.taskForm.categoryId
      : null;
  }

  private resetForm(): void {
    this.editingTaskId = null;
    this.taskForm = this.getEmptyForm();
    this.changeDetectorRef.markForCheck();
  }

  private getEmptyForm(): TaskFormState {
    return {
      title: '',
      description: '',
      categoryId: 'none',
      priority: 'medium'
    };
  }

  private setFeedback(message: string): void {
    this.feedbackMessage = message;
    this.changeDetectorRef.markForCheck();
  }
}
