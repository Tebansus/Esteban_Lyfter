import type { JSX } from 'react'
import type { Exercise, WeeklyRoutine } from '../types.ts'
import {
  calculateCalories,
  calculateCaloriePercentage,
  getLongestExercise,
  getMostCaloricExercise,
} from '../statistics.ts'
import { getRoutineEntries } from '../routine.ts'

interface RoutineSummaryProps {
  routine: WeeklyRoutine
  totalCalories: number
}

// Comparación de mayor duración y calorías.
export function RoutineSummary({ routine, totalCalories }: RoutineSummaryProps): JSX.Element {
  const hasExercises: boolean = getRoutineEntries(routine).length > 0
  const longest: Exercise | undefined = getLongestExercise(routine)
  const mostCaloric: Exercise | undefined = getMostCaloricExercise(routine)

  return (
    <section aria-live="polite">
      <h2>Resumen comparativo</h2>
      {!hasExercises && <p>Agrega un ejercicio para ver el resumen.</p>}
      {longest !== undefined && (
        <p>
          <strong>Mayor duración:</strong> {longest.name} ({longest.durationMinutes} min,
          {' '}{calculateCaloriePercentage(longest, totalCalories)}% del total de calorías)
        </p>
      )}
      {mostCaloric !== undefined && (
        <p>
          <strong>Más calorías:</strong> {mostCaloric.name} ({calculateCalories(mostCaloric).toFixed(2)} kcal,
          {' '}{calculateCaloriePercentage(mostCaloric, totalCalories)}% del total)
        </p>
      )}
    </section>
  )
}
