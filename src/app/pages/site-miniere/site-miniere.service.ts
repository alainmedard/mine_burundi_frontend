import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SiteMinier, SiteMinierEnvoi } from './site-miniere.model';

@Injectable({ providedIn: 'root' })
export class SiteMinierService {
  private http = inject(HttpClient);
  private url = 'http://localhost:8080/api/v1/sites-miniers';

  getAll(): Observable<SiteMinier[]> {
    return this.http.get<SiteMinier[]>(this.url);
  }

  ajouter(data: SiteMinierEnvoi): Observable<unknown> {
    return this.http.post(this.url, data);
  }

  modifier(id: number, data: SiteMinierEnvoi): Observable<unknown> {
    return this.http.put(`${this.url}/${id}`, data);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}