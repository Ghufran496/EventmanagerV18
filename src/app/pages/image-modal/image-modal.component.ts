import { Component } from '@angular/core';
import {ImageCropperComponent} from 'ngx-image-cropper';
import {MatProgressBar} from '@angular/material/progress-bar';
import {MatIcon} from '@angular/material/icon';
import {MatToolbar} from '@angular/material/toolbar';
import {NgIf} from '@angular/common';

@Component({
  selector: 'app-image-modal',
  standalone: true,
  imports: [
    ImageCropperComponent,
    MatProgressBar,
    MatIcon,
    MatToolbar,
    NgIf
  ],
  templateUrl: './image-modal.component.html',
  styleUrl: './image-modal.component.scss'
})
export class ImageModalComponent {

}
