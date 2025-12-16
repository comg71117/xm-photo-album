import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ListViewComponent } from '../list-view/list-view.component';
import { PhotoService } from '../../services/photo.service';

@Component({
  selector: 'xm-favorites',
  standalone: true,
  imports: [CommonModule, ListViewComponent],
  templateUrl: './favorites.component.html',
  styleUrls: ['./favorites.component.scss']
})
export class FavoritesComponent {
  private photoService = inject(PhotoService);
  private router = inject(Router);

  // Expose the favorites signal from the service
  favorites = this.photoService.getFavoritesSignal();

  /**
   * Handle photo click - navigate to image-view in favorites view
   */
  onPhotoClick(photoId: string): void {
    this.router.navigate(['/photos', photoId]);
  }
}
