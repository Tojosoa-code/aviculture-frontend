import { History, ShieldCheck, Syringe, Warehouse } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { Backdrop } from '../components/Backdrop'
import { EggMark } from '../components/EggMark'
import { Seo } from '../components/Seo'
import { TimelinePreview } from '../components/TimelinePreview'

interface Garantie {
  icone: LucideIcon
  titre: string
  texte: string
}

const GARANTIES: Garantie[] = [
  {
    icone: Syringe,
    titre: 'Aucun vaccin ne dépasse sa date limite en silence.',
    texte:
      'Chaque lot porte son calendrier. Une échéance dépassée passe au rouge sur votre tableau de bord, et les responsables sont prévenus chaque matin à 7 h.',
  },
  {
    icone: Warehouse,
    titre: 'Un stock qui refuse de descendre sous zéro.',
    texte:
      'Chaque sortie est vérifiée avant d’être enregistrée. Deux personnes visent les dernières doses ? L’une passe, l’autre est refusée.',
  },
  {
    icone: ShieldCheck,
    titre: 'Vos chiffres ne croisent jamais ceux d’un autre élevage.',
    texte:
      'Chaque exploitation vit dans son propre périmètre. Personne d’extérieur ne peut lire ni modifier vos données.',
  },
  {
    icone: History,
    titre: 'Chaque geste laisse une trace.',
    texte:
      'Qui a vacciné, quand, avec quel produit, combien de doses : tout est enregistré, rien ne disparaît.',
  },
]

const ROLES = [
  {
    nom: 'Administrateur',
    texte: 'Ouvre les comptes, attribue les rôles et garde la main sur qui voit quoi.',
  },
  {
    nom: 'Responsable',
    texte: 'Pilote les lots, le stock et l’argent. Voit la marge de chaque campagne.',
  },
  {
    nom: 'Technicien',
    texte: 'Enregistre le terrain : vaccinations, alimentation, production. Les finances ne le regardent pas.',
  },
]

export function LandingPage() {
  const { user } = useAuth()
  const cible = user ? '/app' : '/connexion'

  return (
    <>
      <Seo
        title="Aviculture | Logiciel de gestion d’élevage avicole"
        description="Lots, vaccins, stocks, dépenses : pilotez votre élevage de volailles sur un seul écran. Alertes automatiques, stock inviolable, données cloisonnées par exploitation."
      />
      <Backdrop />

      <header className="glass-deep sticky top-3 z-30 mx-auto mt-3 flex w-[calc(100%-1.5rem)] max-w-6xl items-center justify-between rounded-2xl px-4 py-2.5">
        <Link to="/" className="flex items-center gap-2">
          <EggMark className="h-7 w-7" />
          <span className="font-semibold tracking-tight">Aviculture</span>
        </Link>

        <nav aria-label="Sections" className="hidden items-center gap-6 text-sm text-wool sm:flex">
          <a href="#garanties" className="hover:text-[var(--ink)]">
            Garanties
          </a>
          <a href="#roles" className="hover:text-[var(--ink)]">
            Rôles
          </a>
        </nav>

        <Link to={cible} className="btn-primary rounded-xl px-4 py-2 text-sm">
          {user ? 'Mon tableau de bord' : 'Se connecter'}
        </Link>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-16 sm:pt-24">
          <h1 className="max-w-4xl text-5xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-7xl">
            Jetez le cahier.
            <span className="block text-[var(--pasture)]">Gardez le contrôle.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg text-wool sm:text-xl">
            Lots, vaccins, stocks, dépenses : tout votre élevage de volailles sur un seul écran. Précis,
            traçable, et il n’oublie jamais une date limite.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to={cible} className="btn-primary rounded-2xl px-6 py-3.5 text-base">
              Ouvrir mon exploitation
            </Link>
            <a href="#garanties" className="btn-quiet rounded-2xl px-6 py-3.5 text-base font-medium">
              Voir ce qu’il garantit
            </a>
          </div>

          <div className="mt-14">
            <TimelinePreview />
          </div>
        </section>

        <section id="garanties" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">
            Quatre promesses. Le système les tient.
          </h2>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {GARANTIES.map(({ icone: Icone, titre, texte }) => (
              <article key={titre} className="glass rounded-3xl p-6 sm:p-8">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/75 text-[#24654a]">
                  <Icone className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl font-semibold leading-snug tracking-tight">{titre}</h3>
                <p className="mt-2 text-wool">{texte}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="roles" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">
            Chacun voit ce qui le regarde. Rien de plus.
          </h2>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {ROLES.map((role) => (
              <article key={role.nom} className="glass rounded-3xl p-6">
                <h3 className="text-lg font-semibold">{role.nom}</h3>
                <p className="mt-2 text-sm text-wool">{role.texte}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-24 pt-8">
          <div className="glass-deep rounded-3xl px-6 py-12 text-center sm:py-16">
            <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">
              Votre prochain lot mérite mieux qu’un cahier.
            </h2>
            <Link to={cible} className="btn-primary mt-8 inline-block rounded-2xl px-7 py-3.5 text-base">
              Ouvrir mon exploitation
            </Link>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-10 text-sm text-wool">
        <p>© 2026 Aviculture</p>
      </footer>
    </>
  )
}
