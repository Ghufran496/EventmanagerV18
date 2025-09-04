import { Injectable } from '@angular/core';
import {FirestoreService} from "../api/firestore.service";
import {StorageMap} from "@ngx-pwa/local-storage";
import {EventsService} from "../api/events.service";
import {DocumentData, QueryDocumentSnapshot} from "@angular/fire/firestore";

@Injectable({
  providedIn: 'root'
})
export class EventDataService {
  private events: any = [];

  constructor(
    private eventsService: EventsService,
    private storage: StorageMap,
    public firestoreService: FirestoreService,
  ) { }

  async getEvent(index: number) {
    return this.events[index];
  }

  setEvents(events: any) {
    this.events = events;
  }

  getEventData(index: any) {
    return new Promise<any>(async (resolve, reject) => {
      if(this.events.length<=0){
        const token = this.storage.get('token');
        token.subscribe({
          next: async (value: any) => {
            this.eventsService.load(value).subscribe({
              next: async (res: any) => {
                let events: any = [];
                if (res.data && res.data.length > 0) {
                  for (let i = 0; i < res.data.length; i++) {
                    events.push(res.data[i]);
                  }
                  this.setEvents(events);
                }
                let item = this.events[index];
                if (item) {
                  const re = await this.firestoreService.getEvent(item.fb_id);
                  // re.forEach((doc) => {
                  //   // console.log('setDid: ',doc.data())
                  //   this.setDid(doc.data(), index);
                  // })
                  console.log('setDid: ',re)
                  this.setDid(re, index);
                  // if (re && re.length > 0) {
                  //   let doc = res.at(0) as QueryDocumentSnapshot<DocumentData>;
                  //   this.setDid(doc.data(), index);
                  // }
                  resolve(this.events[index]);
                } else {
                  resolve(this.events[index]);
                }
              },
              error: () => {
                resolve(this.events[index]);
              },
              complete: () => console.info('complete')
            });
          },
          error: (e) => {
            resolve(this.events[index])
          },
          complete: () => console.info('complete')
        });
      }
      else{
        resolve(this.events[index]);
      }
    });
  }

  setDid(eventObj: any, eventIndex: any) {
    this.events[eventIndex].did = eventObj['did'];
    this.events[eventIndex].sdtMili = eventObj['sdtMili'];
    this.events[eventIndex].edtMili = eventObj['edtMili'];
  }
}
