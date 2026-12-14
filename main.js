const config = await (await fetch(new URL('./card.json', import.meta.url))).json()
const byId = id => document.getElementById(id)
const status = document.querySelector('.status')

document.title = config.name + ' · Prism Card'
byId('name').textContent = config.name
byId('role').textContent = config.role
byId('bio').textContent = config.bio
const email = byId('email')
email.textContent = config.email
email.href = 'mailto:' + config.email

function addLink(link, container) {
    const anchor = document.createElement('a')
    anchor.textContent = link.label
    anchor.href = link.url
    container.append(anchor)
}
for (const link of config.links) addLink(link, byId('links'))

const stage = document.querySelector('.stage')
const surface = stage.querySelector('.stage-surface')
const dialog = document.querySelector('dialog')
const projectLink = byId('project-link')
let selected = config.projects[0]
let selectSculpture
function showSculpture(project) {
    byId('sculpture-name').textContent = project.title
    surface.style.setProperty('--glow', project.color)
    selectSculpture?.(project)
}

for (const project of config.projects) {
    const button = document.createElement('button')
    button.className = 'project'
    const label = document.createElement('span')
    label.textContent = project.title
    const arrow = document.createElement('span')
    arrow.textContent = '↗'
    arrow.setAttribute('aria-hidden', 'true')
    button.append(label, arrow)
    button.addEventListener('click', () => {
        selected = project
        showSculpture(project)
        byId('project-title').textContent = project.title
        byId('project-description').textContent = project.description
        projectLink.hidden = !project.url
        if (project.url) projectLink.href = project.url
        else projectLink.removeAttribute('href')
        dialog.showModal()
    })
    byId('projects').append(button)
}
if (selected) {
    showSculpture(selected)
    import('./scene.js').then(({mountScene}) => {
        selectSculpture = mountScene(surface, selected)
    }).catch(() => surface.classList.add('static'))
}
dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
})

const share = document.querySelector('.share')
const home = new URL('./', import.meta.url)
share.addEventListener('click', async () => {
    if (['localhost', '127.0.0.1', '[::1]'].includes(home.hostname)) {
        status.textContent = 'Open the published page to share this card.'
        return
    }

    const data = {title: config.name + ' · Prism Card', url: home.href}
    status.textContent = ''
    share.disabled = true
    try {
        if (typeof navigator.share === 'function' && (!navigator.canShare || navigator.canShare(data))) {
            try {
                await navigator.share(data)
                return
            } catch (error) {
                if (error.name === 'AbortError') return
            }
        }
        await navigator.clipboard.writeText(home.href)
        status.textContent = 'Link copied.'
    } catch {
        window.prompt('Copy the card link', home.href)
    } finally {
        share.disabled = false
    }
})
