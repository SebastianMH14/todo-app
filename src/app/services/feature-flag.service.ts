import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

import { DEFAULT_FEATURE_FLAGS, FeatureFlags } from '../models/feature-flags.model';
import { FirebaseRemoteConfigService } from './firebase-remote-config.service';

@Injectable({
  providedIn: 'root'
})
export class FeatureFlagService {
  private readonly firebaseRemoteConfig = inject(FirebaseRemoteConfigService);
  private readonly flagsSubject = new BehaviorSubject<FeatureFlags>(DEFAULT_FEATURE_FLAGS);

  readonly flags$: Observable<FeatureFlags> = this.flagsSubject.asObservable();


  get snapshot(): FeatureFlags {
    return this.flagsSubject.value;
  }

  async load(): Promise<FeatureFlags> {
    await this.firebaseRemoteConfig.initialize();

    const flags: FeatureFlags = {
      categoriesEnabled: this.firebaseRemoteConfig.getBooleanFlag(
        'categories_enabled',
        DEFAULT_FEATURE_FLAGS.categoriesEnabled
      ),
      advancedTaskFormEnabled: this.firebaseRemoteConfig.getBooleanFlag(
        'advanced_task_form_enabled',
        DEFAULT_FEATURE_FLAGS.advancedTaskFormEnabled
      )
    };

    this.flagsSubject.next(flags);
    return flags;
  }
}
