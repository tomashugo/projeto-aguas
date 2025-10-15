import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { TeamData } from 'src/app/interfaces/team-data';

@Injectable({
  providedIn: 'root',
})
export class TeamService {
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

  create(teamData: TeamData) {
    return this.http.post(
      `${environment.API_URL}/create-team`,
      teamData,
      this.httpOptions
    );
  }

  list() {
    return this.http.get(`${environment.API_URL}/list-team`, this.httpOptions);
  }

  getById(id: string) {
    return this.http.get(
      `${environment.API_URL}/load-team/${id}`,
      this.httpOptions
    );
  }

  update(id: string, teamData: TeamData) {
    return this.http.put(
      `${environment.API_URL}/edit-team`,
      { id, ...teamData },
      this.httpOptions
    );
  }
}
