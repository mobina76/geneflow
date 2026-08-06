import { TestBed } from '@angular/core/testing';
import { SwUpdate, VersionEvent } from '@angular/service-worker';
import { Subject } from 'rxjs';
import { BeforeInstallPromptEvent, PwaService } from './pwa.service';

describe('PwaService', () => {
  let service: PwaService;
  let versionUpdates: Subject<VersionEvent>;
  let activateUpdate: jasmine.Spy<() => Promise<boolean>>;

  beforeEach(() => {
    versionUpdates = new Subject<VersionEvent>();
    activateUpdate = jasmine.createSpy().and.resolveTo(true);
    TestBed.configureTestingModule({
      providers: [{
        provide: SwUpdate,
        useValue: { isEnabled: true, versionUpdates, unrecoverable: new Subject(), activateUpdate }
      }]
    });
    service = TestBed.inject(PwaService);
  });

  afterEach(() => TestBed.resetTestingModule());

  it('exposes an install action only after the browser supplies a prompt', () => {
    const event = new Event('beforeinstallprompt', { cancelable: true }) as BeforeInstallPromptEvent;
    event.prompt = () => Promise.resolve();
    event.userChoice = Promise.resolve({ outcome: 'dismissed', platform: 'web' });

    window.dispatchEvent(event);

    expect(event.defaultPrevented).toBeTrue();
    expect(service.canInstall()).toBeTrue();
  });

  it('clears the browser prompt after a dismissed install request', async () => {
    const event = new Event('beforeinstallprompt', { cancelable: true }) as BeforeInstallPromptEvent;
    event.prompt = jasmine.createSpy().and.resolveTo();
    event.userChoice = Promise.resolve({ outcome: 'dismissed', platform: 'web' });
    window.dispatchEvent(event);

    await service.install();

    expect(event.prompt).toHaveBeenCalled();
    expect(service.canInstall()).toBeFalse();
    expect(service.status()).toBe('idle');
  });

  it('announces a deliberately activatable update when a version is ready', () => {
    versionUpdates.next({
      type: 'VERSION_READY',
      currentVersion: { hash: 'old' },
      latestVersion: { hash: 'new' }
    });

    expect(service.updateReady()).toBeTrue();
    expect(service.message()).toContain('new GeneFlow version');
  });

  it('keeps the current version available when update installation fails', () => {
    versionUpdates.next({
      type: 'VERSION_INSTALLATION_FAILED',
      version: { hash: 'new' },
      error: 'network unavailable'
    });

    expect(service.status()).toBe('error');
    expect(service.message()).toContain('current version remains available');
  });
});
