import { TestBed } from '@angular/core/testing';
import { StoreProjectsService } from './store-projects.service';

describe('StoreProjectsService', () => {
  let service: StoreProjectsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(StoreProjectsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
