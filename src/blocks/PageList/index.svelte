<script lang="ts">
import Input from '../../components/Input.svelte'
import PanelSection from '../../components/PanelSection.svelte'
import Select from '../../components/Select.svelte'
import SizeInput from '../../components/SizeInput.svelte'
import Textarea from '../../components/Textarea.svelte'
import { currentProject, selectedElement } from '../../store.ts'
import type { BlockEditorProps, ContentType } from '../../types/types.ts'
import { getStyleEditor } from '../../utils/editor-style.ts'
import ColorSelect from '../shared/ColorSelect.svelte'
import Styles from '../shared/Styles.svelte'
import TextAlign from '../shared/TextAlign.svelte'

const { update, activeTab = 'content' }: BlockEditorProps = $props()
const block = $derived($selectedElement as ContentType | null)
const style = getStyleEditor()
const columns = $derived(style.mode === 'mobile' && block?.mobileStyle?.pageListColumns === undefined ? 1 : (style.read('pageListColumns') ?? 3))

function updateColumns(event: Event) {
  const value = (event.currentTarget as HTMLInputElement).valueAsNumber
  style.set('pageListColumns', Number.isFinite(value) ? Math.min(6, Math.max(1, Math.round(value))) : undefined)
}
</script>

<div hidden={activeTab !== 'content'}>
  <PanelSection title="Content">
    <Input id="page-list-title" label="Title:" value={block?.title ?? ''} oninput={(event) => update('title', event.currentTarget.value)} />
    <Textarea id="page-list-content" label="Description:" rows="3" value={block?.content ?? ''} oninput={(event) => update('content', event.currentTarget.value)} />
  </PanelSection>
  <PanelSection title="Pages">
    <Select id="page-list-parent" label="List pages under:" value={block?.pageListParentId ?? ''} onchange={(event) => update('pageListParentId', event.currentTarget.value)}>
      <option value="">Top-level pages</option>
      {#each $currentProject?.pages ?? [] as page (page.id)}
        <option value={page.id}>{page.title}</option>
      {/each}
    </Select>
    <Select id="page-list-sort" label="Sort by:" value={block?.pageListSort ?? 'order'} onchange={(event) => update('pageListSort', event.currentTarget.value)}>
      <option value="order">Page order</option>
      <option value="title">Title (A–Z)</option>
    </Select>
    <Input
      id="page-list-max"
      label="Maximum items:"
      type="number"
      min="0"
      step="1"
      hint="0 lists every page."
      value={block?.pageListMaxItems ?? 0}
      oninput={(event) => update('pageListMaxItems', Math.max(0, Math.floor(event.currentTarget.valueAsNumber) || 0))} />
  </PanelSection>
</div>

<div hidden={activeTab !== 'style'}>
  <Select id="page-list-layout" label="Layout:" value={block?.pageListLayout ?? 'list'} onchange={(event) => update('pageListLayout', event.currentTarget.value)}>
    <option value="list">List</option>
    <option value="cards">Cards</option>
  </Select>
  <TextAlign title="Text alignment" id="page-list-alignment" styleName="textAlign" />
  <Styles sections={['wrapper', 'custom', 'colors', 'padding', 'margin']}>
    {#if block?.pageListLayout === 'cards'}
      <Input
        id="page-list-columns"
        label="Columns:"
        type="number"
        min="1"
        max="6"
        step="1"
        hint="Mobile defaults to one column unless overridden."
        value={columns}
        oninput={updateColumns} />
    {/if}
    {#key `${block?.id}:${style.mode}`}
      <SizeInput id="page-list-gap" label="Gap:" min="0" fallback="12px" value={style.read('pageListGap')} onvaluechange={(value) => style.set('pageListGap', value)} />
      {#if block?.pageListLayout === 'cards'}
        <SizeInput
          id="page-list-radius"
          label="Card corner radius:"
          min="0"
          fallback="12px"
          value={style.read('pageListRadius')}
          onvaluechange={(value) => style.set('pageListRadius', value)} />
      {/if}
    {/key}
    {#if block?.pageListLayout === 'cards'}
      <ColorSelect title="Card background" id="page-list-background" styleName="pageListCardBackgroundColor" isBgColors={true} />
      <ColorSelect title="Card text" id="page-list-text-color" styleName="pageListCardTextColor" isBgColors={false} />
    {/if}
  </Styles>
</div>
