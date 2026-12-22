import type { FormEvent, JSX } from 'react'
import type {
  DaySession,
  Exercise,
  ExerciseId,
  RestRecommendation,
  WeekDay,
  WeeklyLoad,
  WeeklyRoutine,
} from '../types.ts'
import { categoryNames, isWeekDay, weekDays } from '../options.ts'
import { calculateWeeklyLoad, getRestRecommendation } from '../statistics.ts'
import { describeCategoryDetail } from '../catalog.ts'

interface WeeklyRoutineSectionProps {
  routine: WeeklyRoutine
  catalogExercises: Exercise[]
  totalCalories: number
  dailyAverage: number
  onAddFromCatalog: (day: WeekDay, exercise: Exercise) => void
  onRemoveExercise: (day: WeekDay, exerciseId: ExerciseId) => void
  onToggleCompleted: (day: WeekDay, exerciseId: ExerciseId) => void
  onUpdateNotes: (day: WeekDay, notes: string) => void
  onUpdateRoutineDetails: (name: string, startDate: string) => void
}

// Formatea números eliminando decimales innecesarios.
function formatMetric(value: number): string {
  return String(Number(value.toFixed(2)))
}

// Constructor de rutina semanal, sesiones por día, carga semanal y recomendación.
export function WeeklyRoutineSection({
  routine,
  catalogExercises,
  totalCalories,
  dailyAverage,
  onAddFromCatalog,
  onRemoveExercise,
  onToggleCompleted,
  onUpdateNotes,
  onUpdateRoutineDetails,
}: WeeklyRoutineSectionProps): JSX.Element {
  const weeklyLoad: WeeklyLoad = calculateWeeklyLoad(routine)
  const recommendation: RestRecommendation = getRestRecommendation(routine)

  function handleRoutineDetailsSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const data: FormData = new FormData(event.currentTarget)
    const name: string = String(data.get('routineName')).trim()
    const startDate: string = String(data.get('routineStartDate')).trim()

    if (name === '' || startDate === '') {
      return
    }

    onUpdateRoutineDetails(name, startDate)
  }

  function handleAddFromCatalog(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const data: FormData = new FormData(event.currentTarget)
    const exerciseId: string = String(data.get('catalogExerciseId'))
    const rawDay: FormDataEntryValue | null = data.get('sessionDay')

    if (!isWeekDay(rawDay)) {
      return
    }

    const selectedExercise: Exercise | undefined = catalogExercises.find(
      (exercise: Exercise): boolean => exercise.id === exerciseId,
    )

    if (selectedExercise === undefined) {
      return
    }

    onAddFromCatalog(rawDay, selectedExercise)
  }

  function handleNotesSubmit(day: WeekDay, event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const data: FormData = new FormData(event.currentTarget)
    const notes: string = String(data.get('notes') ?? '')
    onUpdateNotes(day, notes)
  }

  return (
    <section>
      <h2>Rutina semanal: {routine.name}</h2>
      <p>
        <strong>Inicio:</strong> {routine.startDate}
      </p>

      <form
        key={`${routine.id}-${routine.name}-${routine.startDate}`}
        className="inline-form"
        onSubmit={handleRoutineDetailsSubmit}
      >
        <div>
          <label htmlFor="routineName">Nombre de la rutina</label>
          <input id="routineName" name="routineName" type="text" defaultValue={routine.name} required />
        </div>
        <div>
          <label htmlFor="routineStartDate">Fecha de inicio</label>
          <input
            id="routineStartDate"
            name="routineStartDate"
            type="date"
            defaultValue={routine.startDate}
            required
          />
        </div>
        <button type="submit">Actualizar rutina</button>
      </form>

      <fieldset className="catalog-picker">
        <legend>Agregar ejercicio del catálogo a la semana</legend>
        <form className="inline-form" onSubmit={handleAddFromCatalog}>
          <div>
            <label htmlFor="catalogExerciseId">Ejercicio del catálogo</label>
            <select
              id="catalogExerciseId"
              name="catalogExerciseId"
              defaultValue={catalogExercises[0]?.id ?? ''}
            >
              {catalogExercises.map((exercise: Exercise): JSX.Element => (
                <option key={exercise.id} value={exercise.id}>
                  {exercise.name} [{categoryNames[exercise.category]}] — {exercise.durationMinutes} min
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="sessionDay">Día</label>
            <select id="sessionDay" name="sessionDay" defaultValue={weekDays[0]}>
              {weekDays.map((day: WeekDay): JSX.Element => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
          </div>
          <button type="submit">Agregar a la sesión</button>
        </form>
      </fieldset>

      <div className="week-schedule">
        {weekDays.map((day: WeekDay): JSX.Element => {
          const session: DaySession | undefined = routine.sessions[day]

          if (session === undefined || session.exercises.length === 0) {
            return (
              <div className="day-card day-rest" key={day}>
                <p>
                  <strong>{day}:</strong> (descanso)
                </p>
              </div>
            )
          }

          return (
            <div className="day-card" key={day}>
              <h3>{day}</h3>
              <ul className="session-exercises">
                {session.exercises.map((exercise: Exercise): JSX.Element => (
                  <li key={exercise.id} className="session-exercise-item">
                    <label className="checkbox-label">
                      <input
                        type="checkbox"
                        checked={exercise.completed}
                        onChange={(): void => onToggleCompleted(day, exercise.id)}
                      />
                      <span>
                        {exercise.completed ? '✅' : '❌'} <strong>{exercise.name}</strong> [
                        {categoryNames[exercise.category].toLowerCase()}], {exercise.durationMinutes}{' '}
                        min | {describeCategoryDetail(exercise)}
                      </span>
                    </label>
                    <button
                      type="button"
                      className="remove-button"
                      onClick={(): void => onRemoveExercise(day, exercise.id)}
                    >
                      Quitar
                    </button>
                  </li>
                ))}
              </ul>

              {session.notes !== undefined && (
                <p className="session-note">💬 &ldquo;{session.notes}&rdquo;</p>
              )}

              <form
                key={`${day}-${session.notes ?? ''}`}
                className="note-form"
                onSubmit={(event: FormEvent<HTMLFormElement>): void => handleNotesSubmit(day, event)}
              >
                <label htmlFor={`note-${day}`} className="sr-only">
                  Nota para {day}
                </label>
                <input
                  id={`note-${day}`}
                  name="notes"
                  type="text"
                  defaultValue={session.notes ?? ''}
                  placeholder="Agregar o editar comentario del día..."
                />
                <button type="submit" className="secondary-button">
                  Guardar nota
                </button>
              </form>
            </div>
          )
        })}
      </div>

      <div className="weekly-load" aria-live="polite">
        <h3>Carga semanal</h3>
        <p>
          <strong>Total semanal:</strong> {formatMetric(totalCalories)} kcal |{' '}
          <strong>Promedio:</strong> {formatMetric(dailyAverage)} kcal ({weeklyLoad.trainingDays}{' '}
          {weeklyLoad.trainingDays === 1 ? 'día entrenado' : 'días entrenados'})
        </p>
        <p>
          <strong>Tiempo y energía:</strong> {weeklyLoad.totalMinutes} min |{' '}
          {formatMetric(weeklyLoad.totalCalories)} kcal
        </p>
        <ul className="category-counts" aria-label="Minutos por categoría">
          <li>
            <strong>Cardio:</strong> {weeklyLoad.minutesByCategory.cardio} min
          </li>
          <li>
            <strong>Fuerza:</strong> {weeklyLoad.minutesByCategory.strength} min
          </li>
          <li>
            <strong>Flexibilidad:</strong> {weeklyLoad.minutesByCategory.flexibility} min
          </li>
        </ul>
        <p className={`recommendation recommendation-${recommendation.level}`}>
          {recommendation.level === 'balanced' ? '✅' : '⚠️'} {recommendation.message}
        </p>
      </div>
    </section>
  )
}
