import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { FormsModule } from "@angular/forms";
import { MatCardModule } from "@angular/material/card";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatTableModule } from "@angular/material/table";
import { MatPaginatorModule } from "@angular/material/paginator";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatDialog } from "@angular/material/dialog";
import { MatSnackBar } from "@angular/material/snack-bar";
import { ProductMasterService } from "../../services/product-master.service";
import { ProductMaster } from "../../models/types";
import {
  ProductDialogComponent,
  ProductDialogData,
} from "../product-dialog/product-dialog.component";
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from "../confirm-dialog/confirm-dialog.component";

@Component({
  selector: "app-product-list",
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="product-list-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>Product Masters</mat-card-title>
          <mat-card-subtitle>Manage your product catalog</mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <div class="search-section">
            <mat-form-field class="full-width">
              <mat-label>Search products</mat-label>
              <input
                matInput
                placeholder="Search by name or description"
                [(ngModel)]="searchQuery"
                (input)="onSearchChange()"
              />
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>
          </div>

          <div class="actions-section">
            <button mat-raised-button color="primary" (click)="openAddDialog()">
              <mat-icon>add</mat-icon>
              Add Product
            </button>
          </div>

          <div *ngIf="loading" class="loading-spinner">
            <mat-spinner></mat-spinner>
          </div>

          <div
            *ngIf="!loading && filteredProducts.length > 0"
            class="products-grid"
          >
            <mat-card
              *ngFor="let product of filteredProducts"
              class="product-card"
            >
              <mat-card-header>
                <mat-card-title>{{ product.name }}</mat-card-title>
                <mat-card-subtitle>{{
                  product.category || "No category"
                }}</mat-card-subtitle>
              </mat-card-header>

              <mat-card-content>
                <p>{{ product.description || "No description" }}</p>
                <p><strong>Brand:</strong> {{ product.brand || "No brand" }}</p>
                <p>
                  <strong>Variants:</strong> {{ product.variants?.length || 0 }}
                </p>
              </mat-card-content>

              <mat-card-actions>
                <button mat-button [routerLink]="['/products', product.id]">
                  <mat-icon>visibility</mat-icon>
                  View Details
                </button>
                <button mat-button (click)="openEditDialog(product)">
                  <mat-icon>edit</mat-icon>
                  Edit
                </button>
                <button
                  mat-button
                  color="warn"
                  (click)="deleteProduct(product)"
                >
                  <mat-icon>delete</mat-icon>
                  Delete
                </button>
              </mat-card-actions>
            </mat-card>
          </div>

          <div
            *ngIf="!loading && filteredProducts.length === 0"
            class="no-data"
          >
            <mat-icon>inventory</mat-icon>
            <h3>No products found</h3>
            <p>
              {{
                searchQuery
                  ? "No products match your search criteria."
                  : "Create your first product to get started."
              }}
            </p>
            <button mat-raised-button color="primary" (click)="openAddDialog()">
              <mat-icon>add</mat-icon>
              Add Product
            </button>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .product-list-container {
        padding: 20px;
      }

      .search-section {
        margin-bottom: 20px;
      }

      .actions-section {
        margin-bottom: 20px;
        display: flex;
        justify-content: flex-end;
      }

      .products-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
        gap: 20px;
        margin-top: 20px;
      }

      .product-card {
        height: fit-content;
      }

      .loading-spinner {
        display: flex;
        justify-content: center;
        padding: 40px;
      }

      .no-data {
        text-align: center;
        padding: 40px;
        color: #666;
      }

      .no-data mat-icon {
        font-size: 48px;
        height: 48px;
        width: 48px;
        margin-bottom: 16px;
        opacity: 0.5;
      }

      .full-width {
        width: 100%;
      }
    `,
  ],
})
export class ProductListComponent implements OnInit {
  products: ProductMaster[] = [];
  filteredProducts: ProductMaster[] = [];
  loading = false;
  searchQuery = "";

  constructor(
    private productService: ProductMasterService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.loading = true;
    this.productService.getAll(1, 100).subscribe({
      next: (response) => {
        this.products = response.data;
        this.applyFilter();
        this.loading = false;
      },
      error: (error) => {
        console.error("Error loading products:", error);
        this.snackBar.open("Error loading products", "Close", {
          duration: 3000,
        });
        this.loading = false;
      },
    });
  }

  onSearchChange() {
    this.applyFilter();
  }

  applyFilter() {
    if (!this.searchQuery.trim()) {
      this.filteredProducts = [...this.products];
    } else {
      const query = this.searchQuery.toLowerCase();
      this.filteredProducts = this.products.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          (product.description &&
            product.description.toLowerCase().includes(query)) ||
          (product.category &&
            product.category.toLowerCase().includes(query)) ||
          (product.brand && product.brand.toLowerCase().includes(query))
      );
    }
  }

  openAddDialog() {
    const dialogData: ProductDialogData = {
      mode: "create",
    };

    const dialogRef = this.dialog.open(ProductDialogComponent, {
      data: dialogData,
      width: "600px",
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.action === "create") {
        this.createProduct(result.data);
      }
    });
  }

  openEditDialog(product: ProductMaster) {
    const dialogData: ProductDialogData = {
      mode: "edit",
      product: product,
    };

    const dialogRef = this.dialog.open(ProductDialogComponent, {
      data: dialogData,
      width: "600px",
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.action === "edit") {
        this.updateProduct(product.id, result.data);
      }
    });
  }

  createProduct(productData: any) {
    this.productService.create(productData).subscribe({
      next: (response) => {
        this.snackBar.open("Product created successfully", "Close", {
          duration: 3000,
        });
        this.loadProducts();
      },
      error: (error) => {
        console.error("Error creating product:", error);
        this.snackBar.open("Error creating product", "Close", {
          duration: 3000,
        });
      },
    });
  }

  updateProduct(id: string, productData: any) {
    this.productService.update(id, productData).subscribe({
      next: (response) => {
        this.snackBar.open("Product updated successfully", "Close", {
          duration: 3000,
        });
        this.loadProducts();
      },
      error: (error) => {
        console.error("Error updating product:", error);
        this.snackBar.open("Error updating product", "Close", {
          duration: 3000,
        });
      },
    });
  }

  deleteProduct(product: ProductMaster) {
    const dialogData: ConfirmDialogData = {
      title: "Delete Product",
      message: `Are you sure you want to delete "${product.name}"? This action cannot be undone.`,
      confirmText: "Delete",
      cancelText: "Cancel",
      type: "danger",
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: dialogData,
      width: "400px",
    });

    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.productService.delete(product.id).subscribe({
          next: () => {
            this.snackBar.open("Product deleted successfully", "Close", {
              duration: 3000,
            });
            this.loadProducts();
          },
          error: (error) => {
            console.error("Error deleting product:", error);
            this.snackBar.open("Error deleting product", "Close", {
              duration: 3000,
            });
          },
        });
      }
    });
  }
}
