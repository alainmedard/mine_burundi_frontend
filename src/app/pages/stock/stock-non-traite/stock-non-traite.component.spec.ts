import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StockNonTraiteComponent } from './stock-non-traite.component';

describe('StockNonTraiteComponent', () => {
  let component: StockNonTraiteComponent;
  let fixture: ComponentFixture<StockNonTraiteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StockNonTraiteComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(StockNonTraiteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
