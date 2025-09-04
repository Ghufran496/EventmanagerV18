import { Component } from '@angular/core';
import {MatIcon} from '@angular/material/icon';
import {MatMenu, MatMenuItem, MatMenuTrigger} from '@angular/material/menu';
import {MatProgressBar} from '@angular/material/progress-bar';
import {AsyncPipe, NgIf} from '@angular/common';
import {ActivatedRoute, Router, RouterLink, RouterOutlet} from '@angular/router';
import {MatCardAvatar} from '@angular/material/card';
import {MatIconButton, MatMiniFabButton} from '@angular/material/button';
import {MatToolbar} from '@angular/material/toolbar';
import {map, Observable, shareReplay} from 'rxjs';
import {MatSidenav, MatSidenavContainer, MatSidenavContent} from '@angular/material/sidenav';
import {MatListItem, MatListSubheaderCssMatStyler, MatNavList} from '@angular/material/list';
import {MatDivider} from '@angular/material/divider';
import {MatDialog} from '@angular/material/dialog';
import {BreakpointObserver, Breakpoints} from '@angular/cdk/layout';
import {AuthService} from '../../api/auth.service';
import {StorageMap} from '@ngx-pwa/local-storage';

@Component({
  selector: 'app-nav',
  standalone: true,
  imports: [
    MatIcon,
    MatMenuTrigger,
    MatMenu,
    MatProgressBar,
    NgIf,
    RouterOutlet,
    MatMenuItem,
    MatCardAvatar,
    RouterLink,
    MatIconButton,
    MatToolbar,
    MatSidenavContent,
    MatListItem,
    MatDivider,
    MatListSubheaderCssMatStyler,
    MatNavList,
    MatSidenavContainer,
    MatSidenav,
    AsyncPipe,
    MatMiniFabButton
  ],
  templateUrl: './nav.component.html',
  styleUrl: './nav.component.scss'
})
export class NavComponent {

  isHandset$: Observable<boolean> = this.breakpointObserver.observe(Breakpoints.Handset)
    .pipe(
      map((result: any) => result.matches),
      shareReplay()
    );
  eventIndex: any;
  progressBar: boolean = false;

  constructor(
    private breakpointObserver: BreakpointObserver,
    private route: ActivatedRoute,
    private router: Router,
    // private service: HangoutDataService,
    // public firestoreService: FirestoreService,
    // public hangoutData: HangoutService,
    public user: AuthService,
    private storage: StorageMap,
    private authService: AuthService,
    public dialog: MatDialog
  ) {
    this.eventIndex = this.route.snapshot.paramMap.get('id');
    console.log('hangIndexType const: ', typeof this.eventIndex);
    // this.pageName = 'profile';
    // router.navigateByUrl('/nav/' + this.hangIndex + '/' +this.pageName+ '/' + this.hangIndex).then(r => null);
  }

  logout() {
    this.authService.logout().subscribe({
      next: (v) => console.log(v),
      error: (e) => console.error(),
      complete: () => {
        this.authService.setUserLoginStatus();
        this.router.navigateByUrl('/landing');
      }
    });
  }
}
