import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AccountService } from './account.service';
import { SignalrService } from './signalr.service';
import { Router } from '@angular/router';
import { User } from '../../shared/models/user';

describe('AccountService authentication state', () => {
  let service: AccountService;
  let http: HttpTestingController;
  let notifications: jasmine.SpyObj<SignalrService>;
  beforeEach(() => {
    notifications = jasmine.createSpyObj('SignalrService', ['createHubConnection', 'stopHubConnection']);
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(),
      {provide: SignalrService, useValue: notifications}, {provide: Router, useValue: {}}] });
    service = TestBed.inject(AccountService);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());

  it('starts notifications after the authenticated profile GET, and recognizes Admin among multiple roles', () => {
    service.loginWithFeedback({email: 'owner@example.test', password: 'LocalTest123!'}).subscribe();
    http.expectOne(service.baseUrl + 'account/login-with-feedback').flush({});
    expect(notifications.createHubConnection).not.toHaveBeenCalled();
    service.getUserInfo().subscribe();
    http.expectOne(service.baseUrl + 'account/user-info').flush({email: 'owner@example.test', roles: ['Customer', 'Admin']});
    expect(service.isAdmin()).toBeTrue();
    expect(notifications.createHubConnection).toHaveBeenCalledTimes(1);
  });

  it('clears administrator state and stops notifications immediately after logout succeeds', () => {
    service.currentUser.set({email: 'owner@example.test', roles: ['Admin']} as User);
    service.logout().subscribe();
    http.expectOne(service.baseUrl + 'account/logout').flush(null);
    expect(service.currentUser()).toBeNull();
    expect(service.isAdmin()).toBeFalse();
    expect(notifications.stopHubConnection).toHaveBeenCalledTimes(1);
  });
});
