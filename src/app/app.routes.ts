import { Routes } from '@angular/router';
import {authGuard} from './guard/auth.guard';
import {EventDetailComponent} from './pages/event-detail/event-detail.component';
import {eventResolver} from './resolver/event.resolver';
import {NavComponent} from './pages/nav/nav.component';
import {StaffComponent} from './pages/staff/staff.component';
import {MetricsComponent} from './pages/metrics/metrics.component';
import {AttendeesComponent} from './pages/attendees/attendees.component';
import {TicketReportComponent} from './pages/ticket-report/ticket-report.component';
import {TicketsComponent} from './pages/tickets/tickets.component';
import {ComplimentariesComponent} from './pages/complimentaries/complimentaries.component';
import {LandingComponent} from './pages/landing/landing.component';
import {HomeComponent} from './pages/home/home.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'landing',
    pathMatch: 'full'
  },
  {
    path: 'nav/:id',
    resolve: {
      special: eventResolver
    },
    component: NavComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'event-detail/:id',
        component: EventDetailComponent,
        canActivate: [authGuard],
      },
      {
        path: 'staff/:id',
        component: StaffComponent,
        canActivate: [authGuard],
      },
      {
        path: 'metrics/:id',
        component: MetricsComponent,
        canActivate: [authGuard],
      },
      {
        path: 'attendees/:id',
        component: AttendeesComponent,
        canActivate: [authGuard],
      },
      {
        path: 'ticket-report/:id',
        component: TicketReportComponent,
        canActivate: [authGuard],
      },
      {
        path: 'tickets/:id',
        component: TicketsComponent,
        canActivate: [authGuard],
      },
      {
        path: 'complimentaries/:id',
        component: ComplimentariesComponent,
        canActivate: [authGuard],
      },
    ]
  },
  { path: 'landing', component: LandingComponent },
  { path: 'home', component: HomeComponent, canActivate: [authGuard] },
  { path: '**',  redirectTo: 'landing' },
];
