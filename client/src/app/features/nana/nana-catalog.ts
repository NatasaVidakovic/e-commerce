import { map, Observable } from 'rxjs';
import { ShopService } from '../../core/services/shop.service';
import { FilterViewModel } from '../../shared/models/dynamic-filtering';
import { Product } from '../../shared/models/product';

// Noli demo records (brand "noli") do not fit the Nana look, so the Nana storefront leaves them out.
// Nothing is deleted: the Noli appearance still shows them.
export const NANA_HIDDEN_BRANDS: readonly string[] = ['noli'];

export const NANA_CATALOG_FILTERS: FilterViewModel[][] = NANA_HIDDEN_BRANDS.map(brand => [{
  propertyName: 'Brand', firstLevel: '', secondLevel: '', operationType: 'NotEqual', dataType: 'String',
  value: brand, defaultFilter: false, multipleValues: false,
}]);

export const isNanaPiece = (product: Pick<Product, 'brand'>): boolean =>
  !NANA_HIDDEN_BRANDS.includes((product.brand ?? '').toLowerCase());

/** Products, types and brands that the Nana storefront shows. */
export function loadNanaCatalog(shop: ShopService, pageSize = 100): Observable<{ products: Product[]; types: string[]; brands: string[] }> {
  return shop.filterProducts({
    currentPage: 1, pageSize, column: 'Id', accessor: '', ascending: true, descending: false,
    filters: NANA_CATALOG_FILTERS,
  }).pipe(map(response => {
    const products = response.data.filter(isNanaPiece);
    const distinct = (values: (string | undefined)[]) => [...new Set(values.filter((v): v is string => !!v))].sort((a, b) => a.localeCompare(b));
    return {
      products,
      types: distinct(products.map(p => p.productType?.name || p.type)),
      brands: distinct(products.map(p => p.brand)),
    };
  }));
}
