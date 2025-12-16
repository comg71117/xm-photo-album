import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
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
  photos = input.required<IPhoto[]>();
  loadMore = output<void>();

  onLoadMore(): void {
    this.loadMore.emit();
  }

  trackByPhotoId(index: number, photo: IPhoto): string {
    return photo.id;
  }
}
