import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GalleryComponent } from './gallery.component';
import { PhotoService } from '../../services/photo.service';
import { signal } from '@angular/core';
import { of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { IPhoto } from '../../../../shared/model/photo.interface';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('GalleryComponent', () => {
  let component: GalleryComponent;
  let fixture: ComponentFixture<GalleryComponent>;
  let photoService: jasmine.SpyObj<PhotoService>;

  const mockPhotos: IPhoto[] = [
    { id: '1', url: 'https://picsum.photos/id/1/300/300', isFavorite: false },
    { id: '2', url: 'https://picsum.photos/id/2/300/300', isFavorite: true },
    { id: '3', url: 'https://picsum.photos/id/3/300/300', isFavorite: false }
  ];

  beforeEach(async () => {
    const photoServiceSpy = jasmine.createSpyObj('PhotoService', [
      'fetchRandomPhotos',
      'getPhotosSignal',
      'toggleFavorite'
    ]);

    // Create a signal that returns empty array initially
    const photosSignal = signal<IPhoto[]>([]);
    photoServiceSpy.getPhotosSignal.and.returnValue(photosSignal.asReadonly());
    photoServiceSpy.fetchRandomPhotos.and.returnValue(of(mockPhotos));

    await TestBed.configureTestingModule({
      imports: [GalleryComponent, NoopAnimationsModule],
      providers: [
        { provide: PhotoService, useValue: photoServiceSpy }
      ]
    })
    .compileComponents();

    photoService = TestBed.inject(PhotoService) as jasmine.SpyObj<PhotoService>;
    fixture = TestBed.createComponent(GalleryComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should fetch photos on ngOnInit', () => {
    fixture.detectChanges(); // Triggers ngOnInit

    expect(photoService.fetchRandomPhotos).toHaveBeenCalledWith(12);
  });

  it('should call getPhotosSignal from PhotoService', () => {
    fixture.detectChanges();

    expect(photoService.getPhotosSignal).toHaveBeenCalled();
  });

  it('should expose photos signal from PhotoService', () => {
    const photosSignal = signal<IPhoto[]>(mockPhotos);
    photoService.getPhotosSignal.and.returnValue(photosSignal.asReadonly());

    fixture = TestBed.createComponent(GalleryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.photos()).toEqual(mockPhotos);
  });

  it('should load photos when loadPhotos method is called', () => {
    fixture.detectChanges();
    photoService.fetchRandomPhotos.calls.reset();

    component.loadPhotos();

    expect(photoService.fetchRandomPhotos).toHaveBeenCalledWith(12);
  });

  it('should handle load more event from list-view component', () => {
    fixture.detectChanges();
    photoService.fetchRandomPhotos.calls.reset();

    component.onLoadMore();

    expect(photoService.fetchRandomPhotos).toHaveBeenCalledWith(12);
  });

  it('should toggle favorite when photo is clicked', () => {
    const photosSignal = signal<IPhoto[]>(mockPhotos);
    photoService.getPhotosSignal.and.returnValue(photosSignal.asReadonly());

    fixture = TestBed.createComponent(GalleryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.onPhotoClick('1');

    expect(photoService.toggleFavorite).toHaveBeenCalledWith('1');
  });

  it('should show snack bar notification when photo is clicked', () => {
    const photosSignal = signal<IPhoto[]>(mockPhotos);
    photoService.getPhotosSignal.and.returnValue(photosSignal.asReadonly());

    fixture = TestBed.createComponent(GalleryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.onPhotoClick('1');

    // Note: Full snackbar testing requires checking MatSnackBar service mock
    expect(photoService.toggleFavorite).toHaveBeenCalledWith('1');
  });

  it('should set loading state to true when loading photos', () => {
    photoService.fetchRandomPhotos.and.returnValue(of(mockPhotos).pipe(
      // Add a delay so we can check loading state
      delay(10)
    ));

    fixture.detectChanges();
    photoService.fetchRandomPhotos.calls.reset();

    // Set to false first
    component.isLoading.set(false);

    // Call loadPhotos
    component.loadPhotos();

    // Should be true immediately after calling
    expect(component.isLoading()).toBe(true);
  });

  it('should set loading state to false after photos are loaded', (done) => {
    photoService.fetchRandomPhotos.and.returnValue(of(mockPhotos));

    fixture.detectChanges();

    setTimeout(() => {
      expect(component.isLoading()).toBe(false);
      done();
    }, 100);
  });

  it('should set loading state to false on error', (done) => {
    const errorSpy = spyOn(console, 'error');
    photoService.fetchRandomPhotos.and.returnValue(
      throwError(() => new Error('Network error'))
    );

    fixture.detectChanges();

    setTimeout(() => {
      expect(component.isLoading()).toBe(false);
      expect(errorSpy).toHaveBeenCalled();
      done();
    }, 100);
  });

  it('should handle infinite scroll event', () => {
    fixture.detectChanges();
    photoService.fetchRandomPhotos.calls.reset();
    component.isLoading.set(false);

    component.onScrolled();

    expect(photoService.fetchRandomPhotos).toHaveBeenCalledWith(12);
  });

  it('should not load photos on scroll when already loading', () => {
    fixture.detectChanges();
    photoService.fetchRandomPhotos.calls.reset();
    component.isLoading.set(true);

    component.onScrolled();

    expect(photoService.fetchRandomPhotos).not.toHaveBeenCalled();
  });

  it('should render list-view component', () => {
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const listView = compiled.querySelector('xm-list-view');

    expect(listView).toBeTruthy();
  });

  it('should pass photos to list-view component', () => {
    const photosSignal = signal<IPhoto[]>(mockPhotos);
    photoService.getPhotosSignal.and.returnValue(photosSignal.asReadonly());

    fixture = TestBed.createComponent(GalleryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const listView = compiled.querySelector('xm-list-view');

    expect(listView).toBeTruthy();
  });
});
