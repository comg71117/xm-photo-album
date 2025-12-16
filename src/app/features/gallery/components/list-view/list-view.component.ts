import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { IPhoto } from '../../../../shared/model/photo.interface';

@Component({
  selector: 'xm-list-view',
  standalone: true,
    imports: [CommonModule, MatButtonModule, MatIconModule, MatCardModule, MatProgressSpinnerModule],
  templateUrl: './list-view.component.html',
  styleUrls: ['./list-view.component.scss']
})
export class ListViewComponent {
  // Input signal for the list of photos
  photos = input.required<IPhoto[]>();

  // Optional input to show/hide load more button
  showLoadMore = input<boolean>(true);

  // Optional input for loading state
  isLoading = input<boolean>(false);

  // Output event for loading more images
  loadMore = output<void>();

  // Output event for photo click
  photoClick = output<string>();

  /**
   * Handle load more button click
   */
  onLoadMore(): void {
    this.loadMore.emit();
  }

  /**
   * Handle photo click - emit event to parent
   */
  onPhotoClick(photoId: string): void {
    this.photoClick.emit(photoId);
  }

  /**
   * Track by function for ngFor optimization
   */
  trackByPhotoId(index: number, photo: IPhoto): string {
    return photo.id;
  }
}
