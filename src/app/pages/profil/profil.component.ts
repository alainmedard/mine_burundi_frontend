// ============================================================
// Mon profil : informations, sécurité, appareils, historique.
// Tables concernées : users, sessions, change_account.
// En mode démo, les modifications sont gardées dans le navigateur.
// ============================================================
import { DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { NomIcone } from '../../core/navigation/icones';
import { ConfirmService } from '../../core/services/confirm.service';
import { ToastService } from '../../core/services/toast.service';
import { PageHeaderComponent } from '../../shared/components/common/page-header/page-header.component';
import { IconeComponent } from '../../shared/components/ui/icone/icone.component';

type Onglet = 'informations' | 'securite' | 'appareils' | 'historique';

interface EntreeHistorique {
  date: string;
  type: string;
  ancien: string;
  nouveau: string;
}

const CLE_HISTORIQUE = 'obm.historiqueCompte';

/** Navigateur et système à partir du user agent (table sessions) */
function decrireAppareil(ua: string) {
  const navigateur = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Navigateur';
  const systeme = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Mac OS/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Système inconnu';
  const mobile = /Mobi|Android|iPhone/.test(ua);
  return { navigateur, systeme, mobile };
}

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [FormsModule, DatePipe, PageHeaderComponent, IconeComponent],
  templateUrl: './profil.component.html',
})
export class ProfilComponent implements OnInit {
  readonly auth = inject(AuthService);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly onglets: { id: Onglet; titre: string; icone: NomIcone }[] = [
    { id: 'informations', titre: 'Informations', icone: 'utilisateur' },
    { id: 'securite', titre: 'Sécurité', icone: 'cadenas' },
    { id: 'appareils', titre: 'Appareils connectés', icone: 'appareil' },
    { id: 'historique', titre: 'Historique du compte', icone: 'historique' },
  ];
  readonly onglet = signal<Onglet>('informations');

  // --- Informations ---
  form = { fullname: '', email: '', phoneNo: '' };
  readonly erreurInfos = signal('');

  // --- Sécurité ---
  mdp = { actuel: '', nouveau: '', confirmation: '' };
  readonly erreurMdp = signal('');

  // --- Appareils (table sessions) ---
  readonly appareilActuel = decrireAppareil(navigator.userAgent);

  // --- Historique (table change_account) ---
  readonly historique = signal<EntreeHistorique[]>([]);

  ngOnInit() {
    const u = this.auth.user();
    if (u) this.form = { fullname: u.fullname, email: u.email ?? '', phoneNo: u.phoneNo ?? '' };
    this.historique.set(JSON.parse(localStorage.getItem(CLE_HISTORIQUE) ?? '[]'));
    this.route.queryParamMap.subscribe((q) => {
      const o = q.get('onglet') as Onglet | null;
      if (o && this.onglets.some((x) => x.id === o)) this.onglet.set(o);
    });
  }

  choisirOnglet(o: Onglet) {
    this.onglet.set(o);
    this.router.navigate([], { queryParams: { onglet: o }, replaceUrl: true });
  }

  // --- Enregistrer les informations ---
  enregistrerInfos() {
    const u = this.auth.user();
    if (!u) return;
    const f = { fullname: this.form.fullname.trim(), email: this.form.email.trim(), phoneNo: this.form.phoneNo.trim() };
    if (!f.fullname) {
      this.erreurInfos.set('Le nom complet est obligatoire.');
      return;
    }
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) {
      this.erreurInfos.set("L'adresse e-mail n'est pas valide.");
      return;
    }
    this.erreurInfos.set('');
    const changements: [string, string, string][] = [];
    if (f.fullname !== u.fullname) changements.push(['Nom complet', u.fullname, f.fullname]);
    if (f.email !== (u.email ?? '')) changements.push(['E-mail', u.email ?? '', f.email]);
    if (f.phoneNo !== (u.phoneNo ?? '')) changements.push(['Téléphone', u.phoneNo ?? '', f.phoneNo]);
    if (changements.length === 0) {
      this.toast.info('Aucune modification à enregistrer.');
      return;
    }
    // TODO API : PUT /utilisateurs/moi
    this.auth.majUtilisateur({ fullname: f.fullname, email: f.email || null, phoneNo: f.phoneNo || null });
    changements.forEach(([type, ancien, nouveau]) => this.ajouterHistorique(type, ancien, nouveau));
    this.toast.succes('Vos informations ont été mises à jour.');
  }

  // --- Mot de passe ---
  reglesMdp() {
    const n = this.mdp.nouveau;
    return [
      { texte: 'Au moins 8 caractères', ok: n.length >= 8 },
      { texte: 'Une lettre majuscule', ok: /[A-Z]/.test(n) },
      { texte: 'Un chiffre', ok: /\d/.test(n) },
      { texte: 'Un caractère spécial', ok: /[^A-Za-z0-9]/.test(n) },
    ];
  }

  changerMotDePasse() {
    if (!this.mdp.actuel || !this.mdp.nouveau) {
      this.erreurMdp.set('Remplissez tous les champs.');
      return;
    }
    if (this.reglesMdp().some((r) => !r.ok)) {
      this.erreurMdp.set("Le nouveau mot de passe ne respecte pas toutes les règles.");
      return;
    }
    if (this.mdp.nouveau !== this.mdp.confirmation) {
      this.erreurMdp.set('La confirmation ne correspond pas au nouveau mot de passe.');
      return;
    }
    this.erreurMdp.set('');
    // TODO API : PUT /auth/mot-de-passe
    this.ajouterHistorique('Mot de passe', '••••••', '••••••');
    this.mdp = { actuel: '', nouveau: '', confirmation: '' };
    this.toast.succes('Votre mot de passe a été modifié.');
  }

  async deconnecterPartout() {
    const ok = await this.confirm.demander({
      titre: 'Déconnecter tous les appareils ?',
      message: 'Toutes vos sessions seront fermées, y compris celle-ci.',
      boutonConfirmer: 'Tout déconnecter',
      ton: 'danger',
    });
    if (ok) this.auth.deconnexion();
  }

  private ajouterHistorique(type: string, ancien: string, nouveau: string) {
    const liste = [{ date: new Date().toISOString(), type, ancien, nouveau }, ...this.historique()].slice(0, 50);
    this.historique.set(liste);
    localStorage.setItem(CLE_HISTORIQUE, JSON.stringify(liste));
  }
}
