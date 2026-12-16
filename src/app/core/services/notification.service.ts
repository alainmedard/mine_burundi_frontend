// ============================================================
// notification.service.ts : notifications de l'utilisateur.
// Backend : GET /api/notifications/utilisateur/{id}
//           PUT /api/notifications/{id}/lire
// Si l'API ne répond pas, la liste reste vide.
// ============================================================
import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { environment } from '../config/environment';

export interface NotificationApp {
  id: number;
  title: string;
  message: string;
  type: string; // info, succes, alerte...
  isRead: boolean;
  actionUrl: string | null;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private http = inject(HttpClient);
  // Le contrôleur des notifications n'est pas sous /api/v1
  private url = environment.apiUrl.replace(/\/v1$/, '') + '/notifications';

  readonly liste = signal<NotificationApp[]>([]);
  readonly nonLues = computed(() => this.liste().filter((n) => !n.isRead).length);

  charger(userId: number) {
    this.http.get<NotificationApp[]>(`${this.url}/utilisateur/${userId}`).subscribe({
      next: (data) =>
        this.liste.set(
          [...data].sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '')),
        ),
      error: () => this.liste.set([]),
    });
  }

  marquerLue(n: NotificationApp) {
    if (n.isRead) return;
    this.liste.update((l) => l.map((x) => (x.id === n.id ? { ...x, isRead: true } : x)));
    this.http.put(`${this.url}/${n.id}/lire`, {}).subscribe({ error: () => {} });
  }

  toutMarquerLu() {
    this.liste().filter((n) => !n.isRead).forEach((n) => this.marquerLue(n));
  }
}
