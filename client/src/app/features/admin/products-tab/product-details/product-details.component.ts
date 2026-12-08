import { CatalogTextPipe } from '../../../../shared/pipes/catalog-text-pipe';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { CurrencyPipe } from '../../../../shared/pipes/currency.pipe';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { TranslatePipe } from '@ngx-translate/core';
import { Product } from '../../../../shared/models/product';
import { ShopService } from '../../../../core/services/shop.service';
import { SnackbarService } from '../../../../core/services/snackbar.service';
import { ReportingService } from '../../../../core/services/reporting.service';
import { DeleteProductDialogComponent } from '../product-delete/product-delete-dialog.component';
import { ProductPrintModelComponent } from '../../../../shared/components/product-print-model/product-print-model.component';

@Component({
  selector: 'app-admin-product-details',
  standalone: true,
  imports: [CatalogTextPipe,
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatChipsModule,
    MatDialogModule,
    TranslatePipe,
    CurrencyPipe,
    ProductPrintModelComponent
  ],
  templateUrl: './product-details.component.html'
})
export class AdminProductDetailsComponent implements OnInit {
  product: Product | null = null;
  loading = true;
  imageError = false;

  private dialog = inject(MatDialog);
  private snackbar = inject(SnackbarService);
  private reportingService = inject(ReportingService);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private shopService: ShopService
  ) {}

  ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    const id = idParam ? Number(idParam) : NaN;
    if (!idParam || Number.isNaN(id) || id <= 0) {
      this.goBack();
      return;
    }

    this.loadProduct(id);
  }

  loadProduct(id: number) {
    this.shopService.getProduct(id).subscribe({
      next: (product) => {
        this.product = product;
        this.loading = false;
        this.imageError = false;
      },
      error: (error) => {
        console.error('Error loading product:', error);
        this.snackbar.errorFrom(error, 'ERROR_MESSAGES.FAILED_LOAD_PRODUCT');
        this.loading = false;
      }
    });
  }

  onImageError() {
    this.imageError = true;
  }

  goBack() {
    this.router.navigate(['/admin/catalog']);
  }

  editProduct() {
    if (this.product) {
      this.router.navigate(['/admin/catalog', this.product.id, 'edit']);
    }
  }

  downloadProductSheet() {
    if (this.product) {
      this.reportingService.downloadProductSheet(this.product.id);
    }
  }

  deleteProduct() {
    if (!this.product) return;

    const dialogRef = this.dialog.open(DeleteProductDialogComponent, {
      width: '380px',
      data: this.product
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (!confirmed) return;
      this.shopService.deleteProduct(this.product!.id).subscribe({
        next: () => {
          this.router.navigate(['/admin/catalog']);
        },
        error: (error) => {
          console.error('Error deleting product:', error);
          this.snackbar.errorFrom(error, 'UI.FAILED_TO_DELETE_PRODUCT');
        }
      });
    });
  }
}
