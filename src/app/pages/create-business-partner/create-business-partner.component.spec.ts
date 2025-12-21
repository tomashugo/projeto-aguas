import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { CreateBusinessPartnerComponent } from './create-business-partner.component';

describe('CreateBusinessPartnerComponent', () => {
  let component: CreateBusinessPartnerComponent;
  let fixture: ComponentFixture<CreateBusinessPartnerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateBusinessPartnerComponent, HttpClientTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateBusinessPartnerComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
