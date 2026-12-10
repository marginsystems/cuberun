import { useState, useEffect, useRef } from 'react'

import cubeRunLogo from '../../textures/cuberun-logo.png'

import '../../styles/gameMenu.css'

import { useStore } from '../../state/useStore'

const loadScores = () => {
  try {
    const raw = localStorage.getItem('highscores')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length === 3) return parsed.map(n => Number(n) || 0)
    }
  } catch {}
  return [0, 0, 0]
}

const GameOverScreen = () => {
  const [shown, setShown] = useState(false)
  const [opaque, setOpaque] = useState(false)
  const [highScores, setHighscores] = useState(loadScores)
  const reportedRef = useRef(false)

  const gameOver = useStore(s => s.gameOver)
  const score = useStore(s => s.score)

  useEffect(() => {
    let t
    if (gameOver !== opaque) t = setTimeout(() => setOpaque(gameOver), 500)
    return () => clearTimeout(t)
  }, [gameOver, opaque])

  useEffect(() => {
    if (gameOver) {
      setShown(true)
    } else {
      setShown(false)
      reportedRef.current = false
    }
  }, [gameOver])

  useEffect(() => {
    if (gameOver && !reportedRef.current) {
      reportedRef.current = true
      const rounded = Math.max(0, Math.round(score))
      if (rounded > 0) {
        try {
          window.OWA?.score?.(rounded, { unit: 'pts' })
        } catch {}
      }
      setHighscores(prev => {
        const next = [...prev].map(n => Number(n) || 0)
        if (next.some(previousScore => rounded > previousScore)) {
          next.sort((a, b) => a - b)
          next[0] = rounded
          next.sort((a, b) => b - a)
          try {
            localStorage.setItem('highscores', JSON.stringify(next))
          } catch {}
          return next
        }
        return prev
      })
    }
  }, [gameOver, score])

  const handleRestart = () => {
    window.location.reload()
  }

  useEffect(() => {
    if (!shown) return
    const onKey = (e) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyR') {
        e.preventDefault()
        window.location.reload()
      }
    }
    window.addEventListener('keydown', onKey, { passive: false })
    return () => window.removeEventListener('keydown', onKey)
  }, [shown])

  const finalRounded = Math.max(0, Math.round(score))

  return shown ? (
    <div className="game__container" style={{ opacity: shown ? 1 : 0, background: opaque ? '#141622FF' : '#141622CC' }}>
      <div className="game__menu">
        <img className="game__logo-small" width="512px" src={cubeRunLogo} alt="Cuberun Logo" />
        <h1 className="game__score-gameover">GAME OVER</h1>
        <div className="game__scorecontainer">
          <div className="game__score-left">
            <h1 className="game__score-title">SCORE</h1>
            <h1 className="game__score">{finalRounded}</h1>
          </div>
          <div className="game__score-right">
            <h1 className="game__score-title">HIGH SCORES</h1>
            {highScores.map((newScore, i) => (
              <div key={`${i}-${newScore}`} className="game__score-highscore">
                <span className="game__score-number">{i + 1}</span>
                <span style={{ textDecoration: finalRounded > 0 && finalRounded === Number(newScore) ? 'underline' : 'none' }} className="game__score-score">{Number(newScore) > 0 ? newScore : '-'}</span>
              </div>
            ))}
          </div>
        </div>
        <button onClick={handleRestart} className="game__menu-button">RESTART</button>
        <span className="game__menu-musicinfo">PRESS SPACE / R TO RETRY</span>
      </div>
    </div>
  ) : null
}

export default GameOverScreen