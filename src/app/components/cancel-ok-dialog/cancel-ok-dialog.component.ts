import { Component } from '@angular/core';
import {MatDialogContent, MatDialogActions, MatDialogClose} from '@angular/material/dialog';
import {MatButton} from '@angular/material/button';

@Component({
  selector: 'app-cancel-ok-dialog',
  standalone: true,
  imports: [
    MatDialogContent,
    MatDialogActions,
    MatDialogClose,
    MatButton
  ],
  templateUrl: './cancel-ok-dialog.component.html',
  styleUrl: './cancel-ok-dialog.component.scss'
})
export class CancelOkDialogComponent {

}
