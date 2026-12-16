'use strict'
const $ = s => document.querySelector(s)
const menu = $('.menu'), nav = $('#nav')

function showMenu(open) {
  if (nav.classList.contains('open') === open) return
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', open)
}
menu.onclick = () => showMenu(!nav.classList.contains('open'))
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) showMenu(false)
})
document.addEventListener('focusin', e => {
  if (e.target !== menu && !nav.contains(e.target)) showMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false)
    menu.focus()
  }
})
matchMedia('(max-width:860px)').onchange = () => showMenu(false)

const copy = $('.copy'), label = copy.querySelector('span')
const promptText = $('#prompt'), initial = label.textContent
let timer
copy.onclick = async () => {
  let copied = false
  try {
    await navigator.clipboard.writeText(promptText.textContent.replaceAll('\u00a0', ' '))
    copied = true
  } catch {
    const selection = getSelection()
    selection.selectAllChildren(promptText)
    try { copied = document.execCommand('copy') } catch {}
    if (copied) selection.removeAllRanges()
  }
  label.textContent = copied ? 'Скопировано' : 'Выделено для копирования'
  clearTimeout(timer)
  timer = setTimeout(() => label.textContent = initial, 2500)
}

const search = $('input[type=search]'), filters = document.querySelectorAll('[data-filter]')
const normalize = s => s.toLowerCase().replaceAll('ё','е').replace(/с(?=[+#])/g,'c').replace(/[,()-]/g,'')
const cards = [...document.querySelectorAll('.card')].map(card => {
  const text = normalize(card.dataset.search)
  return {card, text, tokens:text.split(' ')}
})
let filter = history.state?.filter || ''
search.value = history.state?.q || ''

function refresh() {
  const words = normalize(search.value).trim().split(/\s+/)
  let count = 0
  for (const {card, text, tokens} of cards) {
    const matches = words.every(w => w === 'go' || w === 'го'
      ? tokens.includes(w) : text.includes(w))
    card.hidden = !matches || (filter !== '' && card.dataset.group !== filter)
    if (!card.hidden) count++
  }
  for (const f of filters) f.setAttribute('aria-pressed', f.dataset.filter === filter)
  $('.count').textContent = count
  $('.empty').hidden = count > 0
}
function change() {
  refresh()
  try { history.replaceState({filter, q:search.value}, '') } catch {}
}
for (const f of filters) f.onclick = () => { filter = f.dataset.filter; change() }
search.oninput = change
$('#reset').onclick = () => { search.value = filter = ''; change(); search.focus() }
refresh()
