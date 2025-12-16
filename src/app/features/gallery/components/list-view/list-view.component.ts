import { Component, input, output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { IPhoto } from '../../../../shared/model/photo.interface';

@Component({
  selector: 'xm-list-view',
  standalone: true,
    imports: [CommonModule, MatButtonModule, MatIconModule, MatCardModule],
  templateUrl: './list-view.component.html',
  styleUrls: ['./list-view.component.scss']
})
export class ListViewComponent {
  private router = inject(Router);

  // Input signal for the list of photos
  photos = input.required<IPhoto[]>();

  // Output event for loading more images
  loadMore = output<void>();

  /**
   * Handle load more button click
   */
  onLoadMore(): void {
    this.loadMore.emit();
  }

  /**
   * Navigate to single image view
   */
  onPhotoClick(photoId: string): void {
    this.router.navigate(['/gallery', photoId]);
  }

  /**
   * Track by function for ngFor optimization
   */
  trackByPhotoId(index: number, photo: IPhoto): string {
    return photo.id;
  }
}
