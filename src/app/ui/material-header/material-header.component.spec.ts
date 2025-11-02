import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MaterialHeaderComponent } from './material-header.component';

describe('MaterialHeaderComponent', () => {
  let component: MaterialHeaderComponent;
  let fixture: ComponentFixture<MaterialHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MaterialHeaderComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MaterialHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
