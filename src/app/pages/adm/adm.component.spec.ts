import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { AdmComponent } from './adm.component';

describe('AdmComponent', () => {
  let component: AdmComponent;
  let fixture: ComponentFixture<AdmComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdmComponent, HttpClientTestingModule]
    }).compileComponents();

    fixture = TestBed.createComponent(AdmComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
