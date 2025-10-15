import { Component, Inject, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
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
import { MatAutocompleteModule } from "@angular/material/autocomplete";
import {
  ProductVariant,
  ProductMaster,
  VariantOption,
  CreateProductVariantDto,
  UpdateProductVariantDto,
} from "../../models/types";
import { ProductMasterService } from "../../services/product-master.service";
import { VariantOptionService } from "../../services/variant-option.service";

export interface VariantDialogData {
  variant?: ProductVariant;
  mode: "create" | "edit";
  productMasterId?: string;
}

@Component({
  selector: "app-variant-dialog",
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
    MatAutocompleteModule,
  ],
  template: `
    <div class="variant-dialog">
      <h2 mat-dialog-title>
        <mat-icon>{{ data.mode === "create" ? "add" : "edit" }}</mat-icon>
        {{ data.mode === "create" ? "Add New Variant" : "Edit Variant" }}
      </h2>

      <mat-dialog-content>
        <form [formGroup]="variantForm" class="variant-form">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>SKU *</mat-label>
            <input
              matInput
              formControlName="sku"
              placeholder="Enter unique SKU"
              required
            />
            <mat-error *ngIf="variantForm.get('sku')?.hasError('required')">
              SKU is required
            </mat-error>
          </mat-form-field>

          <mat-form-field
            appearance="outline"
            class="full-width"
            *ngIf="data.mode === 'create'"
          >
            <mat-label>Product Master *</mat-label>
            <mat-select formControlName="productMasterId" required>
              <mat-option
                *ngFor="let product of productMasters"
                [value]="product.id"
              >
                {{ product.name }}
              </mat-option>
            </mat-select>
            <mat-error
              *ngIf="variantForm.get('productMasterId')?.hasError('required')"
            >
              Product Master is required
            </mat-error>
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="outline" class="half-width">
              <mat-label>Price *</mat-label>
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
              <mat-error *ngIf="variantForm.get('price')?.hasError('required')">
                Price is required
              </mat-error>
              <mat-error *ngIf="variantForm.get('price')?.hasError('min')">
                Price must be positive
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="half-width">
              <mat-label>Stock *</mat-label>
              <input
                matInput
                type="number"
                min="0"
                formControlName="stock"
                placeholder="0"
                required
              />
              <mat-error *ngIf="variantForm.get('stock')?.hasError('required')">
                Stock is required
              </mat-error>
              <mat-error *ngIf="variantForm.get('stock')?.hasError('min')">
                Stock cannot be negative
              </mat-error>
            </mat-form-field>
          </div>

          <div class="variant-options-section" *ngIf="data.mode === 'create'">
            <h4>Variant Options</h4>
            <p class="help-text">
              Select the option values that define this variant (e.g., Red,
              Large, Cotton)
            </p>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Variant Option Values</mat-label>
              <mat-select formControlName="variantOptions" multiple>
                <mat-optgroup
                  *ngFor="let option of variantOptions"
                  [label]="option.name"
                >
                  <mat-option
                    *ngFor="let value of option.values"
                    [value]="value.id"
                  >
                    {{ value.value }}
                    <span
                      *ngIf="value.colorCode"
                      class="color-indicator"
                      [style.background-color]="value.colorCode"
                    ></span>
                  </mat-option>
                </mat-optgroup>
              </mat-select>
              <mat-hint>Choose the specific values for this variant</mat-hint>
            </mat-form-field>

            <div
              class="selected-options"
              *ngIf="selectedOptionsDisplay.length > 0"
            >
              <h5>Selected Options:</h5>
              <mat-chip-set>
                <mat-chip *ngFor="let option of selectedOptionsDisplay">
                  {{ option.optionName }}: {{ option.valueName }}
                  <mat-icon
                    matChipRemove
                    (click)="removeVariantOption(option.valueId)"
                    >cancel</mat-icon
                  >
                </mat-chip>
              </mat-chip-set>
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
          [disabled]="variantForm.invalid || saving"
        >
          <mat-spinner *ngIf="saving" diameter="20"></mat-spinner>
          <mat-icon *ngIf="!saving">save</mat-icon>
          {{
            saving
              ? "Saving..."
              : data.mode === "create"
              ? "Create Variant"
              : "Update Variant"
          }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [
    `
      .variant-dialog {
        min-width: 600px;
        max-width: 800px;
        max-height: 90vh;
        overflow-y: auto;
      }

      .variant-form {
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding: 16px 0;
      }

      .form-row {
        display: flex;
        gap: 16px;
      }

      .full-width {
        width: 100%;
      }

      .half-width {
        flex: 1;
      }

      h2[mat-dialog-title] {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 0;
      }

      .variant-options-section {
        border-top: 1px solid #e0e0e0;
        padding-top: 16px;
        margin-top: 8px;
      }

      .variant-options-section h4 {
        margin: 0 0 8px 0;
        color: #333;
      }

      .help-text {
        margin: 0 0 16px 0;
        font-size: 14px;
        color: #666;
      }

      .selected-options {
        margin-top: 16px;
      }

      .selected-options h5 {
        margin: 0 0 8px 0;
        font-size: 14px;
        color: #333;
      }

      .color-indicator {
        display: inline-block;
        width: 12px;
        height: 12px;
        border-radius: 50%;
        margin-left: 8px;
        border: 1px solid #ddd;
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

      @media (max-width: 600px) {
        .variant-dialog {
          min-width: unset;
          width: 95vw;
        }

        .form-row {
          flex-direction: column;
        }
      }
    `,
  ],
})
export class VariantDialogComponent implements OnInit {
  variantForm: FormGroup;
  saving = false;
  productMasters: ProductMaster[] = [];
  variantOptions: VariantOption[] = [];
  selectedOptionsDisplay: Array<{
    valueId: string;
    optionName: string;
    valueName: string;
  }> = [];

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<VariantDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: VariantDialogData,
    private productMasterService: ProductMasterService,
    private variantOptionService: VariantOptionService
  ) {
    this.variantForm = this.fb.group({
      sku: ["", Validators.required],
      productMasterId: [
        "",
        this.data.mode === "create" ? Validators.required : [],
      ],
      price: [0, [Validators.required, Validators.min(0)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      variantOptions: [[], this.data.mode === "create" ? [] : []],
    });
  }

  ngOnInit() {
    this.loadData();

    if (this.data.mode === "edit" && this.data.variant) {
      this.variantForm.patchValue({
        sku: this.data.variant.sku,
        price: this.data.variant.price,
        stock: this.data.variant.stock,
      });
    }

    // Pre-select product master if provided (when creating variant from product detail page)
    if (this.data.mode === "create" && this.data.productMasterId) {
      this.variantForm.patchValue({
        productMasterId: this.data.productMasterId,
      });
    }

    // Watch for changes in variant options selection
    this.variantForm
      .get("variantOptions")
      ?.valueChanges.subscribe((selectedIds: string[]) => {
        this.updateSelectedOptionsDisplay(selectedIds);
      });
  }

  loadData() {
    // Load product masters for create mode
    if (this.data.mode === "create") {
      this.productMasterService.getAll(1, 100).subscribe({
        next: (response) => {
          this.productMasters = response.data || [];
        },
        error: (error) => {
          console.error("Error loading product masters:", error);
        },
      });

      // Load variant options
      this.variantOptionService.getAll(1, 100, undefined, true).subscribe({
        next: (response) => {
          this.variantOptions = response.data || [];
        },
        error: (error) => {
          console.error("Error loading variant options:", error);
        },
      });
    }
  }

  updateSelectedOptionsDisplay(selectedIds: string[]) {
    this.selectedOptionsDisplay = [];

    for (const valueId of selectedIds) {
      for (const option of this.variantOptions) {
        const value = option.values?.find((v) => v.id === valueId);
        if (value) {
          this.selectedOptionsDisplay.push({
            valueId: valueId,
            optionName: option.name,
            valueName: value.value,
          });
          break;
        }
      }
    }
  }

  removeVariantOption(valueId: string) {
    const currentOptions = this.variantForm.get("variantOptions")?.value || [];
    const newOptions = currentOptions.filter((id: string) => id !== valueId);
    this.variantForm.get("variantOptions")?.setValue(newOptions);
  }

  onCancel() {
    this.dialogRef.close();
  }

  onSave() {
    if (this.variantForm.valid) {
      this.saving = true;
      const formValue = this.variantForm.value;

      const variantData = {
        sku: formValue.sku,
        price: parseFloat(formValue.price),
        stock: parseInt(formValue.stock),
        ...(this.data.mode === "create" && {
          productMasterId: formValue.productMasterId,
          variantOptions: formValue.variantOptions || [],
        }),
      };

      this.dialogRef.close({
        action: this.data.mode,
        data: variantData,
      });
    }
  }
}
