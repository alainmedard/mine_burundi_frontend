import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Quartier, QuartierEnvoi } from './quartiers.model';

@Injectable({ providedIn: 'root' })
export class QuartierService {
  private http = inject(HttpClient);
  private url = 'http://localhost:8080/api/v1/quartiers';

  getAll(): Observable<Quartier[]> {
    return this.http.get<Quartier[]>(this.url);
  }

  ajouter(data: QuartierEnvoi): Observable<Quartier> {
    return this.http.post<Quartier>(this.url, data);
  }

  modifier(id: number, data: QuartierEnvoi): Observable<Quartier> {
    return this.http.put<Quartier>(`${this.url}/${id}`, data);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}