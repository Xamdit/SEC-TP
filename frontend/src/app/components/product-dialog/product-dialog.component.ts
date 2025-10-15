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
import { MatIconModule } from "@angular/material/icon";
import { MatProgressSpinnerModule } from "@angular/material/progress-spinner";
import {
  ProductMaster,
  CreateProductMasterDto,
  UpdateProductMasterDto,
} from "../../models/types";

export interface ProductDialogData {
  product?: ProductMaster;
  mode: "create" | "edit";
}

@Component({
  selector: "app-product-dialog",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <div class="product-dialog">
      <h2 mat-dialog-title>
        <mat-icon>{{ data.mode === "create" ? "add" : "edit" }}</mat-icon>
        {{ data.mode === "create" ? "Add New Product" : "Edit Product" }}
      </h2>

      <mat-dialog-content>
        <form [formGroup]="productForm" class="product-form">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Product Name *</mat-label>
            <input
              matInput
              formControlName="name"
              placeholder="Enter product name"
              required
            />
            <mat-error *ngIf="productForm.get('name')?.hasError('required')">
              Product name is required
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Description</mat-label>
            <textarea
              matInput
              formControlName="description"
              placeholder="Enter product description"
              rows="3"
            ></textarea>
          </mat-form-field>

          <div class="form-row">
            <mat-form-field appearance="outline" class="half-width">
              <mat-label>Category</mat-label>
              <input
                matInput
                formControlName="category"
                placeholder="e.g., Electronics, Clothing"
              />
            </mat-form-field>

            <mat-form-field appearance="outline" class="half-width">
              <mat-label>Brand</mat-label>
              <input
                matInput
                formControlName="brand"
                placeholder="e.g., Apple, Nike"
              />
            </mat-form-field>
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
          [disabled]="productForm.invalid || saving"
        >
          <mat-spinner *ngIf="saving" diameter="20"></mat-spinner>
          <mat-icon *ngIf="!saving">save</mat-icon>
          {{
            saving
              ? "Saving..."
              : data.mode === "create"
              ? "Create Product"
              : "Update Product"
          }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [
    `
      .product-dialog {
        min-width: 500px;
        max-width: 600px;
      }

      .product-form {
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
        .product-dialog {
          min-width: unset;
          width: 90vw;
        }

        .form-row {
          flex-direction: column;
        }
      }
    `,
  ],
})
export class ProductDialogComponent implements OnInit {
  productForm: FormGroup;
  saving = false;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<ProductDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ProductDialogData
  ) {
    this.productForm = this.fb.group({
      name: ["", Validators.required],
      description: [""],
      category: [""],
      brand: [""],
    });
  }

  ngOnInit() {
    if (this.data.mode === "edit" && this.data.product) {
      this.productForm.patchValue({
        name: this.data.product.name,
        description: this.data.product.description || "",
        category: this.data.product.category || "",
        brand: this.data.product.brand || "",
      });
    }
  }

  onCancel() {
    this.dialogRef.close();
  }

  onSave() {
    if (this.productForm.valid) {
      this.saving = true;
      const formValue = this.productForm.value;

      // Remove empty strings and convert to undefined
      const productData = {
        name: formValue.name,
        description: formValue.description || undefined,
        category: formValue.category || undefined,
        brand: formValue.brand || undefined,
      };

      this.dialogRef.close({
        action: this.data.mode,
        data: productData,
      });
    }
  }
}
