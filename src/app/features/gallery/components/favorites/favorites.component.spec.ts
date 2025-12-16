import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FavoritesComponent } from './favorites.component';
import { PhotoService } from '../../services/photo.service';
import { Router } from '@angular/router';
import { signal } from '@angular/core';
import { IPhoto } from '../../../../shared/model/photo.interface';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

describe('FavoritesComponent', () => {
  let component: FavoritesComponent;
  let fixture: ComponentFixture<FavoritesComponent>;
  let photoService: jasmine.SpyObj<PhotoService>;
  let router: jasmine.SpyObj<Router>;

  const mockFavorites: IPhoto[] = [
    { id: '1', url: 'https://picsum.photos/id/1/300/300', isFavorite: true },
    { id: '2', url: 'https://picsum.photos/id/2/300/300', isFavorite: true }
  ];

  beforeEach(async () => {
    const photoServiceSpy = jasmine.createSpyObj('PhotoService', ['getFavoritesSignal']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    // Create a signal that returns empty array initially
    const favoritesSignal = signal<IPhoto[]>([]);
    photoServiceSpy.getFavoritesSignal.and.returnValue(favoritesSignal.asReadonly());

    await TestBed.configureTestingModule({
      imports: [FavoritesComponent, NoopAnimationsModule],
      providers: [
        { provide: PhotoService, useValue: photoServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    })
    .compileComponents();

    photoService = TestBed.inject(PhotoService) as jasmine.SpyObj<PhotoService>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    fixture = TestBed.createComponent(FavoritesComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call getFavoritesSignal from PhotoService', () => {
    fixture.detectChanges();

    expect(photoService.getFavoritesSignal).toHaveBeenCalled();
  });

  it('should expose favorites signal from PhotoService', () => {
    const favoritesSignal = signal<IPhoto[]>(mockFavorites);
    photoService.getFavoritesSignal.and.returnValue(favoritesSignal.asReadonly());

    fixture = TestBed.createComponent(FavoritesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.favorites()).toEqual(mockFavorites);
  });

  it('should navigate to image-view when photo is clicked', () => {
    fixture.detectChanges();

    component.onPhotoClick('123');

    expect(router.navigate).toHaveBeenCalledWith(['/photos', '123']);
  });

  it('should display empty state when no favorites exist', () => {
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const emptyState = compiled.querySelector('.empty-state');
    const emptyMessage = compiled.querySelector('.empty-message');

    expect(emptyState).toBeTruthy();
    expect(emptyMessage?.textContent).toContain('No favorite photos yet');
  });

  it('should display hint message in empty state', () => {
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const emptyHint = compiled.querySelector('.empty-hint');

    expect(emptyHint?.textContent).toContain('Browse the gallery and click on photos');
  });

  it('should render list-view component when favorites exist', () => {
    const favoritesSignal = signal<IPhoto[]>(mockFavorites);
    photoService.getFavoritesSignal.and.returnValue(favoritesSignal.asReadonly());

    fixture = TestBed.createComponent(FavoritesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const listView = compiled.querySelector('xm-list-view');

    expect(listView).toBeTruthy();
  });

  it('should not display empty state when favorites exist', () => {
    const favoritesSignal = signal<IPhoto[]>(mockFavorites);
    photoService.getFavoritesSignal.and.returnValue(favoritesSignal.asReadonly());

    fixture = TestBed.createComponent(FavoritesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const emptyState = compiled.querySelector('.empty-state');

    expect(emptyState).toBeFalsy();
  });

  it('should pass favorites to list-view component', () => {
    const favoritesSignal = signal<IPhoto[]>(mockFavorites);
    photoService.getFavoritesSignal.and.returnValue(favoritesSignal.asReadonly());

    fixture = TestBed.createComponent(FavoritesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const listView = compiled.querySelector('xm-list-view');

    expect(listView).toBeTruthy();
  });

  it('should display page title', () => {
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const title = compiled.querySelector('h2');

    expect(title?.textContent).toContain('Favorite Photos');
  });

  it('should reactively update when favorites signal changes', () => {
    const favoritesSignal = signal<IPhoto[]>([]);
    photoService.getFavoritesSignal.and.returnValue(favoritesSignal.asReadonly());

    fixture = TestBed.createComponent(FavoritesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    // Initially should show empty state
    let compiled = fixture.nativeElement as HTMLElement;
    let emptyState = compiled.querySelector('.empty-state');
    expect(emptyState).toBeTruthy();

    // Update signal with favorites
    favoritesSignal.set(mockFavorites);
    fixture.detectChanges();

    // Should now show list view
    compiled = fixture.nativeElement as HTMLElement;
    const listView = compiled.querySelector('xm-list-view');
    emptyState = compiled.querySelector('.empty-state');

    expect(listView).toBeTruthy();
    expect(emptyState).toBeFalsy();
  });
});
