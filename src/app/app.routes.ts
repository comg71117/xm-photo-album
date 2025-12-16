import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'gallery',
    pathMatch: 'full'
  },
  {
    path: 'gallery',
    loadComponent: () => import('./features/gallery/components/gallery/gallery.component').then(m => m.GalleryComponent)
  },
  {
    path: 'gallery/:id',
    loadComponent: () => import('./features/gallery/components/image-view/image-view.component').then(m => m.ImageViewComponent)
  },
  {
    path: 'favorites',
    loadComponent: () => import('./features/gallery/components/favorites/favorites.component').then(m => m.FavoritesComponent)
  }
];
