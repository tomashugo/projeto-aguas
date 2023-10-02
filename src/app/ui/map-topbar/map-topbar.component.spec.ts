import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MapTopbarComponent } from './map-topbar.component';

describe('MapTopbarComponent', () => {
  let component: MapTopbarComponent;
  let fixture: ComponentFixture<MapTopbarComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MapTopbarComponent]
    });
    fixture = TestBed.createComponent(MapTopbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
