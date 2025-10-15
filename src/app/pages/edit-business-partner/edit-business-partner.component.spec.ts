import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditBusinessPartnerComponent } from './edit-business-partner.component';

describe('EditBusinessPartnerComponent', () => {
  let component: EditBusinessPartnerComponent;
  let fixture: ComponentFixture<EditBusinessPartnerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditBusinessPartnerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EditBusinessPartnerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
