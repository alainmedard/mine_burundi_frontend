// stock-traite.service.ts : parle à l'API Spring Boot (une méthode = une route du controller)
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StockTraite, StockTraiteEnvoi } from './stock-traite.model';

@Injectable({ providedIn: 'root' })
export class StockTraiteService {
  private http = inject(HttpClient);

  // Doit être identique au @RequestMapping du controller Java
  private url = 'http://localhost:8080/api/v1/stocks-traites';

  // @GetMapping : lire la liste
  getAll(): Observable<StockTraite[]> {
    return this.http.get<StockTraite[]>(this.url);
  }

  // @PostMapping : créer
  ajouter(data: StockTraiteEnvoi): Observable<StockTraite> {
    return this.http.post<StockTraite>(this.url, data);
  }

  // @PutMapping("/{id}") : modifier (l'id va dans l'adresse)
  modifier(id: number, data: StockTraiteEnvoi): Observable<StockTraite> {
    return this.http.put<StockTraite>(`${this.url}/${id}`, data);
  }
}