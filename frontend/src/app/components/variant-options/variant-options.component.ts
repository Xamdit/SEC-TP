import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { MatCardModule } from "@angular/material/card";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";
import { MatInputModule } from "@angular/material/input";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatTableModule } from "@angular/material/table";
import { MatPaginatorModule, PageEvent } from "@angular/material/paginator";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatChipsModule } from "@angular/material/chips";
import { MatDialogModule, MatDialog } from "@angular/material/dialog";
import { MatSelectModule } from "@angular/material/select";
import { MatSnackBar, MatSnackBarModule } from "@angular/material/snack-bar";
import { VariantOptionService } from "../../services/variant-option.service";
import {
  VariantOption,
  VariantOptionValue,
  CreateVariantOptionDto,
  CreateVariantOptionValueDto,
} from "../../models/types";

@Component({
  selector: "app-variant-options",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatTableModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatDialogModule,
    MatSelectModule,
    MatSnackBarModule,
  ],
  template: `
    <div class="variant-options-container">
      <!-- Header -->
      <div class="page-header">
        <div class="header-content">
          <h1>
            <mat-icon>tune</mat-icon>
            Variant Options
          </h1>
          <p>
            Manage variant options and their values (e.g., Color, Size,
            Material)
          </p>
        </div>
        <button
          mat-raised-button
          color="primary"
          (click)="showCreateOptionDialog()"
        >
          <mat-icon>add</mat-icon>
          New Option
        </button>
      </div>

      <!-- Search and Filters -->
      <mat-card class="filters-card">
        <mat-card-content>
          <div class="filters-row">
            <mat-form-field appearance="outline" class="search-field">
              <mat-label>Search options...</mat-label>
              <input
                matInput
                [(ngModel)]="searchQuery"
                (input)="onSearchChange()"
                placeholder="Search by name..."
              />
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Options List -->
      <div class="options-grid">
        <div *ngIf="loading" class="loading-container">
          <mat-spinner></mat-spinner>
        </div>

        <div *ngIf="!loading && options.length > 0" class="options-cards">
          <mat-card
            *ngFor="let option of options"
            class="option-card"
            [class.expanded]="expandedOptionId === option.id"
          >
            <mat-card-header>
              <mat-card-title>{{ option.name }}</mat-card-title>
              <mat-card-subtitle
                >{{ option.values?.length || 0 }} values</mat-card-subtitle
              >
              <div class="card-actions">
                <button
                  mat-icon-button
                  (click)="toggleOptionExpansion(option.id)"
                  [attr.aria-label]="'Expand ' + option.name"
                >
                  <mat-icon>{{
                    expandedOptionId === option.id
                      ? "expand_less"
                      : "expand_more"
                  }}</mat-icon>
                </button>
                <button
                  mat-icon-button
                  (click)="showAddValueDialog(option)"
                  matTooltip="Add value"
                >
                  <mat-icon>add</mat-icon>
                </button>
                <button
                  mat-icon-button
                  (click)="editOption(option)"
                  matTooltip="Edit option"
                >
                  <mat-icon>edit</mat-icon>
                </button>
                <button
                  mat-icon-button
                  color="warn"
                  (click)="deleteOption(option)"
                  matTooltip="Delete option"
                >
                  <mat-icon>delete</mat-icon>
                </button>
              </div>
            </mat-card-header>

            <mat-card-content>
              <div class="option-info">
                <p *ngIf="option.description" class="description">
                  {{ option.description }}
                </p>
                <div class="option-meta">
                  <span class="created-date"
                    >Created: {{ option.createdAt | date : "short" }}</span
                  >
                </div>
              </div>

              <!-- Values List (expanded) -->
              <div
                *ngIf="expandedOptionId === option.id"
                class="values-section"
              >
                <div class="divider"></div>
                <h4>
                  <mat-icon>label</mat-icon>
                  Values
                </h4>

                <div
                  *ngIf="option.values && option.values.length > 0"
                  class="values-grid"
                >
                  <div *ngFor="let value of option.values" class="value-item">
                    <mat-chip-set>
                      <mat-chip
                        [style.background-color]="value.colorCode"
                        [style.color]="getContrastColor(value.colorCode)"
                      >
                        {{ value.value }}
                        <button
                          matChipRemove
                          (click)="deleteValue(option.id, value.id)"
                          [attr.aria-label]="'Remove ' + value.value"
                        >
                          <mat-icon>cancel</mat-icon>
                        </button>
                      </mat-chip>
                    </mat-chip-set>
                    <div class="value-details">
                      <span *ngIf="value.displayOrder !== null" class="order"
                        >Order: {{ value.displayOrder }}</span
                      >
                      <span *ngIf="value.colorCode" class="color-code">{{
                        value.colorCode
                      }}</span>
                    </div>
                  </div>
                </div>

                <div
                  *ngIf="!option.values || option.values.length === 0"
                  class="no-values"
                >
                  <mat-icon>label_off</mat-icon>
                  <p>No values defined yet</p>
                  <button
                    mat-button
                    color="primary"
                    (click)="showAddValueDialog(option)"
                  >
                    Add first value
                  </button>
                </div>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <div *ngIf="!loading && options.length === 0" class="empty-state">
          <mat-card>
            <mat-card-content>
              <mat-icon>tune</mat-icon>
              <h3>No variant options found</h3>
              <p>
                {{
                  searchQuery
                    ? "No options match your search criteria."
                    : "Create your first variant option to get started."
                }}
              </p>
              <button
                mat-raised-button
                color="primary"
                (click)="showCreateOptionDialog()"
              >
                <mat-icon>add</mat-icon>
                Create Option
              </button>
            </mat-card-content>
          </mat-card>
        </div>
      </div>

      <!-- Pagination -->
      <mat-paginator
        *ngIf="!loading && totalCount > pageSize"
        [length]="totalCount"
        [pageSize]="pageSize"
        [pageSizeOptions]="[10, 20, 50]"
        [pageIndex]="currentPage"
        (page)="onPageChange($event)"
        showFirstLastButtons
      >
      </mat-paginator>
    </div>
  `,
  styles: [
    `
      .variant-options-container {
        padding: 20px;
        max-width: 1200px;
        margin: 0 auto;
      }

      .page-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 24px;
        gap: 20px;
      }

      .header-content h1 {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 0 0 8px 0;
      }

      .header-content p {
        margin: 0;
        color: #666;
      }

      .filters-card {
        margin-bottom: 24px;
      }

      .filters-row {
        display: flex;
        gap: 16px;
        align-items: center;
        flex-wrap: wrap;
      }

      .search-field {
        flex: 1;
        min-width: 250px;
      }

      .loading-container {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 200px;
      }

      .options-cards {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
        gap: 20px;
        margin-bottom: 24px;
      }

      .option-card {
        transition: all 0.3s ease;
      }

      .option-card.expanded {
        grid-column: 1 / -1;
      }

      .option-card mat-card-header {
        position: relative;
      }

      .card-actions {
        position: absolute;
        top: 8px;
        right: 8px;
        display: flex;
        gap: 4px;
      }

      .option-info {
        margin-bottom: 16px;
      }

      .description {
        font-style: italic;
        color: #666;
        margin-bottom: 8px;
      }

      .option-meta {
        font-size: 12px;
        color: #999;
      }

      .values-section {
        margin-top: 16px;
      }

      .values-section h4 {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 16px 0 12px 0;
      }

      .values-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
        gap: 12px;
        margin: 16px 0;
      }

      .value-item {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }

      .value-details {
        display: flex;
        gap: 12px;
        font-size: 11px;
        color: #666;
      }

      .order,
      .color-code {
        background: #f5f5f5;
        padding: 2px 6px;
        border-radius: 3px;
      }

      .no-values {
        text-align: center;
        padding: 24px;
        color: #666;
      }

      .no-values mat-icon {
        font-size: 32px;
        height: 32px;
        width: 32px;
        margin-bottom: 8px;
        opacity: 0.5;
      }

      .empty-state {
        grid-column: 1 / -1;
        display: flex;
        justify-content: center;
        margin-top: 40px;
      }

      .empty-state mat-card {
        text-align: center;
        padding: 40px;
        max-width: 400px;
      }

      .empty-state mat-icon {
        font-size: 64px;
        height: 64px;
        width: 64px;
        color: #ccc;
        margin-bottom: 16px;
      }

      .divider {
        height: 1px;
        background-color: #e0e0e0;
        margin: 16px 0;
      }

      @media (max-width: 768px) {
        .page-header {
          flex-direction: column;
          align-items: stretch;
        }

        .options-cards {
          grid-template-columns: 1fr;
        }

        .values-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class VariantOptionsComponent implements OnInit {
  options: VariantOption[] = [];
  loading = true;
  searchQuery = "";
  expandedOptionId: string | null = null;

  // Pagination
  currentPage = 0;
  pageSize = 20;
  totalCount = 0;

  constructor(
    private variantOptionService: VariantOptionService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadOptions();
  }

  loadOptions() {
    this.loading = true;

    this.variantOptionService
      .getAll(
        this.currentPage + 1,
        this.pageSize,
        this.searchQuery || undefined,
        true
      )
      .subscribe({
        next: (response) => {
          this.options = response.data || [];
          this.totalCount = response.pagination?.total || 0;
          this.loading = false;
        },
        error: (error: any) => {
          console.error("Error loading variant options:", error);
          this.loading = false;
        },
      });
  }

  onSearchChange() {
    this.currentPage = 0;
    this.loadOptions();
  }

  onPageChange(event: PageEvent) {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadOptions();
  }

  toggleOptionExpansion(optionId: string) {
    this.expandedOptionId =
      this.expandedOptionId === optionId ? null : optionId;
  }

  showCreateOptionDialog() {
    // For now, just show a simple prompt
    const name = prompt("Enter option name (e.g., Color, Size):");
    if (name) {
      const description = prompt("Enter description (optional):");
      this.createOption({ name, description: description || undefined });
    }
  }

  showAddValueDialog(option: VariantOption) {
    const value = prompt(`Add value for ${option.name}:`);
    if (value) {
      const colorCode = prompt("Color code (optional, e.g., #FF0000):");
      const displayOrder = prompt("Display order (optional number):");

      this.createValue(option.id, {
        value,
        colorCode: colorCode || undefined,
        displayOrder: displayOrder ? parseInt(displayOrder) : undefined,
      });
    }
  }

  createOption(data: CreateVariantOptionDto) {
    this.variantOptionService.create(data).subscribe({
      next: () => {
        this.snackBar.open("Option created successfully", "Close", {
          duration: 3000,
        });
        this.loadOptions();
      },
      error: (error: any) => {
        console.error("Error creating option:", error);
        this.snackBar.open("Error creating option", "Close", {
          duration: 3000,
        });
      },
    });
  }

  createValue(optionId: string, data: CreateVariantOptionValueDto) {
    this.variantOptionService.createValue(optionId, data).subscribe({
      next: () => {
        this.snackBar.open("Value added successfully", "Close", {
          duration: 3000,
        });
        this.loadOptions();
      },
      error: (error: any) => {
        console.error("Error creating value:", error);
        this.snackBar.open("Error adding value", "Close", { duration: 3000 });
      },
    });
  }

  editOption(option: VariantOption) {
    const newName = prompt("Edit option name:", option.name);
    if (newName && newName !== option.name) {
      const newDescription = prompt(
        "Edit description:",
        option.description || ""
      );
      this.variantOptionService
        .update(option.id, {
          name: newName,
          description: newDescription || undefined,
        })
        .subscribe({
          next: () => {
            this.snackBar.open("Option updated successfully", "Close", {
              duration: 3000,
            });
            this.loadOptions();
          },
          error: (error: any) => {
            console.error("Error updating option:", error);
            this.snackBar.open("Error updating option", "Close", {
              duration: 3000,
            });
          },
        });
    }
  }

  deleteOption(option: VariantOption) {
    if (
      confirm(
        `Are you sure you want to delete the option "${option.name}"? This will also delete all its values.`
      )
    ) {
      this.variantOptionService.delete(option.id).subscribe({
        next: () => {
          this.snackBar.open("Option deleted successfully", "Close", {
            duration: 3000,
          });
          this.loadOptions();
        },
        error: (error: any) => {
          console.error("Error deleting option:", error);
          this.snackBar.open("Error deleting option", "Close", {
            duration: 3000,
          });
        },
      });
    }
  }

  deleteValue(optionId: string, valueId: string) {
    if (confirm("Are you sure you want to delete this value?")) {
      this.variantOptionService.deleteValue(optionId, valueId).subscribe({
        next: () => {
          this.snackBar.open("Value deleted successfully", "Close", {
            duration: 3000,
          });
          this.loadOptions();
        },
        error: (error: any) => {
          console.error("Error deleting value:", error);
          this.snackBar.open("Error deleting value", "Close", {
            duration: 3000,
          });
        },
      });
    }
  }

  getContrastColor(colorCode: string | undefined): string {
    if (!colorCode) return "#000000";

    // Remove # if present
    const hex = colorCode.replace("#", "");

    // Convert to RGB
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);

    // Calculate brightness
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;

    return brightness > 128 ? "#000000" : "#ffffff";
  }
}
