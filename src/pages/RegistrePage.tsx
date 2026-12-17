import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { AlertTriangle, CheckCircle2, Copy, Fingerprint, LockKeyhole, RefreshCw, ShieldCheck } from 'lucide-react'
import { Alerte, Chargement, EtatVide, PageHeader } from '../components/PageHeader'
import { Pagination } from '../components/Pagination'
import { Seo } from '../components/Seo'
import { formatNombre } from '../lib/format'
import { useApiData } from '../lib/useApiData'
import type { Paginated } from '../types'

type RegistreEntry = {
  rang: number
  vaccination_id: number
  lot: string
  vaccin: string
  date_realisee: string | null
  quantite: number
  realisee_par: string | null
  empreinte_precedente: string
  empreinte: string
  signature: string
}
type Verification = {
  valide: boolean
  total: number
  derniere_empreinte: string | null
  anomalies: { rang: number | null; vaccination_id: number; type: string; message: string }[]
}

function Empreinte({ valeur, label }: { valeur: string; label: string }) {
  const [copie, setCopie] = useState(false)
  async function copier() {
    try {
      await navigator.clipboard.writeText(valeur)
      setCopie(true)
      window.setTimeout(() => setCopie(false), 1800)
    } catch { setCopie(false) }
  }
  return <div className="hash-field"><div><span>{label}</span><code>{valeur || '—'}</code></div><button onClick={copier} className="icon-button" title={`Copier ${label}`} aria-label={`Copier ${label}`}><Copy size={14}/></button>{copie && <small>Copié</small>}</div>
}

export function RegistrePage() {
  const client = useQueryClient()
  const [page, setPage] = useState(1)
  const entries = useApiData<Paginated<RegistreEntry>>(`/registre-vaccinations?page=${page}`)
  const verification = useApiData<Verification>('/registre-vaccinations/verification')
  const liste = entries.data?.data ?? []
  const bilan = verification.data

  return <div className="page-stack">
    <Seo title="Registre sécurisé | Aviculture" noindex />
    <PageHeader titre="Registre sécurisé" sousTitre="Traçabilité cryptographique des vaccinations réalisées." action={<button className="refresh-button" onClick={() => client.invalidateQueries({ queryKey: ['api'] })}><RefreshCw size={15}/> Revérifier</button>} />
    <Alerte message={entries.error ?? verification.error} />

    <section className={`integrity-banner ${bilan?.valide ? 'integrity-valid' : bilan ? 'integrity-invalid' : ''}`}>
      <div className="integrity-mark">{bilan?.valide ? <ShieldCheck size={28}/> : bilan ? <AlertTriangle size={28}/> : <Fingerprint size={28}/>}</div>
      <div className="integrity-content"><span className="eyebrow">ÉTAT DE L'INTÉGRITÉ</span><h2>{bilan ? (bilan.valide ? 'Chaîne vérifiée et intègre' : 'Anomalies détectées') : 'Vérification du registre'}</h2><p>{bilan ? (bilan.valide ? 'Les empreintes, les signatures et les liens entre les enregistrements sont cohérents.' : `${bilan.anomalies.length} anomalie(s) nécessitent une vérification.`) : 'Le système relit la chaîne des vaccinations signées.'}</p></div>
      <div className="integrity-stat"><strong>{bilan?.total ?? '—'}</strong><span>maillons signés</span></div>
    </section>

    <div className="crypto-explain-grid">
      <article className="crypto-explain-card"><span className="crypto-icon"><Fingerprint size={20}/></span><h3>1. Empreinte SHA-256</h3><p>Chaque enregistrement est résumé par une empreinte unique. Une modification du contenu change cette empreinte.</p></article>
      <article className="crypto-explain-card"><span className="crypto-icon"><LockKeyhole size={20}/></span><h3>2. Signature HMAC-SHA256</h3><p>Une clé secrète issue de <code>APP_KEY</code> signe l'empreinte. Elle n'est pas stockée dans la base de données.</p></article>
      <article className="crypto-explain-card"><span className="crypto-icon"><ShieldCheck size={20}/></span><h3>3. Chaînage</h3><p>Chaque maillon contient l'empreinte du précédent. La suppression ou la modification d'une entrée devient détectable.</p></article>
    </div>

    {bilan && !bilan.valide && <section className="panel anomaly-panel"><div className="panel-heading"><div><p className="eyebrow">CONTRÔLE D'INTÉGRITÉ</p><h2>Anomalies détectées</h2></div><span className="panel-count danger-count">{bilan.anomalies.length}</span></div><div className="anomaly-list">{bilan.anomalies.map((a, i) => <div className="anomaly-item" key={`${a.vaccination_id}-${a.type}-${i}`}><AlertTriangle size={17}/><div><strong>{a.type} · vaccination #{a.vaccination_id}</strong><p>{a.message}</p></div></div>)}</div></section>}

    <section className="panel registry-panel"><div className="panel-heading"><div><p className="eyebrow">HISTORIQUE SIGNÉ</p><h2>Les maillons du registre</h2><p>Chaque ligne correspond à une vaccination réalisée et scellée.</p></div><span className="panel-count">{entries.data?.meta.total ?? 0}</span></div>
      {entries.loading && <Chargement/>}
      {!entries.loading && liste.length === 0 && <EtatVide message="Aucun enregistrement signé pour le moment. Réalisez une vaccination depuis le détail d'un lot."/>}
      <div className="registry-list">{liste.map((entry) => <details className="registry-entry" key={entry.vaccination_id}><summary><span className="chain-number">{String(entry.rang).padStart(3, '0')}</span><span className="registry-main"><strong>{entry.vaccin}</strong><small>{entry.lot} · {entry.date_realisee ?? 'Date inconnue'} · {entry.realisee_par ?? 'Opérateur'}</small></span><span className="registry-quantity">{formatNombre(entry.quantite)}</span><span className="registry-unit">dose(s)</span><span className="registry-expand">Détails</span></summary><div className="registry-details"><Empreinte valeur={entry.empreinte_precedente} label="Empreinte précédente"/><Empreinte valeur={entry.empreinte} label="Empreinte SHA-256"/><Empreinte valeur={entry.signature} label="Signature HMAC-SHA256"/></div></details>)}</div>
      {entries.data && <Pagination page={entries.data.meta.current_page} derniere={entries.data.meta.last_page} total={entries.data.meta.total} onChange={setPage}/>}
    </section>
    <div className="registry-footnote"><CheckCircle2 size={16}/><span>La vérification prouve l'intégrité des enregistrements depuis leur scellement. Elle ne prouve pas à elle seule qu'une vaccination a réellement été administrée.</span></div>
  </div>
}
