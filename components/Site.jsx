import { useState } from 'react'
import { address, paths, routes, pageKey } from '../lib/site'
import { Header, Footer, Icon, Cta, Hours, Phone, Location, Access, Fees } from './Common'
import ContactForm from './ContactForm'

function inline(value) {
  return value.split(/\*\*(.+?)\*\*/g).map((text, i) => (i % 2 ? <strong key={i}>{text}</strong> : text))
}
// Texte brut, titres et listes uniquement. React échappe tout contenu saisi.
export function Text({ value }) {
  const blocks = []
  for (const line of value
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean)) {
    const tag = line.startsWith('### ')
      ? 'h3'
      : line.startsWith('## ')
        ? 'h2'
        : line.startsWith('- ')
          ? 'ul'
          : line.startsWith('1. ')
            ? 'ol'
            : 'p'
    const text = line.replace(/^(### |## |- |1\. )/, '')
    if (['ul', 'ol'].includes(tag) && blocks.at(-1)?.tag === tag) blocks.at(-1).lines.push(text)
    else blocks.push({ tag, lines: [text] })
  }
  return blocks.map(({ tag: Tag, lines }, i) => (
    <Tag key={i}>
      {['ul', 'ol'].includes(Tag) ? lines.map((l, j) => <li key={j}>{inline(l)}</li>) : inline(lines[0])}
    </Tag>
  ))
}
function Row({ value, style = '', id, left, children, split = 1 }) {
  const lines = value.split('\n')
  return (
    <section className={'row ' + style} id={id}>
      <div>
        <Text value={lines.slice(0, split).join('\n')} />
        {left}
      </div>
      <div>
        <Text value={lines.slice(split).join('\n')} />
        {children}
      </div>
    </section>
  )
}
const team = ['charlene', 'philippe']
function Hero({ data, p }) {
  const { cabinet: c, hours } = data
  return (
    <>
      <section className="hero">
        <div className="intro">
          <div className="kicker">
            <i />
            {c.name} {c.place}
          </div>
          <h1>
            {p.title}
            <br />
            <em>{p.accent}</em>
          </h1>
          <div className="names">
            {data.charlene.name} <span>&amp;</span> {data.philippe.name}
          </div>
          <Cta />
        </div>
      </section>
      <div className="details">
        <a href={paths[6] + '#acces'}>
          <Icon id="pin" />
          <span>{address(c)}</span>
        </a>
        <a href={paths[5]}>
          <Icon id="clock" />
          <span>
            <Hours hours={hours} format="short" />
          </span>
        </a>
        <a href="#equipe">
          Notre équipe <Icon id="down" />
        </a>
      </div>
    </>
  )
}
function Home({ data, p }) {
  const { cabinet: c, hours } = data
  return (
    <>
      <section id="equipe">
        <div className="teamTitle">
          <div className="kicker">
            <i />
            Notre équipe
          </div>
          <h2>
            {p.team}
            <br /> <em>{p.teamAccent}</em>
          </h2>
        </div>
        {team.map((id) => (
          <div key={id} className="profile">
            <img loading="lazy" src={data[id].image} alt={data[id].name} />
            <h3>{data[id].name}</h3>
            <Text value={data[id].degrees} />
            <a className="link" href={paths[1] + '#' + id}>
              En savoir plus <Icon />
            </a>
          </div>
        ))}
      </section>
      <Row value={p.section1} style="sage">
        <a className="link" href={paths[1]}>
          En savoir plus
        </a>
      </Row>
      <Row
        value={p.section2}
        left={
          <a className="link" href={paths[2] + '#video'}>
            Voir la vidéo
          </a>
        }
      >
        <a className="link" href={paths[2]}>
          Présentation de la chiropraxie
        </a>
      </Row>
      <Row value={p.section3} style="cream">
        <a className="link" href={paths[3]}>
          Patients
        </a>
      </Row>
      <section className="pratique">
        <h2>{p.practice}</h2>
        <div className="tri">
          <div>
            <h3>Accéder au cabinet</h3>
            <p>
              {c.name} {c.place}
            </p>
            <Location c={c} />
            <p>{c.near}</p>
            <a className="link" href={paths[6] + '#acces'}>
              Localiser le cabinet sur une carte
            </a>
          </div>
          <div>
            <h3>Prendre rendez-vous</h3>
            <Hours hours={hours} />
            <p>{p.appointments}</p>
            <p>
              {c.name} {c.place}
            </p>
            <Phone c={c} />
            <Cta href={c.booking} />
          </div>
          <div>
            <h3>Informations pratiques</h3>
            <Text value={p.info} />
            <a className="link" href={paths[5]}>
              En savoir plus sur le cabinet
            </a>
          </div>
        </div>
      </section>
      <section className="quote">
        <div className="kicker">
          <i />
          Témoignages
        </div>
        <blockquote>{p.quote}</blockquote>
        {p.author}
      </section>
    </>
  )
}
function Practitioners({ data, p }) {
  return (
    <>
      <Row value={p.common} />
      {team.map((id, i) => (
        <section key={id} className={'row bio ' + (i ? '' : 'cream')} id={id}>
          <div>
            <div className="portrait">
              <img loading="lazy" src={data[id].image} alt={data[id].name} />
            </div>
          </div>
          <div>
            <h3>{data[id].name}</h3>
            <Text value={data[id].bio} />
          </div>
        </section>
      ))}
    </>
  )
}
function Video({ id }) {
  const [active, setActive] = useState(false)
  const url = 'https://www.youtube.com/watch?v=' + id
  return (
    <>
      <div className="embed">
        {active ? (
          <iframe
            title="Présentation de la chiropraxie"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            src={'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1'}
          />
        ) : (
          <button
            data-frame="youtube"
            type="button"
            onClick={() =>
              location.protocol === 'file:' ? window.open(url, '_blank', 'noopener') : setActive(true)
            }
          >
            <Icon id="play" /> Voir la vidéo sur YouTube<small>Charger le contenu externe</small>
          </button>
        )}
      </div>
      <a className="link" href={url} rel="noopener" target="_blank">
        Voir la vidéo sur YouTube ↗
      </a>
    </>
  )
}
function Chiropractic({ p }) {
  return (
    <>
      <Row value={p.section1} id="video" left={<Video id={p.video} />} />
      <Row value={p.section2} style="cream" split={2} />
      <Row value={p.section3} />
    </>
  )
}
function Patients({ p }) {
  const indices = [0, 1, 2, 3, 4, 5]
  return (
    <>
      <div className="lead">
        <Text value={p.intro} />
        <div className="jumps">
          {indices.map((i) => (
            <a key={i} href={'#public-' + i}>
              {p['profile' + i]}
            </a>
          ))}
        </div>
      </div>
      {indices.map((i) => (
        <section key={i} className={'row patient ' + (i % 2 ? 'reverse' : 'cream')} id={'public-' + i}>
          <div>
            <img loading="lazy" src={p['photo' + i]} alt={p['profile' + i]} />
          </div>
          <div>
            <h2>{p['profile' + i]}</h2>
            <Text value={p['body' + i]} />
          </div>
        </section>
      ))}
    </>
  )
}
function Consultation({ p, data }) {
  return (
    <>
      <section className="chapters">
        <div>
          <h2>{p.steps}</h2>
          <Cta />
        </div>
        <div>
          {[0, 1, 2].map((i) => (
            <details key={i} open={i === 0}>
              <summary>
                <span>0{i + 1}</span>
                {p['step' + i]}
                <b />
              </summary>
              <div>
                <Text value={p['body' + i]} />
              </div>
            </details>
          ))}
        </div>
      </section>
      <Row value={p.duration} style="cream" />
      <section className="row fees">
        <div>
          <h2>{p.fees}</h2>
        </div>
        <div>
          <Fees c={data.cabinet} consultation />
          <Text value={p.payment} />
        </div>
      </section>
    </>
  )
}
function Practical({ p, data }) {
  const { cabinet: c, hours } = data
  return (
    <>
      <section className="row">
        <div>
          <h2>Informations pratiques</h2>
          <Cta />
        </div>
        <div>
          <Text value={p.info} />
        </div>
      </section>
      <section className="row sage fees" id="horaires">
        <div>
          <h2>Horaires du cabinet</h2>
          <table aria-label="Horaires du cabinet">
            <tbody>
              {Object.entries(hours).map(([d, t]) => (
                <tr key={d}>
                  <td>{d}</td>
                  <td>{t}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <h2>Paiements et honoraires</h2>
          <Fees c={c} />
        </div>
      </section>
      <Access c={c}>
        <Location c={c} />
        <p>{c.near}</p>
      </Access>
      <Row value={p.refund} style="cream" />
    </>
  )
}
function Contact({ p, data, mail }) {
  const { cabinet: c, hours } = data
  const info = (
    <>
      <p>
        {c.name} {c.place}
      </p>
      <Location c={c} />
      <Phone c={c} />
    </>
  )
  return (
    <>
      <section className="row contact">
        <div>
          <div className="duo">
            <img loading="lazy" src={p.image} alt={data.charlene.name + ' et ' + data.philippe.name} />
          </div>
        </div>
        <div>
          <h2>Contact</h2>
          {info}
          <Cta href={c.booking}>Lien pour la prise de RDV en ligne</Cta>
          <Hours hours={hours} />
        </div>
      </section>
      <section className="row cream" id="ecrire">
        <div>
          <Text value={p.message} />
        </div>
        <div>
          <ContactForm c={c} enabled={mail} />
        </div>
      </section>
      <Access c={c}>
        {info}
        <Hours hours={hours} />
      </Access>
    </>
  )
}
function Plan() {
  return (
    <div className="plan">
      {routes.slice(0, 7).map(({ name }, i) => (
        <a key={i} className="link" href={paths[i]}>
          {name}
          <Icon />
        </a>
      ))}
    </div>
  )
}
function Legal({ p }) {
  return (
    <article className="legal">
      <Text value={p.legal} />
    </article>
  )
}
const pages = [
  Home,
  Practitioners,
  Chiropractic,
  Patients,
  Consultation,
  Practical,
  Contact,
  Plan,
  Legal,
]
export default function Site({ index, data, mail }) {
  const Page = pages[index],
    p = data[pageKey(index)],
    c = data.cabinet
  return (
    <div
      className={index === 0 ? 'home t1' : 'inside t1'}
      data-geste="cabinet"
      style={{ '--photo': 'url("' + c.image + '")' }}
    >
      <main>
        <div className="top">
          <Header c={c} index={index} />
          {index === 0 ? (
            <Hero p={p} data={data} />
          ) : (
            <div className="banner">
              <h1>
                {p.title}
                {p.accent && (
                  <>
                    {' '}
                    <em>{p.accent}</em>
                  </>
                )}
                {p.subtitle && <small>{p.subtitle}</small>}
              </h1>
            </div>
          )}
        </div>
        <Page data={data} p={p} mail={mail} />
      </main>
      <Footer c={c} hours={data.hours} />
    </div>
  )
}
