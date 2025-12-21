import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { MultiRouterService } from './multi-router.service';

describe('MultiRouterService', () => {
  let service: MultiRouterService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(MultiRouterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
