import {Component, ViewChild} from '@angular/core';
import {MatRadioButton, MatRadioGroup} from '@angular/material/radio';
import {MatFormField, MatLabel, MatError} from '@angular/material/form-field';
import {MatInput} from '@angular/material/input';
import {MatCard, MatCardActions} from '@angular/material/card';
import {MatPaginator} from '@angular/material/paginator';
import {MatStep, MatStepper} from '@angular/material/stepper';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {
  MatCell,
  MatColumnDef,
  MatHeaderCell,
  MatHeaderRow,
  MatRow,
  MatTable,
  MatTableDataSource
} from '@angular/material/table';
import {MatToolbar} from '@angular/material/toolbar';
import {MatProgressBar} from '@angular/material/progress-bar';
import {NgIf} from '@angular/common';
import {MatDialog} from '@angular/material/dialog';
import {MatSnackBar} from '@angular/material/snack-bar';
import {StorageMap} from '@ngx-pwa/local-storage';
import {EventsService} from '../../api/events.service';
import {FirestoreService} from '../../api/firestore.service';
import {EventDataService} from '../../services/event-data.service';
import {ActivatedRoute} from '@angular/router';
import {DocumentData, QueryDocumentSnapshot} from '@angular/fire/firestore';
import {MatSort} from '@angular/material/sort';

@Component({
  selector: 'app-complimentaries',
  standalone: true,
  imports: [
    MatRadioGroup,
    MatFormField,
    MatLabel,
    MatError,
    MatInput,
    MatCardActions,
    MatRadioButton,
    MatPaginator,
    MatCard,
    MatStepper,
    MatStep,
    ReactiveFormsModule,
    MatHeaderCell,
    MatCell,
    MatHeaderRow,
    MatRow,
    MatToolbar,
    MatProgressBar,
    MatTable,
    NgIf,
    MatColumnDef
  ],
  templateUrl: './complimentaries.component.html',
  styleUrl: './complimentaries.component.scss'
})
export class ComplimentariesComponent {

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
  firstFormGroup: FormGroup | any;
  secondFormGroup: FormGroup | any;
  giveTx: boolean = false;
  email: any;
  username: any;
  recipients: any = [];
  dataSource: any;
  @ViewChild(MatPaginator) paginator: MatPaginator | any;
  @ViewChild(MatSort, {static: true}) sort: MatSort | any;

  displayedColumns: string[] = ['name', 'phone', 'qty'];

  getErrorMessage() {
    if (this.firstFormGroup.phone.hasError('required')) {
      return 'You must enter a value';
    }

    return this.firstFormGroup.phone.hasError('phone') ? 'Not a valid phone number' : '';
  }
  constructor(
    private route: ActivatedRoute,
    private service: EventDataService,
    public firestoreService: FirestoreService,
    public dialog: MatDialog,
    public _snackBar: MatSnackBar,
    private _formBuilder: FormBuilder,
    private storage: StorageMap,
    private eventService: EventsService,
  ) {
    //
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
    console.log('services: 1');

    await this.getFireEvent();
  }

  async getFireEvent() {
    this.progressBar = true;
    // const res = await this.firestoreService.getEvent(Number(this.eventId));
    // let doc = res.at(0) as QueryDocumentSnapshot<DocumentData>;
    this.eventObj = await this.firestoreService.getEvent(this.eventDid);
    this.service.setDid(this.eventObj, this.eventIndex);
    await this.getCompRecipients();
    // if (res.length > 0) {
    //   let doc = res.at(0) as QueryDocumentSnapshot<DocumentData>;
    //   this.eventObj = doc.data();
    //   this.eventDid = doc.id;
    //   this.service.setDid(this.eventObj, this.eventIndex);
    //   await this.getCompRecipients();
    // }
  }

  async getCompRecipients() {
    this.progressBar = true;
    this.recipients = [];
    let querySnapshot = await this.firestoreService.getRecipients(this.eventDid);
    querySnapshot.forEach((doc) => {
      // doc.data() is never undefined for query doc snapshots
      console.log(doc.id, " => ", doc.data());
      this.recipients.push(doc.data());
    });

    // this.recipients = await this.firestoreService.getRecipients(this.eventDid);
    console.log(`recipients length: ${this.recipients.length}`);
    this.dataSource = new MatTableDataSource(this.recipients);
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.progressBar = false;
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
    // console.log(`Tx length: ${this.tx.length}`);
    this.progressBar = false;
  }

  async giveComp() {
    await this.getFireTickets();
    const token = this.storage.get('token');
    token.subscribe((value: any) => {
      console.log('token values: ' + value.email + value.username);
      this.email = value.email;
      this.username = value.username;
    });

    // this.firstFormGroup = this._formBuilder.group({
    //   phone: ['', [Validators.required, Validators.pattern(/^\s*(?:\+?(\d{1,3}))?([-. (]*(\d{3})[-. )]*)?((\d{3})[-. ]*(\d{2,4})(?:[-.x ]*(\d+))?)\s*$/gm)]]
    // });
    // this.secondFormGroup = this._formBuilder.group({
    //   ticket: [this.tx[0], Validators.required],
    //   qty: [this.tx[0].data().admits>1?this.tx[0].data().admits:1, [
    //     Validators.required,
    //     this.tx[0].data().admits>1?Validators.min(this.tx[0].data().admits):Validators.min(1),
    //     this.tx[0].data().admits>1?Validators.max(this.tx[0].data().admits):Validators.max(10)]]
    // });

    this.firstFormGroup = this._formBuilder.group({
      phone: ['', [Validators.required, Validators.pattern(/^\s*(?:\+?(\d{1,3}))?([-. (]*(\d{3})[-. )]*)?((\d{3})[-. ]*(\d{2,4})(?:[-.x ]*(\d+))?)\s*$/gm)]]
    });
    this.secondFormGroup = this._formBuilder.group({
      ticket: [this.tx[0], Validators.required],
      qty: [1, [Validators.required, Validators.min(1), Validators.max(10)]]
    });

    this.giveTx = true;
  }

  async checkPhone(stepper: MatStepper) {
    this.progressBar = true;
    if (this.firstFormGroup.valid) {
      const res = await this.firestoreService.checkPhone({phone: this.firstFormGroup.value.phone.trim()});
      if (res.length > 0) {
        let doc = res.at(0) as QueryDocumentSnapshot<DocumentData>;
        this.progressBar = false;
        this.user = doc.data();
        console.log(`this.user: ${doc.data()['phone']}`);
        stepper.next();
      } else {
        this._snackBar.open('User doesn\'t exit', 'OK', {
          duration: 6000
        });
        this.firstFormGroup.reset();
        this.progressBar = false;
      }
    } else {
      this.progressBar = false;
    }
  }

  async send(stepper: MatStepper) {
    const date = new Date(this.eventObj.sdt);
    const startDate = date.toISOString().slice(0, 10);
    const msse = date.getTime();
    console.log(" email check ", this.secondFormGroup.value);
    this.progressBar = true;
    const invitee = {uid: this.user['uid'], username: this.user['username'], avatar: this.user['avatar'], phone: this.user['phone']};
    const plotter = {uid: '', username: this.email, avatar: '', phone: ''};
    const details = {eventId: this.eventDid, title: this.eventData.title, description: this.eventData.description, startDateTime: this.eventObj.sdt, endDateTime: this.eventObj.edt};
    const ticketDetails = {ticketId: '', type: 'ticket', imageUrl: this.secondFormGroup.value.ticket.data().templateUrl, used: false, name: this.secondFormGroup.value.ticket.data().name};
    const ticket = {
      active: this.secondFormGroup.value.ticket.data().active,
      admits: this.secondFormGroup.value.ticket.data().admits,
      colour: this.secondFormGroup.value.ticket.data().colour,
      did: this.secondFormGroup.value.ticket.data().did,
      name: this.secondFormGroup.value.ticket.data().name,
      price: this.secondFormGroup.value.ticket.data().price,
      qty: this.secondFormGroup.value.ticket.data().admits>1?1:this.secondFormGroup.value.qty,
      sold: this.secondFormGroup.value.ticket.data().sold,
      templateUrl: this.secondFormGroup.value.ticket.data().templateUrl,
    }
    const data = {
      plotter: plotter,
      invitee: invitee,
      favorite: false, // Sustitute for status
      seen: false,
      startDate: startDate,
      msse: msse,
      canceled: false,
      eventId: this.eventDid,
      details: details,
      ticket: ticketDetails,
      venue: {},
      deletedAt: '',
    };

    const mmParams = {};

    const extras = {
      platform: 'manager',
      pushTkn: this.user['fcmToken']
    };

    const paymentMethod = 'none';

    const allParam = {paymentMethod: paymentMethod, order:[ticket], data: data, mmParams: mmParams, extras: extras};

    console.log('data: ' + allParam.order[0].qty);
    this.eventService.createComp(allParam).subscribe({
      next: async (res: any) => {
        this.progressBar = false;
        console.log('res: ' + res.message);
        if (res.message === 'Successful') {
          this._snackBar.open('Ticket has been sent', 'OK', {
            duration: 6000
          });
          this.firstFormGroup.reset();
          stepper.previous();
          this.user = null;
          this.giveTx = false
          await this.getCompRecipients();
        } else {
          this._snackBar.open('Something is wrong', '', {
            duration: 3000
          });
          this.progressBar = false;
        }
      },
      error: (e) => {
        this.progressBar = false;
      },
      complete: () => console.info('complete')
    });
  }

}
