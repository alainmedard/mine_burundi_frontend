import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Utilisateur, UtilisateurEnvoi } from './utilisateurs.model';

@Injectable({ providedIn: 'root' })
export class UtilisateurService {
  private http = inject(HttpClient);
  private url = 'http://localhost:8080/api/v1/utilisateurs';

  getAll(): Observable<Utilisateur[]> {
    return this.http.get<Utilisateur[]>(this.url);
  }

  ajouter(data: UtilisateurEnvoi): Observable<unknown> {
    return this.http.post(this.url, data);
  }

  modifier(id: number, data: UtilisateurEnvoi): Observable<unknown> {
    return this.http.put(`${this.url}/${id}`, data);
  }

  supprimer(id: number, deletedBy?: number): Observable<void> {
    let params = new HttpParams();
    if (deletedBy !== undefined) {
      params = params.set('deletedBy', deletedBy);
    }
    return this.http.delete<void>(`${this.url}/${id}`, { params });
  }
}