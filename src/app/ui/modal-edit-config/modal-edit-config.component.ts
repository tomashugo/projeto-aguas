import { AfterViewInit, Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EditComponent } from '../icons/edit/edit.component';

@Component({
  selector: 'modal-edit-config',
  templateUrl: './modal-edit-config.component.html',
  standalone: true,
  imports: [CommonModule, EditComponent],
})
export class ModalEditConfigComponent {
  @Input() objectUnderEdition!: any;
  @Input() skills!: any;

  close() {
    document.getElementById('modal-edit-config')?.classList.add('hidden');
  }

  filterSkillSet() {
    let skillSet: any = [];

    this.objectUnderEdition?.skills.forEach((skill: any) => {
      const newSkill = this.skills?.filter((item: any) => item.id === skill);
      skillSet.push(newSkill[0]);
    });

    return skillSet;
  }
}
