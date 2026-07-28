import { useEffect, useMemo, useRef, useState } from 'react'
import './style.css'

const HER_NAME = 'Sarmi'

const LETTER_TEXT = `Hey ${HER_NAME},

I made you a little website because a text felt too small
for what I wanted to say.

I don't have a big reason for today — I just wanted you
to know I've been thinking about you more than usual,
and that made me smile more than I expected.

There's a bit more below. Keep going?`

const REASONS = [
  { emoji: '😂', text: 'You make ordinary days feel funny' },
  { emoji: '🫂', text: "You're the calm in my chaos" },
  { emoji: '🍜', text: 'Best food-taster in every restaurant' },
  { emoji: '📞', text: 'Talking to you never gets old' },
  { emoji: '🌧️', text: 'You make bad days smaller' },
  { emoji: '✨', text: 'Just... you' },
]

const QUIZ = [
  {
    q: 'Where do you want to go on our next date?',
    options: [
      { label: 'Somewhere with good food', reaction: "Say less, I'm already hungry.", meterValue: 33 },
      { label: 'Somewhere quiet, just us', reaction: 'That sounds perfect actually.', meterValue: 33 },
      { label: 'Surprise me', reaction: 'Okay... I like a challenge.', meterValue: 33 },
    ],
  },
  {
    q: 'Pick a vibe for tonight:',
    options: [
      { label: 'Movie + snacks', reaction: 'Blanket and popcorn, locked in.', meterValue: 33 },
      { label: 'Long walk & talk', reaction: 'My favorite kind of night.', meterValue: 33 },
      { label: 'Do nothing, just be near me', reaction: 'Honestly the best option.', meterValue: 33 },
    ],
  },
]

const MESSAGES = [
  'Come on, you know the answer 🥹',
  'Wow, feisty today 😼',
  'The cat is judging you.',
  'Nice try, no is not an option.',
  "Okay you're just doing this for fun now.",
]

function App() {
  const [screen, setScreen] = useState('envelope')
  const [envelopeOpen, setEnvelopeOpen] = useState(false)
  const [typedText, setTypedText] = useState('')
  const [showNextButton, setShowNextButton] = useState(false)
  const [flippedCards, setFlippedCards] = useState([])
  const [selectedAnswers, setSelectedAnswers] = useState({})
  const [meterTotal, setMeterTotal] = useState(0)
  const [finalTitle, setFinalTitle] = useState('One last question...\nWill you be mine?')
  const [finalMsg, setFinalMsg] = useState('')
  const [yesScale, setYesScale] = useState(1)
  const [noButtonVisible, setNoButtonVisible] = useState(true)
  const [noButtonStyle, setNoButtonStyle] = useState({ left: 0, top: 0 })
  const [soundOn, setSoundOn] = useState(false)
  const [reactionText, setReactionText] = useState({})
  const [noClicked, setNoClicked] = useState(false)
  const [yesClicked, setYesClicked] = useState(false)

  const trailCanvasRef = useRef(null)
  const catCanvasRef = useRef(null)
  const rowRef = useRef(null)
  const noButtonRef = useRef(null)
  const audioRef = useRef(null)
  const particlesRef = useRef([])
  const typeStartedRef = useRef(false)

  const chime = (freq = 660) => {
    if (!soundOn) return
    if (!audioRef.current) {
      audioRef.current = new (window.AudioContext || window.webkitAudioContext)()
    }
    const audio = audioRef.current
    if (audio.state === 'suspended') {
      audio.resume()
    }
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, audio.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.08, audio.currentTime + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.4)
    osc.connect(gain).connect(audio.destination)
    osc.start()
    osc.stop(audio.currentTime + 0.4)
  }

  useEffect(() => {
    const canvas = trailCanvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const resizeTrail = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resizeTrail()
    window.addEventListener('resize', resizeTrail)

    const addParticle = (x, y) => {
      particlesRef.current.push({
        x,
        y,
        vy: -0.6 - Math.random() * 0.6,
        vx: (Math.random() - 0.5) * 0.6,
        life: 1,
        size: 8 + Math.random() * 6,
      })
    }

    const onPointerMove = (event) => {
      if (Math.random() > 0.6) {
        addParticle(event.clientX, event.clientY)
      }
    }

    window.addEventListener('pointermove', onPointerMove)

    let frame = 0
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particlesRef.current.forEach((p) => {
        p.x += p.vx
        p.y += p.vy
        p.life -= 0.02
        ctx.globalAlpha = Math.max(p.life, 0)
        ctx.fillStyle = '#e23b4e'
        ctx.font = `${p.size}px serif`
        ctx.fillText('♥', p.x, p.y)
      })
      particlesRef.current = particlesRef.current.filter((p) => p.life > 0)
      frame = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resizeTrail)
      window.removeEventListener('pointermove', onPointerMove)
    }
  }, [])

  useEffect(() => {
    if (screen !== 'letter' || typeStartedRef.current) return

    typeStartedRef.current = true
    let i = 0
    const speed = 22

    const step = () => {
      if (i <= LETTER_TEXT.length) {
        setTypedText(LETTER_TEXT.slice(0, i))
        i += 1
        setTimeout(step, speed)
      } else {
        setShowNextButton(true)
      }
    }

    step()
  }, [screen])

  useEffect(() => {
    if (screen !== 'final') return
    // Removed pixel cat canvas drawing - now using image elements
  }, [screen])

  useEffect(() => {
    const interval = window.setInterval(() => {
      const heart = document.createElement('div')
      heart.className = 'bg-heart'
      heart.textContent = Math.random() > 0.5 ? '♥' : '♡'
      heart.style.left = `${Math.random() * 100}vw`
      heart.style.fontSize = `${14 + Math.random() * 18}px`
      heart.style.animationDuration = `${6 + Math.random() * 6}s`
      document.body.appendChild(heart)
      window.setTimeout(() => heart.remove(), 13000)
    }, 700)

    return () => window.clearInterval(interval)
  }, [])

  const openEnvelope = () => {
    if (envelopeOpen) return
    setEnvelopeOpen(true)
    chime(700)
    window.setTimeout(() => {
      setScreen('letter')
    }, 900)
  }

  const goToReasons = () => {
    chime(700)
    setScreen('reasons')
    setFlippedCards(Array(REASONS.length).fill(false))
  }

  const goToQuiz = () => {
    chime(700)
    setScreen('quiz')
  }

  const toggleCard = (index) => {
    setFlippedCards((current) => {
      const next = [...current]
      next[index] = !next[index]
      return next
    })
    chime(500)
  }

  const handleQuizAnswer = (questionIndex, optionIndex) => {
    const existing = selectedAnswers[questionIndex]
    if (existing !== undefined) return

    const selectedOption = QUIZ[questionIndex].options[optionIndex]
    const nextAnswers = { ...selectedAnswers, [questionIndex]: optionIndex }
    setSelectedAnswers(nextAnswers)
    setReactionText((current) => ({ ...current, [questionIndex]: selectedOption.reaction }))

    const nextMeter = Math.min(meterTotal + selectedOption.meterValue, 100)
    setMeterTotal(nextMeter)
    chime(750)

    if (Object.keys(nextAnswers).length === QUIZ.length) {
      window.setTimeout(() => {
        setScreen('final')
      }, 1200)
    }
  }

  const dodgeNoButton = () => {
    if (!rowRef.current || !noButtonRef.current) return
    setNoClicked(true)
    const rowRect = rowRef.current.getBoundingClientRect()
    const btnRect = noButtonRef.current.getBoundingClientRect()
    const maxLeft = rowRect.width - btnRect.width - 4
    const newLeft = Math.random() * Math.max(maxLeft, 40)
    const newTop = -18 + Math.random() * 20
    setNoButtonStyle({ left: newLeft, top: newTop })
    setYesScale((current) => Math.min(current + 0.12, 2.2))
    setFinalMsg(MESSAGES[(finalMsg ? MESSAGES.indexOf(finalMsg) : 0) % MESSAGES.length])
    chime(400)
  }

  const handleYesClick = () => {
    setYesClicked(true)
    setFinalTitle('Yippeeee! ♡ Forever and ever.')
    setFinalMsg('Best answer I could\'ve asked for.')
    setNoButtonVisible(false)
    setYesScale(1.3)
    chime(1000)

    for (let i = 0; i < 40; i += 1) {
      window.setTimeout(() => {
        const heart = document.createElement('div')
        heart.className = 'rain-heart'
        heart.textContent = Math.random() > 0.5 ? '♥' : '♡'
        heart.style.left = `${Math.random() * 100}vw`
        heart.style.animationDuration = `${2 + Math.random() * 2}s`
        heart.style.fontSize = `${14 + Math.random() * 16}px`
        document.body.appendChild(heart)
        window.setTimeout(() => heart.remove(), 4000)
      }, i * 60)
    }

    for (let i = 0; i < 50; i += 1) {
      const colors = ['#e23b4e', '#e8b74f', '#d97b73', '#fbe4e8', '#81c995']
      window.setTimeout(() => {
        const confetti = document.createElement('div')
        confetti.className = 'confetti'
        confetti.style.left = `${Math.random() * 100}vw`
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)]
        confetti.style.animationDuration = `${2 + Math.random() * 2}s`
        document.body.appendChild(confetti)
        window.setTimeout(() => confetti.remove(), 4200)
      }, i * 40)
    }
  }

  const buttonStyle = useMemo(
    () => ({
      left: noButtonStyle.left,
      top: noButtonStyle.top,
      transform: `scale(${yesScale})`,
    }),
    [noButtonStyle.left, noButtonStyle.top, yesScale],
  )

  return (
    <>
      <canvas id="trail" ref={trailCanvasRef} />
      <button
        id="soundToggle"
        title="toggle sound"
        onClick={() => {
          setSoundOn((current) => {
            const next = !current
            if (next) {
              chime(880)
            }
            return next
          })
        }}
      >
        {soundOn ? '🔊' : '🔈'}
      </button>

      <section className={`screen ${screen === 'envelope' ? 'active' : ''}`} id="screen-envelope">
        <div className={`envelope ${envelopeOpen ? 'open' : ''}`} onClick={openEnvelope}>
          <div className="envelope-back" />
          <div className="envelope-letter">
            <p>A little something<br />for you...</p>
          </div>
          <div className="envelope-flap" />
        </div>
        <p className="hint">tap the envelope</p>
      </section>

      <section className={`screen ${screen === 'letter' ? 'active' : ''}`} id="screen-letter">
        <div className="card letter-card">
          <p className="type-text">{typedText}</p>
          <button className={`next-btn ${showNextButton ? '' : 'hidden'}`} type="button" onClick={goToReasons}>
            keep going ♡
          </button>
        </div>
      </section>

      <section className={`screen ${screen === 'reasons' ? 'active' : ''}`} id="screen-reasons">
        <div className="card wide-card">
          <h2>a few reasons, out of many</h2>
          <p className="subtle">tap each card</p>
          <div className="reasons-grid">
            {REASONS.map((reason, index) => (
              <div key={`${reason.emoji}-${reason.text}`} className={`flip-card ${flippedCards[index] ? 'flipped' : ''}`} onClick={() => toggleCard(index)}>
                <div className="flip-inner">
                  <div className="flip-front">{reason.emoji}</div>
                  <div className="flip-back">{reason.text}</div>
                </div>
              </div>
            ))}
          </div>
          <button className="next-btn" type="button" onClick={goToQuiz}>
            one more thing ♡
          </button>
        </div>
      </section>

      <section className={`screen ${screen === 'quiz' ? 'active' : ''}`} id="screen-quiz">
        <div className="card wide-card">
          <h2 id="quizTitle">quick quiz</h2>
          <div className="meter-wrap">
            <div className="meter-bar">
              <div className="meter-fill" style={{ width: `${meterTotal}%` }} />
            </div>
            <span className="meter-label">{meterTotal}%</span>
          </div>
          <div>
            {QUIZ.map((item, questionIndex) => (
              <div key={item.q} className="quiz-q">
                <p>{item.q}</p>
                <div className="quiz-options">
                  {item.options.map((option, optionIndex) => (
                    <button
                      key={option.label}
                      type="button"
                      className={selectedAnswers[questionIndex] === optionIndex ? 'picked' : ''}
                      onClick={() => handleQuizAnswer(questionIndex, optionIndex)}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                <div className="quiz-reaction">{reactionText[questionIndex] || ''}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={`screen ${screen === 'final' ? 'active' : ''}`} id="screen-final">
        <div className="window">
          <header className="titlebar">
            <span>♥ LOVE</span>
            <span className="dots">
              <span className="r" />
              <span className="y" />
              <span className="g" />
            </span>
          </header>
          <div className="ribbon">♥ · ♥ · ♥</div>
          <div className="body">
            <h1>{finalTitle}</h1>
            {yesClicked ? (
              <img src="/cat-happy.jpg" alt="happy cat" style={{ width: '170px', height: '170px', margin: '6px auto 22px', display: 'block', filter: 'drop-shadow(0 6px 8px rgba(0,0,0,.15))' }} />
            ) : noClicked ? (
              <img src="/cat-grumpy.jpg" alt="grumpy cat" style={{ width: '170px', height: '170px', margin: '6px auto 22px', display: 'block', filter: 'drop-shadow(0 6px 8px rgba(0,0,0,.15))' }} />
            ) : (
              <img src="/cat-default.jpg" alt="default cat" style={{ width: '170px', height: '170px', margin: '6px auto 22px', display: 'block', filter: 'drop-shadow(0 6px 8px rgba(0,0,0,.15))' }} />
            )}
            <div className="btn-row" ref={rowRef}>
              <button id="yesBtn" type="button" onClick={handleYesClick} style={{ transform: `scale(${yesScale})` }}>
                YES
              </button>
              <button
                id="noBtn"
                type="button"
                onClick={(event) => {
                  event.preventDefault()
                  dodgeNoButton()
                }}
                onMouseEnter={dodgeNoButton}
                onTouchStart={(event) => {
                  event.preventDefault()
                  dodgeNoButton()
                }}
                ref={noButtonRef}
                style={noButtonVisible ? { left: noButtonStyle.left, top: noButtonStyle.top } : { display: 'none' }}
              >
                NO
              </button>
            </div>
            <div className="msg">{finalMsg}</div>
          </div>
        </div>
      </section>
    </>
  )
}

export default App
