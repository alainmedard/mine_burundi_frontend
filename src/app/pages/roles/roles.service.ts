import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Role, RoleEnvoi } from './roles.model';

@Injectable({ providedIn: 'root' })
export class RoleService {
  private http = inject(HttpClient);
  private url = 'http://localhost:8080/api/v1/roles';

  getAll(): Observable<Role[]> {
    return this.http.get<Role[]>(this.url);
  }

  ajouter(data: RoleEnvoi): Observable<Role> {
    return this.http.post<Role>(this.url, data);
  }

  modifier(id: number, data: RoleEnvoi): Observable<Role> {
    return this.http.put<Role>(`${this.url}/${id}`, data);
  }
}