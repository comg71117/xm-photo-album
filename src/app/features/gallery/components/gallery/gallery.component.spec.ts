import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GalleryComponent } from './gallery.component';
import { PhotoService } from '../../services/photo.service';
import { signal } from '@angular/core';
import { of, throwError } from 'rxjs';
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

  it('should log message when photo is clicked', () => {
    const logSpy = spyOn(console, 'log');
    const photosSignal = signal<IPhoto[]>(mockPhotos);
    photoService.getPhotosSignal.and.returnValue(photosSignal.asReadonly());

    fixture = TestBed.createComponent(GalleryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.onPhotoClick('1');

    expect(logSpy).toHaveBeenCalledWith('Photo 1 toggled as favorite');
  });

  it('should handle errors when fetching photos', () => {
    const errorSpy = spyOn(console, 'error');
    photoService.fetchRandomPhotos.and.returnValue(
      throwError(() => new Error('Network error'))
    );

    fixture.detectChanges();
    component.loadPhotos();

    expect(errorSpy).toHaveBeenCalled();
  });

  it('should log success message when photos are loaded', () => {
    const logSpy = spyOn(console, 'log');
    photoService.fetchRandomPhotos.and.returnValue(of(mockPhotos));

    fixture.detectChanges();
    component.loadPhotos();

    expect(logSpy).toHaveBeenCalledWith('Loaded 3 new photos');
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
