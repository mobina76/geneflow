import { DOCUMENT } from '@angular/common';
import { Injectable, NgZone, computed, inject, signal } from '@angular/core';
import { SwUpdate, VersionEvent } from '@angular/service-worker';

export interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type PwaStatus = 'idle' | 'installing' | 'installed' | 'updating' | 'error';

@Injectable({ providedIn: 'root' })
export class PwaService {
  private readonly document = inject(DOCUMENT);
  private readonly zone = inject(NgZone);
  private readonly updates = inject(SwUpdate);
  private readonly installPrompt = signal<BeforeInstallPromptEvent | null>(null);

  readonly online = signal(typeof navigator === 'undefined' ? true : navigator.onLine);
  readonly status = signal<PwaStatus>('idle');
  readonly updateReady = signal(false);
  readonly message = signal<string | null>(null);
  readonly installed = signal(this.detectInstalled());
  readonly canInstall = computed(() => !!this.installPrompt() && !this.installed());

  constructor() {
    const view = this.document.defaultView;
    view?.addEventListener('online', () => this.zone.run(() => this.online.set(true)));
    view?.addEventListener('offline', () => this.zone.run(() => this.online.set(false)));
    view?.addEventListener('beforeinstallprompt', event => {
      event.preventDefault();
      this.zone.run(() => this.installPrompt.set(event as BeforeInstallPromptEvent));
    });
    view?.addEventListener('appinstalled', () => this.zone.run(() => {
      this.installPrompt.set(null);
      this.installed.set(true);
      this.status.set('installed');
      this.message.set('GeneFlow is installed and ready from your device.');
    }));

    if (this.updates.isEnabled) {
      this.updates.versionUpdates.subscribe(event => this.handleVersionEvent(event));
      this.updates.unrecoverable.subscribe(() => {
        this.status.set('error');
        this.message.set('The cached app needs a refresh when you are back online. Your local analyzer history is unaffected.');
      });
      this.verifyRegistration();
    }
  }

  async install(): Promise<void> {
    const prompt = this.installPrompt();
    if (!prompt || this.installed()) return;
    this.status.set('installing');
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      this.installPrompt.set(null);
      this.status.set(choice.outcome === 'accepted' ? 'installed' : 'idle');
      if (choice.outcome === 'dismissed') this.message.set(null);
    } catch {
      this.status.set('error');
      this.message.set('GeneFlow could not open the install prompt. You can try again from your browser menu.');
    }
  }

  async applyUpdate(): Promise<void> {
    if (!this.updateReady()) return;
    this.status.set('updating');
    try {
      await this.updates.activateUpdate();
      this.document.defaultView?.location.reload();
    } catch {
      this.status.set('error');
      this.message.set('The update could not be applied. GeneFlow will keep using the current version safely.');
    }
  }

  dismissMessage(): void { this.message.set(null); }

  handleVersionEvent(event: VersionEvent): void {
    if (event.type === 'VERSION_READY') {
      this.updateReady.set(true);
      this.message.set('A new GeneFlow version is ready.');
    } else if (event.type === 'VERSION_INSTALLATION_FAILED') {
      this.status.set('error');
      this.message.set('A GeneFlow update could not be downloaded. The current version remains available.');
    }
  }

  private detectInstalled(): boolean {
    const view = this.document.defaultView;
    return view?.matchMedia('(display-mode: standalone)').matches === true ||
      (typeof navigator !== 'undefined' && (navigator as Navigator & { standalone?: boolean }).standalone === true);
  }

  private verifyRegistration(): void {
    const serviceWorker = this.document.defaultView?.navigator.serviceWorker;
    if (!serviceWorker) return;
    this.document.defaultView?.setTimeout(async () => {
      try {
        if (!await serviceWorker.getRegistration()) {
          this.status.set('error');
          this.message.set('Offline support could not start. GeneFlow is still available while you remain online.');
        }
      } catch {
        this.status.set('error');
        this.message.set('Offline support is unavailable in this browser session. GeneFlow is still available online.');
      }
    }, 8_000);
  }
}
