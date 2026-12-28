const menu = document.querySelector('.burger')
function toggle(open) {
  document.body.classList.toggle('expanded', open)
  menu.setAttribute('aria-expanded', String(open))
}
menu.onclick = () => toggle(!document.body.classList.contains('expanded'))
document.addEventListener('keydown', e => { if(e.key === 'Escape') toggle(false) })
document.addEventListener('click', e => { if(!e.target.closest('header')) toggle(false) })
document.querySelectorAll('[data-frame]').forEach(button => {
  const video = new URL(button.dataset.frame).hostname === 'www.youtube-nocookie.com'
  if (video && !['http:', 'https:'].includes(location.protocol)) {
    const link = button.parentElement.nextElementSibling
    link.className = 'video-link'
    link.innerHTML = button.innerHTML
    link.querySelector('small').textContent = 'Ouvrir dans un nouvel onglet'
    button.replaceWith(link)
    return
  }
  button.onclick = () => {
    const frame = document.createElement('iframe')
    frame.title = button.textContent.trim()
    frame.allowFullscreen = true
    if (video) {
      frame.referrerPolicy = 'strict-origin-when-cross-origin'
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'
      frame.title = 'Présentation de la chiropraxie'
    }
    frame.src = button.dataset.frame
    button.replaceWith(frame)
  }
})
const form = document.querySelector('form')
if(location.protocol !== 'file:') {
  fetch('configuration.json').then(res => res.json()).then(config => {
    if(config.routes) document.querySelectorAll('a[href]').forEach(link => {
      const url = link.getAttribute('href')
      if(/^[a-z0-9-]+\.html(#.*)?$/.test(url)) link.href = url.replace(/^index.html/, '/').replace('.html','')
    })
    if (!form) return
    if (!config.contact) {
      if (location.hostname.endsWith('chiro-montcuq.fr')) document.querySelector('#fallback').innerHTML = '<a href="tel:0565227361">Appeler le 05 65 22 73 61</a>'
      return
    }
    form.hidden = false
    document.querySelector('#fallback').hidden = true
    form.onsubmit = async e => {
      e.preventDefault()
      const button = form.querySelector('button'), status = form.querySelector('output')
      button.disabled = true
      status.textContent = 'Envoi en cours…'
      try {
        const res = await fetch('/contact', {method:'POST', headers:{'X-Contact':'1'},body:new URLSearchParams(new FormData(form))})
        if(!res.ok || !(await res.json()).sent) throw Error()
        status.textContent = 'Votre message a été envoyé.'
        form.reset()
      } catch {
        status.textContent = 'Message non envoyé. Réessayez ou appelez le 05 65 22 73 61.'
      } finally { button.disabled = false }
    }
  }).catch(()=>{})
}
if(form) {
  const panel = document.createElement('details')
  panel.innerHTML = '<summary>Aperçu du formulaire de la refonte</summary>'
  const preview = form.cloneNode(true)
  preview.removeAttribute('id')
  preview.hidden = false
  preview.querySelectorAll('input,textarea,button').forEach(el => el.disabled = true)
  preview.querySelector('button').remove()
  panel.append(preview)
  document.querySelector('#fallback').append(panel)
}
