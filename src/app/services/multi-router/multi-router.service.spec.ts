import { TestBed } from '@angular/core/testing';

import { MultiRouterService } from './multi-router.service';

describe('MultiRouterService', () => {
  let service: MultiRouterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MultiRouterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
