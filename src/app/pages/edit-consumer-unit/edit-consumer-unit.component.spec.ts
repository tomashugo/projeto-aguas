import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { EditConsumerUnitComponent } from './edit-consumer-unit.component';

describe('EditConsumerUnitComponent', () => {
  let component: EditConsumerUnitComponent;
  let fixture: ComponentFixture<EditConsumerUnitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditConsumerUnitComponent, HttpClientTestingModule, RouterTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(EditConsumerUnitComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
