import {Injectable} from '@angular/core';
import {
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  Firestore,
  getCountFromServer,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  startAfter,
  updateDoc,
  where,
  writeBatch
} from "@angular/fire/firestore";
import {from, map, Observable} from "rxjs";

@Injectable({
  providedIn: 'root'
})
export class FirestoreService {

  constructor(
    private fires: Firestore,
  ) {
    getFirestore(this.fires.app);
  }

  // async getEvent(eventId: number) {
  //   // const bookingRef = collection(this.fires, "events");
  //   // return collectionData(query(bookingRef, where('eid', '==', eventId)), { idField: 'did'});
  //   const q = query(collection(this.fires, "events"), where("eid", "==", eventId));
  //
  //   const querySnapshot = await getDocs(q);
  //   return querySnapshot.docs;
  // }

  async getEvent(eventDid: string) {
    // const bookingRef = collection(this.fires, "events");
    // return collectionData(query(bookingRef, where('eid', '==', eventId)), { idField: 'did'});
    // const querySnapshot = await getDocs(q);
    // const docRef = doc(this.fires, "events", eventDid);
    // const docSnap = await getDoc(doc(this.fires, "events", eventDid));
    //
    // if (docSnap.exists()) {
    //   console.log("Document data:", docSnap.data());
    // } else {
    //   // docSnap.data() will be undefined in this case
    //   console.log("No such document!");
    // }
    // console.log('eventsFire: ', collectionData(collection(this.fires, "events", eventDid)))
    const docSnap = await getDoc(doc(this.fires, "events", eventDid));
    return docSnap.data();
  }

  async getAdmins(eventId: number) {
    // const bookingRef = collection(this.fires, "events");
    // return collectionData(query(bookingRef, where('eid', '==', eventId)), { idField: 'did'});
    const q = query(collection(this.fires, "eventadmins"), where("eventId", "==", eventId));

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs;
  }

  async addAdmin(data: { eventId: any; sdt: any; edt: any; sell: any; scan: any; email: any }) {
    // const docRef = doc(this.fires, "eventadmins", did);
    // return  updateDoc(docRef, {
    //   tickets: arrayUnion(data)
    // });
    const docRef = await addDoc(collection(this.fires, "eventadmins"), data);
    console.log("Document written with ID: ", docRef.id);
    return 'Successful';

  }

  async editAdmin(did: any, data: any) {
    console.log('data: ', data)
    const hangRef = doc(this.fires, 'eventadmins', did);
    await updateDoc(hangRef, data);

    return 'Successful';
  }

  async removeAdmin(did: any) {
    await deleteDoc(doc(this.fires, "eventadmins", did));

    return 'Successful';
  }

  async editPayOptions(did: any, data: any) {
    console.log('data: ', data)
    const hangRef = doc(this.fires, 'events', did);
    await updateDoc(hangRef, data);

    return 'success';
  }

  async addTicket(data: {
    did: string | null;
    price: number | null;
    qty: number | null;
    name: string | null;
    templateUrl: string | null
  }, did: any, tktDoc: any) {

    const txkDid = Date.now();
    data.did = txkDid.toString();
    tktDoc.did = txkDid.toString();

    // Get a new write batch
    const batch = writeBatch(this.fires);

    // Set the value of ticket
    const tktRef = doc(this.fires, "events", did, "tickets", txkDid.toString());
    batch.set(tktRef, tktDoc);

    // Update the ticket array on event doc
    const eventRef = doc(this.fires, "events", did);
    batch.update(eventRef, {
      tickets: arrayUnion(data)
    });

    // Commit the batch
    await batch.commit();

    return 'successful';

    // const docRef = doc(this.fires, "events", did);
    // return  updateDoc(docRef, {
    //   tickets: arrayUnion(data)
    // });
  }

  async removeTicket(data: any, did: any, id: string) {

    // Get a new write batch
    const batch = writeBatch(this.fires);

    // Set the value of ticket
    const tktRef = doc(this.fires, "events", did, "tickets", id);
    batch.delete(tktRef);

    // Update the ticket array on event doc
    const eventRef = doc(this.fires, "events", did);
    batch.update(eventRef, {
      tickets: arrayRemove(data)
    });

    // Commit the batch
    await batch.commit();

    return 'success';

    // const docRef = doc(this.fires, "events", did);
    // return  updateDoc(docRef, {
    //   tickets: arrayRemove(data)
    // });
  }

  async disableTicket(checked: boolean, did: any, ticket: any) {
    const docRef = doc(this.fires, "events", did, "tickets", ticket.id);
    await  updateDoc(docRef, {
      active: checked
    });

    return 'success';
  }

  async checkEmail(email: { email: any }) {
    console.log(" => ", email.email);
    const q = query(collection(this.fires, "users"), where("email", "==", email.email));

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs;
  }

  async checkPhone(phone: { phone: any }) {
    console.log(" => ", phone.phone);
    const q = query(collection(this.fires, "users"), where("phone", "==", phone.phone));

    const querySnapshot = await getDocs(q);
    return querySnapshot.docs;
  }

  async getTickets(id: string) {
    return await getDocs(collection(this.fires, "events", id, "tickets"));
  }

  async getRecipients(id: string) {
    return await getDocs(collection(this.fires, "events", id, "comps"));
  }

  async getAttendeesFire(did: any) {

    const eventsRef = collection(this.fires, 'eventTickets');
    let eventsQuery = query(eventsRef, where('eventId', '==', did));

    const querySnapshot = await getDocs(eventsQuery);
    console.log('services: 1', querySnapshot);
    return querySnapshot.docs;
  }

  async getBuyersFire(did: any, maxResults: number, lastDoc: any) {
    // return  collectionData(collection(this.fires, `hangouts/${did}/tickets`), { idField: 'tktdid'});
    console.log('services: 1',lastDoc);

    const eventsRef = collection(this.fires, 'eventTickets');
    let eventsQuery = query(eventsRef, where('eventId', '==', did), orderBy('timestamp', 'desc'), limit(maxResults));
    if (lastDoc) {
      eventsQuery = query(eventsQuery, startAfter(lastDoc));
      console.log('services: 1',lastDoc);
    }

    const querySnapshot = await getDocs(eventsQuery);
    console.log('services: 1', querySnapshot);
    return querySnapshot.docs;
    // console.log('services: 1', collectionData(eventsQuery));
    // return collectionData(eventsQuery);
  }

  // Get the total count of documents
  // Using getCountFromServer for efficient count (less reads than fetching all docs)
  getTotalItemCount(did:any): Observable<number> {
    const eventsRef = collection(this.fires, 'eventTickets');
    let eventsQuery = query(eventsRef, where('eventId', '==', did));
    return from(getCountFromServer(eventsQuery)).pipe(
      map(snapshot => snapshot.data().count)
    );
  }


  // Get initial page or next page
  // getItems(pageSize: number, lastDocId?: string): Observable<Item[]> {
  //   const itemsCollection = collection(this.fires, `eventTickets`);
  //   let q = query(
  //     itemsCollection,
  //     orderBy('timestamp', 'desc'),
  //     limit(pageSize)
  //   );
  //
  //   // If we have a last document ID, get its snapshot to use with startAfter
  //   if (lastDocId) {
  //     const lastDocRef = doc(this.fires, `eventTickets`, lastDocId);
  //     return from(getDoc(lastDocRef)).pipe(
  //       map(snapshot => {
  //         if (snapshot.exists()) {
  //           q = query(q, startAfter(snapshot)); // Apply startAfter with the actual snapshot
  //         }
  //         return q;
  //       }),
  //       // Now execute the query to get the documents
  //       map(finalQuery => from(getDocs(finalQuery))),
  //       map(docsPromise => docsPromise.pipe(
  //         map(querySnapshot => querySnapshot.docs.map(doc => this.mapDocToItem(doc as QueryDocumentSnapshot<Item>)))
  //       ))
  //     ).pipe(
  //       // The above pipe structure is a bit complex due to nested observables/promises.
  //       // Let's simplify this. The `startAfter` needs the actual `DocumentSnapshot`.
  //       // A better approach is to pass the `QueryDocumentSnapshot` directly from the component
  //       // if it's available, or fetch it as part of the service if only the ID is known.
  //       // For clean pagiantion, passing the entire QueryDocumentSnapshot from the component
  //       // or a previous service call is often best.
  //       // Let's refactor `getItems` to accept `QueryDocumentSnapshot<Item>`
  //       // This is a common pattern for server-side pagination with Firestore cursors.
  //       // If you only have `lastDocId`, you'd need to fetch the snapshot first.
  //       // Let's re-do the getItems to directly accept QueryDocumentSnapshot.
  //     );
  //   }
  //
  //   // Initial query or if no lastDocId
  //   return from(getDocs(q)).pipe(
  //     map(querySnapshot => querySnapshot.docs.map(doc => this.mapDocToItem(doc as QueryDocumentSnapshot<Item>)))
  //   );
  // }

  getEventAdmins(did: any) {
    const salesCollectionRef = collection(this.fires, 'eventadmins');
    return query(salesCollectionRef, where('eventId', '==', did));
  }

  getTicketsSales(did: any) {
    return collection(this.fires, "events", did, "tickets");
  }
}
