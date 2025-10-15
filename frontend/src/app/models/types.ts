// Shared interfaces for the frontend application

export interface ProductMaster {
  id: string;
  name: string;
  description?: string;
  category?: string;
  brand?: string;
  createdAt: Date;
  updatedAt: Date;
  variants?: ProductVariant[];
}

export interface VariantOption {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
  values?: VariantOptionValue[];
}

export interface VariantOptionValue {
  id: string;
  value: string;
  variantOptionId: string;
  colorCode?: string;
  displayOrder?: number;
  createdAt: Date;
  updatedAt: Date;
  variantOption?: VariantOption;
}

export interface ProductVariant {
  id: string;
  sku: string;
  productMasterId: string;
  price: number;
  stock: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  productMaster?: ProductMaster;
  variantOptions?: ProductVariantOptionValue[];
}

export interface ProductVariantOptionValue {
  id: string;
  productVariantId: string;
  variantOptionValueId: string;
  productVariant?: ProductVariant;
  variantOptionValue?: VariantOptionValue;
}

export interface ProductBundle {
  id: string;
  name: string;
  description?: string;
  price: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  items?: BundleItem[];
}

export interface BundleItem {
  id: string;
  bundleId: string;
  quantity: number;
  productMasterId?: string;
  productVariantId?: string;
  bundle?: ProductBundle;
  productMaster?: ProductMaster;
  productVariant?: ProductVariant;
}

// DTOs for API requests
export interface CreateProductMasterDto {
  name: string;
  description?: string;
  category?: string;
  brand?: string;
}

export interface CreateProductVariantDto {
  sku: string;
  productMasterId: string;
  price: number;
  stock: number;
  variantOptions: string[];
}

export interface UpdateProductMasterDto {
  name?: string;
  description?: string;
  category?: string;
  brand?: string;
}

export interface UpdateProductVariantDto {
  sku?: string;
  price?: number;
  stock?: number;
  variantOptions?: string[];
}

export interface UpdateProductBundleDto {
  name?: string;
  description?: string;
  price?: number;
  items?: {
    productMasterId?: string;
    productVariantId?: string;
    quantity: number;
  }[];
}

export interface UpdateVariantOptionDto {
  name?: string;
  description?: string;
}

export interface CreateProductBundleDto {
  name: string;
  description?: string;
  price: number;
  items: {
    productMasterId?: string;
    productVariantId?: string;
    quantity: number;
  }[];
}

export interface CreateVariantOptionDto {
  name: string;
  description?: string;
}

export interface CreateVariantOptionValueDto {
  value: string;
  colorCode?: string;
  displayOrder?: number;
}

// Response interfaces
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface BundleStockInfo {
  bundleId: string;
  availableStock: number;
  limitingItems: {
    itemId: string;
    itemType: "product" | "variant";
    currentStock: number;
    requiredQuantity: number;
  }[];
}
