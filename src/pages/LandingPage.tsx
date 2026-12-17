import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bird,
  Check,
  ChevronRight,
  ClipboardCheck,
  LockKeyhole,
  Package,
  ShieldCheck,
  Syringe,
  Wallet,
  Warehouse,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { HenMark } from '../components/HenMark'
import { Seo } from '../components/Seo'
import poultryHouse from '../assets/poultry-house.webp'

interface Feature {
  icon: LucideIcon
  title: string
  description: string
  tag: string
}

const FEATURES: Feature[] = [
  {
    icon: Bird,
    title: 'Lots & cycles d’élevage',
    description: 'Suivez chaque bande, son bâtiment, ses dates clés et son évolution au même endroit.',
    tag: 'Suivi de production',
  },
  {
    icon: Syringe,
    title: 'Calendrier sanitaire',
    description: 'Consignez les vaccinations et retrouvez facilement l’historique sanitaire de chaque lot.',
    tag: 'Santé animale',
  },
  {
    icon: Package,
    title: 'Stocks & mouvements',
    description: 'Visualisez les quantités disponibles et gardez une trace des entrées et des consommations.',
    tag: 'Traçabilité',
  },
  {
    icon: Wallet,
    title: 'Dépenses & recettes',
    description: 'Rassemblez les opérations financières et consultez la marge simplifiée de l’exploitation.',
    tag: 'Pilotage financier',
  },
]

const ROLES = [
  {
    icon: ShieldCheck,
    title: 'Administrateur',
    text: 'Configure les accès, gère les comptes et supervise l’espace de travail.',
  },
  {
    icon: BarChart3,
    title: 'Responsable',
    text: 'Suit l’activité, les stocks, les résultats et les données financières.',
  },
  {
    icon: ClipboardCheck,
    title: 'Technicien',
    text: 'Enregistre les opérations de terrain et consulte les informations autorisées.',
  },
]

export function LandingPage() {
  const { user } = useAuth()
  const destination = user ? '/app' : '/connexion'
  const actionLabel = user ? 'Accéder à mon espace' : 'Se connecter'

  return (
    <div className="marketing-page">
      <Seo
        title="Aviculture | Gestion intelligente d’élevage avicole"
        description="Une plateforme pour organiser les lots, les vaccinations, les stocks, les opérations et les finances d’une exploitation avicole."
      />

      <header className="marketing-header">
        <Link to="/" className="marketing-brand" aria-label="Aviculture, accueil">
          <span className="marketing-brand-mark"><HenMark className="marketing-brand-icon" /></span>
          <span className="marketing-brand-copy">
            <strong>aviculture<span>.</span></strong>
            <small>POULTRY MANAGEMENT</small>
          </span>
        </Link>

        <nav className="marketing-nav-links" aria-label="Navigation principale">
          <a href="#fonctionnalites">Fonctionnalités</a>
          <a href="#methode">Notre approche</a>
          <a href="#equipe">Équipe & accès</a>
        </nav>

        <Link to={destination} className="marketing-header-action">
          {actionLabel}<ArrowUpRight size={16} />
        </Link>
      </header>

      <main>
        <section className="marketing-hero">
          <div className="marketing-hero-copy">
            <div className="marketing-eyebrow"><span /> LA GESTION AVICOLE, PLUS CLAIRE</div>
            <h1>
              Votre élevage mérite un <em>meilleur suivi.</em>
            </h1>
            <p className="marketing-hero-lead">
              Lots, vaccinations, stocks et finances : retrouvez les informations importantes de votre
              exploitation dans un seul espace de gestion.
            </p>
            <div className="marketing-hero-actions">
              <Link to={destination} className="marketing-button-primary">
                {user ? 'Ouvrir mon tableau de bord' : 'Découvrir mon espace'}
                <ArrowRight size={17} />
              </Link>
              <a href="#fonctionnalites" className="marketing-button-secondary">
                Explorer les fonctionnalités<ChevronRight size={16} />
              </a>
            </div>
            <div className="marketing-hero-points">
              <span><Check size={14} /> Suivi des lots</span>
              <span><Check size={14} /> Historique centralisé</span>
              <span><Check size={14} /> Accès par rôle</span>
            </div>
          </div>

          <div className="marketing-hero-visual">
            <div className="marketing-photo-frame">
              <img src={poultryHouse} alt="Poulets dans un bâtiment d’élevage avicole lumineux et organisé" />
              <div className="marketing-photo-shade" />
              <div className="marketing-photo-caption">
                <span className="marketing-photo-kicker">VOTRE EXPLOITATION</span>
                <strong>Une vue d’ensemble.<br />Des décisions plus simples.</strong>
              </div>
            </div>
            <div className="marketing-float-card marketing-float-top">
              <span className="marketing-float-icon"><Activity size={17} /></span>
              <span><strong>Suivi quotidien</strong><small>Activités & résultats</small></span>
              <span className="marketing-float-check"><Check size={13} /></span>
            </div>
            <div className="marketing-float-card marketing-float-bottom">
              <span className="marketing-float-icon amber"><ShieldCheck size={17} /></span>
              <span><strong>Registre sécurisé</strong><small>Intégrité vérifiable</small></span>
            </div>
            <div className="marketing-visual-note">DE L’ORGANISATION À LA TRAÇABILITÉ</div>
          </div>
        </section>

        <section className="marketing-value-strip" aria-label="Domaines de gestion">
          <div><Warehouse size={18} /><span>Bâtiments & lots</span></div>
          <div><Syringe size={18} /><span>Suivi sanitaire</span></div>
          <div><Package size={18} /><span>Stocks & intrants</span></div>
          <div><Wallet size={18} /><span>Gestion financière</span></div>
        </section>

        <section id="fonctionnalites" className="marketing-section marketing-features">
          <div className="marketing-section-heading">
            <div>
              <div className="marketing-eyebrow"><span /> UN ESPACE, PLUSIEURS OUTILS</div>
              <h2>Tout ce qui compte pour<br /><em>piloter votre élevage.</em></h2>
            </div>
            <p>
              Une organisation pensée autour des activités réelles d’un élevage avicole, avec des
              informations reliées entre elles.
            </p>
          </div>

          <div className="marketing-feature-grid">
            {FEATURES.map(({ icon: Icon, title, description, tag }, index) => (
              <article className="marketing-feature-card" key={title}>
                <div className="marketing-feature-card-top">
                  <span className="marketing-feature-icon"><Icon size={20} /></span>
                  <span className="marketing-feature-index">0{index + 1}</span>
                </div>
                <span className="marketing-feature-tag">{tag}</span>
                <h3>{title}</h3>
                <p>{description}</p>
                <Link to={destination} aria-label={`Accéder à ${title}`}>
                  Explorer <ArrowUpRight size={15} />
                </Link>
              </article>
            ))}
          </div>
        </section>

        <section id="methode" className="marketing-method-section">
          <div className="marketing-method-intro">
            <div className="marketing-eyebrow light"><span /> UNE GESTION STRUCTURÉE</div>
            <h2>Moins de dispersion.<br /><em>Plus de visibilité.</em></h2>
            <p>
              Les données de l’exploitation sont organisées pour retrouver rapidement ce qui a été fait,
              ce qui reste à faire et les points qui demandent votre attention.
            </p>
            <Link to={destination} className="marketing-method-link">Accéder à la plateforme <ArrowRight size={16} /></Link>
          </div>
          <div className="marketing-method-list">
            <article>
              <span>01</span>
              <div><h3>Enregistrer</h3><p>Centralisez les activités, les consommations et les résultats de chaque lot.</p></div>
              <ClipboardCheck size={21} />
            </article>
            <article>
              <span>02</span>
              <div><h3>Contrôler</h3><p>Consultez les alertes, les mouvements de stock et l’historique sanitaire.</p></div>
              <ShieldCheck size={21} />
            </article>
            <article>
              <span>03</span>
              <div><h3>Analyser</h3><p>Suivez les dépenses, les recettes et les indicateurs de l’exploitation.</p></div>
              <BarChart3 size={21} />
            </article>
          </div>
        </section>

        <section id="equipe" className="marketing-section marketing-roles">
          <div className="marketing-section-heading compact">
            <div>
              <div className="marketing-eyebrow"><span /> DES ACCÈS ADAPTÉS</div>
              <h2>Chaque personne a<br /><em>son rôle à jouer.</em></h2>
            </div>
            <p>Les accès sont organisés selon les responsabilités de chacun dans l’exploitation.</p>
          </div>
          <div className="marketing-role-grid">
            {ROLES.map(({ icon: Icon, title, text }) => (
              <article key={title} className="marketing-role-card">
                <span><Icon size={21} /></span>
                <div><h3>{title}</h3><p>{text}</p></div>
              </article>
            ))}
          </div>
        </section>

        <section className="marketing-cta-wrap">
          <div className="marketing-cta">
            <div className="marketing-cta-icon"><LockKeyhole size={21} /></div>
            <div className="marketing-cta-copy">
              <span>AVICULTURE · POULTRY MANAGEMENT</span>
              <h2>Reprenez la main sur<br />le suivi de votre exploitation.</h2>
              <p>Retrouvez vos lots, vos opérations et vos indicateurs dans un espace unique.</p>
            </div>
            <Link to={destination} className="marketing-cta-button">{actionLabel}<ArrowRight size={17} /></Link>
            <div className="marketing-cta-decoration" aria-hidden="true"><Bird size={170} /></div>
          </div>
        </section>
      </main>

      <footer className="marketing-footer">
        <Link to="/" className="marketing-footer-brand"><HenMark className="marketing-footer-mark" /> aviculture<span>.</span></Link>
        <p>Gestion claire. Élevage maîtrisé.</p>
        <small>© {new Date().getFullYear()} Aviculture · Poultry Management</small>
      </footer>
    </div>
  )
}
