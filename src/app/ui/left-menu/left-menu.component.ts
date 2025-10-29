import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { initFlowbite } from 'flowbite';
import { UserService } from '../../services/user/user.service';

@Component({
  selector: 'app-left-menu',
  templateUrl: './left-menu.component.html',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
})
export class LeftMenuComponent implements OnInit {
  @Input() route!: string;
  @Input() accountData!: any;
  @Input() showMenuMap?: boolean;
  @Input() showMenuConfig?: boolean;

  constructor(private router: Router, private userService: UserService) {}

  ngOnInit(): void {
    initFlowbite();
  }

  navigateToAdmin(): void {
    const isRoot = this.userService.isRootUser();

    if (isRoot) {
      this.router.navigate(['/contracts']);
    } else {
      this.router.navigate(['/business-partners']);
    }
  }

  logout(): void {
    localStorage.removeItem('accessToken');
    window.location.reload();
  }
}
