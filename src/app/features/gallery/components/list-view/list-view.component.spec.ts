import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListViewComponent } from './list-view.component';
import { IPhoto } from '../../../../shared/model/photo.interface';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('ListViewComponent', () => {
  let component: ListViewComponent;
  let fixture: ComponentFixture<ListViewComponent>;

  const mockPhotos: IPhoto[] = [
    { id: '1', url: 'https://picsum.photos/id/1/300/300', isFavorite: false },
    { id: '2', url: 'https://picsum.photos/id/2/300/300', isFavorite: true },
    { id: '3', url: 'https://picsum.photos/id/3/300/300', isFavorite: false }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListViewComponent, NoopAnimationsModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListViewComponent);
    component = fixture.componentInstance;

    // Set the input signal
    fixture.componentRef.setInput('photos', mockPhotos);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display photos from the input signal', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const photoCards = compiled.querySelectorAll('.photo-card');

    expect(photoCards.length).toBe(mockPhotos.length);
  });

  it('should emit loadMore event when load more button is clicked', () => {
    let emitted = false;

    fixture.componentRef.instance.loadMore.subscribe(() => {
      emitted = true;
    });

    const button = fixture.nativeElement.querySelector('.load-more-button') as HTMLButtonElement;
    button.click();

    expect(emitted).toBe(true);
  });

  it('should emit photoClick event when photo card is clicked', () => {
    let emittedPhotoId: string | undefined;

    fixture.componentRef.instance.photoClick.subscribe((photoId) => {
      emittedPhotoId = photoId;
    });

    const photoCards = fixture.nativeElement.querySelectorAll('.photo-card');
    const firstCard = photoCards[0] as HTMLElement;

    firstCard.click();

    expect(emittedPhotoId).toBe('1');
  });

  it('should call onPhotoClick with correct photo ID', () => {
    spyOn(component, 'onPhotoClick');

    const photoCards = fixture.nativeElement.querySelectorAll('.photo-card');
    const secondCard = photoCards[1] as HTMLElement;

    secondCard.click();
    fixture.detectChanges();

    expect(component.onPhotoClick).toHaveBeenCalledWith('2');
  });

  it('should use trackByPhotoId for performance optimization', () => {
    const photo = mockPhotos[0];
    const result = component.trackByPhotoId(0, photo);

    expect(result).toBe(photo.id);
  });

  it('should update when photos signal changes', () => {
    const newPhotos: IPhoto[] = [
      ...mockPhotos,
      { id: '4', url: 'https://picsum.photos/id/4/300/300', isFavorite: false }
    ];

    fixture.componentRef.setInput('photos', newPhotos);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const photoCards = compiled.querySelectorAll('.photo-card');

    expect(photoCards.length).toBe(newPhotos.length);
  });

  it('should hide load more button when showLoadMore is false', () => {
    fixture.componentRef.setInput('showLoadMore', false);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const loadMoreButton = compiled.querySelector('.load-more-button');

    expect(loadMoreButton).toBeFalsy();
  });

  it('should show load more button when showLoadMore is true', () => {
    fixture.componentRef.setInput('showLoadMore', true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const loadMoreButton = compiled.querySelector('.load-more-button');

    expect(loadMoreButton).toBeTruthy();
  });

  it('should display loading spinner when isLoading is true', () => {
    fixture.componentRef.setInput('isLoading', true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const spinner = compiled.querySelector('mat-spinner');
    const loadingText = compiled.querySelector('.loading-text');

    expect(spinner).toBeTruthy();
    expect(loadingText?.textContent).toContain('Loading photos');
  });

  it('should hide loading spinner when isLoading is false', () => {
    fixture.componentRef.setInput('isLoading', false);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const spinner = compiled.querySelector('mat-spinner');

    expect(spinner).toBeFalsy();
  });

  it('should hide load more button when loading', () => {
    fixture.componentRef.setInput('isLoading', true);
    fixture.componentRef.setInput('showLoadMore', true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const loadMoreButton = compiled.querySelector('.load-more-button');

    expect(loadMoreButton).toBeFalsy();
  });

  it('should display images with lazy loading attribute', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const images = compiled.querySelectorAll('img');

    images.forEach(img => {
      expect(img.getAttribute('loading')).toBe('lazy');
    });
  });

  it('should have proper alt text for accessibility', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const firstImage = compiled.querySelector('img') as HTMLImageElement;

    expect(firstImage.alt).toContain('Photo');
    expect(firstImage.alt).toContain('1');
  });
});
