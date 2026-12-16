import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MateriauExtrait, MateriauExtraitEnvoi } from './materiauxtraite.model';

@Injectable({ providedIn: 'root' })
export class MateriauExtraitService {
  private http = inject(HttpClient);
  private url = 'http://localhost:8080/api/v1/materiaux-extraits';

  getAll(): Observable<MateriauExtrait[]> {
    return this.http.get<MateriauExtrait[]>(this.url);
  }

  ajouter(data: MateriauExtraitEnvoi): Observable<MateriauExtrait> {
    return this.http.post<MateriauExtrait>(this.url, data);
  }

  modifier(id: number, data: MateriauExtraitEnvoi): Observable<MateriauExtrait> {
    return this.http.put<MateriauExtrait>(`${this.url}/${id}`, data);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}