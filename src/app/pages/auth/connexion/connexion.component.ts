// ============================================================
// Page de connexion
// ============================================================
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { environment } from '../../../core/config/environment';
import { ToastService } from '../../../core/services/toast.service';
import { AuthPageLayoutComponent } from '../../../layout/shell/auth-page-layout/auth-page-layout.component';
import { IconeComponent } from '../../../shared/components/ui/icone/icone.component';

@Component({
  selector: 'app-connexion',
  standalone: true,
  imports: [FormsModule, RouterLink, AuthPageLayoutComponent, IconeComponent],
  templateUrl: './connexion.component.html',
})
export class ConnexionComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);

  readonly modeDemo = environment.authMode === 'demo';
  identifiant = '';
  motDePasse = '';
  seSouvenir = true;
  readonly voirMotDePasse = signal(false);
  readonly envoi = signal(false);
  readonly erreur = signal('');

  connexion() {
    this.erreur.set('');
    if (!this.identifiant.trim() || !this.motDePasse) {
      this.erreur.set("Saisissez votre nom d'utilisateur et votre mot de passe.");
      return;
    }
    this.envoi.set(true);
    this.auth.connexion(this.identifiant.trim(), this.motDePasse, this.seSouvenir).subscribe({
      next: (u) => {
        this.envoi.set(false);
        this.toast.succes(`Bienvenue, ${u.fullname}.`);
        const retour = this.route.snapshot.queryParamMap.get('retour');
        this.router.navigateByUrl(retour && retour.startsWith('/') ? retour : '/');
      },
      error: (e: HttpErrorResponse) => {
        this.envoi.set(false);
        this.erreur.set(
          e.status === 401 || e.status === 400
            ? 'Identifiant ou mot de passe incorrect.'
            : e.status === 0
              ? 'Impossible de joindre le serveur.'
              : 'Une erreur est survenue. Réessayez.',
        );
      },
    });
  }
}
