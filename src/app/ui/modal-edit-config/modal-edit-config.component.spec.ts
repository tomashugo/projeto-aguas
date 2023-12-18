import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalEditConfigComponent } from './modal-edit-config.component';

describe('ModalEditConfigComponent', () => {
  let component: ModalEditConfigComponent;
  let fixture: ComponentFixture<ModalEditConfigComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ModalEditConfigComponent]
    });
    fixture = TestBed.createComponent(ModalEditConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
