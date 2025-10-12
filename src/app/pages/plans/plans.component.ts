import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-plans',
  templateUrl: './plans.component.html',
  styleUrl: './plans.component.css',
  standalone: false,
})
export class PlansComponent {
  constructor(public router: Router) {}
}
