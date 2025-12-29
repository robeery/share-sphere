import { ComponentFixture, TestBed } from '@angular/core/testing';

describe('FileList', () => {
  let component: FileList;
  let fixture: ComponentFixture<FileList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FileList]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FileList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
