import { Component } from '@angular/core';
import {MatProgressBar} from '@angular/material/progress-bar';
import {MatFormField, MatLabel} from '@angular/material/form-field';
import {NgIf} from '@angular/common';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatStep, MatStepLabel, MatStepper} from '@angular/material/stepper';
import {MatButton} from '@angular/material/button';
import {MatCard, MatCardContent} from '@angular/material/card';
import {MatToolbar} from '@angular/material/toolbar';
import {AuthService} from '../../api/auth.service';
import {Router} from '@angular/router';
import {StorageMap} from '@ngx-pwa/local-storage';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [
    MatProgressBar,
    MatFormField,
    MatLabel,
    NgIf,
    ReactiveFormsModule,
    MatStep,
    MatStepLabel,
    MatButton,
    MatCardContent,
    MatStepper,
    MatCard,
    MatToolbar
  ],
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.scss'
})
export class LandingComponent {

  submitted = false;
  formData: FormGroup | any;
  firstFormGroup: FormGroup | any;
  secondFormGroup: FormGroup | any;
  showForm: boolean = false;
  progressBar: boolean = false;
  errorMessage: boolean = false;
  token: any;
  constructor(
    private authService: AuthService,
    private router: Router,
    private formBuilder: FormBuilder,
    private _formBuilder: FormBuilder,
    private storage: StorageMap,
  ) {
    console.log('Landing page');
  }

  async ngOnInit() {
    this.storage.get('token').subscribe((value) => {
      if (value) {
        this.token = value;
        this.router.navigate(['/home']);
      }
    });

    this.firstFormGroup = this._formBuilder.group({
      email: ['', Validators.required]
    });
    this.secondFormGroup = this._formBuilder.group({
      password: ['', Validators.required]
    });
  }

  async submit() {

    if (this.firstFormGroup.valid || this.secondFormGroup.valid) {
      this.errorMessage = false;
      this.progressBar = true;

      // send http request
      this.authService.login(this.firstFormGroup.value.email, this.secondFormGroup.value.password).subscribe({
        next: (data: any) => {
          console.log('token received: ' + data.access_token);
        },
        error: (error) => {
          console.log('This error: ' + error.status);
          if (error.status === 401) {
            this.errorMessage = true;
          } else if (error.status === 0) {
            //
          }
        },
        complete: async () => {
          this.progressBar = false;
          await this.router.navigate(['/home']);
        }
      });
    }
  }

}
