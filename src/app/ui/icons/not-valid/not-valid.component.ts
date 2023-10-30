import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

@Component({
  selector: 'svg-not-valid',
  templateUrl: './not-valid.component.html',
  styleUrls: ['./not-valid.component.css']
})
export class NotValidComponent {
  @Input() item!: any
  @Output() showInvalidation = new EventEmitter<string>()

  clicked(event: any): void {
    this.showInvalidation.emit(this.item.invalidation)
  }
}
