import { Component } from '@angular/core';
import {MatCard, MatCardAvatar, MatCardContent, MatCardTitle} from '@angular/material/card';
import {MatGridList, MatGridTile} from '@angular/material/grid-list';
import {EventAddComponent} from '../event-add/event-add.component';
import {MatProgressBar} from '@angular/material/progress-bar';
import {NgForOf, NgIf} from '@angular/common';
import {MatMenu, MatMenuItem, MatMenuTrigger} from '@angular/material/menu';
import {MatIcon} from '@angular/material/icon';
import {MatToolbar} from '@angular/material/toolbar';
import {MatButton} from '@angular/material/button';
import {Router, RouterLink} from '@angular/router';
import {BreakpointObserver, Breakpoints} from '@angular/cdk/layout';
import {EventsService} from '../../api/events.service';
import {EventDataService} from '../../services/event-data.service';
import {StorageMap} from '@ngx-pwa/local-storage';
import {AuthService} from '../../api/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    MatCardContent,
    MatCard,
    MatGridTile,
    EventAddComponent,
    MatGridList,
    MatCardTitle,
    MatProgressBar,
    NgIf,
    NgForOf,
    MatMenu,
    MatIcon,
    MatToolbar,
    MatMenuTrigger,
    MatMenuItem,
    MatButton,
    MatCardAvatar,
    RouterLink
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent {

  events: any = [];
  cols : number | any;

  gridByBreakpoint = {
    xl: 3,
    lg: 3,
    md: 3,
    sm: 2,
    xs: 1
  };
  breakpoint: any;
  token: any;
  isCreate: boolean = false;
  progressBar: boolean = false;
  dataLength: number = 0;
  useravatar: string = '';
  username: string = '';
  constructor(
    private breakpointObserver: BreakpointObserver,
    private router: Router,
    private eventsService: EventsService,
    private service: EventDataService,
    private storage: StorageMap,
    private authService: AuthService,
  ) {
    console.log('Home page');
    this.getEvents();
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

  async ngOnInit() {
    this.breakpoint = (window.innerWidth <= 400) ? 1 : 6;
  }
  async getEvents() {
    this.progressBar = true;
    const token = this.storage.get('token');
    token.subscribe((value: any) => {
      console.log('home comp token_type: ' + value.token_type);
      this.eventsService.load(value).subscribe({
        next: (res: any) => {
          this.dataLength = res.data.length;
          this.progressBar = false;
          this.events = [];
          // tslint:disable-next-line:prefer-for-of
          for (let i = 0; i < res.data.length; i++) {
            this.events.push(res.data[i]);
          }
          this.service.setEvents(this.events);
          this.username = value.username;
          this.useravatar = value.fbPp;
          console.log('useravatar: ' + this.useravatar);
        },
        error: (error: { status: string | number; }) => {
          console.log('This error: ' + error.status);
          if (error.status === 401) {
            this.storage.delete('token').subscribe(() => this.router.navigateByUrl('/landing'));
          }
        },
        complete: () => console.info('complete')
      });
    });
  }

  async goTo() {
    await this.router.navigate(['/home']);
  }

  logout() {
    this.authService.logout().subscribe({
      next: (data: any) => {
        // this.alertService.presentToast(data.message);
      },
      error: (error) => {
        console.log(error);
      },
      complete: () => {
        this.authService.setUserLoginStatus();
        this.router.navigateByUrl('/landing');
      }
    });
  }

  updateData(data: any) {
    this.isCreate = !data.close;
    this.getEvents();
  }

}
