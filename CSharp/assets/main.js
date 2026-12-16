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

const modules = [...document.querySelectorAll('details')]
const more = $('.expand')
function update() {
  const all = modules.every(m => m.open)
  more.querySelector('span').textContent = all ? 'Свернуть все модули' : 'Раскрыть все модули'
  more.classList.toggle('expanded', all)
}
$('.lessons').addEventListener('toggle', update, true)
more.onclick = () => {
  const firstClosed = modules.find(m => !m.open)
  for (const m of modules) m.open = !!firstClosed
  update()
  const target = firstClosed ? firstClosed.querySelector('summary') : more
  target.focus({preventScroll:true})
  target.scrollIntoView({block:'center', behavior:'instant'})
}

const answers = document.querySelectorAll('.opt'), result = $('.feedback')
for (const answer of answers) {
  answer.onclick = () => {
    for (const option of answers) option.setAttribute('aria-pressed', option === answer)
    result.querySelector('strong').textContent = answer.dataset.correct === 'true' ? 'Верно.' : 'Не совсем.'
    result.hidden = false
    result.scrollIntoView({block:'nearest'})
  }
}
