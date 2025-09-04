import {Component, EventEmitter, Input, Output} from '@angular/core';
import {ImageCroppedEvent, ImageCropperComponent} from 'ngx-image-cropper';
import {MatProgressBar} from '@angular/material/progress-bar';
import {NgIf} from '@angular/common';
import {MatIcon} from '@angular/material/icon';
import {MatToolbar} from '@angular/material/toolbar';
import {MatButton} from '@angular/material/button';
import {ImageService} from '../../api/image.service';
import {FirestoreService} from '../../api/firestore.service';

@Component({
  selector: 'app-img-cropper',
  standalone: true,
  imports: [
    ImageCropperComponent,
    MatProgressBar,
    NgIf,
    MatIcon,
    MatToolbar,
    MatButton
  ],
  templateUrl: './img-cropper.component.html',
  styleUrl: './img-cropper.component.scss'
})
export class ImgCropperComponent {

  imageChangedEvent: any = '';
  croppedImage: any = '';
  canvasRotation = 0;
  rotation = 0;
  scale = 1;
  imageQuality = 75;
  onlyScaleDown = true;
  resizeToHeight = 1200;
  resizeToWidth = 1200;
  showCropper = false;
  containWithinAspectRatio = false;
  imageURL: string = '';
  @Input() type: any;
  @Input() eventId: any;
  @Input() did: any;
  @Input() rmdid: any;
  @Input() menu: any;
  @Input() service: any;
  @Output() upload = new EventEmitter<any>();
  progressBar: boolean = false;
  constructor(
    private imgService: ImageService,
    public firestoreService: FirestoreService,
  ) { }

  ngOnInit() {
  }

  fileChangeEvent(event: any): void {
    this.imageChangedEvent = event;
  }
  imageCropped(event: ImageCroppedEvent) {
    console.log('Image cropped: ', event.base64);
    this.croppedImage = event.base64;
  }
  imageLoaded() {
    this.showCropper = true;
    console.log('Image loaded');
  }
  cropperReady() {
    // console.log('Cropper ready', sourceImageDimensions);
  }
  loadImageFailed() {
    console.log('Load failed');
  }
  async uploadImg() {
    if (this.croppedImage !== '') {
      this.progressBar = true;
      const data = {
        eventId: this.eventId,
        cover_photo: this.croppedImage,
        did: this.did
      };
      this.imgService.uploadCoverPhoto(data).subscribe({
        next: (res: any) => {
          if (res.data) {
            this.upload.emit({
              close: true,
              new: true,
              imgId: res.data.id,
              data: res.data.file // this is data: data
            });
            this.progressBar = false;
          }
        },
        error: (error) => {
          console.log(error);
          this.progressBar = false;
        },
        complete: () => console.info('complete')
      });
    }
  }
  dismissModal() {
    console.log('in dismiss')
    this.upload.emit({
      close: true,
      new: false,
      data: null
    });
  }

}
