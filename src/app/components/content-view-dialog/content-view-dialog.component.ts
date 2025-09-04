import {Component, Inject} from '@angular/core';
import {MAT_DIALOG_DATA} from "@angular/material/dialog";

@Component({
  selector: 'app-content-view-dialog',
  templateUrl: './content-view-dialog.component.html',
  styleUrls: ['./content-view-dialog.component.scss']
})
export class ContentViewDialogComponent {
  public description: any;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {
    this.description = data.description;
  }

}
