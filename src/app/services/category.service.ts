import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

import { Category, CreateCategoryDto, UpdateCategoryDto } from '../models/category.model';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private readonly storage = inject(StorageService);
  private readonly storageKey = 'categories';
  private readonly categoriesSubject = new BehaviorSubject<Category[]>([]);

  readonly categories$: Observable<Category[]> = this.categoriesSubject.asObservable();


  async getAll(): Promise<Category[]> {
    const categories = await this.storage.get<Category[]>(this.storageKey, []);
    const normalized = categories.map((category) => this.normalizeCategory(category));
    this.categoriesSubject.next(this.sortByName(normalized));
    return this.categoriesSubject.value;
  }

  async getById(id: string): Promise<Category | undefined> {
    const categories = await this.getAll();
    return categories.find((category) => category.id === id);
  }

  async create(dto: CreateCategoryDto): Promise<Category> {
    const name = dto.name.trim();
    if (!name) {
      throw new Error('El nombre de la categoría es obligatorio.');
    }

    const categories = await this.getAll();
    const exists = categories.some((category) => category.name.toLowerCase() === name.toLowerCase());
    if (exists) {
      throw new Error('Ya existe una categoría con ese nombre.');
    }

    const now = new Date().toISOString();
    const category: Category = {
      id: this.generateId(),
      name,
      color: this.normalizeColor(dto.color),
      icon: dto.icon?.trim() || undefined,
      createdAt: now,
      updatedAt: now
    };

    const updated = this.sortByName([...categories, category]);
    await this.persist(updated);
    return category;
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<Category | null> {
    const categories = await this.getAll();
    const index = categories.findIndex((category) => category.id === id);

    if (index === -1) {
      return null;
    }

    const nextName = dto.name?.trim() || categories[index].name;
    const duplicatedName = categories.some(
      (category) => category.id !== id && category.name.toLowerCase() === nextName.toLowerCase()
    );

    if (duplicatedName) {
      throw new Error('Ya existe una categoría con ese nombre.');
    }

    const updatedCategory: Category = {
      ...categories[index],
      name: nextName,
      color: this.normalizeColor(dto.color ?? categories[index].color),
      icon: dto.icon?.trim() || categories[index].icon,
      updatedAt: new Date().toISOString()
    };

    const updated = [...categories];
    updated[index] = updatedCategory;
    await this.persist(this.sortByName(updated));
    return updatedCategory;
  }

  async delete(id: string): Promise<boolean> {
    const categories = await this.getAll();
    const updated = categories.filter((category) => category.id !== id);

    if (updated.length === categories.length) {
      return false;
    }

    await this.persist(updated);
    return true;
  }

  private async persist(categories: Category[]): Promise<void> {
    await this.storage.set(this.storageKey, categories);
    this.categoriesSubject.next(categories);
  }

  private sortByName(categories: Category[]): Category[] {
    return [...categories].sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }

  private normalizeCategory(category: Category): Category {
    const now = new Date().toISOString();
    return {
      ...category,
      color: this.normalizeColor(category.color),
      createdAt: String(category.createdAt || now),
      updatedAt: String(category.updatedAt || category.createdAt || now)
    };
  }

  private normalizeColor(color?: string): string {
    if (!color) {
      return '#3b82f6';
    }

    const value = color.trim();
    return /^#[0-9A-Fa-f]{6}$/.test(value) ? value : '#3b82f6';
  }

  private generateId(): string {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
}
