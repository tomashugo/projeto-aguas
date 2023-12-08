import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-config',
  templateUrl: './config.component.html',
  styleUrls: ['./config.component.css']
})
export class ConfigComponent implements OnInit {
  tabSelected = 'vehicles'

  accessToken = localStorage.getItem('accessToken') as string

  skills!: any
  vehicles!: any
  setup!: any

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'X-Requested-With,content-type',
      Authorization: `Bearer ${this.accessToken}`
    })
  }

  constructor (
    private readonly http: HttpClient,
  ) {
  }

  selectTab(tabName: string) {
    this.tabSelected = tabName
  }

  ngOnInit(): void {
    this.http.get(`${environment.API_URL}/load-config/skills`, this.httpOptions).subscribe((response: any) => {
      console.log('skills')
      console.log(response)
      this.skills = response
    })

    this.http.get(`${environment.API_URL}/load-config/vehicles`, this.httpOptions).subscribe((response: any) => {
      console.log('vehicles')
      console.log(response)
      this.vehicles = response
    })

    this.http.get(`${environment.API_URL}/load-config/setup`, this.httpOptions).subscribe((response: any) => {
      console.log('setup')
      console.log(response)
      this.setup = response
    })
  }

  showExcluir(skill: any) {
    let excluirText = ''

    skill.condition[0].excluir?.forEach((item: any) => {
      if (item.direcionamento !== undefined) {
        excluirText += `Direcionamento: ${item.direcionamento}`
      }

      if (item.area !== undefined) {
        excluirText += `Área: ${item.direcionamento}`
      }
    })

    return excluirText
  }
  
  showSkills(vehicleSkills: any): string[] {
    let skillsString: any = new Array(vehicleSkills.length)
    skillsString.map((item: string) => '')

    if (this.skills) {
      vehicleSkills.forEach((item: number, i: number) => {
        const filterSkill = this.skills.filter((skill: any) => {
          return skill.id == item
        })

        filterSkill[0].condition[0].area?.forEach((area: string) => {
          skillsString[i] = `[Área: ${area}`
        })

        filterSkill[0].condition[0].direcionamento?.forEach((direcionamento: string) => {
          if (skillsString[i] == undefined) {
            skillsString[i] = `[Direcionamento: ${direcionamento}`
          } else {
            skillsString[i] += `, Direcionamento: ${direcionamento}`
          }
        })        

        skillsString[i] += ']'

        filterSkill[0].condition[0].excluir?.forEach((item: any) => {
          if (item.direcionamento !== undefined) {
            skillsString[i] += ` Menos [Direcionamento: ${item.direcionamento}]`
          }
    
          if (item.area !== undefined) {
            skillsString[i] += ` Menos [Área: ${item.direcionamento}]`
          }
        })
      })
    } 

    return skillsString
  }

}
