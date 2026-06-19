import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular/standalone';

import { FeatureFlagService } from './services/feature-flag.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AppComponent implements OnInit {
  private readonly featureFlagService = inject(FeatureFlagService);

  async ngOnInit(): Promise<void> {
    await this.featureFlagService.load();
  }
}
