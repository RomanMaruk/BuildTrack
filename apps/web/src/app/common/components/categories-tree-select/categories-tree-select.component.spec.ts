import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CategoriesTreeSelectComponent } from './categories-tree-select.component';

describe('CategoriesTreeSelectComponent', () => {
  let component: CategoriesTreeSelectComponent;
  let fixture: ComponentFixture<CategoriesTreeSelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CategoriesTreeSelectComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CategoriesTreeSelectComponent);
    fixture.componentRef.setInput('options', []);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
