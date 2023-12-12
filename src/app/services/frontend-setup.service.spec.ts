import { TestBed } from '@angular/core/testing';

import { FrontendSetupService } from './frontend-setup.service';

describe('FrontendSetupService', () => {
  let service: FrontendSetupService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FrontendSetupService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
