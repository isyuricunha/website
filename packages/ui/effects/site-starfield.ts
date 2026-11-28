import { mountStarfieldDepth } from './vendor/starfield-depth'

export const mountSiteStarfield = (layer: HTMLDivElement | null) =>
  layer ? mountStarfieldDepth(layer) : undefined
