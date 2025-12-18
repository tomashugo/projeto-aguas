import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface TeamLocation {
  id: string;
  accountId: string;
  latitude: number;
  longitude: number;
  timestamp: string;
  createdAt: string;
  updatedAt: string;
}

export interface TeamLocationsResponse {
  teamLocations: TeamLocation[];
}

@Injectable({
  providedIn: 'root',
})
export class TeamLocationService {
  constructor(private http: HttpClient) {}

  private getHttpOptions() {
    const accessToken = localStorage.getItem('accessToken') as string;
    
    return {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET',
        'Access-Control-Allow-Headers': 'X-Requested-With,content-type',
        Authorization: `Bearer ${accessToken}`,
      }),
    };
  }

  getLatestByDate(date: string): Observable<TeamLocationsResponse> {
    return this.http.get<TeamLocationsResponse>(
      `${environment.API_URL}/team-locations/latest-by-date?date=${date}`,
      this.getHttpOptions()
    );
  }
}



