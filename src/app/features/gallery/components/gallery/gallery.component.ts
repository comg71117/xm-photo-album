import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ListViewComponent } from '../list-view/list-view.component';
import { PhotoService } from '../../services/photo.service';

@Component({
  selector: 'xm-gallery',
  standalone: true,
  imports: [CommonModule, ListViewComponent],
  templateUrl: './gallery.component.html',
  styleUrls: ['./gallery.component.scss']
})
export class GalleryComponent implements OnInit {
  private photoService = inject(PhotoService);

  // Expose the photos signal from the service
  photos = this.photoService.getPhotosSignal();

  ngOnInit(): void {
    // Fetch initial photos if the gallery is empty
    if (this.photos().length === 0) {
      this.loadPhotos();
    }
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
   * Clear all cached photos (for development/testing)
   * Call this from browser console: window['ng'].getComponent($0).clearCache()
   */
  clearCache(): void {
    this.photoService.clearAllPhotos();
    console.log('Cache cleared. Reloading photos...');
    this.loadPhotos();
  }
}
