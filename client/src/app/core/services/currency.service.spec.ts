import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TranslateService } from '@ngx-translate/core';
import { CurrencyService } from './currency.service';
import { CurrencyPipe } from '../../shared/pipes/currency.pipe';

describe('Serbian price formatting', () => {
  let service: CurrencyService;
  let language: { currentLang: string };
  beforeEach(() => {
    localStorage.removeItem('site_currency');
    language = {currentLang: 'sr'};
    TestBed.configureTestingModule({providers: [provideHttpClient(), provideHttpClientTesting(),
      {provide: TranslateService, useValue: language}]});
    service = TestBed.inject(CurrencyService);
    TestBed.inject(HttpTestingController).expectOne('/api/sitesettings/Currency').flush(null);
  });
  it('uses a decimal comma, grouping and the configured currency symbol', () => {
    expect(service.formatCurrency(1234.5)).toBe('1.234,50 KM');
    expect(service.formatCurrency(0)).toBe('0,00 KM');
  });
  it('honours currency precision, symbol position and spacing', () => {
    expect(service.formatCurrency(15.7, {code:'EUR',symbol:'€',name:'Evro',decimalPlaces:0,symbolPosition:'before',spaceBetween:false})).toBe('€16');
  });
  it('refreshes the displayed value after a language change', () => {
    const pipe = new CurrencyPipe(service, {markForCheck: () => {}} as any);
    expect(pipe.transform(1234.5)).toBe('1.234,50 KM');
    language.currentLang = 'en';
    expect(pipe.transform(1234.5)).toBe('1,234.50 KM');
  });
});
