'use strict'

const one = selector => document.querySelector(selector)
const all = selector => Array.from(document.querySelectorAll(selector))

function navigation() {
  const button = one('.menu-button')
  const menu = one('.navigation')

  function setOpen(open) {
    button.setAttribute('aria-expanded', String(open))
    button.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen')
    menu.classList.toggle('open', open)
  }

  button.hidden = false
  button.addEventListener('click', event => {
    const open = !menu.classList.contains('open')
    setOpen(open)
    if (open && event.detail === 0) menu.querySelector('a').focus()
  })
  document.addEventListener('click', event => {
    if (!button.contains(event.target)) setOpen(false)
  })
  document.addEventListener('focusin', event => {
    if (!button.contains(event.target) && !menu.contains(event.target)) setOpen(false)
  })
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setOpen(false)
      button.focus()
    }
  })
  window.addEventListener('resize', () => {
    if (menu.classList.contains('open') && !button.offsetWidth) setOpen(false)
  })
  const showPrivacy = () => {
    if (location.hash === '#datenschutz') one('#datenschutz').open = true
  }
  one('footer a[href="#datenschutz"]').addEventListener('click', () => { one('#datenschutz').open = true })
  window.addEventListener('hashchange', showPrivacy)
  showPrivacy()
}

function gallery() {
  const tabs = all('[role="tab"]')
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')))
  const theme = one('.theme')
  const status = one('#gallery-status')
  const dialog = one('dialog')
  const large = one('.large-photo')
  const scale = one('.change-scale')
  let selected = 0

  function select(index) {
    selected = index
    const light = theme.getAttribute('aria-pressed') === 'true'
    theme.title = light ? 'Dunkle App-Ansicht' : 'Helle App-Ansicht'
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index))
      tab.tabIndex = i === index ? 0 : -1
      panels[i].hidden = i !== index
    })
    const panel = panels[index]
    const path = 'assets/' + panel.id + (light ? '-light.webp' : '-slate.webp')
    const screenshot = panel.querySelector('img')
    screenshot.loading = 'eager'
    if (screenshot.getAttribute('src') !== path) {
      status.textContent = 'App-Ansicht wird geladen.'
      screenshot.srcset = path.replace('.webp', '-1216.webp') + ' 1216w, ' + path + ' 2432w'
      screenshot.src = path
      panel.querySelector('a').href = path
    } else {
      status.textContent = ''
    }
  }

  function setScale(enlarged) {
    large.classList.toggle('original', enlarged)
    scale.textContent = enlarged ? 'Einpassen' : 'Vergrößern'
    const position = [1, .5, .28][selected]
    large.scrollTo(enlarged ? (large.scrollWidth - large.clientWidth) * position : 0, 0)
  }

  function openImage() {
    const current = panels[selected].querySelector('img')
    const full = current.src
    const small = full.replace('.webp', '-1216.webp')
    const photo = new Image(2432, 1432)
    photo.alt = current.alt
    // Keep the selected screenshot visible while the full image loads.
    // A late response can only replace its own preview, even across rapid reopens.
    if (current.complete && current.naturalWidth && current.currentSrc === small) {
      const preview = new Image(2432, 1432)
      preview.src = small
      preview.alt = current.alt
      large.replaceChildren(preview)
      photo.onload = () => preview.replaceWith(photo)
    } else {
      large.replaceChildren(photo)
      photo.onerror = () => {
        photo.onerror = null
        photo.src = small
      }
    }
    photo.src = full
    one('#image-title').textContent = tabs[selected].textContent.trim()
    document.documentElement.classList.toggle('classic-scrollbar', window.innerWidth > document.documentElement.clientWidth)
    dialog.showModal()
    setScale(large.clientWidth < 720)
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index))
    tab.addEventListener('keydown', event => {
      const n = tabs.length
      const next = {
        ArrowLeft: (index + n - 1) % n, ArrowRight: (index + 1) % n,
        Home: 0, End: n - 1
      }[event.key]
      if (next === undefined) return
      event.preventDefault()
      select(next)
      tabs[next].focus({ preventScroll: true })
    })
  })

  panels.forEach(panel => {
    const link = panel.querySelector('a')
    const img = panel.querySelector('img')
    link.setAttribute('aria-haspopup', 'dialog')
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      openImage()
    })
    img.addEventListener('load', () => {
      if (!panel.hidden) status.textContent = ''
    })
    img.addEventListener('error', () => {
      if (!panel.hidden) status.textContent = 'Das Bild konnte nicht geladen werden.'
    })
  })
  theme.addEventListener('click', () => {
    theme.setAttribute('aria-pressed', String(theme.getAttribute('aria-pressed') !== 'true'))
    select(selected)
  })
  one('.zoom').addEventListener('click', openImage)
  dialog.addEventListener('close', () => document.documentElement.classList.remove('classic-scrollbar'))
  scale.addEventListener('click', () => setScale(!large.classList.contains('original')))
  one('.dismiss').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
  })
  one('.tools').hidden = false
}

// The demo only implements part of the folder filter, over the six named examples.
function matches(name, query) {
  const lower = name.toLocaleLowerCase('de')
  const extension = lower.split('.').pop()
  const extensions = []
  for (const token of query.toLocaleLowerCase('de').trim().split(/\s+/)) {
    const excluded = token.startsWith('-') && token.length > 1
    const term = excluded ? token.slice(1) : token
    const ext = term.match(/^(?:\*\.|ext:\.?)(.+)$/)
    if (ext) {
      if (excluded && extension === ext[1]) return false
      if (!excluded) extensions.push(ext[1])
    } else if (lower.includes(term) === excluded) return false
  }
  return !extensions.length || extensions.includes(extension)
}

function search() {
  const input = one('.input input')
  const clear = one('.clear')
  const count = one('#matches')
  const files = all('.files button')
  const results = one('.results')
  const empty = one('.empty')
  let selected = files[0]

  function show(button) {
    selected = button
    for (const file of files) {
      const active = file === button
      file.setAttribute('aria-pressed', String(active))
      document.getElementById(file.getAttribute('aria-controls')).hidden = !active
    }
    one('#selection').textContent = button ? 'Vorschau von ' + button.textContent : ''
  }

  function filter() {
    clear.hidden = input.value.length === 0
    for (const file of files) file.hidden = !matches(file.textContent, input.value)
    const visible = files.filter(file => !file.hidden)
    count.textContent = visible.length === 1 ? '1 Datei' : visible.length + ' Dateien'
    results.hidden = !visible.length
    empty.hidden = !!visible.length
    if (!selected || selected.hidden) show(visible[0])
  }

  function apply(value) {
    input.value = value
    filter()
    input.focus({ preventScroll: true })
  }

  for (const file of files) file.addEventListener('click', () => show(file))
  for (const button of all('[data-query]')) {
    button.addEventListener('click', () => apply(button.dataset.query))
  }
  input.addEventListener('input', filter)
  input.addEventListener('keydown', event => {
    if (event.isComposing) return
    if (event.key === 'Escape') apply('')
    if (event.key === 'Enter' && selected) selected.focus()
  })
  clear.addEventListener('click', () => apply(''))
  one('.reset').addEventListener('click', () => apply(''))
  filter()
}

navigation()
gallery()
search()
