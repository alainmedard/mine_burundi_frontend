import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SocieteMiniere, SocieteMiniereEnvoi } from './societe-miniere.model';

@Injectable({ providedIn: 'root' })
export class SocieteMiniereService {
  private http = inject(HttpClient);
  private url = 'http://localhost:8080/api/v1/societes-minieres';

  getAll(): Observable<SocieteMiniere[]> {
    return this.http.get<SocieteMiniere[]>(this.url);
  }

  ajouter(data: SocieteMiniereEnvoi): Observable<SocieteMiniere> {
    return this.http.post<SocieteMiniere>(this.url, data);
  }

  modifier(id: number, data: SocieteMiniereEnvoi): Observable<SocieteMiniere> {
    return this.http.put<SocieteMiniere>(`${this.url}/${id}`, data);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}