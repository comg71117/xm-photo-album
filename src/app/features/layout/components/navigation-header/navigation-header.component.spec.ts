import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavigationHeaderComponent } from './navigation-header.component';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';
import { routes } from '../../../../app.routes';

describe('NavigationHeaderComponent', () => {
  let component: NavigationHeaderComponent;
  let fixture: ComponentFixture<NavigationHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NavigationHeaderComponent],
      providers: [provideRouter(routes)]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NavigationHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display navigation header', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const header = compiled.querySelector('.app-header');

    expect(header).toBeTruthy();
  });

  it('should display Gallery navigation link', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const galleryLink = compiled.querySelector('a[routerLink="/"]');

    expect(galleryLink).toBeTruthy();
    expect(galleryLink?.textContent).toContain('Gallery');
  });

  it('should display Favorites navigation link', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const favoritesLink = compiled.querySelector('a[routerLink="/favorites"]');

    expect(favoritesLink).toBeTruthy();
    expect(favoritesLink?.textContent).toContain('Favorites');
  });

  it('should have routerLinkActive directive on links', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const links = compiled.querySelectorAll('a[routerLinkActive]');

    expect(links.length).toBeGreaterThan(0);
  });

  it('should have proper navigation structure', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const nav = compiled.querySelector('.header-nav');

    expect(nav).toBeTruthy();
  });

  it('should apply nav-link class to navigation links', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const navLinks = compiled.querySelectorAll('.nav-link');

    expect(navLinks.length).toBe(2);
  });
});
