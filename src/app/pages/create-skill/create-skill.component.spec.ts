import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { CreateSkillComponent } from './create-skill.component';

describe('CreateSkillComponent', () => {
  let component: CreateSkillComponent;
  let fixture: ComponentFixture<CreateSkillComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateSkillComponent, HttpClientTestingModule],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateSkillComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
