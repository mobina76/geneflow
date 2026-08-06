import { TestBed } from '@angular/core/testing';
import { SamplesComponent } from './samples.component';

describe('SamplesComponent', () => {
  it('shows collection metrics and filters populated mock samples', async () => {
    TestBed.configureTestingModule({ imports: [SamplesComponent] });
    const fixture = TestBed.createComponent(SamplesComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('1,842');
    await new Promise(resolve => setTimeout(resolve, 550));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(6);
    fixture.componentInstance.query.set('GF-2026-0184');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('tbody tr').length).toBe(1);
  });
});
