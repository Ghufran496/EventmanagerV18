import { Injectable } from '@angular/core';
import {AuthService} from "./auth.service";
import {EnvService} from "./env.service";
import {StorageMap} from "@ngx-pwa/local-storage";
import {HttpClient, HttpHeaders} from "@angular/common/http";
import {DatePipe} from "@angular/common";
import {FormGroup} from "@angular/forms";

@Injectable({
  providedIn: 'root'
})
export class EventsService {

  isLoggedIn = false;
  token: any;
  data: any;
  events: any = [];
  pipe = new DatePipe('en-US'); // Use your own locale
  today: any;
  currentDate: any;
  cityId: any;
  constructor(
    private http: HttpClient,
    private storage: StorageMap,
    private env: EnvService,
    private auth: AuthService,
  ) {
    this.today = Date.now();
    this.currentDate = this.pipe.transform(this.today, 'yyyy-MM-dd');
    this.token = auth.token;
  }

  load(token: any): any {
    console.log('token: ' + this.auth.token.token_type);
    const headers = new HttpHeaders({
      Authorization: token.token_type + ' ' + token.access_token
    });

    return this.http.post(this.env.API_URL + 'events/getevents', {date: this.currentDate}, { headers });

  }

  // Adding event
  addEvent(formData: FormGroup): any {
    console.log('token: ' + this.auth.token.token_type);

    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: this.auth.token.token_type + ' ' + this.auth.token.access_token
    });

    console.log('new event data is: ', formData.value);

    return this.http.post(this.env.API_URL + 'events', JSON.stringify(formData.value), {headers});
  }

  editEvent(eventId: any, formData: FormGroup) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: this.auth.token.token_type + ' ' + this.auth.token.access_token
    });

    console.log('new event data is: ', formData.value);

    return this.http.put(this.env.API_URL + 'events/' + eventId, JSON.stringify(formData.value), {headers});
  }

  deleteRemote(id: string) {
    // const headers = new HttpHeaders({
    //     'Content-Type': 'application/json',
    //     Authorization: this.token.token_type + ' ' + this.token.access_token
    // });
    console.log('token: ' + this.auth.token.token_type);
    const options = {
      headers: new HttpHeaders({
          'Content-Type': 'application/json',
          Authorization: this.auth.token.token_type + ' ' + this.auth.token.access_token
        }
      )
    };

    return this.http.delete(this.env.API_URL + 'events/' + id, options);
  }

  unDeleteRemote(id: string) {
    const options = {
      headers: new HttpHeaders({
          'Content-Type': 'application/json',
          Authorization: this.auth.token.token_type + ' ' + this.auth.token.access_token
        }
      )
    };

    return this.http.get(this.env.API_URL + 'events/undestroy/' + id, options);
  }

  publish(id: string, data: { publish: number; did: any }) {
    const options = {
      headers: new HttpHeaders({
          'Content-Type': 'application/json',
          Authorization: this.auth.token.token_type + ' ' + this.auth.token.access_token
        }
      )
    };

    return this.http.put(this.env.API_URL + 'events/publish/' + id, data, options);
  }

  getCompTemps() {
    console.log('token: ' + this.auth.token.token_type);
    const headers = new HttpHeaders({
      Authorization: this.auth.token.token_type + ' ' + this.auth.token.access_token
    });

    return this.http.get(this.env.API_URL + 'comps', {headers});
  }

  createComp(allParam: {
    mmParams: {};
    data: {
      canceled: boolean;
      eventId: any;
      venue: {};
      deletedAt: string;
      ticket: { imageUrl: any; name: any; used: boolean; type: string; ticketId: string };
      plotter: { uid: string; phone: string; avatar: string; username: any };
      details: { eventId: any; startDateTime: any; description: any; title: any; endDateTime: any };
      msse: number;
      favorite: boolean;
      seen: boolean;
      startDate: string;
      invitee: { uid: any; phone: any; avatar: any; username: any }
    };
    paymentMethod: string;
    extras: { platform: string };
    order: {
      sold: any;
      colour: any;
      admits: any;
      price: any;
      qty: any;
      name: any;
      active: any;
      did: any;
      templateUrl: any
    }[]
  }) {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: this.auth.token.token_type + ' ' + this.auth.token.access_token
    });

    return this.http.post(this.env.API_URL + 'comps/event', JSON.stringify(allParam), {headers});
  }
}
