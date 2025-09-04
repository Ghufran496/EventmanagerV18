import { Component } from '@angular/core';
import {MatError, MatFormField, MatLabel} from '@angular/material/form-field';
import {MatCard, MatCardActions, MatCardContent, MatCardTitle} from '@angular/material/card';
import {MatProgressBar} from '@angular/material/progress-bar';
import {MatButton} from '@angular/material/button';
import {NgIf, DatePipe} from '@angular/common';
import {MatInput} from '@angular/material/input';
import {MatDatepickerToggle} from '@angular/material/datepicker';
import {MatAutocomplete, MatAutocompleteTrigger, MatOption} from '@angular/material/autocomplete';
import {filter} from 'rxjs';
import {MatLine} from '@angular/material/core';
import {ReactiveFormsModule} from '@angular/forms';
import {NgxMatDatetimePicker} from 'ngx-mat-datetime-picker';

@Component({
  selector: 'app-event-edit',
  standalone: true,
  imports: [
    MatFormField,
    MatLabel,
    MatCardActions,
    MatProgressBar,
    MatButton,
    NgIf,
    DatePipe,
    MatInput,
    MatError,
    MatDatepickerToggle,
    MatAutocomplete,
    MatOption,
    MatAutocompleteTrigger,
    MatLine,
    MatCard,
    MatCardTitle,
    MatCardContent,
    ReactiveFormsModule,
    NgxMatDatetimePicker
  ],
  templateUrl: './event-edit.component.html',
  styleUrl: './event-edit.component.scss'
})
export class EventEditComponent {

  formData: any;
  progressBar: boolean = false;
  todayDate: Date = new Date();

  filter(): void {
    // Implementation for filter method
  }

  select(value: any): void {
    // Implementation for select method
  }

  submit(): void {
    // Implementation for submit method
  }

  dismissModal(): void {
    // Implementation for dismissModal method
  }
}
