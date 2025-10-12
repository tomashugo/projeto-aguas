import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmTabsComponent } from './adm-tabs.component';

describe('AdmTabsComponent', () => {
  let component: AdmTabsComponent;
  let fixture: ComponentFixture<AdmTabsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdmTabsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmTabsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
