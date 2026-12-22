import type {
  DaySession,
  Exercise,
  ExerciseCompletionToggler,
  ExerciseId,
  Instructor,
  InstructorUserAdder,
  InstructorUserUpdater,
  RoutineDetailsUpdater,
  RoutineEntriesExtractor,
  RoutineEntry,
  SessionExerciseAdder,
  SessionExerciseRemover,
  SessionNotesUpdater,
  User,
  WeekDay,
  WeeklyRoutine,
  WeeklySessions,
} from './types.ts'
import { weekDays } from './options.ts'

// Extrae todos los ejercicios de una rutina en orden de días.
export const getRoutineEntries: RoutineEntriesExtractor = (
  routine: WeeklyRoutine,
): RoutineEntry[] => {
  const entries: RoutineEntry[] = []

  for (const day of weekDays) {
    const session: DaySession | undefined = routine.sessions[day]

    if (session !== undefined) {
      for (const exercise of session.exercises) {
        entries.push({ day, exercise })
      }
    }
  }

  return entries
}

// Crea una copia del ejercicio con nuevo id para asignarlo a una sesión.
export function cloneExerciseForSession(exercise: Exercise): Exercise {
  return {
    ...exercise,
    id: crypto.randomUUID(),
    completed: false,
  }
}

// Agrega un ejercicio a la sesión de un día sin mutar la rutina original.
export const addExerciseToSession: SessionExerciseAdder = (
  routine: WeeklyRoutine,
  day: WeekDay,
  exercise: Exercise,
): WeeklyRoutine => {
  const existingSession: DaySession | undefined = routine.sessions[day]
  const updatedSession: DaySession =
    existingSession === undefined
      ? {
          day,
          exercises: [{ ...exercise }],
        }
      : {
          ...existingSession,
          exercises: [...existingSession.exercises, { ...exercise }],
        }

  return {
    ...routine,
    sessions: {
      ...routine.sessions,
      [day]: updatedSession,
    },
  }
}

// Quita un ejercicio de una sesión sin mutar la rutina original.
export const removeExerciseFromSession: SessionExerciseRemover = (
  routine: WeeklyRoutine,
  day: WeekDay,
  exerciseId: ExerciseId,
): WeeklyRoutine => {
  const existingSession: DaySession | undefined = routine.sessions[day]

  if (existingSession === undefined) {
    return routine
  }

  const remainingExercises: Exercise[] = existingSession.exercises.filter(
    (exercise: Exercise): boolean => exercise.id !== exerciseId,
  )

  if (remainingExercises.length === 0) {
    const nextSessions: WeeklySessions = {}

    for (const weekDay of weekDays) {
      if (weekDay !== day && routine.sessions[weekDay] !== undefined) {
        nextSessions[weekDay] = routine.sessions[weekDay]
      }
    }

    return {
      ...routine,
      sessions: nextSessions,
    }
  }

  return {
    ...routine,
    sessions: {
      ...routine.sessions,
      [day]: {
        ...existingSession,
        exercises: remainingExercises,
      },
    },
  }
}

// Cambia el estado completado de un ejercicio sin mutar la rutina original.
export const toggleExerciseCompleted: ExerciseCompletionToggler = (
  routine: WeeklyRoutine,
  day: WeekDay,
  exerciseId: ExerciseId,
): WeeklyRoutine => {
  const existingSession: DaySession | undefined = routine.sessions[day]

  if (existingSession === undefined) {
    return routine
  }

  const updatedExercises: Exercise[] = existingSession.exercises.map(
    (exercise: Exercise): Exercise =>
      exercise.id === exerciseId ? { ...exercise, completed: !exercise.completed } : exercise,
  )

  return {
    ...routine,
    sessions: {
      ...routine.sessions,
      [day]: {
        ...existingSession,
        exercises: updatedExercises,
      },
    },
  }
}

// Actualiza o limpia la nota de una sesión sin mutar la rutina original.
export const updateSessionNotes: SessionNotesUpdater = (
  routine: WeeklyRoutine,
  day: WeekDay,
  notes: string,
): WeeklyRoutine => {
  const existingSession: DaySession | undefined = routine.sessions[day]

  if (existingSession === undefined) {
    return routine
  }

  const trimmedNotes: string = notes.trim()
  const updatedSession: DaySession =
    trimmedNotes === ''
      ? { day: existingSession.day, exercises: [...existingSession.exercises] }
      : { ...existingSession, notes: trimmedNotes }

  return {
    ...routine,
    sessions: {
      ...routine.sessions,
      [day]: updatedSession,
    },
  }
}

// Actualiza el nombre y la fecha de inicio de la rutina sin mutar la original.
export const updateRoutineDetails: RoutineDetailsUpdater = (
  routine: WeeklyRoutine,
  name: string,
  startDate: string,
): WeeklyRoutine => ({
  ...routine,
  name,
  startDate,
})

// Reemplaza un usuario supervisado del instructor retornando una copia nueva.
export const updateInstructorUser: InstructorUserUpdater = (
  instructor: Instructor,
  updatedUser: User,
): Instructor => ({
  ...instructor,
  assignedUsers: instructor.assignedUsers.map((assignedUser: User): User =>
    assignedUser.id === updatedUser.id ? updatedUser : assignedUser,
  ),
})

// Agrega un nuevo usuario supervisado al instructor retornando una copia nueva.
export const addInstructorUser: InstructorUserAdder = (
  instructor: Instructor,
  newUser: User,
): Instructor => ({
  ...instructor,
  assignedUsers: [...instructor.assignedUsers, newUser],
})
