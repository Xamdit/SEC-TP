import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { MatCardModule } from "@angular/material/card";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatTableModule } from "@angular/material/table";
import { MatPaginatorModule, PageEvent } from "@angular/material/paginator";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatSelectModule } from "@angular/material/select";
import { MatChipsModule } from "@angular/material/chips";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { FormsModule } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { MatSnackBar } from "@angular/material/snack-bar";
import { ProductVariantService } from "../../services/product-variant.service";
import { ProductMasterService } from "../../services/product-master.service";
import { ProductVariant, ProductMaster } from "../../models/types";
import {
  VariantDialogComponent,
  VariantDialogData,
} from "../variant-dialog/variant-dialog.component";
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from "../confirm-dialog/confirm-dialog.component";

@Component({
  selector: "app-variant-list",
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
    MatSelectModule,
    MatChipsModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="variant-list-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>
            <mat-icon>tune</mat-icon>
            Product Variants
          </mat-card-title>
          <mat-card-subtitle>
            Manage all product variants and their options
          </mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <!-- Filters Section -->
          <div class="filters-section">
            <mat-form-field appearance="outline">
              <mat-label>Search by SKU</mat-label>
              <input
                matInput
                [(ngModel)]="searchTerm"
                (keyup.enter)="search()"
                placeholder="Enter SKU..."
              />
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Filter by Product</mat-label>
              <mat-select
                [(ngModel)]="selectedProductId"
                (selectionChange)="onProductFilter()"
              >
                <mat-option value="">All Products</mat-option>
                <mat-option
                  *ngFor="let product of products"
                  [value]="product.id"
                >
                  {{ product.name }}
                </mat-option>
              </mat-select>
            </mat-form-field>

            <button mat-raised-button color="primary" (click)="search()">
              <mat-icon>search</mat-icon>
              Search
            </button>

            <button mat-raised-button color="accent" (click)="openAddDialog()">
              <mat-icon>add</mat-icon>
              Add Variant
            </button>
          </div>

          <!-- Loading Spinner -->
          <div *ngIf="loading" class="loading-spinner">
            <mat-spinner></mat-spinner>
          </div>

          <!-- Variants Table -->
          <div *ngIf="!loading && variants.length > 0" class="variants-table">
            <table mat-table [dataSource]="variants" class="mat-elevation-z2">
              <ng-container matColumnDef="sku">
                <th mat-header-cell *matHeaderCellDef>SKU</th>
                <td mat-cell *matCellDef="let variant">
                  <strong>{{ variant.sku }}</strong>
                </td>
              </ng-container>

              <ng-container matColumnDef="product">
                <th mat-header-cell *matHeaderCellDef>Product</th>
                <td mat-cell *matCellDef="let variant">
                  <div class="product-info">
                    <span class="product-name">{{
                      variant.productMaster?.name
                    }}</span>
                    <span class="product-category">{{
                      variant.productMaster?.category
                    }}</span>
                  </div>
                </td>
              </ng-container>

              <ng-container matColumnDef="price">
                <th mat-header-cell *matHeaderCellDef>Price</th>
                <td mat-cell *matCellDef="let variant">
                  <span class="price">{{ variant.price | currency }}</span>
                </td>
              </ng-container>

              <ng-container matColumnDef="stock">
                <th mat-header-cell *matHeaderCellDef>Stock</th>
                <td mat-cell *matCellDef="let variant">
                  <span
                    class="stock"
                    [class.low-stock]="variant.stock < 10"
                    [class.out-of-stock]="variant.stock === 0"
                  >
                    {{ variant.stock }}
                  </span>
                </td>
              </ng-container>

              <ng-container matColumnDef="options">
                <th mat-header-cell *matHeaderCellDef>Variant Options</th>
                <td mat-cell *matCellDef="let variant">
                  <mat-chip-set>
                    <mat-chip *ngFor="let value of variant.variantValues">
                      {{ value.variantOption?.name }}: {{ value.value }}
                    </mat-chip>
                  </mat-chip-set>
                </td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let variant">
                  <button
                    mat-icon-button
                    matTooltip="Edit Variant"
                    (click)="openEditDialog(variant)"
                  >
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button
                    mat-icon-button
                    color="warn"
                    matTooltip="Delete Variant"
                    (click)="deleteVariant(variant)"
                  >
                    <mat-icon>delete</mat-icon>
                  </button>
                  <button mat-icon-button matTooltip="View Details">
                    <mat-icon>visibility</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
            </table>

            <!-- Paginator -->
            <mat-paginator
              [length]="totalItems"
              [pageSize]="pageSize"
              [pageSizeOptions]="[5, 10, 25, 50]"
              [pageIndex]="currentPage - 1"
              (page)="onPageChange($event)"
              showFirstLastButtons
            ></mat-paginator>
          </div>

          <!-- No Data State -->
          <div *ngIf="!loading && variants.length === 0" class="no-data">
            <mat-icon>tune</mat-icon>
            <h3>No variants found</h3>
            <p *ngIf="searchTerm || selectedProductId">
              No variants match your current filters. Try adjusting your search
              criteria.
            </p>
            <p *ngIf="!searchTerm && !selectedProductId">
              No product variants have been created yet.
            </p>
            <button mat-raised-button color="primary">
              <mat-icon>add</mat-icon>
              Create First Variant
            </button>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .variant-list-container {
        padding: 20px;
        max-width: 1400px;
        margin: 0 auto;
      }

      .filters-section {
        display: flex;
        gap: 16px;
        margin-bottom: 24px;
        flex-wrap: wrap;
        align-items: flex-end;
      }

      .filters-section mat-form-field {
        min-width: 200px;
      }

      .loading-spinner {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 200px;
      }

      .variants-table {
        width: 100%;
        overflow-x: auto;
      }

      .variants-table table {
        width: 100%;
        min-width: 800px;
      }

      .product-info {
        display: flex;
        flex-direction: column;
      }

      .product-name {
        font-weight: 500;
        margin-bottom: 4px;
      }

      .product-category {
        font-size: 12px;
        color: #666;
        font-style: italic;
      }

      .price {
        font-weight: 500;
        color: #2e7d32;
      }

      .stock {
        padding: 4px 8px;
        border-radius: 4px;
        font-weight: 500;
        background-color: #e8f5e8;
        color: #2e7d32;
      }

      .stock.low-stock {
        background-color: #fff3e0;
        color: #f57c00;
      }

      .stock.out-of-stock {
        background-color: #ffebee;
        color: #d32f2f;
      }

      .no-data {
        text-align: center;
        padding: 60px 20px;
      }

      .no-data mat-icon {
        font-size: 64px;
        height: 64px;
        width: 64px;
        color: #ccc;
        margin-bottom: 16px;
      }

      .no-data h3 {
        margin: 16px 0 8px 0;
        color: #666;
      }

      .no-data p {
        color: #999;
        margin-bottom: 24px;
      }

      mat-chip-set {
        max-width: 300px;
      }

      mat-chip {
        font-size: 11px;
      }
    `,
  ],
})
export class VariantListComponent implements OnInit {
  variants: ProductVariant[] = [];
  products: ProductMaster[] = [];
  loading = true;
  searchTerm = "";
  selectedProductId = "";
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;
  displayedColumns = ["sku", "product", "price", "stock", "options", "actions"];

  constructor(
    private variantService: ProductVariantService,
    private productService: ProductMasterService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadProducts();
    this.loadVariants();
  }

  private loadProducts() {
    this.productService.getAll(1, 100).subscribe({
      next: (response) => {
        this.products = response.data || [];
      },
      error: (error) => {
        console.error("Error loading products:", error);
      },
    });
  }

  private loadVariants() {
    this.loading = true;
    this.variantService
      .getAll(
        this.currentPage,
        this.pageSize,
        this.searchTerm,
        this.selectedProductId
      )
      .subscribe({
        next: (response) => {
          this.variants = response.data || [];
          this.totalItems = response.pagination?.total || 0;
          this.loading = false;
        },
        error: (error) => {
          console.error("Error loading variants:", error);
          this.loading = false;
        },
      });
  }

  search() {
    this.currentPage = 1;
    this.loadVariants();
  }

  onProductFilter() {
    this.search();
  }

  onPageChange(event: PageEvent) {
    this.currentPage = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadVariants();
  }

  openAddDialog() {
    const dialogData: VariantDialogData = {
      mode: "create",
    };

    const dialogRef = this.dialog.open(VariantDialogComponent, {
      data: dialogData,
      width: "700px",
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.action === "create") {
        this.createVariant(result.data);
      }
    });
  }

  openEditDialog(variant: ProductVariant) {
    const dialogData: VariantDialogData = {
      mode: "edit",
      variant: variant,
    };

    const dialogRef = this.dialog.open(VariantDialogComponent, {
      data: dialogData,
      width: "700px",
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.action === "edit") {
        this.updateVariant(variant.id, result.data);
      }
    });
  }

  createVariant(variantData: any) {
    this.variantService.create(variantData).subscribe({
      next: (response) => {
        this.snackBar.open("Variant created successfully", "Close", {
          duration: 3000,
        });
        this.loadVariants();
      },
      error: (error) => {
        console.error("Error creating variant:", error);
        this.snackBar.open("Error creating variant", "Close", {
          duration: 3000,
        });
      },
    });
  }

  updateVariant(id: string, variantData: any) {
    this.variantService.update(id, variantData).subscribe({
      next: (response) => {
        this.snackBar.open("Variant updated successfully", "Close", {
          duration: 3000,
        });
        this.loadVariants();
      },
      error: (error) => {
        console.error("Error updating variant:", error);
        this.snackBar.open("Error updating variant", "Close", {
          duration: 3000,
        });
      },
    });
  }

  deleteVariant(variant: ProductVariant) {
    const dialogData: ConfirmDialogData = {
      title: "Delete Variant",
      message: `Are you sure you want to delete variant "${variant.sku}"? This action cannot be undone.`,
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
        this.variantService.delete(variant.id).subscribe({
          next: () => {
            this.snackBar.open("Variant deleted successfully", "Close", {
              duration: 3000,
            });
            this.loadVariants();
          },
          error: (error) => {
            console.error("Error deleting variant:", error);
            this.snackBar.open("Error deleting variant", "Close", {
              duration: 3000,
            });
          },
        });
      }
    });
  }
}
