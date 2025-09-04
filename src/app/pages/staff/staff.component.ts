import { Component } from '@angular/core';
import {FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatFormField, MatLabel} from '@angular/material/form-field';
import {MatStep, MatStepLabel, MatStepper} from '@angular/material/stepper';
import {MatSlideToggle, MatSlideToggleChange} from '@angular/material/slide-toggle';
import {NgIf, NgForOf} from '@angular/common';
import {MatCard, MatCardActions, MatCardContent} from '@angular/material/card';
import {MatButton, MatFabButton} from '@angular/material/button';
import {MatToolbar} from '@angular/material/toolbar';
import {MatProgressBar} from '@angular/material/progress-bar';
import {MatDivider} from '@angular/material/divider';
import {MatIcon} from '@angular/material/icon';
import {MatInput} from '@angular/material/input';
import {MatList} from '@angular/material/list';
import {CancelOkDialogComponent} from '../../components/cancel-ok-dialog/cancel-ok-dialog.component';
import {FirestoreService} from '../../api/firestore.service';
import {ActivatedRoute, Router} from '@angular/router';
import {EventsService} from '../../api/events.service';
import {EventDataService} from '../../services/event-data.service';
import {MatSnackBar} from '@angular/material/snack-bar';
import {MatDialog} from '@angular/material/dialog';
import {DocumentData, QueryDocumentSnapshot} from '@angular/fire/firestore';

@Component({
  selector: 'app-staff',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatFormField,
    MatLabel,
    MatStep,
    MatStepper,
    MatSlideToggle,
    NgIf,
    NgForOf,
    MatCardActions,
    MatButton,
    MatToolbar,
    MatCard,
    MatProgressBar,
    MatDivider,
    MatCardContent,
    MatIcon,
    MatFabButton,
    MatStepLabel,
    MatInput,
    MatList
  ],
  templateUrl: './staff.component.html',
  styleUrl: './staff.component.scss'
})
export class StaffComponent {

  public eventId: any;
  public coverImage: any;
  public coverImageId: any;
  public eventInfo: any;
  public eventIndex: any;
  public fbProgBar: boolean = false;
  public managers: any[] = [];
  progressBar: boolean = false;
  // roleEdit: boolean = false;
  value: string = "0";
  currentManager: any;
  addStaff: boolean = false;

  email = new FormControl('', [Validators.email, Validators.required]);
  s = new FormControl(false, );
  role = 4;
  public showRoles = false;
  public  user: any;
  private new = false;
  firstFormGroup: FormGroup | any;
  secondFormGroup: FormGroup | any;
  userExits: boolean = true;

  constructor(
    private route: ActivatedRoute,
    public eventData: EventsService,
    private service: EventDataService,
    public firestoreService: FirestoreService,
    private router: Router,
    public _snackBar: MatSnackBar,
    public dialog: MatDialog,
    private _formBuilder: FormBuilder
  ) { }

  ngOnInit(): void {
    this.eventIndex = this.route.snapshot.paramMap.get('id');
    this.getData();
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

    this.eventInfo = data;
    this.eventId = this.eventInfo.did;
    // this.coverImageId = this.eventInfo.photo_id;
    // this.coverImage = this.eventInfo.photo
    //   ? this.eventInfo.photo.file
    //   : null;
    // this.adminLevel = this.hangInfo.pivot.level;

    this.fbProgBar = true;
    console.log('services: 1',this.eventInfo.did);

    await this.getAdmins();
  }

  async getAdmins() {
    console.log('managerLength: ');
    this.managers = [];
    this.progressBar = true;
    const querySnapshot = await this.firestoreService.getAdmins(this.eventId);
    this.progressBar = false
    querySnapshot.forEach((doc) => {
      console.log(doc.id, " => ", doc.data());
      this.managers.push(doc);
      // console.log('managerLength: ' + typeof this.managers[0].level);
      // this.managers.forEach((manager: any) => {
      //   console.log('manager: ' + manager.id);
      // });
    });
  }

  goBack() {
    this.router.navigate(['/dashboard/event-detail/' + this.eventIndex]);
  }

  async checkEmail(stepper: MatStepper) {
    this.progressBar = true;
    const index = this.managers.findIndex(manager => manager.data().email === this.firstFormGroup.value.email.trim());
    if (index < 0) {
      if (this.firstFormGroup.valid) {
        const res = await this.firestoreService.checkEmail({email: this.firstFormGroup.value.email.trim()});
        if (res.length > 0) {
          let doc = res.at(0) as QueryDocumentSnapshot<DocumentData>;
          this.progressBar = false;
          // this.user = doc.data();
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
    } else {
      this._snackBar.open('User already exists', '', {
        duration: 6000
      });
      this.firstFormGroup.reset();
      this.progressBar = false;
    }
  }

  async send(stepper: MatStepper) {
    console.log(" email check ", this.secondFormGroup.value);
    this.progressBar = true;
    const data = {
      eventId: this.eventId,
      sell: this.secondFormGroup.value.sellTx,
      scan: this.secondFormGroup.value.scanTx,
      email: this.firstFormGroup.value.email,
      sdt: this.eventInfo.sdtMili,
      edt: this.eventInfo.edtMili,
      ticketsSold: 0,
      soldAmount: 0,
      ticketsScanned: 0,
      scannedAmount: 0
    };
    console.log('data: ' + data.email);
    const res = await this.firestoreService.addAdmin(data);
    if (res === 'Successful') {
      this._snackBar.open('Manager has been added', 'OK', {
        duration: 6000
      });
      this.progressBar = false;
      this.firstFormGroup.reset();
      stepper.previous();
      this.user = null;
      await this.getAdmins();
    } else {
      this._snackBar.open('Something is wrong', '', {
        duration: 3000
      });
    }
  }

  async addAdmin() {

    this.firstFormGroup = this._formBuilder.group({
      email: ['', [Validators.required, Validators.email]]
    });
    this.secondFormGroup = this._formBuilder.group({
      sellTx: false,
      scanTx: false
    });

    this.addStaff = true;
  }

  // showLevel(manager: any) {
  //   this.currentManager = manager;
  //   this.value = manager.level.toString();
  //   console.log('value: ' + this.value + ' type: ' + typeof +this.value);
  //   this.roleEdit = !this.roleEdit;
  // }

  async update($event: MatSlideToggleChange, name: string, managerId: any) {
    // console.log('value: ' + +this.value);
    let data = name == 'sell'?{
      sell: $event.checked
    }:{
      scan: $event.checked
    }
    this.progressBar = true;
    const res = await this.firestoreService.editAdmin(managerId,data);
    if (res === 'Successful') {
      await this.getAdmins();
      this.progressBar = false;
      this._snackBar.open('Role has been updated', '', {
        duration: 6000
      });
    } else {
      this._snackBar.open('Something is wrong', '', {
        duration: 3000
      });
    }
  }

  async removeAdmin(managerId: any) {
    const dialogRef = this.dialog.open(CancelOkDialogComponent);

    dialogRef.afterClosed().subscribe(async (result: any) => {
      console.log(`Dialog result: ${result}`);
      if (result) {
        this.progressBar = true;

        let res = await this.firestoreService.removeAdmin(managerId);
        if (res === 'Successful') {
          // this.managers.splice(this.managers.findIndex(element => element === manager), 1);
          await this.getAdmins();
          this.progressBar = false;
        } else {
          this.progressBar = false;
        }
      }
    });
  }

}
