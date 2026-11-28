import { BaseHeaderComponent } from './layout/header/base-header.component';
import { BaseFooterComponent } from './layout/footer/base-footer.component';
import { BrandingService } from './core/services/branding.service';
import {afterNextRender, Component, inject, Injector} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { TranslateService } from "@ngx-translate/core";
import { HeaderComponent } from './layout/header/header.component';
import { FooterComponent } from './layout/footer/footer.component';
import { RouterOutlet } from '@angular/router';
import { AccountService } from './core/services/account.service';
import { SignalrService } from './core/services/signalr.service';
import { Event, NavigationCancel, NavigationEnd, NavigationError, Router } from '@angular/router';
import { catchError, filter, of, take } from 'rxjs';
import { NoliToTopComponent } from './shared/components/noli-to-top/noli-to-top.component';
import { LumenHeaderComponent } from './layout/lumen-header/lumen-header.component';
import { LumenFooterComponent } from './layout/lumen-footer/lumen-footer.component';
import { NanaHeaderComponent } from './layout/nana-header/nana-header.component';
import { NanaFooterComponent } from './layout/nana-footer/nana-footer.component';

@Component({
  selector: 'app-root',
  imports: [BaseHeaderComponent, BaseFooterComponent, HeaderComponent, FooterComponent, LumenHeaderComponent, LumenFooterComponent, NanaHeaderComponent, NanaFooterComponent, RouterOutlet, NoliToTopComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  readonly branding = inject(BrandingService);
    private translate = inject(TranslateService);
    private accountService = inject(AccountService);
    private signalrService = inject(SignalrService);
    private router = inject(Router);
    private document = inject(DOCUMENT);
    private injector = inject(Injector);


    constructor() {
        // Keep the startup skeleton until the first page itself has rendered, not just the app shell,
        // so a lazily loaded page (a product, the shop) never shows an empty white gap in between.
        afterNextRender(() => {
            const navigating = typeof this.router.getCurrentNavigation === 'function' && !!this.router.getCurrentNavigation();
            if (!navigating || !this.router.events) { this.removeSplash(); return; }
            this.router.events.pipe(
                filter((e: Event) => e instanceof NavigationEnd || e instanceof NavigationCancel || e instanceof NavigationError),
                take(1)
            ).subscribe(() => afterNextRender(() => this.removeSplash(), { injector: this.injector }));
        });
        this.translate.addLangs(['sr', 'en']);
        this.translate.setFallbackLang('sr');
        this.translate.use('sr');
    }

    private removeSplash(): void {
        this.document.getElementById('initial-splash')?.remove();
    }

    ngOnInit() {
        this.accountService.getAuthState().pipe(
            catchError(() => of({ isAuthenticated: false }))
        ).subscribe(state => {
            if (state.isAuthenticated) {
                this.accountService.getUserInfo().subscribe({
                    next: () => {
                        this.signalrService.createHubConnection();

                        // Handle Google login redirect
                        const returnUrl = sessionStorage.getItem('googleLoginReturnUrl');
                        if (returnUrl && returnUrl !== '/') {
                            sessionStorage.removeItem('googleLoginReturnUrl');
                            this.router.navigateByUrl(returnUrl);
                        }
                    }
                });
            }
        });
    }
}
