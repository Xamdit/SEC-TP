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
import { MatChipsModule } from "@angular/material/chips";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatBadgeModule } from "@angular/material/badge";
import { FormsModule } from "@angular/forms";
import { MatDialog } from "@angular/material/dialog";
import { MatSnackBar } from "@angular/material/snack-bar";
import { ProductBundleService } from "../../services/product-bundle.service";
import { ProductBundle } from "../../models/types";
import {
  BundleDialogComponent,
  BundleDialogData,
} from "../bundle-dialog/bundle-dialog.component";
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from "../confirm-dialog/confirm-dialog.component";

@Component({
  selector: "app-bundle-list",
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
    MatChipsModule,
    MatProgressSpinnerModule,
    MatBadgeModule,
  ],
  template: `
    <div class="bundle-list-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>
            <mat-icon>card_giftcard</mat-icon>
            Product Bundles
          </mat-card-title>
          <mat-card-subtitle>
            Manage product bundles and their configurations
          </mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <!-- Actions Section -->
          <div class="actions-section">
            <mat-form-field appearance="outline" class="search-field">
              <mat-label>Search bundles</mat-label>
              <input
                matInput
                [(ngModel)]="searchTerm"
                (keyup.enter)="search()"
                placeholder="Search by name or description..."
              />
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>

            <button mat-raised-button color="primary" (click)="search()">
              <mat-icon>search</mat-icon>
              Search
            </button>

            <button mat-raised-button color="accent" (click)="openAddDialog()">
              <mat-icon>add</mat-icon>
              Create Bundle
            </button>
          </div>

          <!-- Loading Spinner -->
          <div *ngIf="loading" class="loading-spinner">
            <mat-spinner></mat-spinner>
          </div>

          <!-- Bundles Grid -->
          <div *ngIf="!loading && bundles.length > 0" class="bundles-grid">
            <mat-card *ngFor="let bundle of bundles" class="bundle-card">
              <mat-card-header>
                <mat-card-title>
                  {{ bundle.name }}
                  <mat-icon
                    [matBadge]="bundle.items?.length || 0"
                    matBadgeColor="accent"
                    matBadgeSize="small"
                  >
                    inventory
                  </mat-icon>
                </mat-card-title>
                <mat-card-subtitle>
                  Bundle ID: {{ bundle.id.substring(0, 8) }}...
                </mat-card-subtitle>
              </mat-card-header>

              <mat-card-content>
                <div class="bundle-info">
                  <p class="description">
                    {{ bundle.description || "No description available" }}
                  </p>

                  <div class="bundle-details">
                    <div class="price-info">
                      <span class="price-label">Price:</span>
                      <span class="price-value">{{
                        bundle.price | currency
                      }}</span>
                    </div>

                    <div class="items-info">
                      <span class="items-label">Items:</span>
                      <span class="items-count"
                        >{{ bundle.items?.length || 0 }} products</span
                      >
                    </div>
                  </div>

                  <div
                    class="bundle-items"
                    *ngIf="bundle.items && bundle.items.length > 0"
                  >
                    <h4>Bundle Contents:</h4>
                    <mat-chip-set>
                      <mat-chip *ngFor="let item of bundle.items">
                        <span *ngIf="item.productMaster">
                          {{ item.productMaster.name }} ({{ item.quantity }}x)
                        </span>
                        <span *ngIf="item.productVariant">
                          {{ item.productVariant.sku }} ({{ item.quantity }}x)
                        </span>
                      </mat-chip>
                    </mat-chip-set>
                  </div>
                </div>
              </mat-card-content>

              <mat-card-actions>
                <button mat-button [routerLink]="['/bundles', bundle.id]">
                  <mat-icon>visibility</mat-icon>
                  View Details
                </button>
                <button mat-button (click)="checkStock(bundle.id)">
                  <mat-icon>inventory_2</mat-icon>
                  Check Stock
                </button>
                <button mat-button (click)="openEditDialog(bundle)">
                  <mat-icon>edit</mat-icon>
                  Edit
                </button>
                <button mat-button color="warn" (click)="deleteBundle(bundle)">
                  <mat-icon>delete</mat-icon>
                  Delete
                </button>
              </mat-card-actions>
            </mat-card>
          </div>

          <!-- Pagination -->
          <div
            *ngIf="!loading && bundles.length > 0"
            class="pagination-section"
          >
            <mat-paginator
              [length]="totalItems"
              [pageSize]="pageSize"
              [pageSizeOptions]="[6, 12, 24, 48]"
              [pageIndex]="currentPage - 1"
              (page)="onPageChange($event)"
              showFirstLastButtons
            ></mat-paginator>
          </div>

          <!-- No Data State -->
          <div *ngIf="!loading && bundles.length === 0" class="no-data">
            <mat-icon>card_giftcard</mat-icon>
            <h3>No bundles found</h3>
            <p *ngIf="searchTerm">
              No bundles match your search criteria. Try adjusting your search
              terms.
            </p>
            <p *ngIf="!searchTerm">
              No product bundles have been created yet. Create your first bundle
              to get started.
            </p>
            <button mat-raised-button color="primary">
              <mat-icon>add</mat-icon>
              Create First Bundle
            </button>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .bundle-list-container {
        padding: 20px;
        max-width: 1400px;
        margin: 0 auto;
      }

      .actions-section {
        display: flex;
        gap: 16px;
        margin-bottom: 24px;
        flex-wrap: wrap;
        align-items: flex-end;
      }

      .search-field {
        flex: 1;
        min-width: 300px;
      }

      .loading-spinner {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 200px;
      }

      .bundles-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
        gap: 20px;
        margin-bottom: 24px;
      }

      .bundle-card {
        height: 100%;
        display: flex;
        flex-direction: column;
      }

      .bundle-card mat-card-content {
        flex: 1;
      }

      .bundle-info {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .description {
        color: #666;
        font-style: italic;
        margin: 0;
      }

      .bundle-details {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
      }

      .price-info,
      .items-info {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .price-label,
      .items-label {
        font-size: 12px;
        color: #666;
        text-transform: uppercase;
        font-weight: 500;
      }

      .price-value {
        font-size: 18px;
        font-weight: 600;
        color: #2e7d32;
      }

      .items-count {
        font-size: 14px;
        font-weight: 500;
        color: #555;
      }

      .bundle-items h4 {
        margin: 0 0 8px 0;
        font-size: 14px;
        color: #666;
      }

      .bundle-items mat-chip-set {
        max-height: 100px;
        overflow-y: auto;
      }

      .bundle-items mat-chip {
        font-size: 11px;
        margin: 2px;
      }

      .pagination-section {
        display: flex;
        justify-content: center;
        margin-top: 24px;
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
        max-width: 400px;
        margin-left: auto;
        margin-right: auto;
      }

      mat-card-title mat-icon {
        margin-left: 8px;
        vertical-align: middle;
      }
    `,
  ],
})
export class BundleListComponent implements OnInit {
  bundles: ProductBundle[] = [];
  loading = true;
  searchTerm = "";
  currentPage = 1;
  pageSize = 6;
  totalItems = 0;

  constructor(
    private bundleService: ProductBundleService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadBundles();
  }

  private loadBundles() {
    this.loading = true;
    this.bundleService
      .getAll(this.currentPage, this.pageSize, this.searchTerm)
      .subscribe({
        next: (response) => {
          this.bundles = response.data || [];
          this.totalItems = response.pagination?.total || 0;
          this.loading = false;
        },
        error: (error) => {
          console.error("Error loading bundles:", error);
          this.loading = false;
        },
      });
  }

  search() {
    this.currentPage = 1;
    this.loadBundles();
  }

  onPageChange(event: PageEvent) {
    this.currentPage = event.pageIndex + 1;
    this.pageSize = event.pageSize;
    this.loadBundles();
  }

  checkStock(bundleId: string) {
    this.bundleService.getBundleStock(bundleId).subscribe({
      next: (response) => {
        const stockInfo = response.data;
        if (stockInfo) {
          this.snackBar.open(
            `Available bundles: ${stockInfo.availableStock}`,
            "Close",
            { duration: 5000 }
          );
        }
      },
      error: (error) => {
        console.error("Error checking bundle stock:", error);
        this.snackBar.open("Error checking bundle stock", "Close", {
          duration: 3000,
        });
      },
    });
  }

  openAddDialog() {
    const dialogData: BundleDialogData = {
      mode: "create",
    };

    const dialogRef = this.dialog.open(BundleDialogComponent, {
      data: dialogData,
      width: "800px",
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.action === "create") {
        this.createBundle(result.data);
      }
    });
  }

  openEditDialog(bundle: ProductBundle) {
    const dialogData: BundleDialogData = {
      mode: "edit",
      bundle: bundle,
    };

    const dialogRef = this.dialog.open(BundleDialogComponent, {
      data: dialogData,
      width: "800px",
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.action === "edit") {
        this.updateBundle(bundle.id, result.data);
      }
    });
  }

  createBundle(bundleData: any) {
    this.bundleService.create(bundleData).subscribe({
      next: (response) => {
        this.snackBar.open("Bundle created successfully", "Close", {
          duration: 3000,
        });
        this.loadBundles();
      },
      error: (error) => {
        console.error("Error creating bundle:", error);
        this.snackBar.open("Error creating bundle", "Close", {
          duration: 3000,
        });
      },
    });
  }

  updateBundle(id: string, bundleData: any) {
    this.bundleService.update(id, bundleData).subscribe({
      next: (response) => {
        this.snackBar.open("Bundle updated successfully", "Close", {
          duration: 3000,
        });
        this.loadBundles();
      },
      error: (error) => {
        console.error("Error updating bundle:", error);
        this.snackBar.open("Error updating bundle", "Close", {
          duration: 3000,
        });
      },
    });
  }

  deleteBundle(bundle: ProductBundle) {
    const dialogData: ConfirmDialogData = {
      title: "Delete Bundle",
      message: `Are you sure you want to delete bundle "${bundle.name}"? This action cannot be undone.`,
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
        this.bundleService.delete(bundle.id).subscribe({
          next: () => {
            this.snackBar.open("Bundle deleted successfully", "Close", {
              duration: 3000,
            });
            this.loadBundles();
          },
          error: (error) => {
            console.error("Error deleting bundle:", error);
            this.snackBar.open("Error deleting bundle", "Close", {
              duration: 3000,
            });
          },
        });
      }
    });
  }
}
