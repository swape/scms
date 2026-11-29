import type { Component, Snippet } from 'svelte'
import type { HTMLButtonAttributes, HTMLInputAttributes, HTMLSelectAttributes, HTMLTextareaAttributes } from 'svelte/elements'

export interface InputProps extends Omit<HTMLInputAttributes, 'value' | 'type' | 'checked' | 'files'> {
  label: string
  type?: 'text' | 'url' | 'number' | 'color' | 'email' | 'password' | 'search' | 'tel'
  value?: string | number
  wrapperClass?: string
  hint?: string
}

export type SizeUnit = 'px' | 'rem' | 'ch'
export type CssLengthUnit = SizeUnit | 'em' | '%'

export interface CssLength {
  value: number
  unit: CssLengthUnit
}

export interface SizeInputProps extends Omit<InputProps, 'type' | 'value' | 'oninput' | 'onchange' | 'placeholder' | 'step'> {
  value?: string | number
  defaultUnit?: SizeUnit
  allowAuto?: boolean
  fallback?: string | number
  onvaluechange: (value: string | undefined) => void
}

export interface SelectProps<T extends string | number> extends Omit<HTMLSelectAttributes, 'value' | 'multiple' | 'children'> {
  label: string
  wrapperClass?: string
  hint?: string
  value?: T
  children: Snippet
}

export interface CheckboxProps {
  id: string
  label: string
  checked?: boolean
  disabled?: boolean
  oninput?: HTMLInputAttributes['oninput']
}

export interface IconProps {
  name: string
  size?: number
}

export interface ButtonProps extends Omit<HTMLButtonAttributes, 'children'> {
  icon?: string
  iconPosition?: 'start' | 'end'
  iconOnly?: boolean
  variant?: 'ghost' | 'secondary' | 'primary' | 'danger'
  active?: boolean
  size?: 'sm' | 'md'
  fullWidth?: boolean
  ref?: HTMLButtonElement
  children?: Snippet
}

export interface FieldProps {
  id: string
  label: string
  wrapperClass?: string
  hint?: string
  children: Snippet
}

export interface TextareaProps extends Omit<HTMLTextareaAttributes, 'value' | 'children'> {
  label: string
  value?: string
  wrapperClass?: string
  hint?: string
}

export interface PanelSectionProps {
  title: string
  actions?: Snippet
  children?: Snippet
  class?: string
  id?: string
}

export type SettingsTab = 'content' | 'style' | 'other'

export interface TabOption<T extends string = string> {
  value: T
  label: string
}

export interface TabsProps<T extends string = string> {
  id: string
  label: string
  options: readonly TabOption<T>[]
  value: T
  onvaluechange: (value: T) => void
}

export type StyleMode = 'normal' | 'mobile'
export type StyleValue = string | number | boolean
export type StyleValues = Record<string, StyleValue>

export interface StyleEditor {
  readonly mode: StyleMode
  read: (key: string) => string | number | undefined
  checked: (key: string) => boolean
  set: (key: string, value: StyleValue | undefined) => void
}

export interface BlockEditorProps {
  update: (key: string, value: unknown) => void
  updatePageContentWithDebounce: () => void
  activeTab?: SettingsTab
}

export interface EditorDefinition {
  type: string
  name: string
  icon: string
  editor: () => Promise<{ default: Component<BlockEditorProps> }>
}

export type BlockStyleSection = 'wrapper' | 'colors' | 'padding' | 'margin' | 'custom'

export interface BlockStylesProps {
  sections?: readonly BlockStyleSection[]
  allowCenter?: boolean
  children?: Snippet
}

export interface BlockPreviewProps {
  data: ContentType
  pages?: PageType[]
  isEditor?: boolean
}

export interface BlockCssRule {
  selector: string
  declarations: string[]
}

export interface ElementDefinition {
  type: string
  name: string
  icon: string
  editor: () => Promise<{ default: Component<BlockEditorProps> }>
  preview: `/src/blocks/${string}/Preview.astro`
  defaults?: (firstPageId: string) => Partial<ContentType>
  css?: (item: ContentType, selector: string, mode?: StyleMode) => BlockCssRule[]
}

export interface PageDefinition extends EditorDefinition {
  type: 'page'
}

export interface GlobalSettingsElement {
  id: 'footer' | 'menu'
  type: 'footer' | 'menu'
  title: 'Footer' | 'Menu'
}

export interface PageType {
  id: string
  parentId: string | null
  title: string
  order: number
  type: string
  colors?: {
    textColorKey: string
    backgroundColorKey: string
  }
  content: ContentType[]
  style?: {
    [key: string]: string | number
  }
  mobileStyle?: StyleValues
}

export interface ColorType {
  c: string
  cDark: string
  key: string
  name: string
}

export type ProjectColorKind = 'background' | 'text'

export interface ColorPairProps {
  color: ColorType
  onchange: (key: string, field: 'name' | 'c' | 'cDark', value: string) => void
}

export interface ProjectType {
  id: string | number
  title: string
  description: string
  url: string
  pages: PageType[]
  colors?: ColorType[]
  users?: {
    [key: string]: 'owner' | 'editor' | 'viewer'
  }
  extra: {
    head: string
    style: string
  }
  menu: {
    type: 'menu1' // this is the first menu style, we can add more menu styles later
    elements: MenuElement[]
    style?: {
      layout?: 'horizontal' | 'vertical'
      sticky?: boolean
      backgroundColor?: string
      textColor?: string
    }
    mobileStyle?: StyleValues
  }
  footer: {
    type: 'footer1' // this is the first footer style, we can add more footer styles later
    elements: FooterElement[]
    style?: {
      [key: string]: string | number
    }
    mobileStyle?: StyleValues
  }
}

export interface MenuElement {
  id?: string
  type: 'link' | 'dropdown' | 'auto' // auto lists all sub-pages in selected parent page
  title: string
  link?: LinkSettings
  children?: MenuElement[]
  autoParentPageId?: string // if type is auto, this is the parent page id to list sub-pages
  autoMaxItems?: number // if type is auto, this is the max number of items to list
}

export interface FaqItem {
  id: string
  question: string
  answer: string
  openOnStart?: boolean
}

export interface CardItem {
  id: string
  title: string
  content: string
  src?: string
  alt?: string
  link?: LinkSettings
}

export interface ContentType {
  id: string | number
  order: number
  parent: string | null
  pageId: string
  title: string // name of the element
  type: string // element type
  style?: {
    [key: string]: string | number
  }
  mobileStyle?: StyleValues
  content?: string
  // link element
  link?: LinkSettings
  // header element
  headerLevel?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  // image element
  alt?: string
  src?: string
  imageType?: string
  caption?: string
  imageId?: string
  // split block element
  flipped?: boolean
  // FAQ block
  faqItems?: FaqItem[]
  faqCloseOthers?: boolean
  // card grid
  cardItems?: CardItem[]
  // page list
  pageListParentId?: string // empty lists top-level pages
  pageListSort?: 'order' | 'title'
  pageListMaxItems?: number // 0 lists every page
  pageListLayout?: 'list' | 'cards'
  // video
  poster?: string
  videoControls?: boolean
  videoAutoplay?: boolean
  videoLoop?: boolean
  videoMuted?: boolean
}

export type FooterElementType = 'link' | 'social' | 'html' | 'text'
export type SocialPlatform = 'facebook' | 'twitter' | 'instagram' | 'linkedin' | 'github' | 'youtube'

export interface FooterElement {
  id: string
  type: FooterElementType
  title: string
  link?: LinkSettings
  socialPlatform?: SocialPlatform
  html?: string
  text?: string
}

export type LinkMode = 'url' | 'page'
export type LinkTarget = '_self' | '_blank'

export interface LinkSettings {
  text: string
  mode: LinkMode
  url: string
  pageId: string
  target: LinkTarget
  asButton: boolean
  style?: {
    [key: string]: string | number
  }
}
export interface UserType {
  uid: string
  email: string
  displayName: string
  photoURL?: string
  token: string
}
