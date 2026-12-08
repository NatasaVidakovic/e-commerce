import { BrandingService } from '../../../../core/services/branding.service';
import { Component, OnInit, OnDestroy, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';

import { AdminService } from '../../../../core/services/admin.service';
import { ShopService } from '../../../../core/services/shop.service';
import { environment } from '../../../../../environments/environment';
import { CurrencyService } from '../../../../core/services/currency.service';
import { Currency } from '../../../../shared/models/currency';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { UniversalReportComponent, ReportColumn, ReportData, SummaryMetric } from '../../../../shared/components/universal-report/universal-report.component';
import { DynamicFilterBarComponent } from '../../../../shared/components/dynamic-filter-bar/dynamic-filter-bar.component';
import { BaseDataViewModelRequest, BaseDataViewModelResponse, DynamicFilterDefinition, DynamicSortOption, FilterViewModel } from '../../../../shared/models/dynamic-filtering';
import { Order } from '../../../../shared/models/order';
import { Product } from '../../../../shared/models/product';
import { NOLI_CATALOG_KEYS } from '../../../../shared/pipes/catalog-text-pipe';
import { forkJoin } from 'rxjs';

export interface ActiveFilterChip {
  keys: string[];
  label: string;
}

@Component({
  selector: 'app-reports-tab',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    TranslatePipe,
    UniversalReportComponent,
    DynamicFilterBarComponent
  ],
  templateUrl: './reports-tab.component.html',
  styleUrl: './reports-tab.component.scss'
})
export class ReportsTabComponent implements OnInit, OnDestroy {
  readonly branding = inject(BrandingService);
  private translate = inject(TranslateService);
  @ViewChild(DynamicFilterBarComponent) filterBar?: DynamicFilterBarComponent;

  selectedReportType: string = '';
  selectedFormat: string = 'pdf';
  pdfGenerating = false;
  loading = false;
  filterBarVisible = false;
  currentFilterValues: Record<string, any> = {};

  // Report display data
  reportColumns: ReportColumn[] = [];
  reportData: ReportData[] = [];
  reportSummaryMetrics: SummaryMetric[] = [];

  // Dynamic filtering
  filterDefinitions: DynamicFilterDefinition[] = [];
  sortOptions: DynamicSortOption[] = [];
  currentFilters: FilterViewModel[][] = [];
  currentSort: DynamicSortOption | null = null;

  // Lookup data for filter options
  productTypes: string[] = [];
  productBrands: string[] = [];

  // Data storage
  orders: Order[] = [];
  products: Product[] = [];
  customers: any[] = [];
  financials: any[] = [];

  private destroy$ = new Subject<void>();
  currentCurrency: Currency | null = null;

  // Method to get currency for orders based on payment type
  private getOrderCurrency(order: Order): Currency {
    // If order has PayPal payment type, use USD
    if (order.paymentType?.toLowerCase().includes('paypal') || order.paymentType?.toLowerCase().includes('card')) {
      return {
        code: 'USD',
        symbol: '$',
        name: 'US Dollar',
        decimalPlaces: 2,
        symbolPosition: 'before',
        spaceBetween: false
      };
    }

    // For other payment types, use the order's currency if available, otherwise app currency
    if (order.currency) {
      const orderCurrency = this.currencyService.getCurrencyByCode(order.currency);
      return orderCurrency;
    }

    // Default to app currency
    return this.currentCurrency || this.currencyService.getCurrentCurrency();
  }

  // Method to format currency based on order payment
  private formatOrderCurrency(value: number, order: Order): string {
    const currency = this.getOrderCurrency(order);
    const formattedValue = value.toFixed(currency.decimalPlaces);

    if (currency.symbolPosition === 'before') {
      return currency.spaceBetween ? `${currency.symbol} ${formattedValue}` : `${currency.symbol}${formattedValue}`;
    } else {
      return currency.spaceBetween ? `${formattedValue} ${currency.symbol}` : `${formattedValue}${currency.symbol}`;
    }
  }

  constructor(
    private adminService: AdminService,
    private shopService: ShopService,
    private http: HttpClient,
    private currencyService: CurrencyService
  ) {}

  ngOnInit(): void {
    // Subscribe to currency changes
    this.currencyService.currentCurrency$.pipe(takeUntil(this.destroy$)).subscribe((currency: Currency | null) => {
      this.currentCurrency = currency;
      // Refresh report data when currency changes to update formatting
      if (this.selectedReportType) {
        this.setupReportData();
      }
    });

    forkJoin({
      types: this.shopService.fetchTypes(),
      brands: this.shopService.fetchBrands()
    }).subscribe({
      next: ({ types, brands }) => {
        this.productTypes = types;
        this.productBrands = brands;
      },
      error: () => {}
    });
    this.setupReportData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  get activeChips(): ActiveFilterChip[] {
    const chips: ActiveFilterChip[] = [];
    const vals = this.currentFilterValues;
    if (!vals || this.filterDefinitions.length === 0) return chips;

    const skipKeys = new Set<string>();

    for (const def of this.filterDefinitions) {
      if (def.controlType === 'dateRange') {
        const startKey = def.key + 'Start';
        const endKey = def.key + 'End';
        const startVal = vals[startKey];
        const endVal = vals[endKey];
        const hasStart = startVal !== '' && startVal !== null && startVal !== undefined;
        const hasEnd = endVal !== '' && endVal !== null && endVal !== undefined;
        if (hasStart || hasEnd) {
          const fmtDate = (v: any): string => {
            if (!v) return '';
            const d = v instanceof Date ? v : new Date(v);
            return isNaN(d.getTime()) ? String(v) : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
          };
          let label = this.translate.instant(def.label) + ': ';
          if (hasStart && hasEnd) label += `${fmtDate(startVal)} \u2013 ${fmtDate(endVal)}`;
          else if (hasStart) label += `${this.translate.instant('NOLI.FROM')} ${fmtDate(startVal)}`;
          else label += `${this.translate.instant('NOLI.UNTIL')} ${fmtDate(endVal)}`;
          chips.push({ keys: [startKey, endKey], label });
        }
        skipKeys.add(startKey);
        skipKeys.add(endKey);
      }
    }

    for (const def of this.filterDefinitions) {
      if (skipKeys.has(def.key) || def.controlType === 'dateRange') continue;
      const raw = vals[def.key];
      const isEmpty = raw === '' || raw === null || raw === undefined ||
        (Array.isArray(raw) && raw.length === 0);
      if (isEmpty) continue;
      const displayVal = Array.isArray(raw) ? raw.map(v => this.localizeValue(v, def.propertyName)).join(', ') : String(this.localizeValue(raw, def.propertyName));
      chips.push({ keys: [def.key], label: `${this.translate.instant(def.label)}: ${displayVal}` });
    }

    return chips;
  }

  get hasActiveFilters(): boolean {
    return this.activeChips.length > 0;
  }

  selectReportType(reportTypeId: string): void {
    this.selectedReportType = reportTypeId;
    this.currentFilters = [];
    this.currentSort = null;
    this.currentFilterValues = {};
    this.filterBarVisible = false;
    this.setupReportData();
    setTimeout(() => { this.filterBarVisible = true; }, 0);
  }

  private setupReportData(): void {
    // Setup dynamic filters FIRST (only when report type changes)
    this.setupDynamicFilters();

    switch (this.selectedReportType) {
      case 'orders':
        this.setupOrdersReport();
        break;
      case 'products':
        this.setupProductsReport();
        break;
      case 'customers':
        this.setupCustomersReport();
        break;
      case 'financial':
        this.setupFinancialReport();
        break;
      case 'inventory':
        this.setupInventoryReport();
        break;
      default:
        this.clearReportData();
    }
  }

  private setupDynamicFilters(): void {
    this.filterDefinitions = [];
    this.sortOptions = [];

    switch (this.selectedReportType) {
      case 'orders':
        this.filterDefinitions = [
          {
            key: 'orderDate',
            label: 'ADMIN.ORDER_DETAILS.ORDER_DATE',
            controlType: 'dateRange',
            propertyName: 'OrderDate',
            operationType: 'Equal',
            dataType: 'DateTime'
          },
          {
            key: 'status',
            label: 'ADMIN.COLUMNS.ORDER_STATUS',
            controlType: 'select',
            propertyName: 'Status',
            operationType: 'Equal',
            dataType: 'String',
            options: ['New', 'Confirmed', 'Preparing', 'ReadyToShip', 'Shipped', 'OutForDelivery', 'Delivered', 'Returned', 'Cancelled', 'OnHold', 'FraudReview', 'PaymentFailed', 'PaymentMismatch'],
            multiple: true
          },
          {
            key: 'customerEmail',
            label: 'UI.CUSTOMER_EMAIL',
            controlType: 'text',
            propertyName: 'BuyerEmail',
            operationType: 'Contains',
            dataType: 'String'
          }
        ];
        this.sortOptions = [
          { label: 'UI.ORDER_DATE_NEWEST', column: 'OrderDate', ascending: false, descending: true },
          { label: 'UI.ORDER_DATE_OLDEST', column: 'OrderDate', ascending: true, descending: false },
          { label: 'UI.TOTAL_HIGH_TO_LOW', column: 'Total', ascending: false, descending: true },
          { label: 'UI.TOTAL_LOW_TO_HIGH', column: 'Total', ascending: true, descending: false }
        ];
        break;

      case 'products':
        this.filterDefinitions = [
          {
            key: 'category',
            label: 'FILTERS.CATEGORY',
            controlType: 'select',
            propertyName: 'ProductType',
            firstLevel: 'Name',
            operationType: 'Equal',
            dataType: 'String',
            options: this.productTypes,
            multiple: true
          },
          {
            key: 'productName',
            label: 'ADMIN.PRODUCT_NAME',
            controlType: 'text',
            propertyName: 'Name',
            operationType: 'Contains',
            dataType: 'String'
          },
          {
            key: 'brand',
            label: 'COMMON.BRAND',
            controlType: 'select',
            propertyName: 'Brand',
            operationType: 'Equal',
            dataType: 'String',
            options: this.productBrands,
            multiple: true
          }
        ];
        this.sortOptions = [
          { label: 'UI.NAME_A_Z', column: 'Name', ascending: true, descending: false },
          { label: 'UI.NAME_Z_A', column: 'Name', ascending: false, descending: true },
          { label: 'UI.PRICE_HIGH_TO_LOW', column: 'Price', ascending: false, descending: true },
          { label: 'UI.PRICE_LOW_TO_HIGH', column: 'Price', ascending: true, descending: false },
          { label: 'UI.STOCK_LOW_TO_HIGH', column: 'QuantityInStock', ascending: true, descending: false }
        ];
        break;

      case 'customers':
        this.filterDefinitions = [
          {
            key: 'orderDate',
            label: 'ADMIN.ORDER_DETAILS.ORDER_DATE',
            controlType: 'dateRange',
            propertyName: 'OrderDate',
            operationType: 'Equal',
            dataType: 'DateTime'
          },
          {
            key: 'customerEmail',
            label: 'UI.CUSTOMER_EMAIL',
            controlType: 'text',
            propertyName: 'BuyerEmail',
            operationType: 'Contains',
            dataType: 'String'
          }
        ];
        this.sortOptions = [
          { label: 'UI.ORDER_DATE_NEWEST', column: 'OrderDate', ascending: false, descending: true },
          { label: 'UI.ORDER_DATE_OLDEST', column: 'OrderDate', ascending: true, descending: false },
          { label: 'UI.TOTAL_HIGH_TO_LOW', column: 'Total', ascending: false, descending: true },
          { label: 'UI.TOTAL_LOW_TO_HIGH', column: 'Total', ascending: true, descending: false }
        ];
        break;

      case 'financial':
        this.filterDefinitions = [
          {
            key: 'transactionDate',
            label: 'UI.TRANSACTION_DATE',
            controlType: 'dateRange',
            propertyName: 'OrderDate',
            operationType: 'Equal',
            dataType: 'DateTime'
          },
          {
            key: 'paymentMethod',
            label: 'CHECKOUT.PAYMENT_METHOD',
            controlType: 'select',
            propertyName: 'PaymentType',
            operationType: 'Equal',
            dataType: 'String',
            options: ['Stripe', 'CashOnDelivery', 'PayPal', 'BankTransfer'],
            multiple: true
          },
          {
            key: 'status',
            label: 'ADMIN.COLUMNS.ORDER_STATUS',
            controlType: 'select',
            propertyName: 'Status',
            operationType: 'Equal',
            dataType: 'String',
            options: ['New', 'Confirmed', 'Delivered', 'Cancelled', 'Returned'],
            multiple: true
          }
        ];
        this.sortOptions = [
          { label: 'UI.DATE_NEWEST', column: 'OrderDate', ascending: false, descending: true },
          { label: 'UI.DATE_OLDEST', column: 'OrderDate', ascending: true, descending: false },
          { label: 'UI.AMOUNT_HIGH_TO_LOW', column: 'Total', ascending: false, descending: true },
          { label: 'UI.AMOUNT_LOW_TO_HIGH', column: 'Total', ascending: true, descending: false }
        ];
        break;

      case 'inventory':
        this.filterDefinitions = [
          {
            key: 'category',
            label: 'FILTERS.CATEGORY',
            controlType: 'select',
            propertyName: 'ProductType',
            firstLevel: 'Name',
            operationType: 'Equal',
            dataType: 'String',
            options: this.productTypes,
            multiple: true
          },
          {
            key: 'productName',
            label: 'ADMIN.PRODUCT_NAME',
            controlType: 'text',
            propertyName: 'Name',
            operationType: 'Contains',
            dataType: 'String'
          },
          {
            key: 'brand',
            label: 'COMMON.BRAND',
            controlType: 'select',
            propertyName: 'Brand',
            operationType: 'Equal',
            dataType: 'String',
            options: this.productBrands,
            multiple: true
          },
          {
            key: 'minStock',
            label: 'UI.MIN_STOCK',
            controlType: 'number',
            propertyName: 'QuantityInStock',
            operationType: 'GreaterThanOrEqual',
            dataType: 'Int32'
          },
          {
            key: 'maxStock',
            label: 'UI.MAX_STOCK',
            controlType: 'number',
            propertyName: 'QuantityInStock',
            operationType: 'LessThanOrEqual',
            dataType: 'Int32'
          }
        ];
        this.sortOptions = [
          { label: 'UI.NAME_A_Z', column: 'Name', ascending: true, descending: false },
          { label: 'UI.NAME_Z_A', column: 'Name', ascending: false, descending: true },
          { label: 'UI.STOCK_LOW_TO_HIGH', column: 'QuantityInStock', ascending: true, descending: false },
          { label: 'UI.STOCK_HIGH_TO_LOW', column: 'QuantityInStock', ascending: false, descending: true }
        ];
        break;
    }
  }

  private setupOrdersReport(): void {
    this.reportColumns = [
      { key: 'id', label: 'ADMIN.ORDER_ID', type: 'text' },
      { key: 'buyerEmail', label: 'UI.CUSTOMER_EMAIL', type: 'text' },
      { key: 'status', label: 'COMMON.STATUS', type: 'text' },
      { key: 'total', label: 'COMMON.TOTAL', type: 'currency' },
      { key: 'orderDate', label: 'COMMON.DATE', type: 'date' }
    ];

    this.reportSummaryMetrics = [
      { key: 'totalOrders', label: 'ADMIN.TOTAL_ORDERS', value: '0', change: '+0%' },
      { key: 'pendingOrders', label: 'ADMIN.PENDING_ORDERS', value: '0', change: '+0' },
      { key: 'completedOrders', label: 'ADMIN.COMPLETED_ORDERS', value: '0', change: '+0%' }
    ];

    // Fetch real orders data
    this.fetchOrdersData();
  }

  private setupProductsReport(): void {
    this.reportColumns = [
      { key: 'id', label: 'PRODUCT.ID', type: 'text' },
      { key: 'name', label: 'ADMIN.PRODUCT_NAME', type: 'text' },
      { key: 'type', label: 'FILTERS.CATEGORY', type: 'text' },
      { key: 'quantityInStock', label: 'PRODUCT.STOCK', type: 'number' },
      { key: 'price', label: 'COMMON.PRICE', type: 'currency' },
      { key: 'brand', label: 'COMMON.BRAND', type: 'text' }
    ];

    this.reportSummaryMetrics = [
      { key: 'totalProducts', label: 'ADMIN.TOTAL_PRODUCTS', value: '0', change: '+0' },
      { key: 'lowStock', label: 'ADMIN.LOW_STOCK', value: '0', change: '0' },
      { key: 'totalValue', label: 'ADMIN.TOTAL_VALUE', value: this.currencyService.formatCurrency(0), change: '+0%' }
    ];

    // Fetch real products data
    this.fetchProductsData();
  }

  private setupCustomersReport(): void {
    this.reportColumns = [
      { key: 'name', label: 'ADMIN.CUSTOMER_NAME', type: 'text' },
      { key: 'email', label: 'ADMIN.USER_COL_EMAIL', type: 'text' },
      { key: 'orders', label: 'NAVIGATION.ORDERS', type: 'number' },
      { key: 'totalSpent', label: 'ADMIN.TOTAL_SPENT', type: 'currency' },
      { key: 'joinedDate', label: 'UI.JOINED_DATE', type: 'date' }
    ];

    this.reportSummaryMetrics = [
      { key: 'totalCustomers', label: 'UI.TOTAL_CUSTOMERS', value: '0', change: '+0' },
      { key: 'activeCustomers', label: 'ADMIN.ACTIVE_CUSTOMERS', value: '0', change: '+0' },
      { key: 'newCustomers', label: 'ADMIN.NEW_CUSTOMERS', value: '0', change: '+0%' }
    ];

    // Fetch real customers data
    this.fetchCustomersData();
  }

  private setupFinancialReport(): void {
    this.reportColumns = [
      { key: 'id', label: 'UI.TRANSACTION_ID', type: 'text' },
      { key: 'type', label: 'COMMON.TYPE', type: 'text' },
      { key: 'paymentType', label: 'CHECKOUT.PAYMENT_METHOD', type: 'text' },
      { key: 'total', label: 'CHECKOUT.AMOUNT', type: 'currency' },
      { key: 'orderDate', label: 'COMMON.DATE', type: 'date' }
    ];

    this.reportSummaryMetrics = [
      { key: 'totalRevenue', label: 'ADMIN.TOTAL_REVENUE', value: this.currencyService.formatCurrency(0), change: '+0%' },
      { key: 'totalCosts', label: 'ADMIN.TOTAL_COSTS', value: this.currencyService.formatCurrency(0), change: '+0%' },
      { key: 'netProfit', label: 'ADMIN.NET_PROFIT', value: this.currencyService.formatCurrency(0), change: '+0%' }
    ];

    // Fetch real financial data from orders
    this.fetchFinancialData();
  }

  private setupInventoryReport(): void {
    this.reportColumns = [
      { key: 'id', label: 'PRODUCT.ID', type: 'text' },
      { key: 'name', label: 'ADMIN.PRODUCT_NAME', type: 'text' },
      { key: 'quantityInStock', label: 'ADMIN.CURRENT_STOCK', type: 'number' },
      { key: 'price', label: 'ADMIN.UNIT_COST', type: 'currency' },
      { key: 'brand', label: 'COMMON.BRAND', type: 'text' }
    ];

    this.reportSummaryMetrics = [
      { key: 'totalItems', label: 'ADMIN.TOTAL_ITEMS', value: '0', change: '+0' },
      { key: 'totalValue', label: 'ADMIN.TOTAL_VALUE', value: this.currencyService.formatCurrency(0), change: '+0%' },
      { key: 'turnoverRate', label: 'ADMIN.TURNOVER_RATE', value: '0x', change: '+0x' }
    ];

    // Fetch real inventory data from products
    this.fetchInventoryData();
  }

  private clearReportData(): void {
    this.reportColumns = [];
    this.reportData = [];
    this.reportSummaryMetrics = [];
  }

  onFormatChange(format: string): void {
    this.selectedFormat = format;
  }

  onExportClick(format: string): void {
    if (!this.reportData.length) return;
    const title = this.getReportTitle(this.selectedReportType);
    const date  = new Date().toISOString().split('T')[0];
    const name  = `${this.selectedReportType}-report-${date}`;

    switch (format) {
      case 'csv':   this.exportCsv(name);   break;
      case 'pdf':   this.exportPdf(name, title);   break;
    }
  }

  private exportCsv(filename: string): void {
    const headers = this.reportColumns.map(c => `"${this.translate.instant(c.label)}"`).join(',');
    const rows = this.reportData.map(row =>
      this.reportColumns.map(col => {
        let val = row[col.key] ?? '';
        // Format currency values for CSV
        if (col.type === 'currency') {
          const numericValue = String(val).replace(/[^\d.-]/g, '');
          const numValue = parseFloat(numericValue) || 0;

          // For orders report, use order-specific currency
          if (this.selectedReportType === 'orders') {
            const order = this.orders.find((o: Order) => o.id === (row as any)['id']);
            if (order) {
              val = this.formatOrderCurrency(numValue, order);
            } else {
              val = this.currencyService.formatCurrency(numValue);
            }
          } else {
            // For other reports, use app currency
            val = this.currencyService.formatCurrency(numValue);
          }
        }
        return `"${String(this.localizeValue(val, col.key)).replace(/"/g, '""')}"`;
      }).join(',')
    );
    const csv = '\uFEFF' + [headers, ...rows].join('\r\n');
    this.triggerDownload(
      new Blob([csv], { type: 'text/csv;charset=utf-8;' }),
      `${filename}.csv`
    );
  }


  printReport(): void {
    if (!this.reportData.length) return;
    const title = this.getReportTitle(this.selectedReportType);
    const desc  = this.getReportDescription(this.selectedReportType);
    const html  = this.buildReportHtml(title, desc);

    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;border:none;visibility:hidden;';
    document.body.appendChild(iframe);

    const iDoc = iframe.contentDocument!;
    iDoc.open();
    iDoc.write(html);
    iDoc.close();

    iframe.onload = () => {
      iframe.contentWindow!.onafterprint = () => iframe.remove();
      iframe.contentWindow!.focus();
      iframe.contentWindow!.print();
    };
  }

  private exportPdf(filename: string, title: string): void {
    if (this.pdfGenerating) return;
    this.pdfGenerating = true;
    const payload = {
      reportType: this.selectedReportType,
      title,
      description: this.getReportDescription(this.selectedReportType),
      columns: this.reportColumns.map(c => ({ key: c.key, label: this.translate.instant(c.label) })),
      data: this.reportData.map(row => Object.fromEntries(Object.entries(row).map(([key, value]) => [key, this.localizeValue(value, key)]))),
      metrics: this.reportSummaryMetrics.map(m => ({
        label: this.translate.instant(m.label),
        value: m.value,
        change: m.change ?? null
      }))
    };
    this.http.post(environment.baseUrl + 'reports/pdf', payload, { responseType: 'blob' }).subscribe({
      next: (blob) => {
        this.triggerDownload(blob, `${filename}.pdf`);
        this.pdfGenerating = false;
      },
      error: () => { this.pdfGenerating = false; }
    });
  }

  private localizeValue(value: unknown, key: string): unknown {
    if (typeof value !== 'string') return value;
    if (['status', 'paymenttype', 'paymentstatus', 'deliverystatus'].includes(key.toLowerCase())) {
      const optionKey = 'FILTER_OPTIONS.' + value;
      const label = this.translate.instant(optionKey);
      if (label !== optionKey) return label;
    }
    return this.translate.instant(NOLI_CATALOG_KEYS[value] || value);
  }

  private buildReportHtml(title: string, description: string): string {
    const esc = (v: any) => String(v ?? '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const formatValue = (value: any, columnType: string, rowData?: any, key = '') => {
      if (columnType === 'currency') {
        // Remove any existing currency symbols and convert to number
        const numericValue = String(value).replace(/[^\d.-]/g, '');
        const numValue = parseFloat(numericValue) || 0;

        // For orders report, use order-specific currency
        if (this.selectedReportType === 'orders' && rowData) {
          const order = this.orders.find((o: Order) => o.id === (rowData as any)['id']);
          if (order) {
            return this.formatOrderCurrency(numValue, order);
          }
        }

        // For other reports, use app currency
        return this.currencyService.formatCurrency(numValue);
      }
      return esc(this.localizeValue(value, key));
    };

    const now       = new Date();
    const genDate   = now.toLocaleDateString(this.translate.currentLang === 'sr' ? 'sr-Latn' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
    const genTime   = now.toLocaleTimeString(this.translate.currentLang === 'sr' ? 'sr-Latn' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
    const recordCount = this.reportData.length;
    const currentCurrency = this.currencyService.getCurrentCurrency();

    const summaryRows = this.reportSummaryMetrics.map(m => {
      let formattedValue = esc(m.value);
      // Check if the metric label contains currency-related terms and format accordingly
      if (m.label.toLowerCase().includes('revenue') ||
          m.label.toLowerCase().includes('cost') ||
          m.label.toLowerCase().includes('profit') ||
          m.label.toLowerCase().includes('value') ||
          m.label.toLowerCase().includes('total')) {
        // Extract numeric value and format with currency
        const numericValue = String(m.value).replace(/[^\d.-]/g, '');
        const numValue = parseFloat(numericValue) || 0;
        formattedValue = this.currencyService.formatCurrency(numValue);
      }
      return `
      <div class="metric-card">
        <span class="metric-label">${esc(this.translate.instant(m.label))}</span>
        <span class="metric-value">${formattedValue}</span>
        ${m.change ? `<span class="metric-change ${m.change.startsWith('-') ? 'neg' : 'pos'}">${esc(m.change)}</span>` : ''}
      </div>`;
    }).join('');

    const headerCells = this.reportColumns
      .map(c => `<th>${esc(this.translate.instant(c.label))}</th>`).join('');
    const dataRows = this.reportData.map((row, i) => {
      const cells = this.reportColumns
        .map(col => `<td>${formatValue(row[col.key], col.type || '', row, col.key)}</td>`).join('');
      return `<tr class="${i % 2 === 1 ? 'alt' : ''}">${cells}</tr>`;
    }).join('');

    // Add currency info note for orders report
    const currencyNote = this.selectedReportType === 'orders' ?
      `<p style="font-size: 10px; color: #796b62; margin-top: 10px;">${esc(this.translate.instant('NOLI.CURRENCY_NOTE'))}</p>` : '';

    return `<!DOCTYPE html>
<html lang="${this.translate.currentLang || 'sr'}">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11px; color: #1a202c; background: #fff; }

  /* ── Page setup ── */
  @page {
    size: A4 landscape;
    margin: 12mm 15mm 16mm;
    @bottom-center {
      content: "Page " counter(page) " of " counter(pages);
      font-size: 8px;
      color: #94a3b8;
    }
    @bottom-left {
      content: "Generated: ${genDate}";
      font-size: 8px;
      color: #94a3b8;
    }
    @top-right {
      content: "${esc(title)}";
      font-size: 8px;
      color: #94a3b8;
    }
  }

  /* ── Document wrapper ── */
  .doc { padding: 24px 28px; max-width: 1100px; margin: 0 auto; }
  @media print { .doc { padding: 0; } }

  /* ── Header ── */
  .doc-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding-bottom: 14px;
    border-bottom: 3px solid #1e293b;
    margin-bottom: 18px;
    page-break-inside: avoid;
  }
  .brand { display: flex; align-items: center; gap: 10px; }
  .brand-icon {
    width: 44px; height: 44px; border-radius: 10px;
    background: #1e293b; color: #fff;
    display: flex; align-items: center; justify-content: center;
    font-size: 22px; line-height: 1;
  }
  .brand-name  { font-size: 18px; font-weight: 700; color: #1e293b; }
  .brand-sub   { font-size: 11px; color: #64748b; }
  .report-info { text-align: right; }
  .report-info h2 { font-size: 16px; font-weight: 700; color: #1e293b; margin-bottom: 3px; }
  .report-info .desc { font-size: 11px; color: #64748b; margin-bottom: 4px; }
  .report-info .meta { font-size: 10px; color: #94a3b8; }

  /* ── Summary metrics ── */
  .summary-section {
    margin-bottom: 18px;
    page-break-inside: avoid;
  }
  .summary-title { font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: .6px; margin-bottom: 8px; }
  .metrics-grid { display: flex; gap: 10px; flex-wrap: wrap; }
  .metric-card {
    flex: 1; min-width: 120px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    padding: 10px 14px;
    background: #f8fafc;
  }
  .metric-label { display: block; font-size: 10px; color: #64748b; font-weight: 600; text-transform: uppercase; letter-spacing: .4px; margin-bottom: 4px; }
  .metric-value { display: block; font-size: 20px; font-weight: 700; color: #1e293b; margin-bottom: 2px; }
  .metric-change { display: inline-block; font-size: 10px; font-weight: 600; padding: 1px 6px; border-radius: 10px; }
  .metric-change.pos { background: #dcfce7; color: #15803d; }
  .metric-change.neg { background: #fee2e2; color: #dc2626; }

  /* ── Table ── */
  .table-section { page-break-inside: auto; }
  .table-title { font-size: 10px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: .6px; margin-bottom: 8px; }
  .record-count { font-size: 10px; color: #94a3b8; float: right; }
  table { width: 100%; border-collapse: collapse; }
  thead { display: table-header-group; }
  tfoot { display: table-footer-group; }
  tr { page-break-inside: avoid; }
  th {
    background: #1e293b;
    color: #f1f5f9;
    padding: 8px 10px;
    text-align: left;
    font-size: 10px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: .4px;
    white-space: nowrap;
  }
  td { padding: 7px 10px; border-bottom: 1px solid #f1f5f9; font-size: 11px; }
  tr.alt td { background: #f8fafc; }
  tbody tr:last-child td { border-bottom: 2px solid #e2e8f0; }

  /* ── Print footer note ── */
  .print-footer {
    margin-top: 14px;
    padding-top: 8px;
    border-top: 1px solid #e2e8f0;
    font-size: 9px;
    color: #94a3b8;
    display: flex;
    justify-content: space-between;
    page-break-inside: avoid;
  }

  /* ── Currency formatting ── */
  .currency { font-weight: 600; color: #1e293b; }
${this.branding.isNana() ? `
  body { color: #3e332c; background: #ffffff; }
  .doc-header { border-color: #6b5a4e; }
  .brand-icon, th { background: #6b5a4e; color: #ffffff; border-radius: 0; }
  .brand-name { color: #6b5a4e; font-family: 'Playfair Display', Georgia, serif; }
  .brand-sub, .summary-title, .table-title, .metric-label { color: #8a7a6e; }
  .metric-value, .report-info h2 { color: #3e332c; }
  .metric-card, tr.alt td { background: #f8f6f3; border-radius: 0; }
  .metric-card, .print-footer, tbody tr:last-child td { border-color: #e0d5cd; }
` : ''}
${this.branding.isLumen() ? `
  body { color: #173c29; background: #faf9f4; }
  .doc-header { border-color: #1f4a34; }
  .brand-icon, th { background: #1f4a34; color: #f8f5eb; }
  .brand-name { color: #1f4a34; font-family: Georgia, serif; }
  .brand-sub, .summary-title, .table-title, .metric-label { color: #687d61; }
  .metric-value, .report-info h2 { color: #173c29; }
  .metric-card, tr.alt td { background: #f4f0e7; }
  .metric-card, .print-footer, tbody tr:last-child td { border-color: #d9cdbc; }
  .metric-change.pos { background: #e5ecdd; color: #304c27; }
  .metric-change.neg { background: #f2e5da; color: #713c2c; }
` : ''}
</style>
</head>
<body>
<div class="doc">
  <div class="doc-header">
    <div class="brand">
      <div class="brand-icon">♡</div>
      <div>
        <div class="brand-name">${this.branding.isNana() ? 'Kreativni svijet' : this.branding.isLumen() ? 'LUMEN' : this.branding.isNoli() ? 'noli' : 'Web Shop'}</div>
        <div class="brand-sub">${esc(this.translate.instant('NAVIGATION.REPORTS'))} (${currentCurrency.code})</div>
      </div>
    </div>
    <div class="report-info">
      <h2>${esc(title)}</h2>
      <div class="desc">${esc(description)}</div>
      <div class="meta">${esc(this.translate.instant('NOLI.GENERATED', {date:genDate,time:genTime,count:recordCount}))}</div>
    </div>
  </div>

  ${summaryRows ? `
  <div class="summary-section">
    <div class="summary-title">${esc(this.translate.instant('REPORTS.SUMMARY'))}</div>
    <div class="metrics-grid">${summaryRows}</div>
  </div>` : ''}

  <div class="table-section">
    <div class="table-title">${esc(this.translate.instant('NOLI.REPORT_DATA'))} <span class="record-count">${esc(this.translate.instant('NOLI.ROWS',{count:recordCount}))}</span></div>
    <table>
      <thead><tr>${headerCells}</tr></thead>
      <tbody>${dataRows}</tbody>
    </table>
    ${currencyNote}
  </div>

  <div class="print-footer">
    <span>${esc(title)} &mdash; ${genDate}</span>
    <span>${esc(this.translate.instant(this.branding.isNoli() ? 'NOLI.REPORT_FOOTER' : 'UI.REPORT_FOOTER',{currency:currentCurrency.code+' ('+currentCurrency.symbol+')'}))}</span>
  </div>
</div>

</body></html>`;
  }

  private triggerDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a   = document.createElement('a');
    a.href     = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  clearFilters(): void {
    this.currentFilters = [];
    this.currentSort = null;
    this.currentFilterValues = {};
    this.refreshReportData();
  }

  // Helper Methods
  getReportTitle(reportType: string): string {
    const titles: { [key: string]: string } = {
      orders: 'ADMIN.ORDERS_REPORT',
      products: 'ADMIN.PRODUCTS_REPORT',
      customers: 'ADMIN.CUSTOMERS_REPORT',
      financial: 'ADMIN.FINANCIAL_REPORT',
      inventory: 'ADMIN.INVENTORY_REPORT'
    };
    return this.translate.instant(titles[reportType] || 'UI.REPORT');
  }

  getReportDescription(reportType: string): string {
    const descriptions: { [key: string]: string } = {
      orders: 'ADMIN.ORDERS_REPORT_DESC',
      products: 'ADMIN.PRODUCTS_REPORT_DESC',
      customers: 'ADMIN.CUSTOMERS_REPORT_DESC',
      financial: 'ADMIN.FINANCIAL_REPORT_DESC',
      inventory: 'ADMIN.INVENTORY_REPORT_DESC'
    };
    return this.translate.instant(descriptions[reportType] || 'UI.REPORT_ANALYSIS');
  }

  onRawValuesChanged(values: Record<string, any>): void {
    this.currentFilterValues = { ...values };
  }

  onClearAllFilters(): void {
    if (this.filterBar) {
      this.filterBar.onReset();
    } else {
      this.clearFilters();
    }
  }

  clearChip(chip: ActiveFilterChip): void {
    if (!this.filterBar) return;
    for (const key of chip.keys) {
      const dateRangeDef = this.filterDefinitions.find(
        d => d.controlType === 'dateRange' && (d.key + 'Start' === key || d.key + 'End' === key)
      );
      if (dateRangeDef) {
        this.filterBar.clearDateRange(dateRangeDef.key);
        break;
      } else {
        this.filterBar.clearFilter(key, true);
      }
    }
    this.currentFilterValues = { ...this.filterBar.form.value };
    this.filterBar.applyFilters();
  }

  onDynamicFilterChange(event: { filters: FilterViewModel[][], sort: DynamicSortOption }): void {
    this.currentFilters = event.filters;
    this.currentSort = event.sort;
    this.refreshReportData();
  }

  refreshReportData(): void {
    switch (this.selectedReportType) {
      case 'orders':    this.fetchOrdersData(); break;
      case 'products':  this.fetchProductsData(); break;
      case 'inventory': this.fetchInventoryData(); break;
      case 'customers': this.fetchCustomersData(); break;
      case 'financial': this.fetchFinancialData(); break;
    }
  }

  private fetchOrdersData(): void {
    this.loading = true;
    const sort = this.currentSort;
    const request: BaseDataViewModelRequest = {
      currentPage: 1,
      pageSize: 1000,
      column: sort?.column ?? 'OrderDate',
      accessor: sort?.column ?? 'OrderDate',
      ascending: sort?.ascending ?? false,
      descending: sort?.descending ?? true,
      filters: this.currentFilters
    };
    this.adminService.getOrdersWithFilters(request).subscribe({
      next: (response: BaseDataViewModelResponse<Order>) => {
        this.reportData = (response.data || []).map(order => ({
          id: order.id,
          buyerEmail: order.buyerEmail || 'N/A',
          status: order.status || 'Unknown',
          total: order.total || 0,
          orderDate: order.orderDate ? new Date(order.orderDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          paymentType: order.paymentType || 'N/A',
          subtotal: order.subtotal || 0,
          shippingPrice: order.shippingPrice || 0
        }));

        // Update summary metrics
        this.updateOrdersSummaryMetrics(response.data || []);
        this.loading = false;
      },
      error: () => { this.reportData = []; this.loading = false; }
    });
  }

  private fetchProductsData(): void {
    this.loading = true;
    const sort = this.currentSort;
    const request: BaseDataViewModelRequest = {
      currentPage: 1,
      pageSize: 1000,
      column: sort?.column ?? '',
      accessor: sort?.column ?? '',
      ascending: sort?.ascending ?? true,
      descending: sort?.descending ?? false,
      filters: this.currentFilters
    };
    this.shopService.filterProducts(request).subscribe({
      next: (response: BaseDataViewModelResponse<Product>) => {
        this.reportData = (response.data || []).map(product => ({
          id: product.id,
          name: product.name || 'UI.UNKNOWN_PRODUCT',
          type: product.type || 'Uncategorized',
          quantityInStock: product.quantityInStock || 0,
          price: product.price || 0,
          brand: product.brand || 'Unknown',
          totalValue: (product.quantityInStock || 0) * (product.price || 0)
        }));

        // Update summary metrics
        this.updateProductsSummaryMetrics(response.data || []);

        this.loading = false;
      },
      error: () => this.fetchProductsFallback()
    });
  }

  private fetchProductsFallback(): void {
    this.http.get(environment.baseUrl + 'products').subscribe({
      next: (response: any) => {
        let products: Product[] = [];
        if (Array.isArray(response)) {
          products = response;
        } else if (response?.data && Array.isArray(response.data)) {
          products = response.data;
        } else {
          this.reportData = [];
          this.loading = false;
          return;
        }
        this.reportData = products.map(product => ({
          id: product.id,
          name: product.name || 'UI.UNKNOWN_PRODUCT',
          type: product.type || 'Uncategorized',
          quantityInStock: product.quantityInStock || 0,
          price: product.price || 0,
          brand: product.brand || 'Unknown',
          totalValue: (product.quantityInStock || 0) * (product.price || 0)
        }));

        // Update summary metrics
        this.updateProductsSummaryMetrics(products);

        this.loading = false;
      },
      error: () => { this.reportData = []; this.loading = false; }
    });
  }

  private updateOrdersSummaryMetrics(orders: Order[]): void {
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(o => o.status === 'New' || o.status === 'Confirmed').length;
    const completedOrders = orders.filter(o => o.status === 'Delivered').length;
    const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);

    if (this.selectedReportType === 'orders') {
      this.reportSummaryMetrics = [
        { key: 'totalOrders', label: 'ADMIN.TOTAL_ORDERS', value: totalOrders.toString(), change: '+8.3%' },
        { key: 'pendingOrders', label: 'ADMIN.PENDING_ORDERS', value: pendingOrders.toString(), change: `+${pendingOrders}` },
        { key: 'completedOrders', label: 'ADMIN.COMPLETED_ORDERS', value: completedOrders.toString(), change: '+6.3%' }
      ];
    } else if (this.selectedReportType === 'financial') {
      this.reportSummaryMetrics = [
        { key: 'totalRevenue', label: 'ADMIN.TOTAL_REVENUE', value: this.currencyService.formatCurrency(totalRevenue), change: '+12.5%' },
        { key: 'totalCosts', label: 'ADMIN.TOTAL_COSTS', value: this.currencyService.formatCurrency(0), change: '+8.3%' },
        { key: 'netProfit', label: 'ADMIN.NET_PROFIT', value: this.currencyService.formatCurrency(totalRevenue), change: '+18.7%' }
      ];
    }
  }

  private updateProductsSummaryMetrics(products: Product[]): void {
    const totalProducts = products.length;
    const lowStockItems = products.filter(p => (p.quantityInStock || 0) < 10).length;
    const totalValue = products.reduce((sum, p) => sum + ((p.quantityInStock || 0) * (p.price || 0)), 0);

    if (this.selectedReportType === 'products') {
      this.reportSummaryMetrics = [
        { key: 'totalProducts', label: 'ADMIN.TOTAL_PRODUCTS', value: totalProducts.toString(), change: '+12' },
        { key: 'lowStock', label: 'ADMIN.LOW_STOCK', value: lowStockItems.toString(), change: `-${lowStockItems}` },
        { key: 'totalValue', label: 'ADMIN.TOTAL_VALUE', value: this.currencyService.formatCurrency(totalValue), change: '+15.2%' }
      ];
    } else if (this.selectedReportType === 'inventory') {
      const totalItems = products.reduce((sum, p) => sum + (p.quantityInStock || 0), 0);
      this.reportSummaryMetrics = [
        { key: 'totalItems', label: 'ADMIN.TOTAL_ITEMS', value: totalItems.toString(), change: '+12' },
        { key: 'totalValue', label: 'ADMIN.TOTAL_VALUE', value: this.currencyService.formatCurrency(totalValue), change: '+15.3%' },
        { key: 'lowStockItems', label: 'UI.LOW_STOCK_ITEMS', value: lowStockItems.toString(), change: '-3' }
      ];
    }
  }

  private fetchCustomersData(): void {
    this.loading = true;
    const sort = this.currentSort;
    const request: BaseDataViewModelRequest = {
      currentPage: 1,
      pageSize: 1000,
      column: sort?.column ?? 'OrderDate',
      accessor: sort?.column ?? 'OrderDate',
      ascending: sort?.ascending ?? false,
      descending: sort?.descending ?? true,
      filters: this.currentFilters
    };
    this.adminService.getOrdersWithFilters(request).subscribe({
      next: (response: BaseDataViewModelResponse<Order>) => {
        // Extract unique customers from orders
        const customerMap = new Map<string, any>();

        (response.data || []).forEach(order => {
          const email = order.buyerEmail;
          if (email && !customerMap.has(email)) {
            customerMap.set(email, {
              name: email.split('@')[0], // Extract name from email
              email: email,
              orders: 0,
              totalSpent: 0,
              joinedDate: order.orderDate ? new Date(order.orderDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
            });
          }
          if (email && customerMap.has(email)) {
            const customer = customerMap.get(email);
            customer.orders++;
            customer.totalSpent += order.total || 0;
          }
        });

        this.reportData = Array.from(customerMap.values()).map(customer => ({
          name: customer.name,
          email: customer.email,
          orders: customer.orders,
          totalSpent: customer.totalSpent,
          joinedDate: customer.joinedDate
        }));

        // Update summary metrics
        this.updateCustomersSummaryMetrics(Array.from(customerMap.values()));
        this.loading = false;
      },
      error: () => { this.reportData = []; this.loading = false; }
    });
  }

  private fetchFinancialData(): void {
    this.loading = true;
    const sort = this.currentSort;
    const request: BaseDataViewModelRequest = {
      currentPage: 1,
      pageSize: 1000,
      column: sort?.column ?? 'OrderDate',
      accessor: sort?.column ?? 'OrderDate',
      ascending: sort?.ascending ?? false,
      descending: sort?.descending ?? true,
      filters: this.currentFilters
    };
    this.adminService.getOrdersWithFilters(request).subscribe({
      next: (response: BaseDataViewModelResponse<Order>) => {
        this.reportData = (response.data || []).map(order => ({
          id: order.id,
          type: 'Income', // All orders are income
          paymentType: order.paymentType || 'Unknown',
          total: order.total || 0,
          orderDate: order.orderDate ? new Date(order.orderDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
        }));

        // Update summary metrics
        this.updateFinancialSummaryMetrics(response.data || []);
        this.loading = false;
      },
      error: () => { this.reportData = []; this.loading = false; }
    });
  }

  private fetchInventoryData(): void {
    this.loading = true;
    const sort = this.currentSort;
    const request: BaseDataViewModelRequest = {
      currentPage: 1,
      pageSize: 1000,
      column: sort?.column ?? '',
      accessor: sort?.column ?? '',
      ascending: sort?.ascending ?? true,
      descending: sort?.descending ?? false,
      filters: this.currentFilters
    };
    this.shopService.filterProducts(request).subscribe({
      next: (response: BaseDataViewModelResponse<Product>) => {
        this.reportData = (response.data || []).map(product => ({
          id: product.id,
          name: product.name || 'UI.UNKNOWN_PRODUCT',
          quantityInStock: product.quantityInStock || 0,
          price: product.price || 0,
          brand: product.brand || 'Unknown',
          totalValue: (product.quantityInStock || 0) * (product.price || 0)
        }));

        // Update summary metrics
        this.updateInventorySummaryMetrics(response.data || []);
        this.loading = false;
      },
      error: () => this.fetchProductsFallback()
    });
  }

  private updateCustomersSummaryMetrics(customers: any[]): void {
    const totalCustomers = customers.length;
    const activeCustomers = customers.filter(c => c.orders > 0).length;
    const newCustomers = customers.filter(c => {
      const joinedDate = new Date(c.joinedDate);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return joinedDate > thirtyDaysAgo;
    }).length;

    this.reportSummaryMetrics = [
      { key: 'totalCustomers', label: 'UI.TOTAL_CUSTOMERS', value: totalCustomers.toString(), change: `+${totalCustomers}` },
      { key: 'activeCustomers', label: 'ADMIN.ACTIVE_CUSTOMERS', value: activeCustomers.toString(), change: `+${activeCustomers}` },
      { key: 'newCustomers', label: 'ADMIN.NEW_CUSTOMERS', value: newCustomers.toString(), change: `+${newCustomers}` }
    ];
  }

  private updateFinancialSummaryMetrics(orders: Order[]): void {
    const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);

    this.reportSummaryMetrics = [
      { key: 'totalRevenue', label: 'ADMIN.TOTAL_REVENUE', value: this.currencyService.formatCurrency(totalRevenue), change: '+12.5%' },
      { key: 'totalCosts', label: 'ADMIN.TOTAL_COSTS', value: this.currencyService.formatCurrency(0), change: '+8.3%' },
      { key: 'netProfit', label: 'ADMIN.NET_PROFIT', value: this.currencyService.formatCurrency(totalRevenue), change: '+18.7%' }
    ];
  }

  private updateInventorySummaryMetrics(products: Product[]): void {
    const totalItems = products.length;
    const totalValue = products.reduce((sum, p) => sum + ((p.quantityInStock || 0) * (p.price || 0)), 0);
    const lowStockItems = products.filter(p => (p.quantityInStock || 0) < 10).length;

    this.reportSummaryMetrics = [
      { key: 'totalItems', label: 'ADMIN.TOTAL_ITEMS', value: totalItems.toString(), change: `+${totalItems}` },
      { key: 'totalValue', label: 'ADMIN.TOTAL_VALUE', value: this.currencyService.formatCurrency(totalValue), change: '+15.3%' },
      { key: 'turnoverRate', label: 'ADMIN.TURNOVER_RATE', value: '4.2x', change: '+0.3x' }
    ];
  }

}
