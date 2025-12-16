import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImageViewComponent } from './image-view.component';
import { PhotoService } from '../../services/photo.service';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError, Observable } from 'rxjs';
import { IPhoto } from '../../../../shared/model/photo.interface';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('ImageViewComponent', () => {
  let component: ImageViewComponent;
  let fixture: ComponentFixture<ImageViewComponent>;
  let photoService: jasmine.SpyObj<PhotoService>;
  let router: jasmine.SpyObj<Router>;
  let activatedRoute: any;

  const mockPhoto: IPhoto = {
    id: '123',
    url: 'https://picsum.photos/id/123/300/300',
    isFavorite: false
  };

  beforeEach(async () => {
    const photoServiceSpy = jasmine.createSpyObj('PhotoService', [
      'fetchPhotoById',
      'toggleFavorite'
    ]);

    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    activatedRoute = {
      snapshot: {
        paramMap: {
          get: jasmine.createSpy('get').and.returnValue('123')
        }
      }
    };

    photoServiceSpy.fetchPhotoById.and.returnValue(of(mockPhoto));

    await TestBed.configureTestingModule({
      imports: [ImageViewComponent, NoopAnimationsModule],
      providers: [
        { provide: PhotoService, useValue: photoServiceSpy },
        { provide: Router, useValue: routerSpy },
        { provide: ActivatedRoute, useValue: activatedRoute }
      ]
    })
    .compileComponents();

    photoService = TestBed.inject(PhotoService) as jasmine.SpyObj<PhotoService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    fixture = TestBed.createComponent(ImageViewComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load photo on init with valid ID', () => {
    fixture.detectChanges();

    expect(photoService.fetchPhotoById).toHaveBeenCalledWith('123');
    expect(component.photo()).toEqual(mockPhoto);
    expect(component.isLoading()).toBe(false);
  });

  it('should show error when no photo ID is provided', () => {
    activatedRoute.snapshot.paramMap.get.and.returnValue(null);

    fixture = TestBed.createComponent(ImageViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.error()).toBe('No photo ID provided');
    expect(component.isLoading()).toBe(false);
  });

  it('should handle error when fetching photo fails', () => {
    photoService.fetchPhotoById.and.returnValue(
      throwError(() => new Error('Network error'))
    );

    fixture.detectChanges();

    expect(component.error()).toBe('Failed to load photo. Please try again.');
    expect(component.isLoading()).toBe(false);
  });

  it('should remove from favorites and navigate to favorites page', () => {
    fixture.detectChanges();
    component.photo.set(mockPhoto);

    component.removeFromFavorites();

    expect(photoService.toggleFavorite).toHaveBeenCalledWith('123');
    expect(router.navigate).toHaveBeenCalledWith(['/favorites']);
  });

  it('should not remove from favorites if photo is null', () => {
    fixture.detectChanges();
    component.photo.set(null);

    component.removeFromFavorites();

    expect(photoService.toggleFavorite).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should show loading spinner while loading', () => {
    // Create a never-completing observable to keep loading state true
    photoService.fetchPhotoById.and.returnValue(new Observable(() => {}));

    const freshFixture = TestBed.createComponent(ImageViewComponent);
    const freshComponent = freshFixture.componentInstance;
    freshFixture.detectChanges(); // This triggers ngOnInit which starts loading

    const compiled = freshFixture.nativeElement as HTMLElement;
    const spinner = compiled.querySelector('mat-spinner');

    expect(spinner).toBeTruthy();
    expect(freshComponent.isLoading()).toBe(true);
  });

  it('should display photo when loaded', () => {
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const image = compiled.querySelector('.photo-image') as HTMLImageElement;

    expect(image).toBeTruthy();
    expect(image.src).toContain(mockPhoto.url);
  });

  it('should display error message when error occurs', () => {
    // Make fetchPhotoById return an error
    photoService.fetchPhotoById.and.returnValue(
      throwError(() => new Error('Test error'))
    );

    const freshFixture = TestBed.createComponent(ImageViewComponent);
    const freshComponent = freshFixture.componentInstance;
    freshFixture.detectChanges(); // ngOnInit runs and gets the error

    const compiled = freshFixture.nativeElement as HTMLElement;
    const errorText = compiled.querySelector('.error-card p');

    expect(errorText?.textContent).toContain('Failed to load photo');
  });
});
