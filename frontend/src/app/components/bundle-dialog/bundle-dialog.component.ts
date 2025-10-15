import { Component, Inject, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  FormArray,
} from "@angular/forms";
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from "@angular/material/dialog";
import { MatButtonModule } from "@angular/material/button";
import { MatInputModule } from "@angular/material/input";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatSelectModule } from "@angular/material/select";
import { MatIconModule } from "@angular/material/icon";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import { MatChipsModule } from "@angular/material/chips";
import { MatCardModule } from "@angular/material/card";
import { MatDividerModule } from "@angular/material/divider";
import {
  ProductBundle,
  ProductMaster,
  ProductVariant,
  CreateProductBundleDto,
  UpdateProductBundleDto,
} from "../../models/types";
import { ProductMasterService } from "../../services/product-master.service";
import { ProductVariantService } from "../../services/product-variant.service";

export interface BundleDialogData {
  bundle?: ProductBundle;
  mode: "create" | "edit";
}

@Component({
  selector: "app-bundle-dialog",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatCardModule,
    MatDividerModule,
  ],
  template: `
    <div class="bundle-dialog">
      <h2 mat-dialog-title>
        <mat-icon>{{ data.mode === "create" ? "add" : "edit" }}</mat-icon>
        {{ data.mode === "create" ? "Create New Bundle" : "Edit Bundle" }}
      </h2>

      <mat-dialog-content>
        <form [formGroup]="bundleForm" class="bundle-form">
          <!-- Basic Information -->
          <div class="basic-info-section">
            <h4>Basic Information</h4>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Bundle Name *</mat-label>
              <input
                matInput
                formControlName="name"
                placeholder="Enter bundle name"
                required
              />
              <mat-error *ngIf="bundleForm.get('name')?.hasError('required')">
                Bundle name is required
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Description</mat-label>
              <textarea
                matInput
                formControlName="description"
                placeholder="Enter bundle description"
                rows="3"
              ></textarea>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Bundle Price *</mat-label>
              <input
                matInput
                type="number"
                step="0.01"
                min="0"
                formControlName="price"
                placeholder="0.00"
                required
              />
              <span matPrefix>$&nbsp;</span>
              <mat-error *ngIf="bundleForm.get('price')?.hasError('required')">
                Price is required
              </mat-error>
              <mat-error *ngIf="bundleForm.get('price')?.hasError('min')">
                Price must be positive
              </mat-error>
            </mat-form-field>
          </div>

          <mat-divider></mat-divider>

          <!-- Bundle Items -->
          <div class="items-section">
            <div class="section-header">
              <h4>Bundle Items</h4>
              <button
                type="button"
                mat-button
                color="primary"
                (click)="addItem()"
              >
                <mat-icon>add</mat-icon>
                Add Item
              </button>
            </div>

            <div formArrayName="items" class="items-list">
              <mat-card
                *ngFor="let item of bundleItems.controls; let i = index"
                [formGroupName]="i"
                class="item-card"
              >
                <mat-card-header>
                  <mat-card-title>Item {{ i + 1 }}</mat-card-title>
                  <button
                    type="button"
                    mat-icon-button
                    color="warn"
                    (click)="removeItem(i)"
                  >
                    <mat-icon>delete</mat-icon>
                  </button>
                </mat-card-header>

                <mat-card-content>
                  <div class="item-form">
                    <mat-form-field
                      appearance="outline"
                      class="item-type-field"
                    >
                      <mat-label>Item Type</mat-label>
                      <mat-select
                        formControlName="itemType"
                        (selectionChange)="onItemTypeChange(i, $event.value)"
                      >
                        <mat-option value="product">Product Master</mat-option>
                        <mat-option value="variant">Product Variant</mat-option>
                      </mat-select>
                    </mat-form-field>

                    <mat-form-field
                      appearance="outline"
                      class="item-select-field"
                      *ngIf="item.get('itemType')?.value === 'product'"
                    >
                      <mat-label>Product Master</mat-label>
                      <mat-select formControlName="productMasterId">
                        <mat-option
                          *ngFor="let product of productMasters"
                          [value]="product.id"
                        >
                          {{ product.name }}
                        </mat-option>
                      </mat-select>
                    </mat-form-field>

                    <mat-form-field
                      appearance="outline"
                      class="item-select-field"
                      *ngIf="item.get('itemType')?.value === 'variant'"
                    >
                      <mat-label>Product Variant</mat-label>
                      <mat-select formControlName="productVariantId">
                        <mat-option
                          *ngFor="let variant of productVariants"
                          [value]="variant.id"
                        >
                          {{ variant.sku }} - {{ variant.productMaster?.name }}
                        </mat-option>
                      </mat-select>
                    </mat-form-field>

                    <mat-form-field appearance="outline" class="quantity-field">
                      <mat-label>Quantity</mat-label>
                      <input
                        matInput
                        type="number"
                        min="1"
                        formControlName="quantity"
                        placeholder="1"
                      />
                    </mat-form-field>
                  </div>
                </mat-card-content>
              </mat-card>

              <div *ngIf="bundleItems.length === 0" class="no-items">
                <mat-icon>inventory</mat-icon>
                <p>No items added yet. Click "Add Item" to get started.</p>
              </div>
            </div>
          </div>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">
          <mat-icon>close</mat-icon>
          Cancel
        </button>
        <button
          mat-raised-button
          color="primary"
          (click)="onSave()"
          [disabled]="bundleForm.invalid || saving || bundleItems.length === 0"
        >
          <mat-spinner *ngIf="saving" diameter="20"></mat-spinner>
          <mat-icon *ngIf="!saving">save</mat-icon>
          {{
            saving
              ? "Saving..."
              : data.mode === "create"
              ? "Create Bundle"
              : "Update Bundle"
          }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [
    `
      .bundle-dialog {
        min-width: 700px;
        max-width: 900px;
        max-height: 90vh;
        overflow-y: auto;
      }

      .bundle-form {
        display: flex;
        flex-direction: column;
        gap: 24px;
        padding: 16px 0;
      }

      .basic-info-section {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .items-section {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .section-header h4 {
        margin: 0;
        color: #333;
      }

      .full-width {
        width: 100%;
      }

      h2[mat-dialog-title] {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 0;
      }

      h4 {
        margin: 0 0 16px 0;
        color: #333;
      }

      .items-list {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .item-card {
        border: 1px solid #e0e0e0;
      }

      .item-card mat-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-bottom: 8px;
      }

      .item-form {
        display: grid;
        grid-template-columns: 150px 1fr 100px;
        gap: 16px;
        align-items: start;
      }

      .no-items {
        text-align: center;
        padding: 40px;
        color: #666;
        border: 2px dashed #e0e0e0;
        border-radius: 8px;
      }

      .no-items mat-icon {
        font-size: 48px;
        height: 48px;
        width: 48px;
        margin-bottom: 16px;
        opacity: 0.5;
      }

      mat-dialog-actions {
        padding: 16px 0;
        gap: 8px;
      }

      mat-dialog-actions button {
        display: flex;
        align-items: center;
        gap: 8px;
      }

      @media (max-width: 800px) {
        .bundle-dialog {
          min-width: unset;
          width: 95vw;
        }

        .item-form {
          grid-template-columns: 1fr;
          gap: 12px;
        }
      }
    `,
  ],
})
export class BundleDialogComponent implements OnInit {
  bundleForm: FormGroup;
  saving = false;
  productMasters: ProductMaster[] = [];
  productVariants: ProductVariant[] = [];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<BundleDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: BundleDialogData,
    private productMasterService: ProductMasterService,
    private productVariantService: ProductVariantService
  ) {
    this.bundleForm = this.fb.group({
      name: ["", Validators.required],
      description: [""],
      price: [0, [Validators.required, Validators.min(0)]],
      items: this.fb.array([]),
    });
  }

  get bundleItems() {
    return this.bundleForm.get("items") as FormArray;
  }

  ngOnInit() {
    this.loadData();

    if (this.data.mode === "edit" && this.data.bundle) {
      this.bundleForm.patchValue({
        name: this.data.bundle.name,
        description: this.data.bundle.description || "",
        price: this.data.bundle.price,
      });

      // Load existing items
      if (this.data.bundle.items) {
        this.data.bundle.items.forEach((item) => {
          this.addItem(item);
        });
      }
    }
  }

  loadData() {
    // Load product masters
    this.productMasterService.getAll(1, 200).subscribe({
      next: (response) => {
        this.productMasters = response.data || [];
      },
      error: (error) => {
        console.error("Error loading product masters:", error);
      },
    });

    // Load product variants
    this.productVariantService.getAll(1, 200).subscribe({
      next: (response) => {
        this.productVariants = response.data || [];
      },
      error: (error) => {
        console.error("Error loading product variants:", error);
      },
    });
  }

  addItem(existingItem?: any) {
    const itemGroup = this.fb.group({
      itemType: [
        existingItem
          ? existingItem.productMasterId
            ? "product"
            : "variant"
          : "product",
      ],
      productMasterId: [existingItem?.productMasterId || ""],
      productVariantId: [existingItem?.productVariantId || ""],
      quantity: [existingItem?.quantity || 1, [Validators.min(1)]],
    });

    this.bundleItems.push(itemGroup);
  }

  removeItem(index: number) {
    this.bundleItems.removeAt(index);
  }

  onItemTypeChange(index: number, type: string) {
    const itemGroup = this.bundleItems.at(index);

    // Clear the other selection when type changes
    if (type === "product") {
      itemGroup.get("productVariantId")?.setValue("");
    } else {
      itemGroup.get("productMasterId")?.setValue("");
    }
  }

  onCancel() {
    this.dialogRef.close();
  }

  onSave() {
    if (this.bundleForm.valid && this.bundleItems.length > 0) {
      this.saving = true;
      const formValue = this.bundleForm.value;

      const bundleData = {
        name: formValue.name,
        description: formValue.description || undefined,
        price: parseFloat(formValue.price),
        items: formValue.items.map((item: any) => ({
          quantity: parseInt(item.quantity),
          ...(item.itemType === "product"
            ? { productMasterId: item.productMasterId }
            : { productVariantId: item.productVariantId }),
        })),
      };

      this.dialogRef.close({
        action: this.data.mode,
        data: bundleData,
      });
    }
  }
}
