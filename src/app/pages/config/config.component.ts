import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { httpOptions } from 'config/http-options';
import { environment } from 'src/environments/environment';
import { ModalEditConfigComponent } from '../../ui/modal-edit-config/modal-edit-config.component';

@Component({
  templateUrl: './config.component.html',
  standalone: true,
  imports: [CommonModule, ModalEditConfigComponent],
})
export class ConfigComponent implements OnInit {
  tabSelected: 'vehicles' | 'skills' | 'priorities' | 'setup' = 'vehicles';

  accessToken = localStorage.getItem('accessToken') as string;

  skills!: any;
  vehicles!: any;
  setup!: any;
  priorities!: any;
  objectUnderEdition!: any;

  constructor(private readonly http: HttpClient) {}

  selectTab(tabName: 'vehicles' | 'skills' | 'priorities' | 'setup') {
    this.tabSelected = tabName;
  }

  ngOnInit(): void {
    this.http
      .get(`${environment.API_URL}/load-config/skills`, httpOptions)
      .subscribe((response: any) => {
        this.skills = response;
      });

    this.http
      .get(`${environment.API_URL}/load-config/vehicles`, httpOptions)
      .subscribe((response: any) => {
        this.vehicles = response;
      });

    this.http
      .get(`${environment.API_URL}/load-config/setup`, httpOptions)
      .subscribe((response: any) => {
        this.setup = response;
      });

    this.http
      .get(`${environment.API_URL}/load-config/prioridades`, httpOptions)
      .subscribe((response: any) => {
        this.priorities = response;
      });
  }

  showExcluir(skill: any) {
    let excluirText = '';

    skill.condition[0].excluir?.forEach((item: any) => {
      if (item.direcionamento !== undefined) {
        excluirText += `Direcionamento: ${item.direcionamento}`;
      }

      if (item.area !== undefined) {
        excluirText += `Área: ${item.direcionamento}`;
      }
    });

    return excluirText;
  }

  showSkills(vehicleSkills: any): string[] {
    let skillsString: any = new Array(vehicleSkills.length);
    skillsString.map((item: string) => '');

    if (this.skills) {
      vehicleSkills.forEach((item: number, i: number) => {
        const filterSkill = this.skills.filter((skill: any) => {
          return skill.id == item;
        });

        filterSkill[0].condition[0].area?.forEach((area: string) => {
          skillsString[i] = `[Área: ${area}`;
        });

        filterSkill[0].condition[0].direcionamento?.forEach(
          (direcionamento: string) => {
            if (skillsString[i] == undefined) {
              skillsString[i] = `[Direcionamento: ${direcionamento}`;
            } else {
              skillsString[i] += `, Direcionamento: ${direcionamento}`;
            }
          }
        );

        skillsString[i] += ']';

        filterSkill[0].condition[0].excluir?.forEach((item: any) => {
          if (item.direcionamento !== undefined) {
            skillsString[
              i
            ] += ` Menos [Direcionamento: ${item.direcionamento}]`;
          }

          if (item.area !== undefined) {
            skillsString[i] += ` Menos [Área: ${item.direcionamento}]`;
          }
        });
      });
    }

    return skillsString;
  }

  openModalEditConfig(obj: any) {
    console.log(obj);
    console.log(this.skills);
    this.objectUnderEdition = obj;
    document.getElementById('modal-edit-config')?.classList.remove('hidden');
  }
}
