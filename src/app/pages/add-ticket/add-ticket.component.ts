import {Component, Inject} from '@angular/core';
import {MatOption} from '@angular/material/autocomplete';
import {MatFormField, MatLabel, MatError, MatHint} from '@angular/material/form-field';
import {MatSelect} from '@angular/material/select';
import {MatCard, MatCardActions, MatCardTitle} from '@angular/material/card';
import {MatProgressBar} from '@angular/material/progress-bar';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {EventsService} from '../../api/events.service';
import {FirestoreService} from '../../api/firestore.service';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {MatInput} from '@angular/material/input';
import {MatButton} from '@angular/material/button';
import {NgForOf, NgIf} from '@angular/common';

interface SalesChannel {
  value: string;
  viewValue: string;
}
@Component({
  selector: 'app-add-ticket',
  standalone: true,
  imports: [
    MatOption,
    MatSelect,
    MatLabel,
    MatFormField,
    MatError,
    MatHint,
    MatCardActions,
    MatProgressBar,
    MatInput,
    MatButton,
    ReactiveFormsModule,
    MatCardTitle,
    MatCard,
    NgIf,
    NgForOf
  ],
  templateUrl: './add-ticket.component.html',
  styleUrl: './add-ticket.component.scss'
})
export class AddTicketComponent {

  did: any;
  salesChannel: SalesChannel[] = [
    {value: 'all', viewValue: 'All Channels'},
    {value: 'app', viewValue: 'App Only'},
    {value: 'web', viewValue: 'Website Only'},
    {value: 'pos', viewValue: 'POS Only'},
  ];
  formData = new FormGroup({
    templateUrl: new FormControl(''),
    name: new FormControl('', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]),
    description: new FormControl('', [Validators.maxLength(150)]),
    qty: new FormControl(1, [Validators.required]),
    price: new FormControl(0, [Validators.pattern('^((0(\\.\\d{1,2})?)|([1-9]\\d*(\\.\\d{1,2})?))$')]),
    admits: new FormControl(1, [Validators.required, Validators.min(1), Validators.max(10)]),
    platform: new FormControl<SalesChannel>(this.salesChannel[0], {
      validators: [Validators.required],
      nonNullable: true,
    }),
  });
  progressBar: boolean = false;
  public compList: any[] = [];
  selectedChannel: string = "All";

  constructor(
    private eventService: EventsService,
    public firestoreService: FirestoreService,
    public dialogRef: MatDialogRef<AddTicketComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {
    this.did = data.params.did;
  }

  ngOnInit() {
    this.getTicketTemps();
  }

  getTicketTemps() {
    if (this.compList.length === 0) {
      console.log('fetch templates');
      this.progressBar = true;
      this.eventService.getCompTemps().subscribe({
        next: (res: any) => {
          this.progressBar = false;
          this.compList = res.data;
          console.log('comp list: ' + this.compList);
        },
        error: () => this.progressBar = false,
        complete: () => console.info('completed')
      });
    }
  }

  dismissModal() {
    this.dialogRef.close({new: true});
  }

  async submit() {
    if (!this.formData.valid) {
      return;
    }
    this.progressBar = true;
    const data = {
      did: '',
      templateUrl: this.formData.controls.templateUrl.value,
      name: this.formData.controls.name.value,
      price: this.formData.controls.price.value,
      qty: this.formData.controls.qty.value,
    };

    const tktDoc = {
      templateUrl: this.formData.controls.templateUrl.value,
      name: this.formData.controls.name.value,
      price: this.formData.controls.price.value,
      qty: this.formData.controls.qty.value,
      sold: 0,
      admits: this.formData.controls.admits.value,
      platform: this.formData.controls.platform.value.value,
      active: true,
      colour: {},
      description: this.formData.controls.description.value
    }

    console.log('final ticketData: ' + tktDoc['platform']);

    // send http request
    await this.firestoreService.addTicket(data, this.did, tktDoc);
    this.formData.reset();
    this.progressBar = false;
    this.dismissModal();
  }

}
