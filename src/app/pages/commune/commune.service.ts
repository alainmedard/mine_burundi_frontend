import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Commune } from './commune.model';

@Injectable({ providedIn: 'root' })
export class CommuneService {
  private http = inject(HttpClient);
  private url = 'http://localhost:8080/api/v1/communes';

  getAll(): Observable<Commune[]> {
    return this.http.get<Commune[]>(this.url);
  }

  ajouter(data: Omit<Commune, 'id'>): Observable<Commune> {
    return this.http.post<Commune>(this.url, data);
  }

  modifier(id: number, data: Omit<Commune, 'id'>): Observable<Commune> {
    return this.http.put<Commune>(`${this.url}/${id}`, data);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}