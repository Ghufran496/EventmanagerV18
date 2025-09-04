import {Component, ViewChild} from '@angular/core';
import {MatPaginator, PageEvent} from '@angular/material/paginator';
import {MatCell, MatHeaderCell, MatTable, MatTableDataSource} from '@angular/material/table';
import {MatProgressBar} from '@angular/material/progress-bar';
import {MatSort} from '@angular/material/sort';
import {EventDataService} from '../../services/event-data.service';
import {ActivatedRoute, Router} from '@angular/router';
import {FirestoreService} from '../../api/firestore.service';
import {DocumentData} from '@angular/fire/firestore';
import {DatePipe} from '@angular/common';
import {MatTab, MatTabGroup} from '@angular/material/tabs';
import {MatToolbar} from '@angular/material/toolbar';
import {MatIcon} from '@angular/material/icon';

@Component({
  selector: 'app-attendees',
  standalone: true,
  imports: [
    MatPaginator,
    MatHeaderCell,
    MatCell,
    MatProgressBar,
    MatTable,
    MatSort,
    DatePipe,
    MatTabGroup,
    MatTab,
    MatToolbar,
    MatIcon
  ],
  templateUrl: './attendees.component.html',
  styleUrl: './attendees.component.scss'
})
export class AttendeesComponent {

  displayedColumns: string[] = ['transactionId', 'amount', 'ticket', 'channel', 'time'];
  progressBar: boolean = false;
  dataSource: any;
  public ticketCollection: any[] = [];
  public eventIndex: any;
  public eventData: any;
  public eventId: any;
  public eventObj: DocumentData | any;
  public eventDid: any;

  showSearchbar: boolean = false;

  data: any[] = [];
  totalItems = 0;
  pageSize = 3;
  pageIndex = 0;
  private lastDoc: any = null;
  private firstDoc: any = null;

  // Store a history of start cursors for 'previous' page navigation
  private pageHistory: any[] = [];

  queryText = '';
  originalData: any = [];
  searched: boolean = false;

  @ViewChild(MatPaginator) paginator: MatPaginator | any;
  @ViewChild(MatSort, {static: true}) sort: MatSort | any;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private service: EventDataService,
    public firestoreService: FirestoreService,
  ) {
    //
  }

  ngOnInit(): void {
    this.eventIndex = this.route.snapshot.paramMap.get('id');
    this.getData();
    // this.createChart();
  }

  ngAfterViewInit(): void {
    //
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
      this.totalItems = count;
      console.log('totalItems', this.totalItems);
      this.getBuyers();
    });
    // if (res.length > 0) {
    //   let doc = res.at(0) as QueryDocumentSnapshot<DocumentData>;
    //   this.eventObj = doc.data();
    //   this.eventDid = doc.id;
    //   this.service.setDid(this.eventObj, this.eventIndex);
    //
    //   this.firestoreService.getTotalItemCount(this.eventDid).subscribe(count => {
    //     this.totalItems = count;
    //     console.log('totalItems', this.totalItems);
    //     this.getBuyers();
    //   });
    //
    //   // await this.paginator.page.subscribe((event: PageEvent) => {
    //   //   console.log('pageHistory',this.pageHistory);
    //   //   this.handlePageEvent(event);
    //   // });
    //
    //   // this.getBuyers();
    // }
  }

  async getBuyers(direction: 'next' | 'prev' | 'initial' = 'initial') {
    console.log('getBuyers',direction);
    console.log('pageHistory',this.pageHistory);
    this.progressBar = true;

    let startAfterDoc: any;

    if (direction === 'next' && this.lastDoc) {
      startAfterDoc = this.lastDoc;
    } else if (direction === 'prev') {
      // This is still the tricky part. For true 'previous' using startAfter/endBefore
      // you need to either:
      // 1. Store a history of the *first* document on each page and use `endBefore`.
      //    This would require querying in reverse order.
      // 2. Store the `startAfterDoc` for each page you visit in `pageHistory` and pop from it.
      // Let's implement option 2 for simplicity, assuming we only go back one page at a time.
      if (this.pageHistory.length > 1) {
        this.pageHistory.pop(); // Remove current page's start cursor
        startAfterDoc = this.pageHistory[this.pageHistory.length - 1]; // Get the previous page's start cursor
      } else {
        startAfterDoc = undefined; // Go to first page if no history
      }
    } else if (direction === 'initial' && this.pageHistory.length > 0) {
      // If initial load and we have history, maybe reload the current page.
      startAfterDoc = this.pageHistory[this.pageHistory.length - 1];
    } else {
      startAfterDoc = undefined; // First load
    }

    // this.firestoreService.getBuyersFire(this.eventDid, this.pageSize, startAfterDoc).subscribe({
    //   next: (res: any) => {
    //     console.info('res: ', res);
    //     this.progressBar = false;
    //
    //     // res.data.forEach((r: any) => {
    //     //   console.log('r: ' + r['name']);
    //     // });
    //
    //     this.ticketCollection = res;
    //     this.originalData = this.ticketCollection;
    //     this.dataSource = new MatTableDataSource(this.ticketCollection);
    //     this.dataSource.paginator = this.paginator;
    //     this.dataSource.sort = this.sort;
    //   },
    //   error: (e) => this.progressBar = false,
    //   complete: () => console.info('complete')
    // });


    const res = await this.firestoreService.getBuyersFire(this.eventDid, this.pageSize, startAfterDoc);
    this.progressBar = false;
    console.log('dataLength',res.length);

    this.ticketCollection = res.map((doc) => doc.data());
    this.originalData = this.ticketCollection;
    this.dataSource = new MatTableDataSource(this.ticketCollection);
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  handlePageEvent(event: PageEvent) {
    console.log('Page event',event.pageIndex);
    const prevPageIndex = this.pageIndex;

    this.pageSize = event.pageSize;
    this.pageIndex = event.pageIndex;
    this.lastDoc = null; // Reset last document for new page

    if (this.pageIndex > prevPageIndex) {
      this.getBuyers('next');
    } else if (this.pageIndex < prevPageIndex) {
      this.getBuyers('prev');
    } else {
      // Page size changed on the same page. Reset history and load initial.
      this.pageHistory = []; // Clear history to ensure correct re-query
      this.getBuyers('initial');
    }

    // this.getBuyers();
  }

  // searchEvent(){
  //   if(this.queryText.length > 1) {
  //     this.drinkList = this.originalData.filter((e: any) => {
  //       return e[this.searchValue.value].toLowerCase().indexOf(this.queryText.toLowerCase()) !== -1;
  //     });
  //     this.dataSource = new MatTableDataSource(this.drinkList);
  //     this.dataSource.paginator = this.paginator;
  //     this.dataSource.sort = this.sort;
  //     this.searched = true;
  //   } else{
  //     if(this.searched) {
  //       this.dataSource = new MatTableDataSource(this.originalData);
  //       this.dataSource.paginator = this.paginator;
  //       this.dataSource.sort = this.sort;
  //       this.searched = false;
  //     }
  //   }
  // }

}
