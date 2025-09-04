import { Component } from '@angular/core';
import {MatToolbar} from '@angular/material/toolbar';
import {MatProgressBar} from '@angular/material/progress-bar';
import {
  MatCard,
  MatCardActions,
  MatCardContent,
  MatCardImage,
  MatCardSubtitle,
  MatCardTitle
} from '@angular/material/card';
import {MatButton} from '@angular/material/button';
import {NgIf, NgForOf} from '@angular/common';
import {MatSlideToggle} from '@angular/material/slide-toggle';
import {MatDivider} from '@angular/material/divider';
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {DocumentData, QueryDocumentSnapshot} from '@angular/fire/firestore';
import {BreakpointObserver, Breakpoints} from '@angular/cdk/layout';
import {ActivatedRoute} from '@angular/router';
import {EventDataService} from '../../services/event-data.service';
import {FirestoreService} from '../../api/firestore.service';
import {MatDialog} from '@angular/material/dialog';
import {MatSnackBar} from '@angular/material/snack-bar';
import {AddTicketComponent} from '../add-ticket/add-ticket.component';
import {CancelOkDialogComponent} from '../../components/cancel-ok-dialog/cancel-ok-dialog.component';

@Component({
  selector: 'app-tickets',
  standalone: true,
  imports: [
    MatToolbar,
    MatProgressBar,
    MatCard,
    MatButton,
    NgIf,
    NgForOf,
    MatCardTitle,
    MatCardContent,
    MatCardActions,
    MatCardSubtitle,
    MatSlideToggle,
    MatDivider,
    MatCardImage
  ],
  templateUrl: './tickets.component.html',
  styleUrl: './tickets.component.scss'
})
export class TicketsComponent {

  public eventIndex: any;
  public eventId: any;
  public eventData: any;
  public fbProgBar: boolean = false;
  public progressBar: boolean = true;
  public eventObj: DocumentData | any;
  public eventDid: any;
  tktSet: boolean = false;
  tx: any = [];
  public  user: any;

  cols : number | any;

  gridByBreakpoint = {
    xl: 3,
    lg: 3,
    md: 3,
    sm: 2,
    xs: 1
  };
  breakpoint: any;

  phone = new FormControl('', [Validators.required, Validators.pattern(/^\s*(?:\+?(\d{1,3}))?([-. (]*(\d{3})[-. )]*)?((\d{3})[-. ]*(\d{2,4})(?:[-.x ]*(\d+))?)\s*$/gm)]);
  firstFormGroup: FormGroup | any;
  secondFormGroup: FormGroup | any;
  giveTx: boolean = false;
  getErrorMessage() {
    if (this.phone.hasError('required')) {
      return 'You must enter a value';
    }

    return this.phone.hasError('phone') ? 'Not a valid phone number' : '';
  }

  constructor(
    private breakpointObserver: BreakpointObserver,
    private route: ActivatedRoute,
    private service: EventDataService,
    public firestoreService: FirestoreService,
    public dialog: MatDialog,
    public _snackBar: MatSnackBar,
    private _formBuilder: FormBuilder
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
  }

  ngOnInit(): void {
    this.eventIndex = this.route.snapshot.paramMap.get('id');
    this.getData();
    // this.createChart();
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
    console.log('services: 1', this.eventData);

    await this.getFireEvent();
  }

  async getFireEvent() {
    this.progressBar = true;
    // const res = await this.firestoreService.getEvent(Number(this.eventId));
    // let doc = res.at(0) as QueryDocumentSnapshot<DocumentData>;
    this.eventObj = await this.firestoreService.getEvent(this.eventDid);
    this.service.setDid(this.eventObj, this.eventIndex);
    await this.getFireTickets();
    // if (res.length > 0) {
    //   let doc = res.at(0) as QueryDocumentSnapshot<DocumentData>;
    //   this.eventObj = doc.data();
    //   this.eventDid = doc.id;
    //   this.service.setDid(this.eventObj, this.eventIndex);
    //   await this.getFireTickets();
    // }
  }

  addTicket() {
    const dialogRef = this.dialog.open(AddTicketComponent, {
      height: '90%',
      width: '60%',
      data: {header: 'Add Ticket', message: '', params: {did: this.eventData.did,}}
    });

    dialogRef.afterClosed().subscribe(async result => {
      // console.log('The dialog was closed', result.new);
      // this.animal = result;
      if(result.new){
        await this.getFireEvent();
      }
    });
  }

  async removeTicket(ticket: QueryDocumentSnapshot) {
    const data = {
      did: ticket.id,
      templateUrl: ticket.data()['templateUrl'],
      name: ticket.data()['name'],
      price: ticket.data()['price'],
      qty: ticket.data()['qty'],
    };
    const dialogRef = this.dialog.open(CancelOkDialogComponent);

    dialogRef.afterClosed().subscribe(async result => {
      console.log(`Dialog result: ${result}`);
      if (result) {
        this.progressBar = true;
        await this.firestoreService.removeTicket(data, this.eventData.did,ticket.id);
        await this.getFireTickets();
        this.progressBar = false;
      }
    });
  }

  disableTkt(checked: boolean, ticket: any) {
    const dialogRef = this.dialog.open(CancelOkDialogComponent);

    dialogRef.afterClosed().subscribe(async result => {
      console.log(`Dialog result: ${result}`);
      if (result) {
        this.progressBar = true;
        let res = await this.firestoreService.disableTicket(checked, this.eventData.did, ticket);
        if (res === "success") {
          await this.getFireTickets();
        }
      }
    });
  }

  async getFireTickets() {
    this.progressBar = true;
    this.tx = [];
    let querySnapshot = await this.firestoreService.getTickets(this.eventDid);
    querySnapshot.forEach((doc) => {
      // doc.data() is never undefined for query doc snapshots
      console.log(doc.id, " => ", doc.data());
      this.tx.push(doc);
    });
    console.log(`Tx length: ${this.tx.length}`);
    this.progressBar = false;
  }

  async sendComp() {

    this.firstFormGroup = this._formBuilder.group({
      email: ['', [Validators.required, Validators.email]]
    });
    this.secondFormGroup = this._formBuilder.group({
      sellTx: false,
      scanTx: false
    });

    this.giveTx = true;
  }

}
