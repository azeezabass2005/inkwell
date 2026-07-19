import { useState } from 'react'
import { loadCourses } from './lib/storage.js'
import Home from './components/Home.jsx'
import CourseView from './components/CourseView.jsx'
import Drill from './components/Drill.jsx'

export default function App() {
  const [courses, setCourses] = useState(loadCourses)
  const [route, setRoute] = useState({ view: 'home' })

  const course = route.courseId ? courses.find((c) => c.id === route.courseId) : null

  if (route.view === 'course' && course) {
    return (
      <CourseView
        course={course}
        onBack={() => setRoute({ view: 'home' })}
        onStartLesson={(lessonIndex) =>
          setRoute({ view: 'lesson', courseId: course.id, lessonIndex })
        }
      />
    )
  }

  if (route.view === 'lesson' && course) {
    return (
      <Drill
        key={`${course.id}-${route.lessonIndex}`}
        course={course}
        lessonIndex={route.lessonIndex}
        onExit={() => setRoute({ view: 'course', courseId: course.id })}
        onNextLesson={
          route.lessonIndex + 1 < course.lessons.length
            ? () =>
                setRoute({
                  view: 'lesson',
                  courseId: course.id,
                  lessonIndex: route.lessonIndex + 1,
                })
            : null
        }
      />
    )
  }

  return (
    <Home
      courses={courses}
      setCourses={setCourses}
      onOpenCourse={(courseId) => setRoute({ view: 'course', courseId })}
    />
  )
}
