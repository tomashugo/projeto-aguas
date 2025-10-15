import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { SkillData } from 'src/app/interfaces/skill-data';

@Injectable({
  providedIn: 'root',
})
export class SkillService {
  accessToken = localStorage.getItem('accessToken') as string;

  httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Access-Control-Allow-Headers': 'X-Requested-With,content-type',
      Authorization: `Bearer ${this.accessToken}`,
    }),
  };

  constructor(private http: HttpClient) {}

  create(skillData: SkillData) {
    return this.http.post(
      `${environment.API_URL}/create-skill`,
      skillData,
      this.httpOptions
    );
  }

  list() {
    return this.http.get(`${environment.API_URL}/list-skill`, this.httpOptions);
  }

  getById(id: string) {
    return this.http.get(
      `${environment.API_URL}/load-skill/${id}`,
      this.httpOptions
    );
  }

  update(id: string, skillData: SkillData) {
    return this.http.put(
      `${environment.API_URL}/edit-skill`,
      { id, ...skillData },
      this.httpOptions
    );
  }
}
