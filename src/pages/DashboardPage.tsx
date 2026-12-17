import { useMemo } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import {
  ArrowRight, ArrowUpRight, BellRing, Bird, CalendarDays,
  CheckCircle2, ChevronRight, ClipboardList, Package, RefreshCw,
  ShieldCheck, Syringe, Wallet, Warehouse, Wheat,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { Seo } from '../components/Seo'
import { formatMontant, formatNombre, libelle } from '../lib/format'
import { useApiData } from '../lib/useApiData'
import type { Collection, DashboardStats, Lot } from '../types'
import poultryHouse from '../assets/poultry-house.webp'

function MetricCard({ to, icon: Icon, label, value, detail, tone = 'green' }: {
  to: string; icon: typeof Bird; label: string; value: string | number; detail: string; tone?: 'green' | 'amber' | 'red' | 'blue'
}) {
  return <Link to={to} className={`metric-card metric-${tone}`}>
    <div className="metric-top"><span className="metric-icon"><Icon size={18}/></span><ArrowUpRight size={16} className="metric-arrow"/></div>
    <div className="metric-label">{label}</div><div className="metric-value">{value}</div><div className="metric-detail">{detail}</div>
  </Link>
}

function FinanceChart({ stats }: { stats: DashboardStats }) {
  const values = stats.tendance_mensuelle ?? []
  const maximum = Math.max(1, ...values.flatMap((v) => [v.recettes, v.depenses]))
  if (!values.length) return <div className="chart-empty">Les tendances apparaîtront dès que des écritures financières seront enregistrées.</div>
  return <div className="finance-chart">
    <div className="chart-legend"><span><i className="legend-dot revenue"/>Recettes</span><span><i className="legend-dot expense"/>Dépenses</span><span className="chart-period">6 derniers mois</span></div>
    <div className="chart-bars">
      {values.map((item) => <Link key={item.mois} to="/app/finances" className="chart-month" title={`${item.label} · Recettes ${formatMontant(item.recettes)} · Dépenses ${formatMontant(item.depenses)}`}>
        <div className="chart-bar-pair"><div className="chart-track"><div className="chart-bar revenue" style={{ height: `${Math.max(item.recettes > 0 ? 4 : 0, item.recettes / maximum * 100)}%` }}/></div><div className="chart-track"><div className="chart-bar expense" style={{ height: `${Math.max(item.depenses > 0 ? 4 : 0, item.depenses / maximum * 100)}%` }}/></div></div>
        <span>{item.label}</span>
      </Link>)}
    </div>
    <div className="chart-footnote">Sélectionner un mois ouvre le détail des finances.</div>
  </div>
}

export function DashboardPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const statsQuery = useApiData<DashboardStats>('/tableau-de-bord')
  const lotsQuery = useApiData<Collection<Lot>>('/lots')
  const stats = statsQuery.data
  const lots = lotsQuery.data?.data ?? []
  const lotActif = lots.find((lot) => lot.statut === 'en_cours')
  const now = new Date()
  const date = now.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const greeting = now.getHours() < 12 ? 'Bonjour' : now.getHours() < 18 ? 'Bon après-midi' : 'Bonsoir'
  const stocksCritiques = stats?.stocks?.filter((stock) => stock.critique) ?? []
  const activites = stats?.activites_recentes ?? []
  const margeParLot = useMemo(() => (stats?.marge_par_lot ?? []).slice().sort((a, b) => b.marge - a.marge).slice(0, 4), [stats?.marge_par_lot])
  const maxMarge = Math.max(1, ...margeParLot.map((item) => Math.abs(item.marge)))

  return <div className="dashboard-stack">
    <Seo title="Vue générale | Aviculture" noindex />
    <div className="dashboard-heading"><div><p className="eyebrow">CENTRE DE PILOTAGE</p><h1>{greeting}, {user?.name?.split(' ')[0] ?? 'Bienvenue'} <span className="greeting-spark">✦</span></h1><p className="dashboard-subtitle">Voici ce qui se passe dans votre exploitation aujourd'hui.</p></div><div className="dashboard-actions"><span className="date-chip"><CalendarDays size={15}/>{date}</span><button className="refresh-button" onClick={() => queryClient.invalidateQueries({ queryKey: ['api'] })} title="Actualiser les données"><RefreshCw size={16}/><span>Actualiser</span></button></div></div>

    {(statsQuery.error || lotsQuery.error) && <div role="alert" className="alert-banner"><BellRing size={17}/><span>{statsQuery.error ?? lotsQuery.error}</span></div>}

    <section className="welcome-hero">
      <img src={poultryHouse} alt="Poulets élevés dans un bâtiment avicole moderne" />
      <div className="welcome-overlay" />
      <div className="welcome-copy"><span className="hero-kicker"><span className="hero-live-dot"/> EXPLOITATION EN SUIVI</span><h2>Une meilleure visibilité.<br/>Un élevage mieux maîtrisé.</h2><p>Suivez vos lots, anticipez les besoins et gardez le contrôle sur chaque opération.</p><Link to={lotActif ? `/app/lots/${lotActif.id}` : '/app/lots'} className="hero-cta">{lotActif ? 'Voir le lot en cours' : 'Découvrir les lots'}<ArrowRight size={16}/></Link></div>
      <div className="hero-side-note"><span>AUJOURD'HUI</span><strong>{stats?.lots_actifs ?? '—'}</strong><small>lots en activité</small></div>
    </section>

    <section className="metrics-grid" aria-label="Indicateurs principaux">
      <MetricCard to="/app/batiments" icon={Warehouse} label="Bâtiments" value={stats?.batiments ?? '—'} detail="Unités de production" />
      <MetricCard to="/app/lots" icon={Bird} label="Lots actifs" value={stats?.lots_actifs ?? '—'} detail="Cycles en cours" />
      <MetricCard to="/app/stocks" icon={Package} label="Stocks critiques" value={stats?.alertes.stocks_critiques ?? '—'} detail={stocksCritiques.length ? `${stocksCritiques.length} intrant(s) sous le seuil` : 'Niveau de stock surveillé'} tone={stocksCritiques.length ? 'amber' : 'green'} />
      <MetricCard to="/app/lots" icon={Syringe} label="Vaccinations en retard" value={stats?.alertes.vaccinations_en_retard ?? '—'} detail="Suivi sanitaire des lots" tone={(stats?.alertes.vaccinations_en_retard ?? 0) > 0 ? 'red' : 'green'} />
      {stats?.finances && <MetricCard to="/app/finances" icon={Wallet} label="Marge globale" value={formatMontant(stats.finances.marge)} detail="Recettes moins dépenses" tone={stats.finances.marge < 0 ? 'red' : 'blue'} />}
    </section>

    <div className="dashboard-columns">
      <section className="panel finance-panel">
        <div className="panel-heading"><div><p className="eyebrow">PERFORMANCE FINANCIÈRE</p><h2>Recettes & dépenses</h2><p>Comparaison des mouvements sur six mois.</p></div><Link to="/app/finances" className="panel-link">Voir les finances <ChevronRight size={15}/></Link></div>
        {stats?.finances ? <><div className="finance-summary"><div><span>Recettes cumulées</span><strong className="text-revenue">{formatMontant(stats.finances.recettes)}</strong></div><div><span>Dépenses cumulées</span><strong>{formatMontant(stats.finances.depenses)}</strong></div><div><span>Marge</span><strong className={stats.finances.marge < 0 ? 'text-danger' : 'text-revenue'}>{formatMontant(stats.finances.marge)}</strong></div></div><FinanceChart stats={stats}/></> : <div className="chart-empty">Les indicateurs financiers sont accessibles au responsable et à l'administrateur.</div>}
      </section>

      <section className="panel focus-panel"><div className="panel-heading"><div><p className="eyebrow">À SURVEILLER</p><h2>Points d'attention</h2><p>Les éléments qui demandent une action.</p></div><span className="panel-count">{stocksCritiques.length + (stats?.alertes.vaccinations_en_retard ?? 0)}</span></div>
        <div className="focus-list">
          {stocksCritiques.slice(0, 3).map((stock) => <Link key={stock.id} to="/app/stocks" className="focus-item"><span className="focus-icon amber"><Package size={17}/></span><span className="focus-text"><strong>{stock.nom}</strong><small>{formatNombre(stock.quantite_disponible)} {stock.unite} disponibles · seuil {formatNombre(stock.seuil_minimum)}</small></span><ChevronRight size={16}/></Link>)}
          {(stats?.alertes.vaccinations_en_retard ?? 0) > 0 && <Link to={lotActif ? `/app/lots/${lotActif.id}` : '/app/lots'} className="focus-item"><span className="focus-icon red"><Syringe size={17}/></span><span className="focus-text"><strong>Vaccinations à vérifier</strong><small>{stats?.alertes.vaccinations_en_retard} vaccination(s) en retard</small></span><ChevronRight size={16}/></Link>}
          {stocksCritiques.length === 0 && (stats?.alertes.vaccinations_en_retard ?? 0) === 0 && <div className="all-clear"><CheckCircle2 size={22}/><strong>Tout est sous contrôle</strong><span>Aucune alerte critique détectée.</span></div>}
        </div><Link to="/app/notifications" className="focus-footer">Consulter toutes les notifications <ArrowRight size={15}/></Link>
      </section>
    </div>

    <div className="dashboard-columns lower-columns">
      <section className="panel"><div className="panel-heading"><div><p className="eyebrow">VIE DE L'EXPLOITATION</p><h2>Activités récentes</h2><p>Les dernières opérations enregistrées.</p></div><Link to="/app/lots" className="panel-link">Tous les lots <ChevronRight size={15}/></Link></div>
        {activites.length ? <div className="activity-list">{activites.map((a, index) => <div key={`${a.date}-${a.type}-${index}`} className="activity-row"><span className="activity-icon"><ClipboardList size={16}/></span><div className="activity-info"><strong>{libelle(a.type)}</strong><small>{a.lot} · par {a.par}</small></div><time>{new Date(`${a.date}T00:00:00`).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}</time></div>)}</div> : <div className="chart-empty">Aucune activité récente à afficher.</div>}
      </section>
      <section className="panel margin-panel"><div className="panel-heading"><div><p className="eyebrow">RENTABILITÉ</p><h2>Résultat par lot</h2><p>Classement selon la marge calculée.</p></div><Link to="/app/finances" className="panel-icon-link" aria-label="Ouvrir les finances"><ArrowUpRight size={17}/></Link></div>
        {margeParLot.length ? <div className="margin-list">{margeParLot.map((item) => <Link to="/app/finances" key={item.lot} className="margin-item"><div className="margin-item-head"><strong>{item.lot}</strong><span className={item.marge < 0 ? 'text-danger' : 'text-revenue'}>{formatMontant(item.marge)}</span></div><div className="margin-track"><div className={`margin-fill ${item.marge < 0 ? 'negative' : ''}`} style={{ width: `${Math.max(3, Math.abs(item.marge) / maxMarge * 100)}%` }}/></div></Link>)}</div> : <div className="chart-empty">Aucun résultat par lot disponible.</div>}
      </section>
    </div>

    <section className="quick-access"><div><p className="eyebrow">ACCÈS RAPIDE</p><h2>Que souhaitez-vous faire ?</h2></div><div className="quick-links"><Link to="/app/lots"><Bird size={17}/>Gérer les lots<ArrowRight size={14}/></Link><Link to="/app/stocks"><Wheat size={17}/>Suivre les stocks<ArrowRight size={14}/></Link>{(user?.role === 'administrateur' || user?.role === 'responsable') && <Link to="/app/registre"><ShieldCheck size={17}/>Vérifier le registre<ArrowRight size={14}/></Link>}</div></section>
  </div>
}
