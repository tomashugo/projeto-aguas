import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { ChecklistTemplateData } from 'src/app/interfaces/checklist-template-model';
import { ChecklistResponseFilters } from 'src/app/interfaces/checklist-response-model';

@Injectable({
  providedIn: 'root',
})
export class ChecklistService {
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

  // ==================== TEMPLATE CRUD ====================

  createTemplate(templateData: ChecklistTemplateData) {
    return this.http.post(
      `${environment.API_URL}/create-checklist-template`,
      templateData,
      this.httpOptions
    );
  }

  listTemplates() {
    return this.http.get(
      `${environment.API_URL}/list-checklist-template`,
      this.httpOptions
    );
  }

  loadTemplate(id: string) {
    return this.http.get(
      `${environment.API_URL}/load-checklist-template/${id}`,
      this.httpOptions
    );
  }

  editTemplate(id: string, templateData: ChecklistTemplateData) {
    return this.http.put(
      `${environment.API_URL}/edit-checklist-template`,
      { id, ...templateData },
      this.httpOptions
    );
  }

  deleteTemplate(id: string) {
    return this.http.delete(
      `${environment.API_URL}/delete-checklist-template/${id}`,
      this.httpOptions
    );
  }

  deleteField(id: string) {
    return this.http.delete(
      `${environment.API_URL}/delete-checklist-template-field/${id}`,
      this.httpOptions
    );
  }

  // ==================== RESPONSE QUERIES ====================

  listResponses(filters?: ChecklistResponseFilters) {
    let params = new HttpParams();

    if (filters?.startDate) {
      params = params.set('startDate', filters.startDate);
    }
    if (filters?.endDate) {
      params = params.set('endDate', filters.endDate);
    }
    if (filters?.checklistTemplateId) {
      params = params.set('checklistTemplateId', filters.checklistTemplateId);
    }
    if (filters?.accountId) {
      params = params.set('accountId', filters.accountId);
    }

    return this.http.get(`${environment.API_URL}/list-checklist-response`, {
      ...this.httpOptions,
      params,
    });
  }

  loadResponse(id: string) {
    return this.http.get(
      `${environment.API_URL}/load-checklist-response/${id}`,
      this.httpOptions
    );
  }
}

