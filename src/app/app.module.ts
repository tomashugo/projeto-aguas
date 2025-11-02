import {
  provideHttpClient,
  withInterceptorsFromDi,
} from '@angular/common/http';
import { NgModule, LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { GoogleMapsModule } from '@angular/google-maps';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import localePt from '@angular/common/locales/pt';
import {
  LucideAngularModule,
  House,
  FileText,
  MapPin,
  Home,
  Cog,
  Users,
  ArrowUp,
  ArrowDown,
  Files,
  Database,
  Blocks,
  Route,
  Map,
  Settings,
  Settings2,
  User,
  CreditCard,
  Building,
  Cross,
  Plus,
  Save,
  CircleChevronLeft,
  Handshake,
  Trash2,
  Package,
  Truck,
  CheckCircle,
  Clock,
  Activity,
  AlertCircle,
  ShoppingBasket,
} from 'lucide-angular';

import { AppComponent } from './app.component';
import { MapComponent } from './pages/map/map.component';
import { DropdownMenuComponent } from './ui/dropdown-menu/dropdown-menu.component';
import { IconsModule } from './ui/icons/icons.module';
import { ValidComponent } from './ui/icons/valid/valid.component';
import { NotValidComponent } from './ui/icons/not-valid/not-valid.component';
import { InfoComponent } from './ui/icons/info/info.component';
import { DownloadComponent } from './ui/icons/download/download.component';
import { LeftMenuComponent } from './ui/left-menu/left-menu.component';
import { MapTopbarComponent } from './ui/map-topbar/map-topbar.component';
import { ModalComponent } from './ui/modal/modal.component';
import { ToggleButtonComponent } from './ui/toggle-button/toggle-button.component';
import { AdmTabsModule } from './ui/adm-tabs/adm-tabs.module';
import { AdmHeaderComponent } from './ui/adm-header/adm-header.component';
import { ToastMessageComponent } from './ui/toast-message/toast-message.component';
import { CreateContactComponent } from './pages/create-contact/create-contact.component';
import { RootUserGuard } from './guards/root-user.guard';

// Register Brazilian Portuguese locale for number/date pipes
registerLocaleData(localePt);

@NgModule({
  declarations: [
    MapComponent,
    AppComponent,
    MapTopbarComponent,
    DropdownMenuComponent,
    ModalComponent,
    ToggleButtonComponent,
    CreateContactComponent,
  ],
  bootstrap: [AppComponent],
  imports: [
    FormsModule,
    ReactiveFormsModule,
    GoogleMapsModule,
    BrowserModule,
    IconsModule,
    AdmTabsModule,
    AdmHeaderComponent,
    ValidComponent,
    NotValidComponent,
    InfoComponent,
    DownloadComponent,
    ToastMessageComponent,
    LeftMenuComponent,
    LucideAngularModule.pick({
      FileText,
      MapPin,
      Users,
      ArrowUp,
      ArrowDown,
      House,
      Home,
      Files,
      Cog,
      Database,
      Route,
      Map,
      Settings,
      Settings2,
      User,
      CreditCard,
      Building,
      Cross,
      Plus,
      Save,
      Blocks,
      CircleChevronLeft,
      Handshake,
      Trash2,
      Package,
      Truck,
      CheckCircle,
      Clock,
      Activity,
      AlertCircle,
      ShoppingBasket,
    }),
    RouterModule.forRoot(
      [
        { path: '', pathMatch: 'full', redirectTo: 'home' },
        { path: 'images', pathMatch: 'full', redirectTo: 'assets/images' },
        {
          path: 'home',
          loadComponent: () =>
            import('./pages/home/home.component').then((m) => m.HomeComponent),
        },
        { path: 'map', component: MapComponent },
        {
          path: 'new-map',
          loadComponent: () =>
            import('./pages/new-map/new-map.component').then(
              (m) => m.NewMapComponent
            ),
        },
        {
          path: 'new-map/:id',
          loadComponent: () =>
            import('./pages/new-map/new-map.component').then(
              (m) => m.NewMapComponent
            ),
        },
        {
          path: 'control-center',
          loadComponent: () =>
            import('./pages/control-center/control-center.component').then(
              (m) => m.ControlCenterComponent
            ),
        },
        {
          path: 'base',
          loadComponent: () =>
            import('./pages/base/base.component').then((m) => m.BaseComponent),
        },
        {
          path: 'base/:skip',
          loadComponent: () =>
            import('./pages/base/base.component').then((m) => m.BaseComponent),
        },
        {
          path: 'base/show/:id',
          loadComponent: () =>
            import('./pages/show-file/show-file.component').then(
              (m) => m.ShowFileComponent
            ),
        },
        {
          path: 'service-basket',
          loadComponent: () =>
            import('./pages/service-basket/service-basket.component').then(
              (m) => m.ServiceBasketComponent
            ),
        },
        {
          path: 'service-basket/view/:id',
          loadComponent: () =>
            import(
              './pages/view-service-basket/view-service-basket.component'
            ).then((m) => m.ViewServiceBasketComponent),
        },
        {
          path: 'route',
          loadComponent: () =>
            import('./pages/route/route.component').then(
              (m) => m.RouteComponent
            ),
        },
        {
          path: 'route/:skip',
          loadComponent: () =>
            import('./pages/route/route.component').then(
              (m) => m.RouteComponent
            ),
        },
        {
          path: 'create-route',
          loadComponent: () =>
            import('./pages/create-route/create-route.component').then(
              (m) => m.CreateRouteComponent
            ),
        },
        {
          path: 'route-detail/:id',
          loadComponent: () =>
            import('./pages/route-detail/route-detail.component').then(
              (m) => m.RouteDetailComponent
            ),
        },
        {
          path: 'login',
          loadComponent: () =>
            import('./pages/login/login.component').then(
              (m) => m.LoginComponent
            ),
        },
        {
          path: 'config',
          loadComponent: () =>
            import('./pages/config/config.component').then(
              (m) => m.ConfigComponent
            ),
        },
        {
          path: 'adm',
          loadComponent: () =>
            import('./pages/adm/adm.component').then((m) => m.AdmComponent),
        },
        {
          path: 'contracts',
          loadComponent: () =>
            import('./pages/contract/contract.component').then(
              (m) => m.ContractComponent
            ),
          canActivate: [RootUserGuard],
        },
        {
          path: 'contracts/create',
          loadComponent: () =>
            import('./pages/create-contract/create-contract.component').then(
              (m) => m.CreateContractComponent
            ),
          canActivate: [RootUserGuard],
        },
        {
          path: 'contracts/edit/:id',
          loadComponent: () =>
            import('./pages/edit-contract/edit-contract.component').then(
              (m) => m.EditContractComponent
            ),
          canActivate: [RootUserGuard],
        },
        {
          path: 'contacts',
          loadComponent: () =>
            import('./pages/contact/contact.component').then(
              (m) => m.ContactComponent
            ),
          canActivate: [RootUserGuard],
        },
        {
          path: 'contacts/edit/:id',
          loadComponent: () =>
            import('./pages/edit-contact/edit-contact.component').then(
              (m) => m.EditContactComponent
            ),
          canActivate: [RootUserGuard],
        },
        {
          path: 'plans',
          loadComponent: () =>
            import('./pages/plans/plans.component').then(
              (m) => m.PlansComponent
            ),
          canActivate: [RootUserGuard],
        },
        {
          path: 'plans/create',
          loadComponent: () =>
            import('./pages/create-plan/create-plan.component').then(
              (m) => m.CreatePlanComponent
            ),
          canActivate: [RootUserGuard],
        },
        {
          path: 'plans/edit/:id',
          loadComponent: () =>
            import('./pages/edit-plan/edit-plan.component').then(
              (m) => m.EditPlanComponent
            ),
          canActivate: [RootUserGuard],
        },
        {
          path: 'business-partners',
          loadComponent: () =>
            import('./pages/business-partner/business-partner.component').then(
              (m) => m.BusinessPartnerComponent
            ),
        },
        {
          path: 'business-partners/create',
          loadComponent: () =>
            import(
              './pages/create-business-partner/create-business-partner.component'
            ).then((m) => m.CreateBusinessPartnerComponent),
        },
        {
          path: 'business-partners/edit/:id',
          loadComponent: () =>
            import(
              './pages/edit-business-partner/edit-business-partner.component'
            ).then((m) => m.EditBusinessPartnerComponent),
        },
        {
          path: 'contacts/create',
          component: CreateContactComponent,
          canActivate: [RootUserGuard],
        },
        {
          path: 'skills',
          loadComponent: () =>
            import('./pages/skills/skills.component').then(
              (m) => m.SkillsComponent
            ),
        },
        {
          path: 'skills/create',
          loadComponent: () =>
            import('./pages/create-skill/create-skill.component').then(
              (m) => m.CreateSkillComponent
            ),
        },
        {
          path: 'skills/edit/:id',
          loadComponent: () =>
            import('./pages/edit-skill/edit-skill.component').then(
              (m) => m.EditSkillComponent
            ),
        },
        {
          path: 'vehicles',
          loadComponent: () =>
            import('./pages/teams/teams.component').then(
              (m) => m.TeamsComponent
            ),
        },
        {
          path: 'vehicles/create',
          loadComponent: () =>
            import('./pages/create-team/create-team.component').then(
              (m) => m.CreateTeamComponent
            ),
        },
        {
          path: 'vehicles/edit/:id',
          loadComponent: () =>
            import('./pages/edit-team/edit-team.component').then(
              (m) => m.EditTeamComponent
            ),
        },
        {
          path: 'consumer-units',
          loadComponent: () =>
            import('./pages/consumer-units/consumer-units.component').then(
              (m) => m.ConsumerUnitsComponent
            ),
        },
        {
          path: 'consumer-units/create',
          loadComponent: () =>
            import(
              './pages/create-consumer-unit/create-consumer-unit.component'
            ).then((m) => m.CreateConsumerUnitComponent),
        },
        {
          path: 'consumer-units/edit/:id',
          loadComponent: () =>
            import(
              './pages/edit-consumer-unit/edit-consumer-unit.component'
            ).then((m) => m.EditConsumerUnitComponent),
        },
        {
          path: 'service-types',
          loadComponent: () =>
            import('./pages/service-types/service-types.component').then(
              (m) => m.ServiceTypesComponent
            ),
        },
        {
          path: 'service-types/create',
          loadComponent: () =>
            import(
              './pages/create-service-type/create-service-type.component'
            ).then((m) => m.CreateServiceTypeComponent),
        },
        {
          path: 'service-types/edit/:id',
          loadComponent: () =>
            import(
              './pages/edit-service-type/edit-service-type.component'
            ).then((m) => m.EditServiceTypeComponent),
        },
        {
          path: 'statuses',
          loadComponent: () =>
            import('./pages/statuses/statuses.component').then(
              (m) => m.StatusesComponent
            ),
          canActivate: [RootUserGuard],
        },
        {
          path: 'statuses/create',
          loadComponent: () =>
            import('./pages/create-status/create-status.component').then(
              (m) => m.CreateStatusComponent
            ),
          canActivate: [RootUserGuard],
        },
        {
          path: 'statuses/edit/:id',
          loadComponent: () =>
            import('./pages/edit-status/edit-status.component').then(
              (m) => m.EditStatusComponent
            ),
          canActivate: [RootUserGuard],
        },
        {
          path: 'orders',
          loadComponent: () =>
            import('./pages/orders/orders.component').then(
              (m) => m.OrdersComponent
            ),
        },
        {
          path: 'orders/create',
          loadComponent: () =>
            import('./pages/create-order/create-order.component').then(
              (m) => m.CreateOrderComponent
            ),
        },
        {
          path: 'orders/edit/:id',
          loadComponent: () =>
            import('./pages/edit-order/edit-order.component').then(
              (m) => m.EditOrderComponent
            ),
        },
        {
          path: 'accounts',
          loadComponent: () =>
            import('./pages/accounts/accounts.component').then(
              (m) => m.AccountsComponent
            ),
          canActivate: [RootUserGuard],
        },
        {
          path: 'accounts/create',
          loadComponent: () =>
            import('./pages/create-account/create-account.component').then(
              (m) => m.CreateAccountComponent
            ),
          canActivate: [RootUserGuard],
        },
        {
          path: 'accounts/edit/:id',
          loadComponent: () =>
            import('./pages/edit-account/edit-account.component').then(
              (m) => m.EditAccountComponent
            ),
          canActivate: [RootUserGuard],
        },
        {
          path: 'materials',
          loadComponent: () =>
            import('./pages/materials-list/materials-list.component').then(
              (m) => m.MaterialsListComponent
            ),
        },
        {
          path: 'materials/list',
          loadComponent: () =>
            import('./pages/materials-list/materials-list.component').then(
              (m) => m.MaterialsListComponent
            ),
        },
        {
          path: 'materials/create',
          loadComponent: () =>
            import('./pages/create-material/create-material.component').then(
              (m) => m.CreateMaterialComponent
            ),
        },
        {
          path: 'materials/edit/:id',
          loadComponent: () =>
            import('./pages/edit-material/edit-material.component').then(
              (m) => m.EditMaterialComponent
            ),
        },
        {
          path: 'warehouses',
          loadComponent: () =>
            import('./pages/warehouses/warehouses.component').then(
              (m) => m.WarehousesComponent
            ),
        },
        {
          path: 'warehouses/create',
          loadComponent: () =>
            import('./pages/create-warehouse/create-warehouse.component').then(
              (m) => m.CreateWarehouseComponent
            ),
        },
        {
          path: 'warehouses/edit/:id',
          loadComponent: () =>
            import('./pages/edit-warehouse/edit-warehouse.component').then(
              (m) => m.EditWarehouseComponent
            ),
        },
        {
          path: 'material-usage',
          loadComponent: () =>
            import('./pages/material-usage/material-usage.component').then(
              (m) => m.MaterialUsageComponent
            ),
        },
      ],
      {
        scrollPositionRestoration: 'enabled',
      }
    ),
  ],
  providers: [
    provideHttpClient(withInterceptorsFromDi()),
    { provide: LOCALE_ID, useValue: 'pt-BR' },
  ],
})
export class AppModule {}
