import type { JSX } from 'react'
import type { CategorySummary, ExerciseCategory, RoutineEntry, WeeklyRoutine } from '../types.ts'
import { calculateCaloriePercentage } from '../statistics.ts'
import { describeExercise, getCategorySummary } from '../catalog.ts'
import { getRoutineEntries } from '../routine.ts'
import { categories, categoryNames } from '../options.ts'

interface ExerciseCatalogProps {
  routine: WeeklyRoutine
  totalCalories: number
  dailyAverage: number
}

interface CategoryGroup {
  category: ExerciseCategory
  summary: CategorySummary
}

// Catálogo agrupado por categoría y contador resumen.
export function ExerciseCatalog({
  routine,
  totalCalories,
  dailyAverage,
}: ExerciseCatalogProps): JSX.Element {
  const entries: RoutineEntry[] = getRoutineEntries(routine)
  const hasExercises: boolean = entries.length > 0
  const groups: CategoryGroup[] = categories.map(
    (exerciseCategory: ExerciseCategory): CategoryGroup => ({
      category: exerciseCategory,
      summary: getCategorySummary(routine, exerciseCategory),
    }),
  )

  return (
    <section>
      <h2>Resumen por categoría</h2>
      <p>{routine.name}</p>

      <ul className="category-counts" aria-label="Ejercicios por categoría">
        {groups.map(({ category, summary }: CategoryGroup): JSX.Element => (
          <li key={category}>
            <strong>{categoryNames[category]}:</strong> {summary.entries.length}
          </li>
        ))}
      </ul>

      {!hasExercises && <p>Todavía no hay ejercicios registrados.</p>}

      {groups.map(({ category, summary }: CategoryGroup): JSX.Element => (
        <div className="category-group" key={category}>
          <h3>{categoryNames[category]}</h3>
          <p>
            {summary.entries.length} {summary.entries.length === 1 ? 'ejercicio' : 'ejercicios'}
            {' | '}{summary.totalMinutes} min | {summary.totalCalories.toFixed(2)} kcal
          </p>
          {summary.entries.length === 0 && <p>No hay ejercicios de esta categoría.</p>}
          <ul className="exercise-list">
            {summary.entries.map((entry: RoutineEntry): JSX.Element => (
              <li key={entry.exercise.id}>
                <strong>{entry.exercise.name}</strong> — {entry.day} (
                {entry.exercise.completed ? 'Completado' : 'Pendiente'})
                <p>
                  {describeExercise(entry.exercise)}
                  {' | '}{calculateCaloriePercentage(entry.exercise, totalCalories)}% del total
                </p>
              </li>
            ))}
          </ul>
        </div>
      ))}

      <p><strong>Total de ejercicios:</strong> {entries.length}</p>
      <p><strong>Total:</strong> {totalCalories.toFixed(2)} kcal</p>
      <p><strong>Promedio por día entrenado:</strong> {dailyAverage.toFixed(2)} kcal</p>
    </section>
  )
}
