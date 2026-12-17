import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { Skeleton } from './skeleton';

describe('Skeleton', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Skeleton] });
  });

  it('renders default dimensions as a decorative element', async () => {
    const fixture = TestBed.createComponent(Skeleton);
    await fixture.whenStable();

    const skeleton = fixture.nativeElement.querySelector('.skeleton') as HTMLDivElement;

    expect(skeleton.style.width).toBe('100%');
    expect(skeleton.style.height).toBe('1rem');
    expect(skeleton.getAttribute('aria-hidden')).toBe('true');
    expect(skeleton.classList.contains('skeleton--rounded')).toBe(false);
  });

  it('applies custom dimensions and rounded styling', async () => {
    const fixture = TestBed.createComponent(Skeleton);
    fixture.componentRef.setInput('width', '40px');
    fixture.componentRef.setInput('height', '40px');
    fixture.componentRef.setInput('rounded', true);
    await fixture.whenStable();

    const skeleton = fixture.nativeElement.querySelector('.skeleton') as HTMLDivElement;

    expect(skeleton.style.width).toBe('40px');
    expect(skeleton.style.height).toBe('40px');
    expect(skeleton.classList.contains('skeleton--rounded')).toBe(true);
  });
});
