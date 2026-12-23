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

// Files stay on the device. Only the expected ZIP size can enter the digest operation.
function verification() {
  const panel = one('.verification')
  if (!panel || !window.crypto?.subtle) return

  const input = panel.querySelector('input')
  const result = panel.querySelector('output')
  const expected = panel.querySelector('code').textContent
  const bytes = Number(input.dataset.bytes)
  let request = 0

  input.addEventListener('change', async () => {
    const current = ++request
    const file = input.files[0]
    const report = (state, message) => {
      if (current !== request) return
      result.dataset.state = state
      result.textContent = message
    }
    if (!file) return report('', '')
    if (file.size !== bytes) {
      return report('error', 'Die Dateigröße stimmt nicht überein. Wähle die unveränderte ZIP dieser Version.')
    }
    report('pending', 'Prüfsumme wird berechnet …')
    try {
      const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
      const hash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('')
      if (hash === expected) report('ok', 'Die Prüfsumme stimmt. Deine ZIP entspricht dieser Version.')
      else report('error', 'Die Prüfsumme weicht ab. Öffne die Datei nicht und lade das Paket erneut herunter.')
    } catch {
      report('error', 'Die Datei konnte nicht gelesen werden. Wähle sie erneut aus.')
    }
  })
  panel.querySelector('.local-check').hidden = false
}

navigation()
gallery()
verification()
