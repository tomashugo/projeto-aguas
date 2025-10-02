import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http'
import { NgModule } from '@angular/core'
import { ReactiveFormsModule } from '@angular/forms'
import { GoogleMapsModule } from '@angular/google-maps'
import { BrowserModule } from '@angular/platform-browser'
import { RouterModule } from '@angular/router'

import { AppComponent } from './app.component'
import { BaseComponent } from './pages/base/base.component'
import { CreateRouteComponent } from './pages/create-route/create-route.component'
import { HomeComponent } from './pages/home/home.component'
import { LoginComponent } from './pages/login/login.component'
import { MapComponent } from './pages/map/map.component'
import { RouteDetailComponent } from './pages/route-detail/route-detail.component'
import { RouteComponent } from './pages/route/route.component'
import { DropdownMenuComponent } from './ui/dropdown-menu/dropdown-menu.component'
import { DownloadComponent } from './ui/icons/download/download.component'
import { InfoComponent } from './ui/icons/info/info.component'
import { NotValidComponent } from './ui/icons/not-valid/not-valid.component'
import { ValidComponent } from './ui/icons/valid/valid.component'
import { LeftMenuComponent } from './ui/left-menu/left-menu.component'
import { MapTopbarComponent } from './ui/map-topbar/map-topbar.component'
import { ModalComponent } from './ui/modal/modal.component';
import { ToggleButtonComponent } from './ui/toggle-button/toggle-button.component';
import { MobileComponent } from './pages/mobile/mobile.component';
import { ConfigComponent } from './pages/config/config.component';
import { NewMapComponent } from './pages/new-map/new-map.component';
import { NewModalComponent } from './ui/new-modal/new-modal.component';
import { DeleteComponent } from './ui/icons/delete/delete.component';
import { ModalDeleteComponent } from './ui/modal-delete/modal-delete.component';
import { ModalConfirmComponent } from './ui/modal-confirm/modal-confirm.component';
import { ModalEditConfigComponent } from './ui/modal-edit-config/modal-edit-config.component';
import { EditComponent } from './ui/icons/edit/edit.component';

@NgModule({ declarations: [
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
        DownloadComponent,
        RouteComponent,
        CreateRouteComponent,
        RouteDetailComponent,
        LoginComponent,
        ToggleButtonComponent,
        MobileComponent,
        ConfigComponent,
        NewMapComponent,
        NewModalComponent,
        DeleteComponent,
        ModalDeleteComponent,
        ModalConfirmComponent,
        ModalEditConfigComponent,
        EditComponent,
    ],
    bootstrap: [AppComponent], imports: [ReactiveFormsModule,
        GoogleMapsModule,
        BrowserModule,
        RouterModule.forRoot([
            { path: '', pathMatch: 'full', redirectTo: 'base' },
            { path: 'images', pathMatch: 'full', redirectTo: 'assets/images' },
            // { path: 'home', component: HomeComponent },
            { path: 'home', redirectTo: 'base' },
            { path: 'map', component: MapComponent },
            { path: 'new-map', component: NewMapComponent },
            { path: 'new-map/:id', component: NewMapComponent },
            { path: 'base', component: BaseComponent },
            { path: 'base/:skip', component: BaseComponent },
            { path: 'route', component: RouteComponent },
            { path: 'route/:skip', component: RouteComponent },
            { path: 'create-route', component: CreateRouteComponent },
            { path: 'route-detail/:id', component: RouteDetailComponent },
            { path: 'login', component: LoginComponent },
            { path: 'mobile', component: MobileComponent },
            { path: 'config', component: ConfigComponent }
        ], {
            scrollPositionRestoration: 'enabled'
        })], providers: [provideHttpClient(withInterceptorsFromDi())] })
export class AppModule { }
