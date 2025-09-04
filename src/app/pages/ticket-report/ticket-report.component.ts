import {Component, ViewChild} from '@angular/core';
import {
  MatCell, MatCellDef,
  MatColumnDef,
  MatHeaderCell, MatHeaderCellDef,
  MatHeaderRow,
  MatHeaderRowDef,
  MatRow,
  MatRowDef, MatTable, MatTableDataSource
} from '@angular/material/table';
import {MatIcon} from '@angular/material/icon';
import {MatPaginator, MatPaginatorModule} from '@angular/material/paginator';
import {NgClass, NgForOf, NgIf, NgSwitch, NgSwitchCase, DatePipe, TitleCasePipe} from '@angular/common';
import {MatChip, MatChipSet} from '@angular/material/chips';
import {MatCard, MatCardContent, MatCardHeader, MatCardTitle, MatCardSubtitle} from '@angular/material/card';
import {MatButton, MatButtonModule} from '@angular/material/button';
import {MatFormField, MatLabel, MatHint} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {MatOption, MatSelect} from '@angular/material/select';
import {MatDatepicker, MatDatepickerInput, MatDatepickerToggle} from '@angular/material/datepicker';
import {FormControl, FormGroup, ReactiveFormsModule} from '@angular/forms';
import {DocumentData} from '@angular/fire/firestore';
import {MatSort} from '@angular/material/sort';
import {ActivatedRoute} from '@angular/router';
import {EventDataService} from '../../services/event-data.service';
import {FirestoreService} from '../../api/firestore.service';
import { jsPDF } from "jspdf";
import autoTable from 'jspdf-autotable';

export interface TicketBuyer {
  transactionId: string;
  currency: string;
  name: string;
  paymentMethod: string;
  platform: 'web' | 'app' | 'POS';
  timestamp: string; // milliseconds since epoch
}

@Component({
  selector: 'app-ticket-report',
  standalone: true,
  imports: [
    MatHeaderCell,
    MatCell,
    MatIcon,
    MatPaginator,
    MatHeaderRow,
    MatRow,
    MatHeaderRowDef,
    MatRowDef,
    MatColumnDef,
    MatHeaderCellDef,
    MatCellDef,
    NgSwitch,
    MatChip,
    NgClass,
    MatChipSet,
    MatTable,
    MatCardContent,
    MatCard,
    MatCardTitle,
    MatCardSubtitle,
    MatButton,
    MatButtonModule,
    MatFormField,
    MatLabel,
    MatHint,
    MatInput,
    MatSelect,
    MatOption,
    MatDatepickerToggle,
    MatDatepicker,
    ReactiveFormsModule,
    MatDatepickerInput,
    MatCardHeader,
    NgForOf,
    NgIf,
    NgSwitchCase,
    MatPaginatorModule,
    DatePipe,
    TitleCasePipe,
  ],
  templateUrl: './ticket-report.component.html',
  styleUrl: './ticket-report.component.scss'
})
export class TicketReportComponent {
  progressBar: boolean = false;
  public ticketCollection: any[] = [];
  public eventIndex: any;
  public eventData: any;
  public eventId: any;
  public eventObj: DocumentData | any;
  public eventDid: any;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns: string[] = [
    'transactionId',
    'currency',
    'name',
    'paymentMethod',
    'platform',
    'datetime'
  ];

  dataSource = new MatTableDataSource<TicketBuyer>([]);

  filterForm = new FormGroup({
    startDate: new FormControl(),
    endDate: new FormControl(),
    paymentMethod: new FormControl(''),
    platform: new FormControl(''),
    name: new FormControl('')
  });

  paymentMethods = ['Credit Card', 'PayPal', 'Bank Transfer', 'Mobile Money', 'Cash'];
  platforms = ['web', 'app', 'POS'];

  constructor(
    private route: ActivatedRoute,
    private service: EventDataService,
    public firestoreService: FirestoreService,
  ) {}

  ngOnInit(): void {
    this.eventIndex = this.route.snapshot.paramMap.get('id');
    this.getData();

    // this.loadMockData();
    this.setupFilters();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    // Custom sort for datetime column
    // this.dataSource.sortingDataAccessor = (item, property) => {
    //   switch (property) {
    //     case 'datetime':
    //       return new Date(parseInt(item.datetime));
    //     default:
    //       return item[property as keyof TicketBuyer];
    //   }
    // };
  }

  async getData() {
    if (this.route.snapshot.data['special']) {
      this.setEventData(this.route.snapshot.data['special']);
    }
    else {
      this.service.getEventData(this.eventIndex).then((res:any)=>{
        this.setEventData(res);
      });
    }
  }

  async setEventData(data:any){

    this.eventData = data;
    this.eventId = this.eventData.id;
    this.eventDid = this.eventData.fb_id;

    this.progressBar = true;

    await this.getFireEvent();
  }

  async getFireEvent() {
    this.progressBar = true;
    // const res = await this.firestoreService.getEvent(Number(this.eventId));
    // let doc = res.at(0) as QueryDocumentSnapshot<DocumentData>;
    this.eventObj = await this.firestoreService.getEvent(this.eventDid);
    this.service.setDid(this.eventObj, this.eventIndex);

    this.firestoreService.getTotalItemCount(this.eventDid).subscribe(count => {
      // this.totalItems = count;
      // console.log('totalItems', this.totalItems);
      this.loadData();
    });
  }

  async loadData() {
    // const mockData: TicketBuyer[] = [
    //   {
    //     transactionId: 'TXN-001',
    //     currency: 'USD',
    //     name: 'John Doe',
    //     paymentMethod: 'Credit Card',
    //     platform: 'web',
    //     timestamp: '1642784400000' // Jan 21, 2022
    //   },
    //   {
    //     transactionId: 'TXN-002',
    //     currency: 'EUR',
    //     name: 'Jane Smith',
    //     paymentMethod: 'PayPal',
    //     platform: 'app',
    //     timestamp: '1642870800000' // Jan 22, 2022
    //   },
    //   {
    //     transactionId: 'TXN-003',
    //     currency: 'GBP',
    //     name: 'Bob Johnson',
    //     paymentMethod: 'Bank Transfer',
    //     platform: 'POS',
    //     timestamp: '1642957200000' // Jan 23, 2022
    //   },
    //   {
    //     transactionId: 'TXN-004',
    //     currency: 'USD',
    //     name: 'Alice Brown',
    //     paymentMethod: 'Mobile Money',
    //     platform: 'web',
    //     timestamp: '1643043600000' // Jan 24, 2022
    //   },
    //   {
    //     transactionId: 'TXN-005',
    //     currency: 'CAD',
    //     name: 'Charlie Wilson',
    //     paymentMethod: 'Cash',
    //     platform: 'POS',
    //     timestamp: '1643130000000' // Jan 25, 2022
    //   }
    // ];

    // this.dataSource.data = mockData;

    const res = await this.firestoreService.getAttendeesFire(this.eventDid);
    this.progressBar = false;
    console.log('dataLength', res.length);

    this.ticketCollection = res.map((doc) => doc.data());
    // this.originalData = this.ticketCollection;
    this.dataSource.data = this.ticketCollection;
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  setupFilters(): void {
    this.filterForm.valueChanges.subscribe(() => {
      this.validateDateRange();
      this.applyFilters();
    });
  }

  validateDateRange(): void {
    const startDate = this.filterForm.get('startDate')?.value;
    const endDate = this.filterForm.get('endDate')?.value;

    if (startDate && endDate && startDate > endDate) {
      // If start date is greater than end date, clear the end date
      this.filterForm.get('endDate')?.setValue(null);
    }
  }

  applyFilters(): void {
    const filters = this.filterForm.value;

    this.dataSource.filterPredicate = (data: TicketBuyer) => {
      const itemDate = new Date(parseInt(data.timestamp));

      // Date range filter
      if (filters.startDate && itemDate < filters.startDate) {
        return false;
      }
      if (filters.endDate && itemDate > filters.endDate) {
        return false;
      }

      // Payment method filter
      if (filters.paymentMethod && data.paymentMethod !== filters.paymentMethod) {
        return false;
      }

      // Platform filter
      if (filters.platform && data.platform !== filters.platform) {
        return false;
      }

      // Name filter (partial match, case-insensitive)
      if (filters.name && !data.name.toLowerCase().includes(filters.name.toLowerCase())) {
        return false;
      }

      return true;
    };

    this.dataSource.filter = JSON.stringify(filters);
  }

  clearFilters(): void {
    this.filterForm.reset();
  }

  formatDateTime(milliseconds: string): string {
    const date = new Date(parseInt(milliseconds));
    return date.toLocaleString();
  }

  downloadPDF(): void {
    // Implementation would integrate with a PDF library like jsPDF
    console.log('Downloading PDF report...');
    // alert('PDF download functionality would be implemented here using libraries like jsPDF or PDFMake');

    const doc = new jsPDF();

    // Add title
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(`Sales Report`, 14, 20);

    const tableData = this.dataSource.filteredData.map((row: any) => [
      row.transactionId,
      row.currency,
      row.name,
      row.paymentMethod,
      row.platform,
      this.formatDateTime(row.timestamp)
    ]);

    autoTable(doc, {
      head: [['Transaction ID', 'Currency', 'Name', 'Method', 'Platform', 'Timestamp']],
      body: tableData,
      // theme: 'grid',
      // styles: { fontSize: 9 },
      // headStyles: { fillColor: [38, 50, 56] },
      startY: 30, // Leave space for title
      styles: { fontSize: 10 },
      headStyles: { fillColor: [118, 75, 162] },
      theme: 'grid',
      margin: { top: 20 },
      didDrawPage: function (data) {
        // Footer
        const pageHeight = doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
        doc.setFontSize(9);
        doc.setTextColor(100);
        doc.text(
          `Plotavenue’s system generated report  · ${new Date().toLocaleString()}`,
          data.settings.margin.right,
          pageHeight - 10
        );
      }
    });

    doc.save('attendees.pdf');
  }

  // emailReport(): void {
  //   // Implementation would integrate with email service
  //   console.log('Emailing report...');
  //   alert('Email report functionality would be implemented here using your email service API');
  // }

  exportToCSV(): void {
    const csvData = this.convertToCSV(this.dataSource.filteredData);
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ticket-buyers-report.csv';
    link.click();
    window.URL.revokeObjectURL(url);
  }

  private convertToCSV(data: TicketBuyer[]): string {
    const headers = ['Transaction ID', 'Currency', 'Ticket', 'Payment Method', 'Platform', 'Date/Time'];
    const csvRows = [];

    csvRows.push(headers.join(','));

    for (const row of data) {
      const values = [
        row.transactionId,
        row.currency,
        `"${row.name}"`, // Wrap in quotes in case of commas
        row.paymentMethod,
        row.platform,
        `"${this.formatDateTime(row.timestamp)}"`
      ];
      csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
  }

}
