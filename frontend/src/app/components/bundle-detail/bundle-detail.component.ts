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
import { MatDividerModule } from "@angular/material/divider";
import { ProductBundleService } from "../../services/product-bundle.service";
import { ProductBundle, BundleStockInfo } from "../../models/types";

@Component({
  selector: "app-bundle-detail",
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
    MatDividerModule,
  ],
  template: `
    <div class="bundle-detail-container">
      <div *ngIf="loading" class="loading-spinner">
        <mat-spinner></mat-spinner>
      </div>

      <div *ngIf="!loading && bundle" class="bundle-content">
        <!-- Bundle Header -->
        <mat-card class="bundle-header">
          <mat-card-header>
            <mat-card-title>{{ bundle.name }}</mat-card-title>
            <mat-card-subtitle>Bundle ID: {{ bundle.id }}</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="bundle-overview">
              <div class="bundle-info">
                <p class="description">
                  {{ bundle.description || "No description available" }}
                </p>
                <div class="details-grid">
                  <div class="detail-item">
                    <span class="label">Price:</span>
                    <span class="value price">{{
                      bundle.price | currency
                    }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">Items:</span>
                    <span class="value"
                      >{{ bundle.items?.length || 0 }} products</span
                    >
                  </div>
                  <div class="detail-item">
                    <span class="label">Created:</span>
                    <span class="value">{{
                      bundle.createdAt | date : "medium"
                    }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="label">Last Updated:</span>
                    <span class="value">{{
                      bundle.updatedAt | date : "medium"
                    }}</span>
                  </div>
                </div>
              </div>

              <!-- Stock Information -->
              <div class="stock-info" *ngIf="stockInfo">
                <h3>
                  <mat-icon>inventory_2</mat-icon>
                  Stock Availability
                </h3>
                <div
                  class="stock-card"
                  [class.low-stock]="stockInfo.availableStock < 10"
                  [class.out-of-stock]="stockInfo.availableStock === 0"
                >
                  <div class="stock-number">{{ stockInfo.availableStock }}</div>
                  <div class="stock-label">Available Bundles</div>
                </div>
              </div>
            </div>
          </mat-card-content>
          <mat-card-actions>
            <button mat-raised-button color="primary">
              <mat-icon>edit</mat-icon>
              Edit Bundle
            </button>
            <button mat-raised-button color="accent" (click)="refreshStock()">
              <mat-icon>refresh</mat-icon>
              Refresh Stock
            </button>
            <button mat-button [routerLink]="['/bundles']">
              <mat-icon>arrow_back</mat-icon>
              Back to Bundles
            </button>
          </mat-card-actions>
        </mat-card>

        <!-- Bundle Items -->
        <mat-card class="bundle-items">
          <mat-card-header>
            <mat-card-title>
              <mat-icon>inventory</mat-icon>
              Bundle Contents
            </mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div
              *ngIf="bundle.items && bundle.items.length > 0"
              class="items-table"
            >
              <table
                mat-table
                [dataSource]="bundle.items"
                class="mat-elevation-z2"
              >
                <ng-container matColumnDef="item">
                  <th mat-header-cell *matHeaderCellDef>Item</th>
                  <td mat-cell *matCellDef="let item">
                    <div class="item-info">
                      <span class="item-name" *ngIf="item.productMaster">
                        {{ item.productMaster.name }}
                      </span>
                      <span class="item-name" *ngIf="item.productVariant">
                        {{ item.productVariant.sku }}
                      </span>
                      <span class="item-type">
                        {{
                          item.productMaster
                            ? "Product Master"
                            : "Product Variant"
                        }}
                      </span>
                    </div>
                  </td>
                </ng-container>

                <ng-container matColumnDef="quantity">
                  <th mat-header-cell *matHeaderCellDef>Quantity</th>
                  <td mat-cell *matCellDef="let item">
                    <span class="quantity">{{ item.quantity }}</span>
                  </td>
                </ng-container>

                <ng-container matColumnDef="details">
                  <th mat-header-cell *matHeaderCellDef>Details</th>
                  <td mat-cell *matCellDef="let item">
                    <div class="item-details">
                      <span
                        *ngIf="item.productMaster?.category"
                        class="category"
                      >
                        {{ item.productMaster.category }}
                      </span>
                      <span *ngIf="item.productMaster?.brand" class="brand">
                        {{ item.productMaster.brand }}
                      </span>
                      <span *ngIf="item.productVariant?.price" class="price">
                        {{ item.productVariant.price | currency }}
                      </span>
                    </div>
                  </td>
                </ng-container>

                <ng-container matColumnDef="stock">
                  <th mat-header-cell *matHeaderCellDef>Available Stock</th>
                  <td mat-cell *matCellDef="let item">
                    <span
                      class="stock-indicator"
                      *ngIf="item.productVariant"
                      [class.low-stock]="
                        item.productVariant.stock < item.quantity * 10
                      "
                      [class.out-of-stock]="
                        item.productVariant.stock < item.quantity
                      "
                    >
                      {{ item.productVariant.stock }}
                    </span>
                    <span *ngIf="item.productMaster" class="stock-indicator">
                      Product Master
                    </span>
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="itemColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: itemColumns"></tr>
              </table>
            </div>

            <div
              *ngIf="!bundle.items || bundle.items.length === 0"
              class="no-items"
            >
              <mat-icon>inventory</mat-icon>
              <h3>No items in bundle</h3>
              <p>This bundle doesn't contain any items yet.</p>
              <button mat-raised-button color="primary">
                <mat-icon>add</mat-icon>
                Add Items
              </button>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Stock Limitations (if any) -->
        <mat-card
          *ngIf="stockInfo?.limitingItems?.length"
          class="stock-limitations"
        >
          <mat-card-header>
            <mat-card-title>
              <mat-icon color="warn">warning</mat-icon>
              Stock Limitations
            </mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <p>
              The following items are limiting the available bundle quantity:
            </p>
            <div class="limiting-items">
              <mat-chip-set>
                <mat-chip
                  *ngFor="let limiting of stockInfo?.limitingItems || []"
                  color="warn"
                >
                  {{ limiting.itemId }}: {{ limiting.currentStock }}/{{
                    limiting.requiredQuantity
                  }}
                  required
                </mat-chip>
              </mat-chip-set>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <div *ngIf="!loading && !bundle" class="error-state">
        <mat-card>
          <mat-card-content>
            <mat-icon color="warn">error</mat-icon>
            <h3>Bundle not found</h3>
            <p>The requested bundle could not be found.</p>
            <button mat-raised-button [routerLink]="['/bundles']">
              Back to Bundles
            </button>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [
    `
      .bundle-detail-container {
        padding: 20px;
        max-width: 1200px;
        margin: 0 auto;
      }

      .loading-spinner {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 400px;
      }

      .bundle-content {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }

      .bundle-overview {
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: 24px;
        align-items: start;
      }

      .description {
        font-style: italic;
        color: #666;
        margin-bottom: 16px;
      }

      .details-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }

      .detail-item {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .label {
        font-size: 12px;
        color: #666;
        text-transform: uppercase;
        font-weight: 500;
      }

      .value {
        font-weight: 500;
      }

      .value.price {
        color: #2e7d32;
        font-size: 18px;
      }

      .stock-info {
        text-align: center;
      }

      .stock-info h3 {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        margin-bottom: 16px;
        font-size: 16px;
      }

      .stock-card {
        padding: 16px;
        border-radius: 8px;
        background-color: #e8f5e8;
        border: 2px solid #4caf50;
      }

      .stock-card.low-stock {
        background-color: #fff3e0;
        border-color: #ff9800;
      }

      .stock-card.out-of-stock {
        background-color: #ffebee;
        border-color: #f44336;
      }

      .stock-number {
        font-size: 24px;
        font-weight: bold;
        margin-bottom: 4px;
      }

      .stock-label {
        font-size: 12px;
        text-transform: uppercase;
        color: #666;
      }

      .items-table {
        width: 100%;
        overflow-x: auto;
      }

      .items-table table {
        width: 100%;
      }

      .item-info {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .item-name {
        font-weight: 500;
      }

      .item-type {
        font-size: 12px;
        color: #666;
        font-style: italic;
      }

      .quantity {
        font-weight: 500;
        font-size: 16px;
      }

      .item-details {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .category,
      .brand {
        font-size: 12px;
        color: #666;
      }

      .stock-indicator {
        padding: 4px 8px;
        border-radius: 4px;
        font-weight: 500;
        background-color: #e8f5e8;
        color: #2e7d32;
      }

      .stock-indicator.low-stock {
        background-color: #fff3e0;
        color: #f57c00;
      }

      .stock-indicator.out-of-stock {
        background-color: #ffebee;
        color: #d32f2f;
      }

      .no-items {
        text-align: center;
        padding: 40px;
      }

      .no-items mat-icon {
        font-size: 48px;
        height: 48px;
        width: 48px;
        color: #ccc;
        margin-bottom: 16px;
      }

      .limiting-items {
        margin-top: 16px;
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

      @media (max-width: 768px) {
        .bundle-overview {
          grid-template-columns: 1fr;
        }

        .details-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class BundleDetailComponent implements OnInit {
  bundle: ProductBundle | null = null;
  stockInfo: BundleStockInfo | null = null;
  loading = true;
  itemColumns = ["item", "quantity", "details", "stock"];

  constructor(
    private route: ActivatedRoute,
    private bundleService: ProductBundleService
  ) {}

  ngOnInit() {
    const bundleId = this.route.snapshot.paramMap.get("id");
    if (bundleId) {
      this.loadBundle(bundleId);
      this.loadStockInfo(bundleId);
    }
  }

  private loadBundle(id: string) {
    this.loading = true;
    this.bundleService.getById(id, true).subscribe({
      next: (response) => {
        this.bundle = response.data || null;
        this.loading = false;
      },
      error: (error) => {
        console.error("Error loading bundle:", error);
        this.loading = false;
      },
    });
  }

  private loadStockInfo(id: string) {
    this.bundleService.getBundleStock(id).subscribe({
      next: (response) => {
        this.stockInfo = response.data || null;
      },
      error: (error) => {
        console.error("Error loading stock info:", error);
      },
    });
  }

  refreshStock() {
    if (this.bundle?.id) {
      this.loadStockInfo(this.bundle.id);
    }
  }
}
