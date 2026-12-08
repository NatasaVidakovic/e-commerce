import { computed, inject, Injectable, signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { User, Address } from '../../shared/models/user';
import { map, tap } from 'rxjs';
import { SignalrService } from './signalr.service';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AccountService {
  baseUrl = environment.baseUrl;
  private http = inject(HttpClient);
  private signalrService = inject(SignalrService);
  currentUser = signal<User | null>(null);
  isAdmin = computed(() => {
    const roles = this.currentUser()?.roles;
    return Array.isArray(roles) ? roles.includes('Admin') : roles === 'Admin'
  })
  private router = inject(Router);

  isLoggedIn = computed(() => this.currentUser() !== null); 
  
  login(values: { email: string; password: string }) {
    return this.http.post<User>(this.baseUrl + 'account/login-with-feedback', values);
  }

  googleLogin(returnUrl: string = '/') {
    sessionStorage.setItem('googleLoginReturnUrl', returnUrl);
    window.location.href = this.baseUrl + 'account/google-login?returnUrl=' + encodeURIComponent(returnUrl);
  }

  register(values: any) {
    return this.http.post<User>(this.baseUrl + 'account/register', values);
  }

  getUserInfo() {
    return this.http.get<User>(this.baseUrl + 'account/user-info').pipe(
      map(user => {
        this.currentUser.set(user);
        // This GET refreshes the identity-bound XSRF cookie before SignalR negotiates.
        if (user?.email) this.signalrService.createHubConnection();
        return user;
      })
    );
  }

  logout() {
    return this.http.post(this.baseUrl + 'account/logout', {}).pipe(
      tap(() => {
        this.currentUser.set(null);
        this.signalrService.stopHubConnection();
      })
    )
  }

  updateAddress(address: Address) {
    return this.http.post(this.baseUrl + 'account/address', address).pipe(
      tap(() => {
        this.currentUser.update(user => {
          if (user) user.address = address;
          return user;
        })
      })
    )
  }

  loginWithFeedback(values: { email: string; password: string }) {
    return this.http.post<any>(this.baseUrl + 'account/login-with-feedback', values);
  }

  forgotPassword(email: string) {
    return this.http.post<{ message: string }>(this.baseUrl + 'account/forgot-password', { email });
  }

  resetPassword(email: string, token: string, newPassword: string) {
    return this.http.post<{ message: string }>(this.baseUrl + 'account/reset-password', { email, token, newPassword });
  }

  getAuthState() {
    return this.http.get<{ isAuthenticated: boolean }>(this.baseUrl + 'account/auth-status');
  }
}
