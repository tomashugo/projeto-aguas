import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotValidComponent } from './not-valid/not-valid.component';
import { InfoComponent } from './info/info.component';

@NgModule({
  declarations: [NotValidComponent, InfoComponent],
  imports: [CommonModule],
  exports: [NotValidComponent, InfoComponent],
})
export class IconsModule {}
