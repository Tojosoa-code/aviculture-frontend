import { useEffect } from 'react'

interface SeoProps {
  title: string
  description?: string
  noindex?: boolean
}

function definirMeta(nom: string, contenu: string, attribut: 'name' | 'property' = 'name') {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribut}="${nom}"]`)

  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribut, nom)
    document.head.appendChild(element)
  }

  element.setAttribute('content', contenu)
}

export function Seo({ title, description, noindex = false }: SeoProps) {
  useEffect(() => {
    document.title = title
    definirMeta('robots', noindex ? 'noindex, nofollow' : 'index, follow')

    if (description) {
      definirMeta('description', description)
      definirMeta('og:title', title, 'property')
      definirMeta('og:description', description, 'property')
    }
  }, [title, description, noindex])

  return null
}
