import { Component } from '@angular/core';
import {MatCard, MatCardActions, MatCardContent, MatCardTitle} from '@angular/material/card';
import {EventEditComponent} from '../event-edit/event-edit.component';
import {MatGridList, MatGridTile} from '@angular/material/grid-list';
import {MatIcon} from '@angular/material/icon';
import {MatLabel} from '@angular/material/form-field';
import {MatCheckbox} from '@angular/material/checkbox';
import {MatButtonToggle, MatButtonToggleGroup} from '@angular/material/button-toggle';

@Component({
  selector: 'app-event-detail',
  standalone: true,
  imports: [
    MatCardTitle,
    MatCardContent,
    MatCard,
    EventEditComponent,
    MatGridTile,
    MatIcon,
    MatLabel,
    MatGridList,
    MatCardActions,
    MatCheckbox,
    MatButtonToggleGroup,
    MatButtonToggle
  ],
  templateUrl: './event-detail.component.html',
  styleUrl: './event-detail.component.scss'
})
export class EventDetailComponent {

}
