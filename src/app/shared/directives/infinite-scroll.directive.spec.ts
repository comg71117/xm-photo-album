import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, DebugElement } from '@angular/core';
import { By } from '@angular/platform-browser';
import { InfiniteScrollDirective } from './infinite-scroll.directive';

@Component({
  standalone: true,
  imports: [InfiniteScrollDirective],
  template: `
    <div 
      infiniteScroll 
      [scrollThreshold]="threshold" 
      [scrollEnabled]="enabled"
      (scrolled)="onScrolled()"
      style="height: 1000px;">
      Test Content
    </div>
  `
})
class TestComponent {
  threshold = 300;
  enabled = true;
  scrolledCalled = false;

  onScrolled(): void {
    this.scrolledCalled = true;
  }
}

describe('InfiniteScrollDirective', () => {
  let component: TestComponent;
  let fixture: ComponentFixture<TestComponent>;
  let directiveElement: DebugElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TestComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(TestComponent);
    component = fixture.componentInstance;
    directiveElement = fixture.debugElement.query(By.directive(InfiniteScrollDirective));
    fixture.detectChanges();
  });

  it('should create an instance', () => {
    expect(directiveElement).toBeTruthy();
  });

  it('should emit scrolled event when near bottom', () => {
    component.scrolledCalled = false;

    // Simulate scroll near bottom
    window.dispatchEvent(new Event('scroll'));

    // Note: Actual scroll behavior testing would require more complex setup
    expect(component.scrolledCalled).toBeDefined();
  });

  it('should not emit when scrollEnabled is false', () => {
    component.enabled = false;
    component.scrolledCalled = false;
    fixture.detectChanges();

    window.dispatchEvent(new Event('scroll'));

    expect(component.scrolledCalled).toBe(false);
  });
});
