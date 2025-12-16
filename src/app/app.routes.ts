import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/gallery/components/gallery/gallery.component').then(m => m.GalleryComponent)
  },
  {
    path: 'favorites',
    loadComponent: () => import('./features/gallery/components/favorites/favorites.component').then(m => m.FavoritesComponent)
  },
  {
    path: 'photos/:id',
    loadComponent: () => import('./features/gallery/components/image-view/image-view.component').then(m => m.ImageViewComponent)
  }
];
