import { Link } from 'react-router-dom'
import { Backdrop } from '../components/Backdrop'
import { HenMark } from '../components/HenMark'
import { Seo } from '../components/Seo'

export function NotFoundPage() {
  return (
    <>
      <Seo title="Page introuvable | Aviculture" noindex />
      <Backdrop />

      <div className="grid min-h-screen place-items-center px-4">
        <div className="glass-deep max-w-md rounded-3xl p-8 text-center">
          <HenMark className="mx-auto h-12 w-12" />
          <h1 className="mt-4 text-2xl font-semibold tracking-tight">Cette page n’existe pas.</h1>
          <p className="mt-2 text-sm text-wool">Votre exploitation, elle, est bien là.</p>
          <Link to="/" className="btn-primary mt-6 inline-block rounded-xl px-5 py-2.5">
            Retour à l’accueil
          </Link>
        </div>
      </div>
    </>
  )
}
