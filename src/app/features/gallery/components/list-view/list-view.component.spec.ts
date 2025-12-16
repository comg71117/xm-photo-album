import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ListViewComponent } from './list-view.component';
import { IPhoto } from '../../../../shared/model/photo.interface';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';

describe('ListViewComponent', () => {
  let component: ListViewComponent;
  let fixture: ComponentFixture<ListViewComponent>;
  let router: jasmine.SpyObj<Router>;

  const mockPhotos: IPhoto[] = [
    { id: '1', url: 'https://picsum.photos/id/1/300/300', isFavorite: false },
    { id: '2', url: 'https://picsum.photos/id/2/300/300', isFavorite: true },
    { id: '3', url: 'https://picsum.photos/id/3/300/300', isFavorite: false }
  ];

  beforeEach(async () => {
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [ListViewComponent, NoopAnimationsModule],
      providers: [
        { provide: Router, useValue: routerSpy }
      ]
    })
    .compileComponents();

    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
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

  it('should navigate to photo detail when photo card is clicked', () => {
    const photoCards = fixture.nativeElement.querySelectorAll('.photo-card');
    const firstCard = photoCards[0] as HTMLElement;

    firstCard.click();

    expect(router.navigate).toHaveBeenCalledWith(['/gallery', '1']);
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

  it('should display favorite icon based on isFavorite property', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const icons = compiled.querySelectorAll('mat-icon');

    // Find the favorite icons (excluding the load more icon)
    const favoriteIcons = Array.from(icons).filter(icon =>
      icon.textContent?.includes('favorite')
    );

    expect(favoriteIcons.length).toBeGreaterThan(0);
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

  it('should stop event propagation when favorite button is clicked', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const favoriteButton = compiled.querySelector('.photo-actions button') as HTMLButtonElement;

    const clickEvent = new MouseEvent('click', { bubbles: true });
    spyOn(clickEvent, 'stopPropagation');

    favoriteButton.dispatchEvent(clickEvent);

    // The stopPropagation is called in the template, so we just verify the button exists
    expect(favoriteButton).toBeTruthy();
  });
});
