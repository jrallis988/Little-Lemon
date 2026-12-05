import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BoredomBuster, NicktaneBox } from '../components/Chaos'
import { HeroMascot } from '../components/NickArt'
import { games, latelyRows, poll, shopBits, shows, videos } from '../data/content'

const SHOW_EMOJI_HOME = {
  spongebob: '🧽',
  jimmy: '🧠',
  catscratch: '🐱',
  avatar: '🌀',
  drake: '🎥',
  unfabulous: '🎤',
  icarly: '📱',
  'hey-arnold': '🏈',
}

export function Home() {
  const [vote, setVote] = useState(poll.options[0])
  const [voted, setVoted] = useState(false)
  const [clip, setClip] = useState(videos[0])
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!playing) return undefined
    const id = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          setPlaying(false)
          return 100
        }
        return Math.min(100, p + 5)
      })
    }, 200)
    return () => window.clearInterval(id)
  }, [playing])

  const playClip = (v) => {
    setClip(v)
    setProgress(0)
    setPlaying(true)
  }

  const toggleHomeVideo = () => {
    if (progress >= 100) {
      setProgress(0)
      setPlaying(true)
      return
    }
    setPlaying((on) => !on)
  }

  return (
    <div className="portal">
      <BoredomBuster />

      <section className="hero-feature bleed">
        <div className="hero-feature__body">
          <p className="hero-feature__brand">Nick.com</p>
          <div className="hero-feature__badge">Featured Fun House</div>
          <h1 className="hero-feature__title">Jimmy Neutron&apos;s Fun House</h1>
          <p className="hero-feature__copy">
            Gadgets, goo, and giant bugs — click around, play now, and unlock
            secret rooms like it&apos;s 2004 again. Nick is for kids: loud on TV,
            loud on the web.
          </p>
          <div className="hero-feature__actions">
            <Link className="btn-nick btn-nick--big" to="/games">
              Play Now
            </Link>
            <Link className="btn-nick btn-nick--ghost" to="/shows">
              Meet Jimmy
            </Link>
            <Link className="btn-nick btn-nick--ghost" to="/fan">
              Make a mess
            </Link>
          </div>
        </div>
        <div className="hero-feature__art" aria-hidden="true">
          <HeroMascot kind="jimmy" />
          <HeroMascot kind="slime" />
        </div>
      </section>

      <section className="jr-spotlight bleed">
        <div>
          <p className="jr-spotlight__eyebrow">Nick Jr. spotlight</p>
          <h2>Preschool hour, still loud — just softer.</h2>
          <p>
            Stories, songs, and playtime blocks with equal energy for every little
            viewer. PAW Patrol, Dora, Bubble Guppies, and more live on their own
            destination.
          </p>
        </div>
        <div className="jr-spotlight__actions">
          <Link className="btn-nick btn-nick--big" to="/nick-jr">
            Enter Nick Jr.
          </Link>
          <Link className="btn-nick btn-nick--ghost" to="/parents">
            Parent guidelines
          </Link>
        </div>
      </section>

      <section className="brand-rail" aria-label="Nick destinations">
        <Link to="/nick-news" className="brand-rail__card brand-rail__card--news">
          <span>Nick News</span>
          <strong>Current events for curious kids</strong>
          <p>Town halls, explainers, and a daily desk — no beige crawl.</p>
        </Link>
        <Link to="/weekenders" className="brand-rail__card brand-rail__card--week">
          <span>Nick Weekenders</span>
          <strong>Specials, slime drops, marathons</strong>
          <p>Promos and event programming for Friday-through-Sunday energy.</p>
        </Link>
        <Link to="/orbitz" className="brand-rail__card brand-rail__card--orbitz">
          <span>Nick Orbitz</span>
          <strong>Family vacations &amp; partner travel</strong>
          <p>Resorts, park weekends, and staycation race kits.</p>
        </Link>
      </section>

      <div className="portal-cols">
        <div className="portal-cols__main">
          <section className="tile-row tile-row--three">
            <Link to="/games" className="mega-tile mega-tile--games">
              <span className="mega-tile__label">Games</span>
              <strong>SpongeBob Arcade</strong>
              <p>Bubble-pop races, jellyfishing, and slime bonuses.</p>
              <span className="mega-tile__emoji" aria-hidden="true">
                🧽
              </span>
            </Link>
            <Link to="/shows" className="mega-tile mega-tile--shows">
              <span className="mega-tile__label">Shows</span>
              <strong>Live + Toons</strong>
              <p>Unfabulous, Drake &amp; Josh, and Nicktoon premieres.</p>
              <span className="mega-tile__emoji" aria-hidden="true">
                📺
              </span>
            </Link>
            <Link to="/fan" className="mega-tile mega-tile--lab">
              <span className="mega-tile__label">Web Lab</span>
              <strong>Break the UI</strong>
              <p>Stickers, polls, codes — stuff you mash, not admire.</p>
              <span className="mega-tile__emoji" aria-hidden="true">
                🧪
              </span>
            </Link>
          </section>

          <section className="lately" aria-label="Lately on Nick.com">
            <h2 className="panel-title">Lately on Nick.com</h2>
            {latelyRows.map((row) => (
              <div key={row.id} className={`lately__band lately__band--${row.tone}`}>
                <div className="lately__head">{row.label}</div>
                <div className="lately__items">
                  {row.items.map((item) => (
                    <button key={item} type="button" className="chip">
                      {item}
                    </button>
                  ))}
                </div>
                <Link className="lately__more" to={row.to}>
                  More {row.label}
                </Link>
              </div>
            ))}
          </section>

          <section className="also-on">
            <h2 className="panel-title">Also on Nick.com</h2>
            <div className="also-on__grid">
              {shopBits.map((bit) => (
                <article key={bit.id} className="also-card">
                  <h3>{bit.title}</h3>
                  <p>{bit.blurb}</p>
                  <Link className="btn-nick btn-nick--small" to="/more">
                    Check it out
                  </Link>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="portal-cols__side">
          <section className="video-box">
            <h2 className="panel-title panel-title--sm">Video</h2>
            <div
              className={`video-box__screen${playing ? ' is-playing' : ''}`}
              role="region"
              aria-label="Home video preview"
            >
              <button
                type="button"
                className="video-box__play"
                aria-label={playing ? 'Pause' : `Play ${clip.title}`}
                onClick={toggleHomeVideo}
              >
                {playing ? '❚❚' : '▶'}
              </button>
              <span>{clip.title}</span>
              <div className="video-box__bar" aria-hidden="true">
                <span style={{ width: `${progress}%` }} />
              </div>
            </div>
            <ul className="video-box__list">
              {videos.slice(0, 3).map((v) => (
                <li key={v.id}>
                  <button type="button" onClick={() => playClip(v)}>
                    <span className="thumb" aria-hidden="true" />
                    <span>
                      <strong>{v.title}</strong>
                      <small>{v.length}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <Link className="video-box__more" to="/video">
              Open full Video stage →
            </Link>
          </section>

          <section className="poll-box">
            <h2 className="panel-title panel-title--sm">Daily Poll</h2>
            <p className="poll-box__q">{poll.question}</p>
            <fieldset disabled={voted}>
              <legend className="sr-only">Choose one</legend>
              {poll.options.map((opt) => (
                <label key={opt} className="poll-box__opt">
                  <input
                    type="radio"
                    name="poll"
                    value={opt}
                    checked={vote === opt}
                    onChange={() => setVote(opt)}
                  />
                  {opt}
                </label>
              ))}
            </fieldset>
            <button
              type="button"
              className="btn-nick"
              onClick={() => setVoted(true)}
              disabled={voted}
            >
              {voted ? 'Thanks!' : 'Vote'}
            </button>
            {voted ? (
              <p className="poll-box__result">You voted: {vote}. Results refresh at midnight!</p>
            ) : null}
          </section>

          <section className="highlight-box">
            <h2 className="panel-title panel-title--sm">Nick.com Highlights</h2>
            <div className="highlight-box__card">
              <span aria-hidden="true">🏈</span>
              <div>
                <strong>Hey Arnold! Flashback</strong>
                <p>City stories, football-head wisdom, and weekend marathons.</p>
                <Link to="/shows">Watch the hub →</Link>
              </div>
            </div>
          </section>

          <NicktaneBox />

          <section className="hot-list">
            <h2 className="panel-title panel-title--sm">Hot Plays</h2>
            <ul>
              {games.slice(0, 4).map((g) => (
                <li key={g.id}>
                  <Link to="/games">
                    <span className="hot-list__dot" style={{ background: g.accent }} />
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <section className="show-marquee bleed" aria-label="Popular shows">
        {shows.slice(0, 6).map((show) => (
          <Link
            key={show.id}
            to={`/shows#${show.id}`}
            className="show-marquee__card"
            style={{ background: show.tone }}
          >
            <span className="show-marquee__art" aria-hidden="true">
              {SHOW_EMOJI_HOME[show.id] || '📺'}
            </span>
            <span>{show.tag}</span>
            <strong>{show.title}</strong>
          </Link>
        ))}
      </section>
    </div>
  )
}
