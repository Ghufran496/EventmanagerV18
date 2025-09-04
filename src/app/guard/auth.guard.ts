import {CanActivateFn, Router} from '@angular/router';
import {AuthService} from "../api/auth.service";
import {Injectable} from "@angular/core";

// export const authGuard: CanActivateFn = (route, state) => {
//   return true;
// };

@Injectable({
  providedIn: 'root'
})

export class authGuard  {
  constructor(private auth: AuthService, public router: Router) {}
  canActivate(): boolean {
    let isLogin = this.auth.isLoggedIn;
    if(!isLogin){
      this.router.navigateByUrl('/landing');
    }
    return isLogin;
  }
}
