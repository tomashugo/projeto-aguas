import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewMapComponent } from './new-map.component';

describe('NewMapComponent', () => {
  let component: NewMapComponent;
  let fixture: ComponentFixture<NewMapComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [NewMapComponent]
    });
    fixture = TestBed.createComponent(NewMapComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
