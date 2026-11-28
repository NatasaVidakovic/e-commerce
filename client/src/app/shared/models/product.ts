import { ProductReview } from './product-review.model';
import { ProductTypeDto } from './product-type.model';

export type ProductImage = {
  id: number;
  url: string;
  thumbnailUrl?: string;
  displayOrder: number;
  isPrimary: boolean;
  altText: string;
}

export type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  discountPercentage?: number;
  hasActiveDiscount?: boolean;
  discountName?: string;
  pictureUrl: string;
  type: string; // Keep for backward compatibility in display
  productTypeId?: number; // Optional for backward compatibility
  productType?: ProductTypeDto; // New field for structured product type
  brand: string;
  quantityInStock: number;
  isFavourite: boolean;
  rating?: number;
  reviews?: ProductReview[];
  images?: ProductImage[];
  reviewsCount?: number;
  /** The customer enters a name or short text that is printed on the piece. */
  isPersonalizable?: boolean;
  /** Colour keys the piece can be printed in; the first is the default. */
  colorOptions?: string[];
}

/** Swatch colours for the colour keys; labels come from the COLORS translations. */
export const PRODUCT_COLOR_SWATCHES: Readonly<Record<string, string>> = {
  white: '#f7f5f1',
  pink: '#e8b7bc',
  beige: '#d9c4a6',
  olive: '#7c7f57',
};

/** Same limit as ProductItemOrdered.PersonalizationMaxLength on the server. */
export const PERSONALIZATION_MAX_LENGTH = 40;

export type CreateProductRequest = {
  name: string;
  description: string;
  price: number;
  pictureUrl: string;
  productTypeId: number;
  brand: string;
  quantityInStock: number;
}