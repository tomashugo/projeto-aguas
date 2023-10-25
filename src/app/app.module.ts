import { HttpClientModule } from '@angular/common/http'
import { NgModule } from '@angular/core'
import { GoogleMapsModule } from '@angular/google-maps'
import { BrowserModule } from '@angular/platform-browser'
import { RouterModule } from '@angular/router'

import { AppComponent } from './app.component'
import { BaseComponent } from './pages/base/base.component'
import { HomeComponent } from './pages/home/home.component'
import { MapComponent } from './pages/map/map.component'
import { DropdownMenuComponent } from './ui/dropdown-menu/dropdown-menu.component'
import { InfoComponent } from './ui/icons/info/info.component'
import { NotValidComponent } from './ui/icons/not-valid/not-valid.component'
import { ValidComponent } from './ui/icons/valid/valid.component'
import { LeftMenuComponent } from './ui/left-menu/left-menu.component'
import { MapTopbarComponent } from './ui/map-topbar/map-topbar.component'
import { ModalComponent } from './ui/modal/modal.component';
import { DownloadComponent } from './ui/icons/download/download.component'

@NgModule({
  declarations: [
    AppComponent,
    LeftMenuComponent,
    HomeComponent,
    MapComponent,
    MapTopbarComponent,
    DropdownMenuComponent,
    ModalComponent,
    BaseComponent,
    ValidComponent,
    NotValidComponent,
    InfoComponent,
    DownloadComponent
  ],
  imports: [
    GoogleMapsModule,
    HttpClientModule,
    BrowserModule,
    RouterModule.forRoot([
      { path: '', pathMatch: 'full', redirectTo: 'home' },
      { path: 'images', pathMatch: 'full', redirectTo: 'assets/images' },
      { path: 'home', component: HomeComponent },
      { path: 'map', component: MapComponent },
      { path: 'base', component: BaseComponent }
    ], {
      scrollPositionRestoration: 'enabled'
    })
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
