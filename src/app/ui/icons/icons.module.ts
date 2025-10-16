import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ValidComponent } from './valid/valid.component';
import { NotValidComponent } from './not-valid/not-valid.component';
import { InfoComponent } from './info/info.component';

@NgModule({
  declarations: [
    ValidComponent,
    NotValidComponent,
    InfoComponent,
  ],
  imports: [
    CommonModule,
  ],
  exports: [
    ValidComponent,
    NotValidComponent,
    InfoComponent,
  ],
})
export class IconsModule { }
