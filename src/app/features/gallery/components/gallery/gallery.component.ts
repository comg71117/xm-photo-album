import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ListViewComponent } from '../list-view/list-view.component';
import { PhotoService } from '../../services/photo.service';

@Component({
  selector: 'xm-gallery',
  standalone: true,
  imports: [CommonModule, ListViewComponent, MatSnackBarModule],
  templateUrl: './gallery.component.html',
  styleUrls: ['./gallery.component.scss']
})
export class GalleryComponent implements OnInit {
  private photoService = inject(PhotoService);
  private snackBar = inject(MatSnackBar);

  // Expose the photos signal from the service
  photos = this.photoService.getPhotosSignal();

  ngOnInit(): void {
    // Always fetch initial photos on load (no localStorage check)
    this.loadPhotos();
  }

  /**
   * Load more photos from the API
   */
  loadPhotos(): void {
    this.photoService.fetchRandomPhotos(12).subscribe({
      next: (photos) => {
        console.log(`Loaded ${photos.length} new photos`);
      },
      error: (error) => {
        console.error('Error loading photos:', error);
      }
    });
  }

  /**
   * Handle load more event from list-view component
   */
  onLoadMore(): void {
    this.loadPhotos();
  }

  /**
   * Handle photo click - add to favorites in gallery view
   */
  onPhotoClick(photoId: string): void {
    this.photoService.toggleFavorite(photoId);
    this.snackBar.open('Photo added to favorites', 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom'
    });
  }

  /**
   * Clear all cached photos (for development/testing)
   * Call this from browser console: window['ng'].getComponent($0).clearCache()
   */
  clearCache(): void {
    this.photoService.clearAllPhotos();
    console.log('Cache cleared. Reloading photos...');
    this.loadPhotos();
  }
}
