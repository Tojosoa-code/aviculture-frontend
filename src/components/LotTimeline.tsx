import { useEffect, useState } from 'react'
import { Syringe } from 'lucide-react'
import { ETAT_VACCINATION } from '../lib/vaccination'
import type { EtatVaccination } from '../types'
import { HenMark } from './HenMark'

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

const DUREE_VAGUE_MS = 900

export function LotTimeline({ total, jour, points, debut, fin }: Props) {
  const [pret, setPret] = useState(false)

  useEffect(() => {
    const image = requestAnimationFrame(() => setPret(true))
    return () => cancelAnimationFrame(image)
  }, [])

  const position = (valeur: number) => `${Math.min(Math.max((valeur / total) * 100, 0), 100)}%`
  const jours = Array.from({ length: total + 1 }, (_, i) => i)

  const comptes = points.reduce<Partial<Record<EtatVaccination, number>>>((acc, p) => {
    acc[p.etat] = (acc[p.etat] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="mt-6">
      <div className="px-3">
        <div className="relative h-14">
          <div
            className="absolute bottom-0 flex -translate-x-1/2 flex-col items-center motion-safe:transition-[left] motion-safe:duration-1000 motion-safe:ease-out"
            style={{ left: pret ? position(jour) : '0%' }}
          >
            <span className="num mb-1 whitespace-nowrap rounded-md bg-[#1e2b28] px-1.5 py-0.5 text-xs font-medium text-white">
              Jour {jour}
            </span>
            <HenMark className="h-6 w-6" />
          </div>
        </div>

        <div className="relative h-6">
          {jours.map((i) => (
            <span
              key={i}
              className="absolute bottom-0 w-[2px] -translate-x-1/2 rounded-full motion-safe:transition-colors motion-safe:duration-300"
              style={{
                left: position(i),
                height: i === jour ? '24px' : i % 7 === 0 ? '16px' : '10px',
                background: pret && i <= jour ? 'var(--pasture)' : 'rgba(30,43,40,0.16)',
                transitionDelay: `${(i / total) * DUREE_VAGUE_MS}ms`,
              }}
            />
          ))}
        </div>

        <div className="relative mt-2 h-11">
          {points.map((p) => (
            <div
              key={p.id}
              className="absolute top-0 flex -translate-x-1/2 flex-col items-center gap-1"
              style={{ left: position(p.jour) }}
              title={p.titre}
            >
              <span
                className="grid h-[18px] w-[18px] place-items-center rounded-full border-2 border-white text-white shadow-sm"
                style={{ background: ETAT_VACCINATION[p.etat].color }}
              >
                <Syringe className="h-2.5 w-2.5" aria-hidden="true" />
              </span>
              <span className="num text-xs text-wool">J{p.jour}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-1 flex justify-between text-xs text-wool">
        <span>{debut}</span>
        <span>{fin}</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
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
