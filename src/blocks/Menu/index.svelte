<script lang="ts">
import Button from '../../components/Button.svelte'
import Checkbox from '../../components/Checkbox.svelte'
import Input from '../../components/Input.svelte'
import PanelSection from '../../components/PanelSection.svelte'
import Select from '../../components/Select.svelte'
import { currentProject } from '../../store.ts'
import type { BlockEditorProps, LinkSettings, MenuElement, PageType, ProjectType } from '../../types/types.ts'
import { getStyleEditor } from '../../utils/editor-style.ts'
import { createMenuElement, saveMenuToProject } from '../../utils/menu.ts'
import ColorSelect from '../shared/ColorSelect.svelte'
import FileSelector from '../../components/FileSelector/index.svelte'

const { activeTab = 'content' }: BlockEditorProps = $props()
const style = getStyleEditor()

interface MenuRow {
  element: MenuElement
  path: number[]
  depth: number
}

let project = $state<ProjectType | null>(null)
let elements = $state<MenuElement[]>([])
let loadedId = $state<string | number | null>(null)
let draggedPath = $state<number[] | null>(null)

$effect(() => {
  const found = $currentProject
  if (found) {
    project = found
    if (found.id !== loadedId) {
      loadedId = found.id
      elements = found.menu?.elements ?? []
    }
  }
})

let rows = $derived(flattenItems(elements))

function flattenItems(items: MenuElement[], parentPath: number[] = []): MenuRow[] {
  return items.flatMap((element, index) => {
    const path = [...parentPath, index]
    const row = { element, path, depth: parentPath.length }
    return element.type === 'dropdown' ? [row, ...flattenItems(element.children ?? [], path)] : [row]
  })
}

function findParent(path: number[]): MenuElement | null {
  let items = elements
  let parent: MenuElement | null = null
  for (const index of path.slice(0, -1)) {
    parent = items[index] ?? null
    items = parent?.children ?? []
  }
  return parent
}

function updateListAtPath(items: MenuElement[], path: number[], update: (list: MenuElement[]) => MenuElement[]): MenuElement[] {
  if (path.length === 0) {
    return update([...items])
  }

  const [index, ...rest] = path
  return items.map((element, itemIndex) => {
    if (itemIndex !== index) {
      return element
    }
    return { ...element, children: updateListAtPath(element.children ?? [], rest, update) }
  })
}

function updateItem(path: number[], update: (element: MenuElement) => MenuElement) {
  elements = updateListAtPath(elements, path.slice(0, -1), (siblings) => siblings.map((element, index) => (index === path[path.length - 1] ? update(element) : element)))
  save()
}

function save() {
  const target = $currentProject
  if (target && target.id === loadedId) {
    saveMenuToProject(target.id, { ...target.menu, elements })
  }
}

function addItem(type: MenuElement['type'], parentPath: number[] = []) {
  elements = updateListAtPath(elements, parentPath, (siblings) => [...siblings, createMenuElement(type)])
  save()
}

function setItemType(path: number[], type: MenuElement['type']) {
  updateItem(path, (element) => ({ ...createMenuElement(type), title: element.title }))
}

function updateLink(path: number[], values: Partial<LinkSettings>) {
  updateItem(path, (element) => ({
    ...element,
    link: {
      text: element.title,
      mode: 'page',
      url: '',
      pageId: '',
      target: '_self',
      asButton: false,
      ...element.link,
      ...values,
    },
  }))
}

function removeItem(path: number[]) {
  elements = updateListAtPath(elements, path.slice(0, -1), (siblings) => siblings.filter((_, index) => index !== path[path.length - 1]))
  save()
}

function moveItem(path: number[], direction: -1 | 1) {
  const index = path[path.length - 1]
  elements = updateListAtPath(elements, path.slice(0, -1), (siblings) => {
    const destination = index + direction
    if (destination < 0 || destination >= siblings.length) {
      return siblings
    }
    ;[siblings[index], siblings[destination]] = [siblings[destination], siblings[index]]
    return siblings
  })
  save()
}

function dropItem(event: DragEvent, targetPath: number[]) {
  event.preventDefault()
  const sourcePath = draggedPath
  draggedPath = null
  if (!sourcePath || sourcePath.length !== targetPath.length || sourcePath.slice(0, -1).some((part, index) => part !== targetPath[index])) {
    return
  }

  const sourceIndex = sourcePath[sourcePath.length - 1]
  const targetIndex = targetPath[targetPath.length - 1]
  if (sourceIndex === targetIndex) {
    return
  }

  elements = updateListAtPath(elements, targetPath.slice(0, -1), (siblings) => {
    const [moved] = siblings.splice(sourceIndex, 1)
    siblings.splice(targetIndex > sourceIndex ? targetIndex - 1 : targetIndex, 0, moved)
    return siblings
  })
  save()
}

function updateSticky(sticky: boolean) {
  const target = $currentProject
  if (target && target.id === loadedId) {
    saveMenuToProject(target.id, { ...target.menu, style: { ...target.menu.style, sticky } })
  }
}

function pageName(pageId: string, pages: PageType[]): string {
  return pages.find((page) => page.id === pageId)?.title ?? ''
}
</script>

{#if project}
  <h2 class="menu-title">Menu for {project.title}</h2>

  <div hidden={activeTab !== 'style'}>
    <PanelSection title="Appearance" id="menu-style-title" class="menu-section">
      <div class="menu-style-fields">
        {#if style.mode === 'normal'}
          <Select
            label="Menu style"
            wrapperClass="menu-field"
            class="menu-select"
            value={style.read('menuType') ?? 'menu1'}
            onchange={(event) => style.set('menuType', event.currentTarget.value)}>
            <option value="menu1">Centered</option>
            <option value="menu2">Minimal</option>
          </Select>
        {/if}
        {#if style.mode === 'mobile'}
          <Select
            label="Hamburger position"
            wrapperClass="menu-field"
            class="menu-select"
            value={style.read('hamburgerPosition') ?? 'left'}
            onchange={(event) => style.set('hamburgerPosition', event.currentTarget.value)}>
            <option value="left">Left</option>
            <option value="right">Right</option>
          </Select>
        {/if}
        <ColorSelect title="Background color" id="menu-background-color" styleName="backgroundColor" isBgColors={true} allowTransparent />
        <ColorSelect title="Text color" id="menu-text-color" styleName="textColor" isBgColors={false} />
      </div>
    </PanelSection>
  </div>

  <div hidden={activeTab !== 'content'}>
    <PanelSection title="Menu structure" id="menu-items-title" class="menu-section">
      {#if rows.length === 0}
        <p class="menu-empty">No menu items yet.</p>
      {/if}

      <ol class="menu-items" aria-label="Menu items">
        {#each rows as row, index (row.element.id ?? row.path.join('-'))}
          <li
            class="menu-item"
            class:dragging={draggedPath?.join('.') === row.path.join('.')}
            style={`--menu-depth: ${row.depth}`}
            draggable="true"
            ondragstart={(event) => {
              draggedPath = row.path
              event.dataTransfer?.setData('text/plain', row.path.join('.'))
            }}
            ondragend={() => {
              draggedPath = null
            }}
            ondragover={(event) => event.preventDefault()}
            ondrop={(event) => dropItem(event, row.path)}>
            <div class="menu-item-heading">
              <span class="menu-item-kind">{row.element.type}</span>
              <div class="menu-item-order">
                <Button
                  class="menu-icon-button"
                  icon="arrow_upward"
                  iconOnly
                  variant="ghost"
                  size="sm"
                  aria-label={`Move ${row.element.title} up`}
                  title={`Move ${row.element.title} up`}
                  disabled={row.path[row.path.length - 1] === 0}
                  onclick={() => moveItem(row.path, -1)} />
                <Button
                  class="menu-icon-button"
                  icon="arrow_downward"
                  iconOnly
                  variant="ghost"
                  size="sm"
                  aria-label={`Move ${row.element.title} down`}
                  title={`Move ${row.element.title} down`}
                  disabled={row.path[row.path.length - 1] === (row.depth === 0 ? elements.length : (findParent(row.path)?.children?.length ?? 0)) - 1}
                  onclick={() => moveItem(row.path, 1)} />
              </div>
              <Button
                class="menu-remove"
                icon="delete"
                iconOnly
                variant="ghost"
                size="sm"
                aria-label="Remove"
                title={`Remove ${row.element.title}`}
                onclick={() => removeItem(row.path)} />
            </div>

            <div class="menu-item-fields">
              <Select
                label="Item type"
                wrapperClass="menu-field"
                class="menu-select"
                value={row.element.type}
                onchange={(event) => setItemType(row.path, event.currentTarget.value as MenuElement['type'])}>
                <option value="link">Link</option>
                <option value="dropdown">Manual submenu</option>
                <option value="auto">Automatic pages</option>
              </Select>
              <Input
                label="Label"
                wrapperClass="menu-field menu-title-field"
                class="menu-input"
                type="text"
                value={row.element.title}
                oninput={(event) => updateItem(row.path, (element) => ({ ...element, title: event.currentTarget.value }))} />

              {#if row.element.type === 'link'}
                {#if row.path.length === 1 && row.path[0] === 0}
                  <div class="menu-logo-field">
                    <span>First item logo</span>
                    <FileSelector selected={(file: { url: string }) => updateItem(row.path, (element) => ({ ...element, logoSrc: file.url }))} />
                    <Input
                      label="Logo image URL"
                      wrapperClass="menu-field"
                      type="url"
                      hint="Leave empty to show the label instead. The label is also used as the logo's accessible name."
                      value={row.element.logoSrc ?? ''}
                      oninput={(event) => updateItem(row.path, (element) => ({ ...element, logoSrc: event.currentTarget.value.trim() }))} />
                  </div>
                {/if}
                <Select
                  label="Destination"
                  wrapperClass="menu-field"
                  class="menu-select"
                  value={row.element.link?.mode ?? 'page'}
                  onchange={(event) => updateLink(row.path, { mode: event.currentTarget.value as LinkSettings['mode'] })}>
                  <option value="page">Project page</option>
                  <option value="url">External URL</option>
                </Select>
                {#if row.element.link?.mode === 'url'}
                  <Input
                    label="URL"
                    wrapperClass="menu-field menu-destination-field"
                    class="menu-input"
                    type="url"
                    placeholder="https://example.com"
                    value={row.element.link.url}
                    oninput={(event) => updateLink(row.path, { url: event.currentTarget.value })} />
                {:else}
                  <Select
                    label="Page"
                    wrapperClass="menu-field menu-destination-field"
                    class="menu-select"
                    value={row.element.link?.pageId ?? ''}
                    onchange={(event) => updateLink(row.path, { pageId: event.currentTarget.value })}>
                    <option value="">Choose a page</option>
                    {#each project.pages as page (page.id)}
                      <option value={page.id}>{page.title}</option>
                    {/each}
                  </Select>
                {/if}
                <Select
                  label="Open in"
                  wrapperClass="menu-field"
                  class="menu-select"
                  value={row.element.link?.target ?? '_self'}
                  onchange={(event) => updateLink(row.path, { target: event.currentTarget.value as LinkSettings['target'] })}>
                  <option value="_self">Same tab</option>
                  <option value="_blank">New tab</option>
                </Select>
              {/if}

              {#if row.element.type === 'auto'}
                <Select
                  label="List child pages of"
                  wrapperClass="menu-field menu-destination-field"
                  hint={row.element.autoParentPageId ? `Current pages: ${pageName(row.element.autoParentPageId, project.pages)}` : undefined}
                  class="menu-select"
                  value={row.element.autoParentPageId ?? ''}
                  onchange={(event) => updateItem(row.path, (element) => ({ ...element, autoParentPageId: event.currentTarget.value }))}>
                  <option value="">Choose a parent page</option>
                  {#each project.pages as page (page.id)}
                    <option value={page.id}>{page.title}</option>
                  {/each}
                </Select>
                <Input
                  label="Maximum items"
                  wrapperClass="menu-field"
                  hint="0 lists every child page."
                  class="menu-input menu-number"
                  type="number"
                  min="0"
                  value={row.element.autoMaxItems ?? 0}
                  oninput={(event) => updateItem(row.path, (element) => ({ ...element, autoMaxItems: Number(event.currentTarget.value) }))} />
              {/if}
            </div>

            {#if row.element.type === 'dropdown'}
              <div class="menu-child-actions" aria-label={`Add item inside ${row.element.title}`}>
                <span>Submenu items</span>
                <Button class="menu-add-button" icon="add" onclick={() => addItem('link', row.path)}>Link</Button>
                <Button class="menu-add-button" icon="add" onclick={() => addItem('dropdown', row.path)}>Submenu</Button>
                <Button class="menu-add-button" icon="add" onclick={() => addItem('auto', row.path)}>Automatic pages</Button>
              </div>
            {/if}
          </li>
        {/each}
      </ol>

      <div class="menu-add-actions" aria-label="Add menu item">
        <Button class="menu-add-button" icon="add" onclick={() => addItem('link')}>Link</Button>
        <Button class="menu-add-button" icon="add" onclick={() => addItem('dropdown')}>Manual submenu</Button>
        <Button class="menu-add-button" icon="add" onclick={() => addItem('auto')}>Automatic pages</Button>
      </div>
    </PanelSection>
  </div>

  <div hidden={activeTab !== 'other'}>
    <Checkbox id="menu-sticky" label="Sticky menu" checked={Boolean($currentProject?.menu.style?.sticky)} oninput={(event) => updateSticky(event.currentTarget.checked)} />
  </div>
{/if}

<style>
.menu-title {
  margin: 0 0 0.75rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--ui-text, #f5f5f5);
}

.menu-style-fields,
.menu-item-fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 8.25rem), 1fr));
  align-items: end;
  gap: 0.5rem;
}

.menu-style-fields {
  margin-bottom: 0.75rem;
}

.menu-style-fields :global(.ui-field),
.menu-item-fields :global(.ui-field) {
  min-width: 0;
  margin: 0;
}

.menu-item-fields :global(.menu-title-field),
.menu-item-fields :global(.menu-destination-field) {
  grid-column: 1 / -1;
}

.menu-logo-field {
  display: grid;
  grid-column: 1 / -1;
  gap: 0.5rem;
}

.menu-logo-field > span {
  color: var(--ui-muted, #b3b3b3);
  font-size: 0.75rem;
}

.menu-add-actions,
.menu-child-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.menu-add-actions {
  margin-top: 0.75rem;
}

.menu-items {
  display: grid;
  gap: 0.5rem;
  padding: 0;
  margin: 0;
  list-style: none;
}

.menu-item {
  min-width: 0;
  margin-inline-start: min(calc(var(--menu-depth) * 0.75rem), 2.25rem);
  padding: 0.5rem;
  border: 0.0625rem solid var(--ui-border, #444);
  border-radius: 0.375rem;
  background: var(--ui-panel, #2c2c2c);
}

.menu-item.dragging {
  opacity: 0.45;
}

.menu-item-heading {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  margin-bottom: 0.5rem;
}

.menu-item-kind {
  margin-right: auto;
  color: var(--ui-muted, #b3b3b3);
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: capitalize;
}

.menu-item-order {
  display: flex;
  gap: 0.125rem;
}

.menu-child-actions {
  margin-top: 0.75rem;
  padding-top: 0.5rem;
  border-top: 0.0625rem solid var(--ui-border, #444);
}

.menu-child-actions > span {
  flex-basis: 100%;
  color: var(--ui-muted, #b3b3b3);
  font-size: 0.75rem;
  font-weight: 500;
}

.menu-empty {
  margin: 0;
  color: var(--ui-muted, #b3b3b3);
  font-size: 0.75rem;
  line-height: 1.5;
}
</style>
