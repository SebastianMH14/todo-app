import { Injectable, inject } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private readonly storage = inject(Storage);
  private storageInstance: Storage | null = null;
  private storageReady: Promise<Storage> | null = null;

  async init(): Promise<Storage> {
    if (this.storageInstance) {
      return this.storageInstance;
    }

    if (!this.storageReady) {
      this.storageReady = this.storage.create().then((storage) => {
        this.storageInstance = storage;
        return storage;
      });
    }

    return this.storageReady;
  }

  async get<T>(key: string, fallback: T): Promise<T> {
    const storage = await this.init();
    const value = await storage.get(key);
    return (value ?? fallback) as T;
  }

  async set<T>(key: string, value: T): Promise<void> {
    const storage = await this.init();
    await storage.set(key, value);
  }

  async remove(key: string): Promise<void> {
    const storage = await this.init();
    await storage.remove(key);
  }

  async clear(): Promise<void> {
    const storage = await this.init();
    await storage.clear();
  }
}
