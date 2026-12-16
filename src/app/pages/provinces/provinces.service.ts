import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Province } from '../commune/commune.model';
import { ProvinceEnvoi } from './provinces.model';

@Injectable({ providedIn: 'root' })
export class ProvinceService {
  private http = inject(HttpClient);
  private url = 'http://localhost:8080/api/v1/provinces';

  getAll(): Observable<Province[]> {
    return this.http.get<Province[]>(this.url);
  }

  ajouter(data: ProvinceEnvoi): Observable<Province> {
    return this.http.post<Province>(this.url, data);
  }

  modifier(id: number, data: ProvinceEnvoi): Observable<Province> {
    return this.http.put<Province>(`${this.url}/${id}`, data);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}