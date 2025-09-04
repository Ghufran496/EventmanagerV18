import {Component, ElementRef, EventEmitter, Output, ViewChild} from '@angular/core';
import {MatError, MatFormField, MatLabel} from '@angular/material/form-field';
import {MatCard, MatCardActions, MatCardContent, MatCardTitle} from '@angular/material/card';
import {MatProgressBar} from '@angular/material/progress-bar';
import {MatDatepickerToggle} from '@angular/material/datepicker';
import {MatInput} from '@angular/material/input';
import {MatAutocomplete, MatAutocompleteTrigger, MatOption} from '@angular/material/autocomplete';
import {filter} from 'rxjs';
import {
  AbstractControl,
  AbstractControlOptions,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import {EventsService} from '../../api/events.service';
import {DatePipe, NgIf} from '@angular/common';
import {ActivatedRoute, Router} from '@angular/router';
import {AuthService} from '../../api/auth.service';
import {StorageMap} from '@ngx-pwa/local-storage';
import {MatSnackBar} from '@angular/material/snack-bar';
import {NgxMatDatetimePicker} from 'ngx-mat-datetime-picker';

@Component({
  selector: 'app-event-add',
  standalone: true,
  imports: [
    MatError,
    MatLabel,
    MatFormField,
    MatCardActions,
    MatProgressBar,
    MatDatepickerToggle,
    MatInput,
    MatAutocomplete,
    MatOption,
    MatAutocompleteTrigger,
    ReactiveFormsModule,
    MatCardContent,
    MatCardTitle,
    MatCard,
    NgIf,
    NgxMatDatetimePicker
  ],
  templateUrl: './event-add.component.html',
  styleUrl: './event-add.component.scss'
})
export class EventAddComponent {

  // protected readonly filter = filter;

  public query = '';
  public cityId = '';
  public filteredList = [];
  public curfilteredList = [];
  public elementRef: any;
  cities: any = [];
  public queryCur: string = '';
  minDate = Date();
  plotStartTime: any;
  plotEndTime: any;
  formData: FormGroup | any;
  pipe = new DatePipe('en-US'); // Use your own locale
  addForm: boolean = false;
  editForm: boolean = false;
  progressBar: boolean = false;
  useravatar: string = '';
  username: string = '';
  @Output() create = new EventEmitter<any>();
  @ViewChild('input') input: ElementRef<HTMLInputElement> = {} as ElementRef;
  public compList: any[] = [];
  todayDate:Date = new Date();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private eventService: EventsService,
    private formBuilder: FormBuilder,
    public user: AuthService,
    private storage: StorageMap,
    public _snackBar: MatSnackBar,
  ) {
    // const today = Date.now();
    // const currentDate = this.pipe.transform(' Fri May 14 2021 00:00:00 GMT+0300 (East Africa Time)', 'yyyy-MM-dd');
    // console.log('time: ' + currentDate);
    this.filteredList = this.cities.slice();

    this.formData = this.formBuilder.group({
      canceled: false,
      sdt: '',
      edt: '',
      sdt_mili: '',
      edt_mili: '',
      city_id: ['', [Validators.required]],
      city_name: ['', [Validators.required]],
      country_id: ['', [Validators.required]],
      country_name: ['', [Validators.required]],
      // issuedQty: [1, [Validators.required]],
      // templateUrl: ['', [Validators.required]],
      title: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      description: ['', [Validators.minLength(2), Validators.maxLength(5000)]],
      plotter: this.formBuilder.group({
        uid: [''],
        username: [''],
        avatar: ['']
      }),
      venue: ['', [Validators.required, Validators.pattern('[.,-_\\w\\s\\d]+'), Validators.maxLength(200)]],
      organised_by: ['', [Validators.minLength(2), Validators.maxLength(50)]],
      entry_price: ['', [Validators.required]],

      dates: this.formBuilder.group({
        start_date_time: ['', [Validators.required]],
        end_date_time: ['', [Validators.required]],
        start_time: [''],
        end_time: [''],
      }, {validator: this.dateConfirming} as AbstractControlOptions),

      visibility: ['0', [Validators.required]],
    });
  }

  ngOnInit() {
    const token = this.storage.get('token');
    token.subscribe((value: any) => {
      console.log('home comp token_type: ' + value.token_type, 'home comp username: ' + value.fbPp);
      this.username = value.username;
      this.useravatar = value.fbPp != null ? value.fbPp : '';
      this.getTicketTemps();
    });
  }

  /******* Ticket add *********/
  getTicketTemps() {
    if (this.compList.length === 0) {
      console.log('fetch templates');
      this.progressBar = true;
      this.getCityArray();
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

  dateConfirming(c: AbstractControl | any): { invalid: boolean } {
    if (c.get('start_date_time').value > c.get('end_date_time').value) {
      console.log('startdate  ' + (c.get('start_date_time').value));
      console.log('enddate  ' + (c.get('end_date_time').value));
      console.log('The time is invalid');
      return {invalid: true};
    }  else {
      console.log('startdate  ' + (c.get('start_date_time').value));
      console.log('enddate  ' + (c.get('end_date_time').value));
      console.log('The time is valid');
      return {invalid: false};
    }
  }

  getCityArray() {
    this.user.getCities().subscribe(async (data: any) => {
      // data from api
      this.cities = await data.data[0].cities;
      this.queryCur = await data.data[0].cur_code;

      console.info('In getcity');

      if (this.addForm) {
        this.formData.get('country_id').setValue(data.data[0].id);
        this.formData.get('country_name').setValue(data.data[0].name);
        console.info('country: ', this.formData.get('country_name').value);
      } else {
        //
      }
      // console.info('cities: ', this.cities);
    });
  }

  // Another get cities that has to be merged with first function
  CityArray() {
    this.user.getCities().subscribe(async (data: any) => {
      // data from api
      this.cities = await data.data[0].cities;
      this.queryCur = await data.data[0].cur_code;

      return this.cities;
    });

    return [];
  }

  // filter() {
  //   console.log(this.cities);
  //   if (this.query !== '') {
  //     this.filteredList = this.cities.filter((el: any) => {
  //       return el.name.toLowerCase().indexOf(this.query.toLowerCase()) > -1;
  //     });
  //   } else {
  //     this.filteredList = [];
  //   }
  // }
  filter(): void {
    // console.log(this.cities);
    const filterValue = this.input.nativeElement.value.toLowerCase();
    this.filteredList = this.cities.filter((city: any) => city.name.toLowerCase().includes(filterValue));
  }

  select(city: { name: string; id: string; country_id: number}) {
    this.query = city.name;
    this.formData.get('city_name').setValue(city.name);
    this.formData.get('city_id').setValue(city.id);
    this.formData.get('country_id').setValue(city.country_id);
    this.cityId = city.id;
    this.filteredList = [];
  }

  async submit() {
    let s = new Date(this.formData.controls.dates.controls.start_date_time.value).getTime()
    let e = new Date(this.formData.controls.dates.controls.end_date_time.value).getTime()

    if (s !> e) {
      console.log('In if statement: ');
      return;
    }

    this.progressBar = true;
    this.formData.get('sdt').setValue(this.formData.controls.dates.controls.start_date_time.value);
    this.formData.get('edt').setValue(this.formData.controls.dates.controls.end_date_time.value);
    this.formData.get('sdt_mili').setValue(Date.parse(this.formData.controls.dates.controls.start_date_time.value));
    this.formData.get('edt_mili').setValue(Date.parse(this.formData.controls.dates.controls.end_date_time.value));
    // this.formData.get('plotter').setValue({'uid': '', 'username': 'Plotavenue', 'avatar': this.avatar});

    const startDate = this.pipe.transform(this.formData.controls.dates.controls.start_date_time.value, 'yyyy-MM-dd');
    const startTime = this.pipe.transform(this.formData.controls.dates.controls.start_date_time.value, 'HH:mm');
    const startDateTime = startDate + 'T' + startTime;
    console.log('startDatetime: ' + startDateTime);
    const endDate = this.pipe.transform(this.formData.controls.dates.controls.end_date_time.value, 'yyyy-MM-dd');
    const endTime = this.pipe.transform(this.formData.controls.dates.controls.end_date_time.value, 'HH:mm');
    const endDateTime = endDate + 'T' + endTime;
    console.log('endDatetime: ' + endDateTime);
    console.log('startDatetime millis: ' + this.pipe.transform(Date.parse(this.formData.controls.dates.controls.start_date_time.value),'yyyy-MM-dd HH:mm:sss'));
    console.log('startDatetime millis2: ' + this.pipe.transform(Date.now(),'yyyy-MM-dd HH:mm:sss'));
    this.formData.controls.dates.get('start_date_time').setValue(startDateTime);
    this.formData.controls.dates.get('end_date_time').setValue(endDateTime);
    this.formData.controls.dates.get('start_time').setValue(startTime);
    this.formData.controls.dates.get('end_time').setValue(endTime);
    this.formData.controls.plotter.get('username').setValue(this.username);
    this.formData.controls.plotter.get('avatar').setValue(this.useravatar);


    console.log('form validity: ', this.formData.valid);
    console.log('form validity: ', this.formData.value);

    // if (!this.formData.valid) {
    //   return;
    // }

    // this.formData.get('hangoutId').setValue(this.hangoutId);

    await this.eventService.addEvent(this.formData).subscribe({
      next: (res: any) => {
        console.log('res: ' + res.data);
        if (res.data !== 'invalid dates') {
          this.formData.reset();
          this.progressBar = false;
          this.create.emit({
            close: true,
            new: true,
          });
          this._snackBar.open('Your Event has been create successfully.', '', {
            duration: 3000
          });
        } else {
          this.progressBar = false;
        }
      },
      error: (error: any) => {
        console.log('error: ' + error);
        this.progressBar = false;
      },
      complete: () => console.info('complete')
    });
  }

  dismissModal() {
    this.create.emit({
      close: true,
      new: false,
    });
  }
}
