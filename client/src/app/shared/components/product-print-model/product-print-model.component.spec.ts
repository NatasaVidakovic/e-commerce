import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { provideTranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { AccountService } from '../../../core/services/account.service';
import { ShopService } from '../../../core/services/shop.service';
import { ProductPrintModel } from '../../models/product-print-model';
import { ProductPrintModelComponent } from './product-print-model.component';

describe('Administrator print model references', () => {
  let fixture: ComponentFixture<ProductPrintModelComponent>;
  let admin: ReturnType<typeof signal<boolean>>;
  let response: Subject<ProductPrintModel>;
  let shop: jasmine.SpyObj<ShopService>;
  const model: ProductPrintModel = {sourceUrl: 'https://example.test/model', originalDesign: 'Model', designer: 'Author', license: 'Personal', material: 'PLA'};
  beforeEach(() => {
    admin = signal(false);
    response = new Subject();
    shop = jasmine.createSpyObj('ShopService', ['getProductPrintModel']);
    shop.getProductPrintModel.and.returnValue(response);
    TestBed.configureTestingModule({imports: [ProductPrintModelComponent], providers: [provideTranslateService(),
      {provide: AccountService, useValue: {isAdmin: admin}}, {provide: ShopService, useValue: shop}]});
    fixture = TestBed.createComponent(ProductPrintModelComponent);
    fixture.componentRef.setInput('productId', 79);
    fixture.detectChanges();
  });

  it('does not request or display a model for guests or ordinary customers', () => {
    fixture.componentInstance.loadModel();
    expect(shop.getProductPrintModel).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('button,a')).toBeNull();
  });

  it('shows an authorized model and clears it when administrator access ends', () => {
    admin.set(true); fixture.detectChanges();
    fixture.componentInstance.loadModel(); response.next(model); fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('a').href).toBe(model.sourceUrl);
    admin.set(false); fixture.detectChanges();
    expect(fixture.componentInstance.model()).toBeNull();
    expect(fixture.nativeElement.querySelector('a')).toBeNull();
  });

  it('ignores a delayed response belonging to the previous product', () => {
    admin.set(true); fixture.detectChanges();
    fixture.componentInstance.loadModel();
    fixture.componentRef.setInput('productId', 80); fixture.detectChanges();
    response.next(model); fixture.detectChanges();
    expect(fixture.componentInstance.model()).toBeNull();
    expect(fixture.nativeElement.querySelector('a')).toBeNull();
  });
});
