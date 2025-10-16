import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { initFlowbite } from 'flowbite';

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

  ngOnInit(): void {
    initFlowbite();
  }

  logout(): void {
    localStorage.removeItem('accessToken');
    window.location.reload();
  }
}
