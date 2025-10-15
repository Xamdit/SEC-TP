import { Routes } from "@angular/router";

export const routes: Routes = [
  { path: "", redirectTo: "/products", pathMatch: "full" },
  {
    path: "products",
    loadComponent: () =>
      import("./components/product-list/product-list.component").then(
        (m) => m.ProductListComponent
      ),
  },
  {
    path: "products/:id",
    loadComponent: () =>
      import("./components/product-detail/product-detail.component").then(
        (m) => m.ProductDetailComponent
      ),
  },
  {
    path: "variants",
    loadComponent: () =>
      import("./components/variant-list/variant-list.component").then(
        (m) => m.VariantListComponent
      ),
  },
  {
    path: "bundles",
    loadComponent: () =>
      import("./components/bundle-list/bundle-list.component").then(
        (m) => m.BundleListComponent
      ),
  },
  {
    path: "bundles/:id",
    loadComponent: () =>
      import("./components/bundle-detail/bundle-detail.component").then(
        (m) => m.BundleDetailComponent
      ),
  },
  {
    path: "variant-options",
    loadComponent: () =>
      import("./components/variant-options/variant-options.component").then(
        (m) => m.VariantOptionsComponent
      ),
  },
  { path: "**", redirectTo: "/products" },
];
