import { Injectable } from '@angular/core';
import { initializeApp, FirebaseApp, getApps } from 'firebase/app';
import {
  fetchAndActivate,
  getBoolean,
  getRemoteConfig,
  RemoteConfig
} from 'firebase/remote-config';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FirebaseRemoteConfigService {
  private app: FirebaseApp | null = null;
  private remoteConfig: RemoteConfig | null = null;
  private initialized = false;

  async initialize(): Promise<boolean> {
    if (this.initialized) {
      return Boolean(this.remoteConfig);
    }

    this.initialized = true;

    if (!this.isFirebaseConfigured() || typeof window === 'undefined') {
      return false;
    }

    try {
      this.app = getApps().length ? getApps()[0] : initializeApp(environment.firebaseConfig);
      this.remoteConfig = getRemoteConfig(this.app);
      this.remoteConfig.settings = {
        minimumFetchIntervalMillis: environment.remoteConfig.minimumFetchIntervalMillis,
        fetchTimeoutMillis: environment.remoteConfig.fetchTimeoutMillis
      };
      this.remoteConfig.defaultConfig = {
        categories_enabled: true,
        advanced_task_form_enabled: true
      };

      await fetchAndActivate(this.remoteConfig);
      return true;
    } catch (error) {
      console.warn('Firebase Remote Config no pudo inicializarse. Se usarán feature flags locales.', error);
      this.remoteConfig = null;
      return false;
    }
  }

  getBooleanFlag(key: string, fallback: boolean): boolean {
    if (!this.remoteConfig) {
      return fallback;
    }

    try {
      return getBoolean(this.remoteConfig, key);
    } catch {
      return fallback;
    }
  }

  private isFirebaseConfigured(): boolean {
    const config = environment.firebaseConfig;
    return Boolean(
      config.apiKey &&
      config.projectId &&
      config.appId &&
      !config.apiKey.includes('REPLACE_WITH_') &&
      !config.projectId.includes('REPLACE_WITH_') &&
      !config.appId.includes('REPLACE_WITH_')
    );
  }
}
