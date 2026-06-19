import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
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
  IonTitle,
  IonToolbar
} from '@ionic/angular/standalone';

import { Category } from '../models/category.model';
import { CategoryService } from '../services/category.service';
import { TaskService } from '../services/task.service';

interface CategoryFormState {
  name: string;
  color: string;
  icon: string;
}

@Component({
  selector: 'app-categories',
  templateUrl: './categories.page.html',
  styleUrls: ['./categories.page.scss'],
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    IonBackButton,
    IonButton,
    IonButtons,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardSubtitle,
    IonCardTitle,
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
    IonTitle,
    IonToolbar
  ]
})
export class CategoriesPage implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly taskService = inject(TaskService);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  categories: Category[] = [];
  editingCategoryId: string | null = null;
  feedbackMessage = '';

  readonly palette = [
    '#3b82f6',
    '#06b6d4',
    '#22c55e',
    '#f59e0b',
    '#ef4444',
    '#a855f7',
    '#ec4899',
    '#64748b'
  ];

  form: CategoryFormState = this.getEmptyForm();


  async ngOnInit(): Promise<void> {
    await this.loadCategories();
  }

  async loadCategories(): Promise<void> {
    this.categories = await this.categoryService.getAll();
    this.changeDetectorRef.markForCheck();
  }

  async saveCategory(): Promise<void> {
    const payload = {
      name: this.form.name,
      color: this.form.color,
      icon: this.form.icon
    };

    try {
      if (this.editingCategoryId) {
        await this.categoryService.update(this.editingCategoryId, payload);
        this.setFeedback('Categoría actualizada.');
      } else {
        await this.categoryService.create(payload);
        this.setFeedback('Categoría creada.');
      }

      this.resetForm();
      await this.loadCategories();
    } catch (error) {
      this.setFeedback(error instanceof Error ? error.message : 'No se pudo guardar la categoría.');
    }
  }

  editCategory(category: Category): void {
    this.editingCategoryId = category.id;
    this.form = {
      name: category.name,
      color: category.color,
      icon: category.icon ?? 'pricetag'
    };
    this.setFeedback('Modo edición activo.');
  }

  async deleteCategory(category: Category): Promise<void> {
    const shouldDelete = window.confirm(
      `¿Eliminar la categoría "${category.name}"? Las tareas asociadas quedarán sin categoría.`
    );

    if (!shouldDelete) {
      return;
    }

    const deleted = await this.categoryService.delete(category.id);
    if (deleted) {
      await this.taskService.clearCategory(category.id);
      this.setFeedback('Categoría eliminada y tareas actualizadas.');
    }

    if (this.editingCategoryId === category.id) {
      this.resetForm();
    }

    await this.loadCategories();
  }

  cancelEdit(): void {
    this.resetForm();
    this.setFeedback('Edición cancelada.');
  }

  trackByCategoryId(_index: number, category: Category): string {
    return category.id;
  }

  trackByColor(_index: number, color: string): string {
    return color;
  }

  private resetForm(): void {
    this.editingCategoryId = null;
    this.form = this.getEmptyForm();
    this.changeDetectorRef.markForCheck();
  }

  private getEmptyForm(): CategoryFormState {
    return {
      name: '',
      color: '#3b82f6',
      icon: 'pricetag'
    };
  }

  private setFeedback(message: string): void {
    this.feedbackMessage = message;
    this.changeDetectorRef.markForCheck();
  }
}
