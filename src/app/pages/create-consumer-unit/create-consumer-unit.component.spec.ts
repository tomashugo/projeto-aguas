import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { CreateConsumerUnitComponent } from './create-consumer-unit.component';

describe('CreateConsumerUnitComponent', () => {
  let component: CreateConsumerUnitComponent;
  let fixture: ComponentFixture<CreateConsumerUnitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateConsumerUnitComponent, HttpClientTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateConsumerUnitComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
