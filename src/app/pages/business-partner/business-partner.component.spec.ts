import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { BusinessPartnerComponent } from './business-partner.component';

describe('BusinessPartnerComponent', () => {
  let component: BusinessPartnerComponent;
  let fixture: ComponentFixture<BusinessPartnerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BusinessPartnerComponent, HttpClientTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(BusinessPartnerComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
