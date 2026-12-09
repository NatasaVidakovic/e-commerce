import { firstValueFrom, of } from 'rxjs';
import { ShopService } from '../../core/services/shop.service';
import { BaseDataViewModelRequest, BaseDataViewModelResponse } from '../../shared/models/dynamic-filtering';
import { Product } from '../../shared/models/product';
import { loadNanaCatalog, NANA_CATALOG_FILTERS } from './nana-catalog';

describe('loadNanaCatalog', () => {
  const product = (id: number, brand = 'Nana', type = 'Vaze'): Product => ({
    id, name: `Product ${id}`, description: '', price: 9, pictureUrl: '/cover.jpg',
    brand, type, quantityInStock: 12, isFavourite: false,
  });
  const response = (request: BaseDataViewModelRequest, data: Product[], total: number): BaseDataViewModelResponse<Product> => ({
    ...request, pageSize: 100, pageCount: Math.ceil(total / 100), dataCount: total,
    loadedDataCount: data.length, data,
  });

  it('loads all 104 products when the API caps each page at 100, including late categories', async () => {
    const shop = jasmine.createSpyObj<ShopService>('ShopService', ['filterProducts']);
    const products = Array.from({ length: 104 }, (_, index) =>
      product(index + 1, 'Nana', index < 100 ? 'Vaze' : 'Straničnici'));
    shop.filterProducts.and.callFake(request => of(response(request,
      products.slice((request.currentPage - 1) * 100, request.currentPage * 100), products.length)));

    const result = await firstValueFrom(loadNanaCatalog(shop, 200));

    expect(result.products.map(p => p.id)).toEqual(products.map(p => p.id));
    expect(result.types).toEqual(['Straničnici', 'Vaze']);
    expect(shop.filterProducts).toHaveBeenCalledTimes(2);
    expect(shop.filterProducts.calls.mostRecent().args[0]).toEqual(jasmine.objectContaining({
      currentPage: 2, pageSize: 100, filters: NANA_CATALOG_FILTERS,
    }));
  });

  it('finishes a single page and leaves hidden brands out of products, categories and brands', async () => {
    const shop = jasmine.createSpyObj<ShopService>('ShopService', ['filterProducts']);
    shop.filterProducts.and.callFake(request => of(response(request, [
      product(1), product(2, 'noli', 'Nakit'), product(3, 'Nana arhiva', 'Kutije'),
    ], 3)));

    const result = await firstValueFrom(loadNanaCatalog(shop));

    expect(result.products.map(p => p.id)).toEqual([1]);
    expect(result.types).toEqual(['Vaze']);
    expect(result.brands).toEqual(['Nana']);
    expect(shop.filterProducts).toHaveBeenCalledTimes(1);
  });
});
