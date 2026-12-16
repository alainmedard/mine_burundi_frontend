import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GestionPermisComponent } from './gestion-permis.component';

describe('GestionPermisComponent', () => {
  let component: GestionPermisComponent;
  let fixture: ComponentFixture<GestionPermisComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GestionPermisComponent]
    })
      .compileComponents();

    fixture = TestBed.createComponent(GestionPermisComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
