import { Component, effect, input, Input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ToastMessage } from 'src/app/interfaces/toast-message';

@Component({
  selector: 'toast-message',
  templateUrl: './toast-message.component.html',
  styleUrl: './toast-message.component.css',
  standalone: false,
})
export class ToastMessageComponent {
  @Input() toastMessage!: ToastMessage;
  @Input() redirect?: string;

  showToast = input(false);

  constructor(private router: Router) {
    effect(() => {
      if (this.showToast()) {
        this.showToastMessage();
      }
    });
  }

  showToastMessage(): void {
    if (this.showToast()) {
      setTimeout(() => {
        if (this.redirect) this.router.navigate([this.redirect]);
      }, 2000);
    }
  }
}
