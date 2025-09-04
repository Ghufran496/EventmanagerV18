import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContentViewDialogComponent } from './content-view-dialog.component';

describe('ContentViewDialogComponent', () => {
  let component: ContentViewDialogComponent;
  let fixture: ComponentFixture<ContentViewDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ContentViewDialogComponent]
    });
    fixture = TestBed.createComponent(ContentViewDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
