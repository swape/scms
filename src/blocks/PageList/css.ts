import { MOBILE_STYLE_MAX_WIDTH } from '../../constants.ts'
import type { BlockCssRule, ContentType, StyleMode } from '../../types/types.ts'
import { getColorValue, getCssLength, getTextAlign } from '../shared/css.ts'

export function getCss(item: ContentType, selector: string, mode: StyleMode = 'normal'): BlockCssRule[] {
  const style = item.style ?? {}
  const rawColumns = Number(mode === 'mobile' ? (item.mobileStyle?.pageListColumns ?? 1) : (style.pageListColumns ?? 3))
  const columns = Number.isFinite(rawColumns) ? Math.min(6, Math.max(1, Math.round(rawColumns))) : mode === 'mobile' ? 1 : 3
  const columnDeclaration = `grid-template-columns: repeat(${columns}, minmax(0, 1fr));`
  const rules: BlockCssRule[] = [
    { selector, declarations: [getTextAlign(style.textAlign)] },
    { selector: `${selector} .page-list-items`, declarations: [`gap: ${getCssLength(style.pageListGap) || '12px'};`] },
  ]
  if (item.pageListLayout === 'cards') {
    rules.push({
      selector: `${selector} .page-list-items`,
      declarations: [mode === 'mobile' ? columnDeclaration : `@media (min-width: ${MOBILE_STYLE_MAX_WIDTH + 1}px) { ${columnDeclaration} }`],
    })
    rules.push({
      selector: `${selector} .page-list-item`,
      declarations: [
        `border-radius: ${getCssLength(style.pageListRadius) || '12px'};`,
        `background-color: ${getColorValue(style.pageListCardBackgroundColor) || 'var(--bg_2)'};`,
        `color: ${getColorValue(style.pageListCardTextColor) || 'var(--text_1)'};`,
      ],
    })
  }
  return rules
}
