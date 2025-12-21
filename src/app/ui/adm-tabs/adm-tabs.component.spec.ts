import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LucideAngularModule, User, Building, CreditCard, Settings, Handshake, Users, ShoppingBasket, Package, Truck, ClipboardList } from 'lucide-angular';

import { AdmTabsComponent } from './adm-tabs.component';

describe('AdmTabsComponent', () => {
  let component: AdmTabsComponent;
  let fixture: ComponentFixture<AdmTabsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        AdmTabsComponent, 
        HttpClientTestingModule,
        LucideAngularModule.pick({ User, Building, CreditCard, Settings, Handshake, Users, ShoppingBasket, Package, Truck, ClipboardList })
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AdmTabsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
