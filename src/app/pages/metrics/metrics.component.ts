import { Component } from '@angular/core';
import {
  MatCell, MatCellDef,
  MatColumnDef,
  MatHeaderCell, MatHeaderCellDef,
  MatHeaderRow,
  MatHeaderRowDef,
  MatRow, MatRowDef,
  MatTable
} from '@angular/material/table';
import {MatCard, MatCardContent, MatCardHeader, MatCardTitle} from '@angular/material/card';
import {CurrencyPipe} from '@angular/common';
import {MatGridList, MatGridTile} from '@angular/material/grid-list';
import {EventDataService} from '../../services/event-data.service';
import {DocumentData, onSnapshot} from '@angular/fire/firestore';
import {ActivatedRoute} from '@angular/router';
import {FirestoreService} from '../../api/firestore.service';
import {MatDialog} from '@angular/material/dialog';
import {BreakpointObserver, Breakpoints} from '@angular/cdk/layout';
// import firebase from 'firebase/compat';
// import Unsubscribe = firebase.Unsubscribe;
type Unsubscribe = () => void;


interface SalesData {
  email: string;
  sold: number;
  amount: number;
}

interface InventoryItem {
  name: string;
  sold: number;
  amount: number;
}
@Component({
  selector: 'app-metrics',
  standalone: true,
  imports: [
    MatHeaderCell,
    MatCell,
    MatHeaderRow,
    MatRow,
    MatTable,
    MatCardContent,
    MatCardTitle,
    MatCardHeader,
    MatCard,
    MatColumnDef,
    MatGridTile,
    MatGridList,
    MatHeaderRowDef,
    MatRowDef,
    MatHeaderCellDef,
    MatCellDef,
    CurrencyPipe
  ],
  templateUrl: './metrics.component.html',
  styleUrl: './metrics.component.scss'
})
export class MetricsComponent {

  public managers: any[] = [];
  public progressBar: boolean = true;
  public availSoldChart: any;
  public soldVerChart: any;
  public perVerChart: any;
  public eventIndex: any;
  public eventId: any;
  public eventData: any;
  public fbProgBar: boolean = false;
  public eventObj: DocumentData | any;
  public eventDid: any;
  tx: any = [];
  public txAvail: any;
  public txSold: any;
  public txVer: any;

  cols : number | any;
  gridByBreakpoint = {
    xl: 3,
    lg: 3,
    md: 3,
    sm: 2,
    xs: 1
  };

  // Table data
  salesData: SalesData[] = [];
  inventoryData: InventoryItem[] = [];

  // Table columns
  salesColumns: string[] = ['email', 'sold', 'amount'];
  inventoryColumns: string[] = ['type', 'qty', 'amount'];

  // Computed total
  totalAmount = 0;

  // Firestore unsubscribe functions
  private salesUnsubscribe?: Unsubscribe;
  private inventoryUnsubscribe?: Unsubscribe;

  constructor(
    private breakpointObserver: BreakpointObserver,
    private route: ActivatedRoute,
    private service: EventDataService,
    public firestoreService: FirestoreService,
    public dialog: MatDialog,
  ) {

    this.breakpointObserver.observe([
      Breakpoints.XSmall,
      Breakpoints.Small,
      Breakpoints.Medium,
      Breakpoints.Large,
      Breakpoints.XLarge,
    ]).subscribe(result => {
      if (result.matches) {
        if (result.breakpoints[Breakpoints.XSmall]) {
          this.cols = this.gridByBreakpoint.xs;
        }
        if (result.breakpoints[Breakpoints.Small]) {
          this.cols = this.gridByBreakpoint.sm;
        }
        if (result.breakpoints[Breakpoints.Medium]) {
          this.cols = this.gridByBreakpoint.md;
        }
        if (result.breakpoints[Breakpoints.Large]) {
          this.cols = this.gridByBreakpoint.lg;
        }
        if (result.breakpoints[Breakpoints.XLarge]) {
          this.cols = this.gridByBreakpoint.xl;
        }
      }
    });

    // const currentDate = new Date();
    // currentDate.setHours(0,0,0,0)
    // const sevenDaysBefore = new Date();
    // sevenDaysBefore.setHours(0,0,0,0)
    // sevenDaysBefore.setDate(currentDate.getDate() - 6);
    // console.log('date: ',sevenDaysBefore);
    // console.log('seconds 7: ',Math.floor((sevenDaysBefore.getTime()) / 1000));
    //
    // const date = new Date();
    // const secondsSinceEpoch = Math.floor(date.getTime() / 1000);
    // console.log('date Mill',secondsSinceEpoch);
  }

  ngOnInit(): void {
    this.eventIndex = this.route.snapshot.paramMap.get('id');
    this.getData();
    // this.createChart();
  }

  ngOnDestroy() {
    // Clean up listeners
    if (this.salesUnsubscribe) {
      this.salesUnsubscribe();
    }
    if (this.inventoryUnsubscribe) {
      this.inventoryUnsubscribe();
    }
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

    this.fbProgBar = true;
    console.log('services: 1');

    await this.getFireEvent();
  }

  async getFireEvent() {
    this.progressBar = true;
    // this.eventObj = await this.firestoreService.getEvent(this.eventDid);
    // let doc = this.eventObj;
    this.eventObj = await this.firestoreService.getEvent(this.eventDid);
    // this.createChart();
    this.service.setDid(this.eventObj, this.eventIndex)
    await this.getFireTickets();
    this.setupSalesListener();
    this.setupInventoryListener();
  }

  async getFireTickets() {
    this.tx = [];
    let querySnapshot = await this.firestoreService.getTickets(this.eventDid);
    querySnapshot.forEach((doc) => {
      // doc.data() is never undefined for query doc snapshots
      console.log(doc.id, " => ", doc.data());
      this.tx.push(doc.data());
    });
    console.log(`Tx length: ${this.tx.length}`);

    if(this.tx.length > 0) {
      this.txAvail = 0;
      this.txSold = 0;
      for (let i = 0; i <= this.tx.length - 1; i++) {
        this.txAvail += this.tx[i].qty;
        this.txSold += this.tx[i].sold;
        console.log('Sold: ',this.tx[i].sold);
      }
    }
    console.log('Ticket: ',this.txAvail);
    console.log('Sold: ',this.txSold);
    // this.txSold = this.eventObj['ticketsSold'];
    this.txVer = this.eventObj['ticketsVerified'];

    this.createChart();
    this.progressBar = false;
  }

  createChart(){
    const availSold = [
      { var: 'Sold', count: this.txSold },
      { var: 'Available', count: this.txAvail },
    ];

    const perVer = [
      { var: 'Verified', count: this.txVer , per: (this.txVer/this.txSold)*100},
      { var: 'Sold', count: this.txSold , per: ((this.txSold-this.txVer)/this.txSold)*100},
    ];

    const soldVer = [
      { var: 'Verified', count: this.txVer },
      { var: 'Unverified', count: this.txSold-this.txVer },
      { var: 'Sold', count: this.txSold },
    ];

    this.availSoldChart = new Chart("availSold", {
      type: 'doughnut', //this denotes tha type of chart

      data: {// values on X-Axis
        labels: availSold.map(row => row.var),
        datasets: [
          {
            // label: `Tickets ${data.map(row => row.var)}`,
            data: availSold.map(row => row.count)
          }
        ]
      },
      options: {
        aspectRatio:2.5
      }

    });

    this.soldVerChart = new Chart("soldVerified", {
      type: 'pie', //this denotes tha type of chart

      data: {// values on X-Axis
        labels: soldVer.map(row => row.var),
        datasets: [
          {
            // label: `Tickets ${soldVer.map(row => row.count)}`,
            data: soldVer.map(row => row.count)
          }
        ]
      },
      options: {
        aspectRatio:2.5
      }

    });

    this.perVerChart = new Chart("perVerified", {
      type: 'pie', //this denotes tha type of chart

      data: {// values on X-Axis
        labels: perVer.map(row => row.var),
        datasets: [
          {
            // label: `Tickets ${soldVer.map(row => row.count)}`,
            data: perVer.map(row => row.per)
          }
        ]
      },
      options: {
        aspectRatio:2.5
      }

    });
  }

  private setupSalesListener() {
    // Query sales collection where eventId equals the given id
    // const salesCollectionRef = collection(this.firestore, 'sales');
    console.log('saleData1: ',this.eventDid);
    const salesQuery = this.firestoreService.getEventAdmins(this.eventDid);

    this.salesUnsubscribe = onSnapshot(salesQuery, (querySnapshot) => {
      this.salesData = [];

      querySnapshot.forEach((doc) => {
        // const data = doc.data() as SalesData;
        const data = doc.data();
        this.salesData.push({
          email: data['email'],
          sold: data['ticketsSold'],
          amount: data['soldAmount'],
        });
      });

      console.log('saleData2: ',this.salesData);
    }, (error) => {
      console.error('Error listening to sales collection:', error);
    });
  }

  private setupInventoryListener() {
    // Listen to a collection of inventory documents
    const inventoryCollectionRef = this.firestoreService.getTicketsSales(this.eventDid);

    this.inventoryUnsubscribe = onSnapshot(inventoryCollectionRef, (querySnapshot) => {
      this.inventoryData = [];

      querySnapshot.forEach((doc) => {
        // const data = doc.data() as InventoryItem;
        const data = doc.data();
        this.inventoryData.push({
          name: data['name'],
          sold: data['sold'],
          amount: data['price']*data['sold']
        });
      });
      console.log('saleData2: ',this.inventoryData);

      // Calculate total amount
      this.calculateTotal();
    }, (error) => {
      console.error('Error listening to inventory collection:', error);
    });
  }

  private calculateTotal() {
    this.totalAmount = this.inventoryData.reduce((total, item) => total + item.amount, 0);
  }

}
