import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterOutlet, RouterModule } from "@angular/router";
import { MatToolbarModule } from "@angular/material/toolbar";
import { MatButtonModule } from "@angular/material/button";
import { MatIconModule } from "@angular/material/icon";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <mat-toolbar color="primary">
      <mat-toolbar-row>
        <span>Product Variant & Bundle Management</span>
        <span class="spacer"></span>
        <button mat-button routerLink="/products">
          <mat-icon>inventory</mat-icon>
          Products
        </button>
        <button mat-button routerLink="/variants">
          <mat-icon>tune</mat-icon>
          Variants
        </button>
        <button mat-button routerLink="/bundles">
          <mat-icon>card_giftcard</mat-icon>
          Bundles
        </button>
        <button mat-button routerLink="/variant-options">
          <mat-icon>settings</mat-icon>
          Options
        </button>
      </mat-toolbar-row>
    </mat-toolbar>

    <div class="container">
      <router-outlet></router-outlet>
    </div>
  `,
  styles: [
    `
      .spacer {
        flex: 1 1 auto;
      }

      .container {
        max-width: 1200px;
        margin: 0 auto;
        padding: 20px;
      }

      mat-toolbar button {
        margin-left: 8px;
      }
    `,
  ],
})
export class AppComponent {
  title = "Product Variant & Bundle Management";
}
