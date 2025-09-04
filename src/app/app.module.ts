import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { NavComponent } from './pages/nav/nav.component';
import { LandingComponent } from './pages/landing/landing.component';
import { EventAddComponent } from './pages/event-add/event-add.component';
import { EventDetailComponent } from './pages/event-detail/event-detail.component';
import { EventEditComponent } from './pages/event-edit/event-edit.component';
import { EventImageModalComponent } from './pages/event-image-modal/event-image-modal.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import {MatStepperModule} from "@angular/material/stepper";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {MatInputModule} from "@angular/material/input";
import {MatProgressBarModule} from "@angular/material/progress-bar";
import {MatCardModule} from "@angular/material/card";
import {MatToolbarModule} from "@angular/material/toolbar";
import {HttpClientModule} from "@angular/common/http";
import {getFirestore, provideFirestore} from "@angular/fire/firestore";
import {getAuth, provideAuth} from "@angular/fire/auth";
import {firebaseConfig} from "./api/fire_cred";
import {initializeApp, provideFirebaseApp} from "@angular/fire/app";
import {MatButtonModule} from "@angular/material/button";
import { EventsComponent } from './pages/events/events.component';
import {MatMenuModule} from "@angular/material/menu";
import {MatSidenavModule} from "@angular/material/sidenav";
import {MatListModule} from "@angular/material/list";
import {MatIconModule} from "@angular/material/icon";
import { HomeComponent } from './pages/home/home.component';
import {MatGridListModule} from "@angular/material/grid-list";
import {MatSelectModule} from "@angular/material/select";
import {
  NgxMatDatetimePickerModule,
  NgxMatNativeDateModule,
  NgxMatTimepickerModule
} from "@angular-material-components/datetime-picker";
import {MatDatepickerModule} from "@angular/material/datepicker";
import {MatRadioModule} from "@angular/material/radio";
import {MatSnackBarModule} from "@angular/material/snack-bar";
import {MatAutocompleteModule} from "@angular/material/autocomplete";
import { EventComponent } from './pages/event/event.component';
import {MatDialogModule} from "@angular/material/dialog";
import {MatCheckboxModule} from "@angular/material/checkbox";
import { AddTicketComponent } from './pages/add-ticket/add-ticket.component';
import { CancelOkDialogComponent } from './components/cancel-ok-dialog/cancel-ok-dialog.component';
import { ContentViewDialogComponent } from './components/content-view-dialog/content-view-dialog.component';
import {MatButtonToggleModule} from "@angular/material/button-toggle";
import { ImageModalComponent } from './pages/image-modal/image-modal.component';
import {ImageCropperComponent} from "ngx-image-cropper";
import { ImgCropperComponent } from './pages/img-cropper/img-cropper.component';
import { StaffComponent } from './pages/staff/staff.component';
import {MatSlideToggleModule} from "@angular/material/slide-toggle";
import { MetricsComponent } from './pages/metrics/metrics.component';
import { TicketsComponent } from './pages/tickets/tickets.component';
import { ComplimentariesComponent } from './pages/complimentaries/complimentaries.component';
import {MatTableModule} from "@angular/material/table";
import {MatSortModule} from "@angular/material/sort";
import {MatPaginatorModule} from "@angular/material/paginator";
import { AttendeesComponent } from './pages/attendees/attendees.component';
import {MatTabsModule} from "@angular/material/tabs";
import { TicketReportComponent } from './pages/ticket-report/ticket-report.component';
import {MatChipsModule} from "@angular/material/chips";
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatNativeDateModule} from "@angular/material/core";
import {MatProgressSpinnerModule} from "@angular/material/progress-spinner";

@NgModule({
  declarations: [
    CancelOkDialogComponent,
    ContentViewDialogComponent,
    TicketReportComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    BrowserAnimationsModule,
    // AngularFireModule.initializeApp(firebaseConfig),
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    // AngularFireModule.initializeApp(environment.firebase),
    // provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideAuth(() => getAuth()),
    provideFirestore(() => getFirestore()),
    MatStepperModule,
    ReactiveFormsModule,
    MatInputModule,
    MatProgressBarModule,
    MatCardModule,
    MatToolbarModule,
    MatDialogModule,
    MatButtonModule,
    MatMenuModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatGridListModule,
    MatSelectModule,
    MatDatepickerModule,
    MatRadioModule,
    MatSnackBarModule,
    NgxMatTimepickerModule,
    NgxMatDatetimePickerModule,
    NgxMatNativeDateModule,
    NgxMatTimepickerModule,
    MatAutocompleteModule,
    MatCheckboxModule,
    MatButtonToggleModule,
    ImageCropperComponent,
    MatSlideToggleModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatTabsModule,
    FormsModule,
    MatChipsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
