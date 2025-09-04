import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ComplimentariesComponent } from './complimentaries.component';

describe('ComplimentariesComponent', () => {
  let component: ComplimentariesComponent;
  let fixture: ComponentFixture<ComplimentariesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ComplimentariesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ComplimentariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
