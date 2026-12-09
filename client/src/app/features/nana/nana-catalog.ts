import { EMPTY, expand, map, Observable, reduce } from 'rxjs';
import { ShopService } from '../../core/services/shop.service';
import { FilterViewModel } from '../../shared/models/dynamic-filtering';
import { Product } from '../../shared/models/product';

// Noli demo records (brand "noli") do not fit the Nana look, so the Nana storefront leaves them out.
// Nothing is deleted: the Noli appearance still shows them.
export const NANA_HIDDEN_BRANDS: readonly string[] = ['noli', 'nana arhiva'];

export const NANA_CATALOG_FILTERS: FilterViewModel[][] = NANA_HIDDEN_BRANDS.map(brand => [{
  propertyName: 'Brand', firstLevel: '', secondLevel: '', operationType: 'NotEqual', dataType: 'String',
  value: brand, defaultFilter: false, multipleValues: false,
}]);

export const isNanaPiece = (product: Pick<Product, 'brand'>): boolean =>
  !NANA_HIDDEN_BRANDS.includes((product.brand ?? '').toLowerCase());

/** The order in which Nana categories are shown; categories not listed follow alphabetically. */
export const NANA_CATEGORY_ORDER: readonly string[] = [
  'Lampe', 'Svijećnjaci', 'Vaze', 'Saksije', 'Zidne saksije', 'Posudice i pladnjevi', 'Kutije', 'Nakit i kozmetika', 'Kuhinja i kupatilo', 'Radni sto', 'Zidni nosači', 'Podmetači', 'Okviri za slike', 'Straničnici', 'Novogodišnji ukrasi',
];

export const nanaCategoryRank = (category: string | undefined): number => {
  const index = NANA_CATEGORY_ORDER.indexOf(category ?? '');
  return index === -1 ? NANA_CATEGORY_ORDER.length : index;
};

/** Products, types and brands that the Nana storefront shows. */
export function loadNanaCatalog(shop: ShopService, pageSize = 100): Observable<{ products: Product[]; types: string[]; brands: string[] }> {
  const request = {
    currentPage: 1, pageSize: Math.min(pageSize, 100), column: 'Id', accessor: '', ascending: true, descending: false,
    filters: NANA_CATALOG_FILTERS,
  };
  // The API caps pages at 100; the home gallery and its categories need every page.
  return shop.filterProducts(request).pipe(
    expand(response => response.currentPage < response.pageCount && response.data.length > 0
      ? shop.filterProducts({ ...request, currentPage: response.currentPage + 1, pageSize: response.pageSize })
      : EMPTY),
    reduce((products, response) => products.concat(response.data), [] as Product[]),
    map(allProducts => {
      const products = allProducts.filter(isNanaPiece);
      const distinct = (values: (string | undefined)[]) => [...new Set(values.filter((v): v is string => !!v))].sort((a, b) => a.localeCompare(b));
      return {
        products,
        types: distinct(products.map(p => p.productType?.name || p.type)),
        brands: distinct(products.map(p => p.brand)),
      };
    }));
}
