import { Component, OnInit, inject, signal, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';
import { PhotoService } from '../../services/photo.service';
import { IPhoto } from '../../../../shared/model/photo.interface';

@Component({
  selector: 'xm-image-view',
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatCardModule
  ],
  templateUrl: './image-view.component.html',
  styleUrls: ['./image-view.component.scss']
})
export class ImageViewComponent implements OnInit {
  private photoService = inject(PhotoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  photo = signal<IPhoto | null>(null);
  isLoading = signal<boolean>(true);
  error = signal<string | null>(null);

  ngOnInit(): void {
    const photoId = this.route.snapshot.paramMap.get('id');

    if (!photoId) {
      this.error.set('No photo ID provided');
      this.isLoading.set(false);
      return;
    }

    this.loadPhoto(photoId);
  }

  /**
   * Load photo by ID from the service
   */
  private loadPhoto(photoId: string): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.photoService.fetchPhotoById(photoId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (photo) => {
          this.photo.set(photo);
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error('Error loading photo:', err);
          this.error.set('Failed to load photo. Please try again.');
          this.isLoading.set(false);
        }
      });
  }

  /**
   * Remove photo from favorites and navigate back
   */
  removeFromFavorites(): void {
    const currentPhoto = this.photo();
    if (!currentPhoto) return;

    this.photoService.toggleFavorite(currentPhoto.id);
    this.router.navigate(['/favorites']);
  }
}
