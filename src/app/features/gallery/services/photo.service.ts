import { Injectable, signal, Signal } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, map, catchError } from 'rxjs/operators';
import { IPhoto } from '../../../shared/model/photo.interface';

@Injectable({
  providedIn: 'root'
})
export class PhotoService {
  private readonly PICSUM_BASE_URL = 'https://picsum.photos';
  private readonly STORAGE_KEY = 'photo_favorites';
  private readonly PHOTOS_KEY = 'photo_gallery';
  private readonly IMAGE_WIDTH = 300;
  private readonly IMAGE_HEIGHT = 300;

  // Signal-based state for reactivity
  private photosSignal = signal<IPhoto[]>([]);
  private favoritesSignal = signal<IPhoto[]>([]);

  // BehaviorSubject for alternative reactive approach
  private photosSubject = new BehaviorSubject<IPhoto[]>([]);
  private favoritesSubject = new BehaviorSubject<IPhoto[]>([]);

  // Public observables
  photos$: Observable<IPhoto[]> = this.photosSubject.asObservable();
  favorites$: Observable<IPhoto[]> = this.favoritesSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadFavorites();
    this.loadPhotos();
  }

  /**
   * Get photos as a signal (for Signal-based reactivity)
   */
  getPhotosSignal(): Signal<IPhoto[]> {
    return this.photosSignal.asReadonly();
  }

  /**
   * Get favorites as a signal (for Signal-based reactivity)
   */
  getFavoritesSignal(): Signal<IPhoto[]> {
    return this.favoritesSignal.asReadonly();
  }

  /**
   * Fetch a random photo from Picsum API
   * Extracts the image ID from the hash parameter in the redirected URL
   * Adds a random delay (200-300ms) to emulate real-world API latency
   */
  fetchRandomPhoto(): Observable<IPhoto> {
    const randomParam = Date.now(); // Cache busting
    const url = `${this.PICSUM_BASE_URL}/${this.IMAGE_WIDTH}/${this.IMAGE_HEIGHT}?random=${randomParam}`;

    // Use observe: 'response' to get the full HTTP response including redirected URL
    return this.http.get(url, {
      observe: 'response',
      responseType: 'blob'
    }).pipe(
      map((response: HttpResponse<Blob>) => {
        // Extract ID from the redirected URL
        // Format: https://fastly.picsum.photos/id/{ID}/300/300.jpg?hmac={HASH}
        const finalUrl = response.url || '';

        let photoId: string;

        // Try to extract ID from URL path (e.g., /id/237/)
        const idFromPath = finalUrl.match(/\/id\/(\d+)\//);
        if (idFromPath) {
          photoId = idFromPath[1];
        } else {
          // Try to extract from hash parameter as fallback
          const hashMatch = finalUrl.match(/[?&]hmac=([^&]+)/);
          photoId = hashMatch ? hashMatch[1] : this.generateFallbackId();
        }

        // Create photo object
        const photo: IPhoto = {
          id: photoId,
          url: finalUrl,
          isFavorite: this.isPhotoFavorite(photoId)
        };

        return photo;
      }),
      delay(this.getRandomDelay()),
      catchError(error => {
        console.error('Error fetching photo:', error);
        // Return a fallback photo in case of error
        const fallbackId = this.generateFallbackId();
        return of({
          id: fallbackId,
          url: `${this.PICSUM_BASE_URL}/${this.IMAGE_WIDTH}/${this.IMAGE_HEIGHT}`,
          isFavorite: false
        });
      })
    );
  }

  /**
   * Fetch multiple random photos
   */
  fetchRandomPhotos(count: number = 10): Observable<IPhoto[]> {
    const photoRequests: Observable<IPhoto>[] = [];

    for (let i = 0; i < count; i++) {
      photoRequests.push(this.fetchRandomPhoto());
    }

    // Collect all photos with proper completion handling
    return new Observable<IPhoto[]>(observer => {
      const photos: IPhoto[] = [];
      let completed = 0;

      photoRequests.forEach(request => {
        request.subscribe({
          next: (photo) => {
            photos.push(photo);
            completed++;
            if (completed === count) {
              this.addPhotos(photos);
              observer.next(photos);
              observer.complete();
            }
          },
          error: (error) => {
            console.error('Error in batch fetch:', error);
            completed++;
            if (completed === count) {
              this.addPhotos(photos);
              observer.next(photos);
              observer.complete();
            }
          }
        });
      });
    });
  }

  /**
   * Fetch a specific photo by ID
   */
  fetchPhotoById(id: string): Observable<IPhoto> {
    const url = `${this.PICSUM_BASE_URL}/id/${id}/${this.IMAGE_WIDTH}/${this.IMAGE_HEIGHT}`;

    return this.http.get(url, {
      observe: 'response',
      responseType: 'blob'
    }).pipe(
      map((response: HttpResponse<Blob>) => {
        const photo: IPhoto = {
          id: id,
          url: response.url || url,
          isFavorite: this.isPhotoFavorite(id)
        };
        return photo;
      }),
      delay(this.getRandomDelay()),
      catchError(error => {
        console.error('Error fetching photo by ID:', error);
        return of({
          id: id,
          url: url,
          isFavorite: false
        });
      })
    );
  }

  /**
   * Add photos to the gallery
   */
  private addPhotos(photos: IPhoto[]): void {
    const currentPhotos = this.photosSignal();
    const uniquePhotos = photos.filter(
      photo => !currentPhotos.some(p => p.id === photo.id)
    );

    const updatedPhotos = [...currentPhotos, ...uniquePhotos];
    this.photosSignal.set(updatedPhotos);
    this.photosSubject.next(updatedPhotos);
    this.savePhotos(updatedPhotos);
  }

  /**
   * Toggle favorite status of a photo
   */
  toggleFavorite(photoId: string): void {
    const photos = this.photosSignal();
    const updatedPhotos = photos.map(photo =>
      photo.id === photoId
        ? { ...photo, isFavorite: !photo.isFavorite }
        : photo
    );

    this.photosSignal.set(updatedPhotos);
    this.photosSubject.next(updatedPhotos);
    this.savePhotos(updatedPhotos);

    // Update favorites list
    const favorites = updatedPhotos.filter(p => p.isFavorite);
    this.favoritesSignal.set(favorites);
    this.favoritesSubject.next(favorites);
    this.saveFavorites(favorites);
  }

  /**
   * Check if a photo is in favorites
   */
  private isPhotoFavorite(photoId: string): boolean {
    return this.favoritesSignal().some(photo => photo.id === photoId);
  }

  /**
   * Load favorites from localStorage
   */
  private loadFavorites(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const favorites: IPhoto[] = JSON.parse(stored);
        this.favoritesSignal.set(favorites);
        this.favoritesSubject.next(favorites);
      }
    } catch (error) {
      console.error('Error loading favorites from localStorage:', error);
    }
  }

  /**
   * Save favorites to localStorage
   */
  private saveFavorites(favorites: IPhoto[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(favorites));
    } catch (error) {
      console.error('Error saving favorites to localStorage:', error);
    }
  }

  /**
   * Load photos from localStorage
   */
  private loadPhotos(): void {
    try {
      const stored = localStorage.getItem(this.PHOTOS_KEY);
      if (stored) {
        const photos: IPhoto[] = JSON.parse(stored);
        this.photosSignal.set(photos);
        this.photosSubject.next(photos);
      }
    } catch (error) {
      console.error('Error loading photos from localStorage:', error);
    }
  }

  /**
   * Save photos to localStorage
   */
  private savePhotos(photos: IPhoto[]): void {
    try {
      localStorage.setItem(this.PHOTOS_KEY, JSON.stringify(photos));
    } catch (error) {
      console.error('Error saving photos to localStorage:', error);
    }
  }

  /**
   * Get random delay between 200-300ms
   */
  private getRandomDelay(): number {
    return Math.floor(Math.random() * (300 - 200 + 1)) + 200;
  }

  /**
   * Generate a fallback ID when extraction fails
   */
  private generateFallbackId(): string {
    return `photo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Clear all photos
   */
  clearAllPhotos(): void {
    this.photosSignal.set([]);
    this.photosSubject.next([]);
    localStorage.removeItem(this.PHOTOS_KEY);
  }

  /**
   * Clear all favorites
   */
  clearAllFavorites(): void {
    const photos = this.photosSignal();
    const updatedPhotos = photos.map(photo => ({ ...photo, isFavorite: false }));

    this.photosSignal.set(updatedPhotos);
    this.photosSubject.next(updatedPhotos);
    this.savePhotos(updatedPhotos);

    this.favoritesSignal.set([]);
    this.favoritesSubject.next([]);
    localStorage.removeItem(this.STORAGE_KEY);
  }
}
