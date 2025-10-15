import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditConsumerUnitComponent } from './edit-consumer-unit.component';

describe('EditConsumerUnitComponent', () => {
  let component: EditConsumerUnitComponent;
  let fixture: ComponentFixture<EditConsumerUnitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditConsumerUnitComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(EditConsumerUnitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
