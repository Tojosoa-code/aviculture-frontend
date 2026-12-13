import { useEffect, useState } from 'react'
import { ETAT_VACCINATION } from '../lib/vaccination'
import type { EtatVaccination } from '../types'

export interface PointVaccin {
  id: number | string
  jour: number
  etat: EtatVaccination
  titre: string
}

interface Props {
  total: number
  jour: number
  points: PointVaccin[]
  debut: string
  fin: string
}

export function LotTimeline({ total, jour, points, debut, fin }: Props) {
  const [pret, setPret] = useState(false)

  useEffect(() => {
    const image = requestAnimationFrame(() => setPret(true))
    return () => cancelAnimationFrame(image)
  }, [])

  const progression = (jour / total) * 100

  const comptes = points.reduce<Partial<Record<EtatVaccination, number>>>((acc, p) => {
    acc[p.etat] = (acc[p.etat] ?? 0) + 1
    return acc
  }, {})

  return (
    <div>
      <div className="relative mt-14 px-1">
        <div className="relative h-3 rounded-full bg-[#1e2b28]/10">
          <div
            className="h-full rounded-full motion-safe:transition-[width] motion-safe:duration-1000 motion-safe:ease-out"
            style={{
              width: pret ? `${progression}%` : '0%',
              background: 'linear-gradient(90deg, #7cc59b, var(--pasture))',
            }}
          />

          {points.map((p) => (
            <div
              key={p.id}
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${Math.min((p.jour / total) * 100, 100)}%` }}
              title={p.titre}
            >
              <span
                className="block h-4 w-4 rounded-full border-2 border-white shadow"
                style={{ background: ETAT_VACCINATION[p.etat].color }}
              />
              <span className="num absolute left-1/2 top-6 -translate-x-1/2 text-xs text-wool">
                J{p.jour}
              </span>
            </div>
          ))}

          <div
            className="absolute bottom-full mb-2 flex -translate-x-1/2 flex-col items-center motion-safe:transition-[left] motion-safe:duration-1000 motion-safe:ease-out"
            style={{ left: pret ? `${progression}%` : '0%' }}
          >
            <span className="rounded-full bg-[#1e2b28] px-3 py-1 text-xs font-semibold text-white shadow-lg">
              Jour {jour}
            </span>
            <span className="block h-2 w-0.5 bg-[#1e2b28]" />
          </div>
        </div>

        <div className="mt-10 flex justify-between text-xs text-wool">
          <span>{debut}</span>
          <span>{fin}</span>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {(Object.keys(ETAT_VACCINATION) as EtatVaccination[])
          .filter((etat) => comptes[etat])
          .map((etat) => (
            <span key={etat} className={`pill ${ETAT_VACCINATION[etat].pill}`}>
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: ETAT_VACCINATION[etat].color }}
              />
              {ETAT_VACCINATION[etat].label} : {comptes[etat]}
            </span>
          ))}
      </div>
    </div>
  )
}
