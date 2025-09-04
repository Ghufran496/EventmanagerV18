import { Injectable } from '@angular/core';
import {HttpClient, HttpHeaders} from "@angular/common/http";
import {User} from "../model/user";
import {tap} from "rxjs";
import {StorageMap} from "@ngx-pwa/local-storage";
import {EnvService} from "./env.service";
import {Auth, getAuth, signInWithEmailAndPassword} from "@angular/fire/auth";
import {initializeApp} from "@angular/fire/app";
import {firebaseConfig} from "./fire_cred";

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  token: any;
  constructor(
    private http: HttpClient,
    private storage: StorageMap,
    private env: EnvService,
    // private afAuth: AngularFireAuth
    private auth: Auth,
  ) {
    this.storage.get('token').subscribe((value: any) => {
      if (value) {
        this.token = value;
        this.setUserLoginStatus(true);
        // console.log('token loaded', this.token);
      }
    });
  }

  login(email: string, password: string) {
    return this.http.post(this.env.API_URL + 'auth/login',
      {email, password}
    ).pipe(
      tap(token => {
        this.storage.set('token', token)
          .subscribe({
            next: () => console.log('Token Stored' + token),
            error: (error: any) => console.error(error),
            complete: () => console.info('complete')
          });
        console.info('complete2')
        // Authenticate this user on firebase
        const auth = getAuth(initializeApp(firebaseConfig));
        signInWithEmailAndPassword(this.auth, email, password)
          .then(
            res => {
              console.log('Firebase auth done: ');
            },
            err => (err));
        this.token = token;
        this.setUserLoginStatus(true);
        return token;
      }),
    );
  }

  // tslint:disable-next-line:ban-types
  register(fName: String, lName: String, email: String, password: String) {
    return this.http.post(this.env.API_URL + 'auth/register',
      {fName, lName, email, password}
    );
  }

  logout() {
    const headers = new HttpHeaders({
      Authorization: this.token.token_type + ' ' + this.token.access_token
    });

    return this.http.get(this.env.API_URL + 'auth/logout', { headers })
      .pipe(
        tap(data => {
          this.storage.delete('token').subscribe(res=>{});
          this.setUserLoginStatus();
          delete this.token;
          return data;
        })
      );
  }

  user() {
    const headers = new HttpHeaders({
      Authorization: this.token.token_type + ' ' + this.token.access_token
    });

    return this.http.get<User>(this.env.API_URL + 'auth/user', { headers })
      .pipe(
        tap(user => {
          return user;
        })
      );
  }

  getToken() {
    return this.storage.get('token').subscribe({
      next: (data) => {
        this.token = data;
        // console.log('token got: ' + this.token);

        if (this.token != null) {
          this.setUserLoginStatus(true);
        } else {
          this.setUserLoginStatus();
        }
      },
      error: (error) => {
        this.token = null;
        this.setUserLoginStatus();
      },
      complete: () => console.info('complete')
    });
  }

  getCities() {
    const headers = new HttpHeaders({
      Authorization: this.token.token_type + ' ' + this.token.access_token
    });

    return this.http.get(this.env.API_URL + 'events/getcities', {headers});
  }

  getCurrencies() {
    const headers = new HttpHeaders({
      Authorization: this.token.token_type + ' ' + this.token.access_token
    });

    return this.http.get(this.env.API_URL + 'getcurcodes', {headers});
  }

  setUserLoginStatus(isLogin:boolean=false){
    if(isLogin){
      localStorage.setItem('isLogin','true');
    }
    else{
      localStorage.removeItem('isLogin');
    }
  }

  get isLoggedIn(){
    return localStorage.getItem('isLogin') === 'true';
  }
}
