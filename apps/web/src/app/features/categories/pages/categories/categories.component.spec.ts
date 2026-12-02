import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CategoriesNodeTreeService } from '../../services/categories-node-tree.service';
import { CategoriesComponent } from './categories.component';

describe('CategoriesComponent', () => {
  let component: CategoriesComponent;
  let fixture: ComponentFixture<CategoriesComponent>;
  const categoriesTreeByResource = {
    isLoading: signal(false),
    error: signal<Error | undefined>(undefined),
    reload: vi.fn(),
  };

  beforeEach(async () => {
    categoriesTreeByResource.error.set(undefined);
    await TestBed.configureTestingModule({
      imports: [CategoriesComponent],
      providers: [
        {
          provide: CategoriesNodeTreeService,
          useValue: { categoriesTreeByResource, categoriesTree: signal([]) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoriesComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows an error message when loading the category tree fails', async () => {
    categoriesTreeByResource.error.set(new Error('The category tree is unavailable.'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.error')?.textContent).toContain('Error loading categories');
  });
});
