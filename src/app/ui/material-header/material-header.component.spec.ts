import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { MaterialHeaderComponent } from './material-header.component';

describe('MaterialHeaderComponent', () => {
  let component: MaterialHeaderComponent;
  let fixture: ComponentFixture<MaterialHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MaterialHeaderComponent, HttpClientTestingModule]
    }).compileComponents();

    fixture = TestBed.createComponent(MaterialHeaderComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
