import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { Backdrop } from '../components/Backdrop'
import { HenMark } from '../components/HenMark'
import { Seo } from '../components/Seo'
import { ApiError } from '../lib/api'

const RAPPELS = [
  'Les retards de vaccination sautent aux yeux.',
  'Le stock ne descend jamais sous zéro.',
  'Vos données restent cloisonnées par exploitation.',
]

export function LoginPage() {
  const { user, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return <Navigate to="/app" replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      await login(email, password)
    } catch (e) {
      if (e instanceof ApiError) {
        setError(
          e.status === 429
            ? 'Trop de tentatives. Réessayez dans une minute.'
            : (e.errors.email?.[0] ?? e.message),
        )
      } else {
        setError('Impossible de joindre le serveur.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Seo title="Connexion | Aviculture" noindex />
      <Backdrop />

      <div className="mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 py-8 lg:grid-cols-2">
        <div className="hidden lg:block">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <HenMark className="h-10 w-10" />
            <span className="text-xl font-semibold tracking-tight">Aviculture</span>
          </Link>

          <h2 className="mt-10 max-w-md text-5xl font-semibold leading-[1.05] tracking-[-0.03em]">
            Votre exploitation n’attend que vous.
          </h2>

          <ul className="mt-8 space-y-3 text-wool">
            {RAPPELS.map((rappel) => (
              <li key={rappel} className="flex items-center gap-3">
                <span className="h-2 w-2 rounded-full bg-[var(--yolk)]" />
                {rappel}
              </li>
            ))}
          </ul>
        </div>

        <div className="glass-deep mx-auto w-full max-w-sm rounded-3xl p-6 sm:p-8">
          <HenMark className="h-10 w-10 lg:hidden" />
          <h1 className="mt-4 text-2xl font-semibold tracking-tight lg:mt-0">Reprenez le contrôle.</h1>
          <p className="mt-1 text-sm text-wool">Connectez-vous à votre exploitation.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium">
                Adresse e-mail
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field mt-1 rounded-xl px-3.5 py-2.5 text-base"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium">
                Mot de passe
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field mt-1 rounded-xl px-3.5 py-2.5 text-base"
              />
            </div>

            {error && (
              <p role="alert" className="pill-late rounded-xl px-3.5 py-2.5 text-sm font-medium">
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full rounded-xl px-4 py-3">
              {submitting ? 'Connexion…' : 'Entrer'}
            </button>
          </form>
        </div>
      </div>
    </>
  )
}
