import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { FrontendSetupService } from './frontend-setup.service';

describe('FrontendSetupService', () => {
  let service: FrontendSetupService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(FrontendSetupService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
