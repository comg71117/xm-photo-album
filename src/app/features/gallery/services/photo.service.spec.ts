import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PhotoService } from './photo.service';
import { IPhoto } from '../../../shared/model/photo.interface';

describe('PhotoService', () => {
  let service: PhotoService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PhotoService]
    });
    service = TestBed.inject(PhotoService);
    httpMock = TestBed.inject(HttpTestingController);

    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch a random photo with extracted ID', (done) => {
    service.fetchRandomPhoto().subscribe(photo => {
      expect(photo).toBeDefined();
      expect(photo.id).toBeDefined();
      expect(photo.url).toBeDefined();
      expect(typeof photo.isFavorite).toBe('boolean');
      done();
    });

    const req = httpMock.expectOne(request => request.url.includes('picsum.photos'));
    expect(req.request.method).toBe('GET');

    // Simulate a response - the url will be set by the browser
    const blob = new Blob();
    req.flush(blob, { status: 200, statusText: 'OK' });
  });

  it('should fetch multiple random photos', (done) => {
    const count = 3;

    service.fetchRandomPhotos(count).subscribe(photos => {
      expect(photos.length).toBeLessThanOrEqual(count);
      done();
    });

    const requests = httpMock.match(request => request.url.includes('picsum.photos'));

    requests.forEach((req) => {
      const blob = new Blob();
      req.flush(blob, { status: 200, statusText: 'OK' });
    });
  });

  it('should toggle favorite status', () => {
    const mockPhoto: IPhoto = {
      id: '123',
      url: 'https://picsum.photos/id/123/300/300',
      isFavorite: false
    };

    // Manually set photos for testing
    service['photosSignal'].set([mockPhoto]);
    service['photosSubject'].next([mockPhoto]);

    service.toggleFavorite('123');

    const favorites = service.getFavoritesSignal()();
    expect(favorites.length).toBe(1);
    expect(favorites[0].id).toBe('123');
    expect(favorites[0].isFavorite).toBe(true);
  });

  it('should persist favorites to localStorage', () => {
    const mockPhoto: IPhoto = {
      id: '456',
      url: 'https://picsum.photos/id/456/300/300',
      isFavorite: false
    };

    service['photosSignal'].set([mockPhoto]);
    service['photosSubject'].next([mockPhoto]);
    service.toggleFavorite('456');

    const stored = localStorage.getItem('photo_favorites');
    expect(stored).toBeTruthy();

    if (stored) {
      const favorites = JSON.parse(stored);
      expect(favorites.length).toBe(1);
      expect(favorites[0].id).toBe('456');
    }
  });

  it('should load favorites from localStorage on initialization', () => {
    const mockFavorites: IPhoto[] = [
      { id: '789', url: 'https://picsum.photos/id/789/300/300', isFavorite: true }
    ];

    localStorage.setItem('photo_favorites', JSON.stringify(mockFavorites));

    // Create a new service instance to trigger loadFavorites
    const testBed = TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PhotoService]
    });
    const newService = testBed.inject(PhotoService);

    const favorites = newService.getFavoritesSignal()();
    expect(favorites.length).toBe(1);
    expect(favorites[0].id).toBe('789');
  });

  it('should clear all favorites', () => {
    const mockPhoto: IPhoto = {
      id: '999',
      url: 'https://picsum.photos/id/999/300/300',
      isFavorite: true
    };

    service['favoritesSignal'].set([mockPhoto]);
    service['favoritesSubject'].next([mockPhoto]);
    service['photosSignal'].set([mockPhoto]);
    service['photosSubject'].next([mockPhoto]);
    localStorage.setItem('photo_favorites', JSON.stringify([mockPhoto]));

    service.clearAllFavorites();

    const favorites = service.getFavoritesSignal()();
    expect(favorites.length).toBe(0);
    expect(localStorage.getItem('photo_favorites')).toBeNull();
  });

  it('should handle API errors gracefully', (done) => {
    service.fetchRandomPhoto().subscribe(photo => {
      expect(photo).toBeDefined();
      expect(photo.id).toBeDefined();
      done();
    });

    const req = httpMock.expectOne(request => request.url.includes('picsum.photos'));
    req.error(new ProgressEvent('error'), { status: 500, statusText: 'Server Error' });
  });
});
