import { useEffect, useMemo, useRef, useState } from 'react'
import { recordLessonResult } from '../lib/storage.js'

function gradeFor(accuracy, wpm) {
  if (accuracy >= 97 && wpm >= 40) return 'A+'
  if (accuracy >= 95) return 'A'
  if (accuracy >= 90) return 'B'
  if (accuracy >= 85) return 'C'
  return 'D'
}

export default function Drill({ course, lessonIndex, onExit, onNextLesson }) {
  const lesson = course.lessons[lessonIndex]
  const [drillIndex, setDrillIndex] = useState(0)
  const [phase, setPhase] = useState('typing') // typing | note | results
  const [typed, setTyped] = useState('')
  const [liveWpm, setLiveWpm] = useState(0)

  // Per-drill counters live in refs: they change on every keystroke and
  // only need to trigger a render through `typed`.
  const startRef = useRef(null)
  const keystrokesRef = useRef(0)
  const errorsRef = useRef(0)
  // Accumulated across the lesson.
  const totalsRef = useRef({ chars: 0, millis: 0, keystrokes: 0, errors: 0 })
  const [lessonResult, setLessonResult] = useState(null)
  const [drillStats, setDrillStats] = useState(null)

  const drill = lesson.drills[drillIndex]
  const text = drill.text

  const words = useMemo(() => text.split(/(?<= )/), [text])

  function resetDrill() {
    setTyped('')
    startRef.current = null
    keystrokesRef.current = 0
    errorsRef.current = 0
    setLiveWpm(0)
    setDrillStats(null)
    setPhase('typing')
  }

  function restartLesson() {
    totalsRef.current = { chars: 0, millis: 0, keystrokes: 0, errors: 0 }
    setLessonResult(null)
    setDrillIndex(0)
    resetDrill()
  }

  function finishDrill() {
    const millis = Math.max(1, performance.now() - startRef.current)
    const totals = totalsRef.current
    totals.chars += text.length
    totals.millis += millis
    totals.keystrokes += keystrokesRef.current
    totals.errors += errorsRef.current
    const wpm = text.length / 5 / (millis / 60000)
    const accuracy = 100 * (1 - errorsRef.current / Math.max(1, keystrokesRef.current))
    setDrillStats({ wpm, accuracy })
    setPhase('note')
  }

  function finishLesson() {
    const totals = totalsRef.current
    const wpm = totals.chars / 5 / (totals.millis / 60000)
    const accuracy = 100 * (1 - totals.errors / Math.max(1, totals.keystrokes))
    const result = { wpm, accuracy, errors: totals.errors, grade: gradeFor(accuracy, wpm) }
    recordLessonResult(course.id, lessonIndex, result)
    setLessonResult(result)
    setPhase('results')
  }

  function advance() {
    if (drillIndex + 1 < lesson.drills.length) {
      setDrillIndex(drillIndex + 1)
      resetDrill()
    } else {
      finishLesson()
    }
  }

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') {
        onExit()
        return
      }
      if (phase === 'note') {
        if (e.key === 'Enter') {
          e.preventDefault()
          advance()
        }
        return
      }
      if (phase === 'results') {
        if (e.key === 'Enter' && onNextLesson) onNextLesson()
        if (e.key.toLowerCase() === 'r') restartLesson()
        return
      }
      // typing phase
      if (e.ctrlKey || e.metaKey || e.altKey) {
        if (e.key === 'Backspace') {
          // Ctrl+Backspace: delete the last word.
          e.preventDefault()
          setTyped(typed.replace(/\S+\s*$/, ''))
        }
        return
      }
      if (e.key === 'Backspace') {
        e.preventDefault()
        setTyped(typed.slice(0, -1))
        return
      }
      if (e.key.length !== 1) return
      e.preventDefault()
      if (typed.length >= text.length) return
      if (startRef.current === null) startRef.current = performance.now()
      keystrokesRef.current += 1
      if (e.key !== text[typed.length]) errorsRef.current += 1
      setTyped(typed + e.key)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Complete the drill when the text is fully and correctly typed.
  useEffect(() => {
    if (phase === 'typing' && typed === text) finishDrill()
  }, [typed, phase, text])

  // Live WPM ticker. The interval must survive keystroke re-renders, so it
  // depends only on phase/drill and reads the typed text through a ref.
  const typedRef = useRef(typed)
  typedRef.current = typed
  useEffect(() => {
    if (phase !== 'typing') return
    const id = setInterval(() => {
      if (startRef.current === null) return
      const minutes = (performance.now() - startRef.current) / 60000
      let correct = 0
      const t = typedRef.current
      for (let i = 0; i < t.length; i++) if (t[i] === text[i]) correct++
      setLiveWpm(minutes > 0 ? correct / 5 / minutes : 0)
    }, 500)
    return () => clearInterval(id)
  }, [phase, text])

  const liveAccuracy =
    keystrokesRef.current > 0
      ? 100 * (1 - errorsRef.current / keystrokesRef.current)
      : 100

  if (phase === 'results' && lessonResult) {
    return (
      <div className="page drill-page">
        <DrillHeader course={course} lesson={lesson} onExit={onExit} />
        <div className="results-sheet">
          <div className={`grade-stamp grade-${lessonResult.grade[0].toLowerCase()}`}>
            {lessonResult.grade}
          </div>
          <h2>Lesson complete</h2>
          <div className="results-stats">
            <div className="result-stat">
              <span className="result-value">{Math.round(lessonResult.wpm)}</span>
              <span className="result-label">words per minute</span>
            </div>
            <div className="result-stat">
              <span className="result-value">{Math.floor(lessonResult.accuracy)}%</span>
              <span className="result-label">accuracy</span>
            </div>
            <div className="result-stat">
              <span className="result-value">{lessonResult.errors}</span>
              <span className="result-label">{lessonResult.errors === 1 ? 'slip' : 'slips'}</span>
            </div>
          </div>
          <div className="results-actions">
            <button className="btn" onClick={restartLesson}>
              Practice again <kbd>R</kbd>
            </button>
            {onNextLesson && (
              <button className="btn btn-primary" onClick={onNextLesson}>
                Next lesson <kbd>Enter</kbd>
              </button>
            )}
            <button className="btn btn-ghost" onClick={onExit}>
              Back to lessons <kbd>Esc</kbd>
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page drill-page">
      <DrillHeader course={course} lesson={lesson} onExit={onExit}>
        <span className="live-stat">
          <strong>{Math.round(liveWpm)}</strong> wpm
        </span>
        <span className="live-stat">
          <strong>{Math.floor(liveAccuracy)}</strong>% acc
        </span>
      </DrillHeader>

      <div className="drill-progress" aria-label={`Drill ${drillIndex + 1} of ${lesson.drills.length}`}>
        {lesson.drills.map((_, i) => (
          <span
            key={i}
            className={`dot ${i < drillIndex ? 'done' : ''} ${i === drillIndex ? 'now' : ''}`}
          />
        ))}
        <span className="drill-count">
          {drillIndex + 1} / {lesson.drills.length}
        </span>
      </div>

      <div className={`sheet ${phase === 'note' ? 'sheet-done' : ''}`}>
        <p className="typing-line" aria-label="Text to type">
          {words.map((word, wi) => {
            const offset = words.slice(0, wi).reduce((n, w) => n + w.length, 0)
            return (
              <span className="word" key={wi}>
                {word.split('').map((char, ci) => {
                  const i = offset + ci
                  let cls = 'pending'
                  if (i < typed.length) cls = typed[i] === char ? 'ok' : 'bad'
                  const caret = phase === 'typing' && i === typed.length ? ' caret' : ''
                  const caretEnd =
                    phase === 'typing' && typed.length === text.length && i === text.length - 1
                      ? ' caret-end'
                      : ''
                  return (
                    <span key={ci} className={`ch ${cls}${caret}${caretEnd}`}>
                      {char}
                    </span>
                  )
                })}
              </span>
            )
          })}
        </p>

        {phase === 'typing' && typed.length === 0 && (
          <p className="sheet-hint">Start typing — the timer begins on your first key.</p>
        )}

        {phase === 'note' && (
          <div className="margin-note">
            {drill.note ? (
              <p className="note-text">{drill.note}</p>
            ) : (
              <p className="note-text note-plain">Read it back once, then move on.</p>
            )}
            <div className="note-footer">
              {drillStats && (
                <span className="note-stats">
                  {Math.round(drillStats.wpm)} wpm · {Math.floor(drillStats.accuracy)}% accuracy
                </span>
              )}
              <button className="btn btn-primary" onClick={advance}>
                {drillIndex + 1 < lesson.drills.length ? 'Next drill' : 'Finish lesson'} <kbd>Enter</kbd>
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="drill-help">
        <kbd>Esc</kbd> back · <kbd>Ctrl</kbd>+<kbd>Backspace</kbd> delete word · mistakes must be corrected before the drill completes
      </p>
    </div>
  )
}

function DrillHeader({ course, lesson, onExit, children }) {
  return (
    <header className="drill-header">
      <button className="btn btn-ghost" onClick={onExit}>
        ← {course.title}
      </button>
      <span className="drill-lesson-title">{lesson.title}</span>
      <span className="drill-live">{children}</span>
    </header>
  )
}
