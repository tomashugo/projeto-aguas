import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { UserService } from '../services/user/user.service';

@Injectable({
  providedIn: 'root',
})
export class RootUserGuard implements CanActivate {
  constructor(private userService: UserService, private router: Router) {}

  canActivate(): boolean {
    const isRoot = this.userService.isRootUser();

    if (!isRoot) {
      // Redireciona para /home se não for root
      this.router.navigate(['/home']);
      return false;
    }

    return true;
  }
}
