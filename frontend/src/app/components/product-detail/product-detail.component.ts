import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute, RouterModule } from "@angular/router";
import { MatCardModule } from "@angular/material/card";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatTableModule } from "@angular/material/table";
import { MatChipsModule } from "@angular/material/chips";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatTabsModule } from "@angular/material/tabs";
import { MatDialog } from "@angular/material/dialog";
import { MatSnackBar } from "@angular/material/snack-bar";
import { ProductMasterService } from "../../services/product-master.service";
import { ProductVariantService } from "../../services/product-variant.service";
import { ProductMaster, ProductVariant } from "../../models/types";
import {
  ProductDialogComponent,
  ProductDialogData,
} from "../product-dialog/product-dialog.component";
import {
  VariantDialogComponent,
  VariantDialogData,
} from "../variant-dialog/variant-dialog.component";
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from "../confirm-dialog/confirm-dialog.component";

@Component({
  selector: "app-product-detail",
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatTabsModule,
  ],
  template: `
    <div class="product-detail-container">
      <div *ngIf="loading" class="loading-spinner">
        <mat-spinner></mat-spinner>
      </div>

      <div *ngIf="!loading && product" class="product-content">
        <!-- Product Header -->
        <mat-card class="product-header">
          <mat-card-header>
            <mat-card-title>{{ product.name }}</mat-card-title>
            <mat-card-subtitle>{{
              product.category || "No Category"
            }}</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p>{{ product.description || "No description available" }}</p>
            <p><strong>Brand:</strong> {{ product.brand || "No brand" }}</p>
            <p>
              <strong>Created:</strong>
              {{ product.createdAt | date : "medium" }}
            </p>
            <p>
              <strong>Last Updated:</strong>
              {{ product.updatedAt | date : "medium" }}
            </p>
          </mat-card-content>
          <mat-card-actions>
            <button mat-raised-button color="primary" (click)="editProduct()">
              <mat-icon>edit</mat-icon>
              Edit Product
            </button>
            <button mat-raised-button color="accent" (click)="addVariant()">
              <mat-icon>add</mat-icon>
              Add Variant
            </button>
            <button mat-button [routerLink]="['/products']">
              <mat-icon>arrow_back</mat-icon>
              Back to Products
            </button>
          </mat-card-actions>
        </mat-card>

        <!-- Variants Section -->
        <mat-card class="variants-section">
          <mat-card-header>
            <mat-card-title>
              <mat-icon>tune</mat-icon>
              Product Variants ({{ variants.length }})
            </mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div *ngIf="variantsLoading" class="loading-spinner">
              <mat-spinner diameter="30"></mat-spinner>
            </div>

            <div
              *ngIf="!variantsLoading && variants.length > 0"
              class="variants-table"
            >
              <table mat-table [dataSource]="variants" class="mat-elevation-z2">
                <ng-container matColumnDef="sku">
                  <th mat-header-cell *matHeaderCellDef>SKU</th>
                  <td mat-cell *matCellDef="let variant">{{ variant.sku }}</td>
                </ng-container>

                <ng-container matColumnDef="price">
                  <th mat-header-cell *matHeaderCellDef>Price</th>
                  <td mat-cell *matCellDef="let variant">
                    {{ variant.price | currency }}
                  </td>
                </ng-container>

                <ng-container matColumnDef="stock">
                  <th mat-header-cell *matHeaderCellDef>Stock</th>
                  <td mat-cell *matCellDef="let variant">
                    {{ variant.stock }}
                  </td>
                </ng-container>

                <ng-container matColumnDef="options">
                  <th mat-header-cell *matHeaderCellDef>Variant Options</th>
                  <td mat-cell *matCellDef="let variant">
                    <mat-chip-set>
                      <mat-chip *ngFor="let option of variant.variantValues">
                        {{ option.variantOption?.name }}: {{ option.value }}
                      </mat-chip>
                    </mat-chip-set>
                  </td>
                </ng-container>

                <ng-container matColumnDef="actions">
                  <th mat-header-cell *matHeaderCellDef>Actions</th>
                  <td mat-cell *matCellDef="let variant">
                    <button mat-icon-button (click)="editVariant(variant)">
                      <mat-icon>edit</mat-icon>
                    </button>
                    <button
                      mat-icon-button
                      color="warn"
                      (click)="deleteVariant(variant)"
                    >
                      <mat-icon>delete</mat-icon>
                    </button>
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                <tr
                  mat-row
                  *matRowDef="let row; columns: displayedColumns"
                ></tr>
              </table>
            </div>

            <div
              *ngIf="!variantsLoading && variants.length === 0"
              class="no-variants"
            >
              <mat-icon>tune</mat-icon>
              <h3>No variants found</h3>
              <p>
                Create variants to manage different options for this product.
              </p>
              <button mat-raised-button color="primary" (click)="addVariant()">
                <mat-icon>add</mat-icon>
                Add First Variant
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <div *ngIf="!loading && !product" class="error-state">
        <mat-card>
          <mat-card-content>
            <mat-icon color="warn">error</mat-icon>
            <h3>Product not found</h3>
            <p>The requested product could not be found.</p>
            <button mat-raised-button [routerLink]="['/products']">
              Back to Products
            </button>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [
    `
      .product-detail-container {
        padding: 20px;
        max-width: 1200px;
        margin: 0 auto;
      }

      .loading-spinner {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 200px;
      }

      .product-content {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .product-header {
        margin-bottom: 20px;
      }

      .variants-section {
        width: 100%;
      }

      .variants-table {
        width: 100%;
        overflow-x: auto;
      }

      .variants-table table {
        width: 100%;
      }

      .no-variants {
        text-align: center;
        padding: 40px;
      }

      .no-variants mat-icon {
        font-size: 48px;
        height: 48px;
        width: 48px;
        color: #999;
      }

      .error-state {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 400px;
      }

      .error-state mat-card {
        text-align: center;
        padding: 40px;
      }

      .error-state mat-icon {
        font-size: 48px;
        height: 48px;
        width: 48px;
      }

      mat-chip-set {
        max-width: 300px;
      }
    `,
  ],
})
export class ProductDetailComponent implements OnInit {
  product: ProductMaster | null = null;
  variants: ProductVariant[] = [];
  loading = true;
  variantsLoading = true;
  displayedColumns = ["sku", "price", "stock", "options", "actions"];

  constructor(
    private route: ActivatedRoute,
    private productService: ProductMasterService,
    private variantService: ProductVariantService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    const productId = this.route.snapshot.paramMap.get("id");
    if (productId) {
      this.loadProduct(productId);
      this.loadVariants(productId);
    }
  }

  private loadProduct(id: string) {
    this.loading = true;
    this.productService.getById(id, true).subscribe({
      next: (response) => {
        this.product = response.data || null;
        this.loading = false;
      },
      error: (error) => {
        console.error("Error loading product:", error);
        this.loading = false;
      },
    });
  }

  private loadVariants(productId: string) {
    this.variantsLoading = true;
    this.variantService.getByProductId(productId).subscribe({
      next: (response) => {
        this.variants = response.data || [];
        this.variantsLoading = false;
      },
      error: (error) => {
        console.error("Error loading variants:", error);
        this.variantsLoading = false;
      },
    });
  }

  editProduct() {
    if (!this.product) return;

    const dialogData: ProductDialogData = {
      mode: "edit",
      product: this.product,
    };

    const dialogRef = this.dialog.open(ProductDialogComponent, {
      data: dialogData,
      width: "600px",
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.action === "edit") {
        this.updateProduct(result.data);
      }
    });
  }

  addVariant() {
    if (!this.product) return;

    const dialogData: VariantDialogData = {
      mode: "create",
      productMasterId: this.product.id,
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

  editVariant(variant: ProductVariant) {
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
      if (confirmed && this.product) {
        this.variantService.delete(variant.id).subscribe({
          next: () => {
            this.snackBar.open("Variant deleted successfully", "Close", {
              duration: 3000,
            });
            this.loadVariants(this.product!.id);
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

  private updateProduct(productData: any) {
    if (!this.product) return;

    this.productService.update(this.product.id, productData).subscribe({
      next: (response) => {
        this.snackBar.open("Product updated successfully", "Close", {
          duration: 3000,
        });
        this.loadProduct(this.product!.id);
      },
      error: (error) => {
        console.error("Error updating product:", error);
        this.snackBar.open("Error updating product", "Close", {
          duration: 3000,
        });
      },
    });
  }

  private createVariant(variantData: any) {
    if (!this.product) return;

    // Ensure the variant is linked to this product
    const variantWithProduct = {
      ...variantData,
      productMasterId: this.product.id,
    };

    this.variantService.create(variantWithProduct).subscribe({
      next: (response) => {
        this.snackBar.open("Variant created successfully", "Close", {
          duration: 3000,
        });
        this.loadVariants(this.product!.id);
      },
      error: (error) => {
        console.error("Error creating variant:", error);
        this.snackBar.open("Error creating variant", "Close", {
          duration: 3000,
        });
      },
    });
  }

  private updateVariant(variantId: string, variantData: any) {
    if (!this.product) return;

    this.variantService.update(variantId, variantData).subscribe({
      next: (response) => {
        this.snackBar.open("Variant updated successfully", "Close", {
          duration: 3000,
        });
        this.loadVariants(this.product!.id);
      },
      error: (error) => {
        console.error("Error updating variant:", error);
        this.snackBar.open("Error updating variant", "Close", {
          duration: 3000,
        });
      },
    });
  }
}
