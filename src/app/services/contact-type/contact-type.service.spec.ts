import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { ContactTypeService } from './contact-type.service';

describe('ContactTypeService', () => {
  let service: ContactTypeService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(ContactTypeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
