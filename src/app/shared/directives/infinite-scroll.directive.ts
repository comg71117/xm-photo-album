import { Directive, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, inject } from '@angular/core';

/**
 * Infinite scroll directive that emits an event when the user scrolls near the bottom of the element
 * Usage: <div infiniteScroll (scrolled)="onScrolled()" [scrollThreshold]="200">...</div>
 */
@Directive({
  selector: '[infiniteScroll]',
  standalone: true
})
export class InfiniteScrollDirective implements OnInit, OnDestroy {
  private elementRef = inject(ElementRef);

  /**
   * Distance from bottom (in pixels) at which to trigger the scrolled event
   * Default: 300px from bottom
   */
  @Input() scrollThreshold = 300;

  /**
   * Whether infinite scroll is enabled
   * Can be used to disable scrolling when loading or no more items
   */
  @Input() scrollEnabled = true;

  /**
   * Event emitted when user scrolls near the bottom
   */
  @Output() scrolled = new EventEmitter<void>();

  private scrollListener: (() => void) | null = null;

  ngOnInit(): void {
    this.setupScrollListener();
  }

  ngOnDestroy(): void {
    this.removeScrollListener();
  }

  /**
   * Set up the scroll event listener
   */
  private setupScrollListener(): void {
    // Listen to window scroll events
    this.scrollListener = this.onScroll.bind(this);
    window.addEventListener('scroll', this.scrollListener, { passive: true });
  }

  /**
   * Remove the scroll event listener
   */
  private removeScrollListener(): void {
    if (this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener);
      this.scrollListener = null;
    }
  }

  /**
   * Handle scroll event
   */
  private onScroll(): void {
    if (!this.scrollEnabled) {
      return;
    }

    const element = this.elementRef.nativeElement as HTMLElement;
    const elementRect = element.getBoundingClientRect();
    const elementBottom = elementRect.bottom;
    const windowHeight = window.innerHeight;

    // Calculate distance from bottom
    const distanceFromBottom = elementBottom - windowHeight;

    // If we're within the threshold distance from the bottom, emit the event
    if (distanceFromBottom <= this.scrollThreshold) {
      this.scrolled.emit();
    }
  }
}

