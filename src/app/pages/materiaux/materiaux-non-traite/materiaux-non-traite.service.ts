import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MateriauNonTraiter, MateriauNonTraiterEnvoi } from './materiaux-non-traite.model';

@Injectable({ providedIn: 'root' })
export class MateriauExtraitNonTraiteService {
  private http = inject(HttpClient);
  private url = 'http://localhost:8080/api/v1/materiaux-extraits-non-traites';

  getAll(): Observable<MateriauNonTraiter[]> {
    return this.http.get<MateriauNonTraiter[]>(this.url);
  }

  ajouter(data: MateriauNonTraiterEnvoi): Observable<MateriauNonTraiter> {
    return this.http.post<MateriauNonTraiter>(this.url, data);
  }

  modifier(id: number, data: MateriauNonTraiterEnvoi): Observable<MateriauNonTraiter> {
    return this.http.put<MateriauNonTraiter>(`${this.url}/${id}`, data);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}