
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StockNonTraite, StockNonTraiteEnvoi } from './stock-non-traite.model';

@Injectable({ providedIn: 'root' })
export class StockNonTraiteService {
  private http = inject(HttpClient);

  // URL du controller Spring Boot
  private url = 'http://localhost:8080/api/v1/stocks-non-traites';

  // GET : récupérer tous les stocks non traités
  getAll(): Observable<StockNonTraite[]> {
    return this.http.get<StockNonTraite[]>(this.url);
  }

  // POST : ajouter un stock non traité
  ajouter(data: StockNonTraiteEnvoi): Observable<StockNonTraite> {
    return this.http.post<StockNonTraite>(this.url, data);
  }

  // PUT : modifier un stock non traité
  modifier(id: number, data: StockNonTraiteEnvoi): Observable<StockNonTraite> {
    return this.http.put<StockNonTraite>(`${this.url}/${id}`, data);
  }
}
