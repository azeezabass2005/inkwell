import { useEffect } from 'react'
import { loadProgress } from '../lib/storage.js'

export default function CourseView({ course, onBack, onStartLesson }) {
  const progress = loadProgress(course.id)

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onBack()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onBack])

  return (
    <div className="page course-page">
      <nav className="crumbs">
        <button className="btn btn-ghost" onClick={onBack}>
          ← All courses
        </button>
      </nav>

      <header className="course-header">
        {course.code && <span className="course-code">{course.code}</span>}
        <h1>{course.title}</h1>
        {course.description && <p className="tagline">{course.description}</p>}
      </header>

      <ol className="lesson-list">
        {course.lessons.map((lesson, i) => {
          const best = progress[i]
          return (
            <li key={i}>
              <button className="lesson-row" onClick={() => onStartLesson(i)}>
                <span className="lesson-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="lesson-body">
                  <span className="lesson-title">{lesson.title}</span>
                  <span className="lesson-sub">
                    {lesson.drills.length} {lesson.drills.length === 1 ? 'drill' : 'drills'}
                  </span>
                </span>
                {best ? (
                  <span className="lesson-best">
                    <span className="stat-chip">{Math.round(best.bestWpm)} wpm</span>
                    <span className="stat-chip">{Math.round(best.bestAccuracy)}% acc</span>
                  </span>
                ) : (
                  <span className="lesson-best">
                    <span className="stat-chip stat-chip-empty">not practiced</span>
                  </span>
                )}
                <span className="lesson-go" aria-hidden="true">
                  Start →
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
