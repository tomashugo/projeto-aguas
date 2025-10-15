import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsumerUnitsComponent } from './consumer-units.component';

describe('ConsumerUnitsComponent', () => {
  let component: ConsumerUnitsComponent;
  let fixture: ComponentFixture<ConsumerUnitsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsumerUnitsComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ConsumerUnitsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
