import { Component, inject } from '@angular/core';
import { PwaService } from '../core/pwa.service';

@Component({
  selector: 'gf-pwa-status',
  templateUrl: './pwa-status.component.html',
  styleUrl: './pwa-status.component.scss'
})
export class PwaStatusComponent {
  readonly pwa = inject(PwaService);
}
