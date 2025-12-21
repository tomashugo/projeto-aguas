import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { ConsumerUnitsComponent } from './consumer-units.component';

describe('ConsumerUnitsComponent', () => {
  let component: ConsumerUnitsComponent;
  let fixture: ComponentFixture<ConsumerUnitsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsumerUnitsComponent, HttpClientTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(ConsumerUnitsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
