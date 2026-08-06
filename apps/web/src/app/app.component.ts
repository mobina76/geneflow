import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PwaStatusComponent } from './shared/pwa-status.component';

@Component({ selector: 'gf-root', imports: [RouterOutlet, PwaStatusComponent], template: '<router-outlet /><gf-pwa-status />' })
export class AppComponent {}
