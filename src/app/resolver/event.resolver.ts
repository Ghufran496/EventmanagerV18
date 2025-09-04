import { ResolveFn } from '@angular/router';
import {inject} from "@angular/core";
import {EventDataService} from "../services/event-data.service";

export const eventResolver: ResolveFn<boolean> = async (route, state) => {
  const id = parseInt(<string> route.paramMap.get('id'));
  return await inject(EventDataService).getEvent(id);
};

// export const eventResolver: ResolveFn<Event> = (route) => {
//   const eventService = inject(EventDataService);
//   const id = route.paramMap.get('id');
//   return eventService.getEvent(id);
// };
