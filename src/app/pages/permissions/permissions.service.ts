import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Permission, PermissionEnvoi } from './permissions.model';

@Injectable({ providedIn: 'root' })
export class PermissionService {
  private http = inject(HttpClient);
  private url = 'http://localhost:8080/api/v1/permissions';

  getAll(): Observable<Permission[]> {
    return this.http.get<Permission[]>(this.url);
  }

  ajouter(data: PermissionEnvoi): Observable<Permission> {
    return this.http.post<Permission>(this.url, data);
  }

  modifier(id: number, data: PermissionEnvoi): Observable<Permission> {
    return this.http.put<Permission>(`${this.url}/${id}`, data);
  }
}