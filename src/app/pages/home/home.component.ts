import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  templateUrl: './home.component.html',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
})
export class HomeComponent {}
