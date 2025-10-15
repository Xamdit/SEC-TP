import { Component, Inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from "@angular/material/dialog";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: "danger" | "warning" | "info";
}

@Component({
  selector: "app-confirm-dialog",
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="confirm-dialog">
      <h2 mat-dialog-title>
        <mat-icon [class]="'icon-' + (data.type || 'info')">
          {{ getIcon() }}
        </mat-icon>
        {{ data.title }}
      </h2>

      <mat-dialog-content>
        <p>{{ data.message }}</p>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">
          <mat-icon>close</mat-icon>
          {{ data.cancelText || "Cancel" }}
        </button>
        <button
          mat-raised-button
          [color]="data.type === 'danger' ? 'warn' : 'primary'"
          (click)="onConfirm()"
        >
          <mat-icon>{{ getConfirmIcon() }}</mat-icon>
          {{ data.confirmText || "Confirm" }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [
    `
      .confirm-dialog {
        min-width: 350px;
        max-width: 500px;
      }

      h2[mat-dialog-title] {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 0;
      }

      .icon-danger {
        color: #f44336;
      }

      .icon-warning {
        color: #ff9800;
      }

      .icon-info {
        color: #2196f3;
      }

      mat-dialog-content {
        padding: 16px 0;
      }

      mat-dialog-content p {
        margin: 0;
        line-height: 1.5;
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
        .confirm-dialog {
          min-width: unset;
          width: 90vw;
        }
      }
    `,
  ],
})
export class ConfirmDialogComponent {
  constructor(
    private dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {}

  getIcon(): string {
    switch (this.data.type) {
      case "danger":
        return "warning";
      case "warning":
        return "info";
      default:
        return "help_outline";
    }
  }

  getConfirmIcon(): string {
    switch (this.data.type) {
      case "danger":
        return "delete";
      case "warning":
        return "check";
      default:
        return "check";
    }
  }

  onCancel() {
    this.dialogRef.close(false);
  }

  onConfirm() {
    this.dialogRef.close(true);
  }
}
