import { Component, OnInit, inject, signal } from '@angular/core';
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

  // Loading state
  isLoading = signal<boolean>(false);

  ngOnInit(): void {
    // Always fetch initial photos on load (no localStorage check)
    this.loadPhotos();
  }

  /**
   * Load more photos from the API
   */
  loadPhotos(): void {
    this.isLoading.set(true);
    this.photoService.fetchRandomPhotos(12).subscribe({
      next: (photos) => {
        console.log(`Loaded ${photos.length} new photos`);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Error loading photos:', error);
        this.isLoading.set(false);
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
}
