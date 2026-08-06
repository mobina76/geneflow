import { TestBed } from '@angular/core/testing';
import { throwError } from 'rxjs';
import { MockProjectRepository } from '../../data/mock-repositories';
import { ProjectsComponent } from './projects.component';

describe('ProjectsComponent', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('renders an accessible loading state while mock data resolves', () => {
    TestBed.configureTestingModule({ imports: [ProjectsComponent] });
    const fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[aria-label="Loading projects"]')).not.toBeNull();
  });

  it('renders a recoverable error state when the repository fails', () => {
    TestBed.configureTestingModule({
      imports: [ProjectsComponent],
      providers: [{ provide: MockProjectRepository, useValue: { list: () => throwError(() => new Error('offline')) } }]
    });
    const fixture = TestBed.createComponent(ProjectsComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Projects couldn’t be loaded');
    expect(fixture.nativeElement.querySelector('.error-state button').textContent).toContain('Try again');
  });
});
