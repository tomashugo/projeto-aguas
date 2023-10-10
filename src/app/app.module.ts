import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { HttpClientModule } from '@angular/common/http';
import { GoogleMapsModule } from '@angular/google-maps';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { HomeComponent } from './pages/home/home.component';
import { MapComponent } from './pages/map/map.component';
import { DropdownMenuComponent } from './ui/dropdown-menu/dropdown-menu.component';
import { LeftMenuComponent } from './ui/left-menu/left-menu.component';
import { MapTopbarComponent } from './ui/map-topbar/map-topbar.component';
import { ModalComponent } from './ui/modal/modal.component';

@NgModule({
  declarations: [
    AppComponent,
    LeftMenuComponent,
    HomeComponent,
    MapComponent,
    MapTopbarComponent,
    DropdownMenuComponent,
    ModalComponent,
  ],
  imports: [
    GoogleMapsModule,
    HttpClientModule,
    BrowserModule,
    RouterModule.forRoot([
      { path: '', pathMatch: 'full', redirectTo: 'home' },
      { path: 'images', pathMatch: 'full', redirectTo: 'assets/images' },
      { path: 'home', component: HomeComponent },
      { path: 'map', component: MapComponent }
    ], {
      scrollPositionRestoration: 'enabled'
    })
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
