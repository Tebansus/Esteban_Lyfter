import type {
  CategorySummary,
  CategorySummaryCalculator,
  Exercise,
  ExerciseCategory,
  WeeklyRoutine,
} from './types.ts'
import { calculateCalories, calculatePace, formatDuration } from './statistics.ts'
import { getRoutineEntries } from './routine.ts'

// Detalles de cada tipo de ejercicio.
export function describeExercise(exercise: Exercise): string {
  const duration: string = formatDuration(exercise.durationMinutes)
  const calories: string = `${calculateCalories(exercise).toFixed(2)} kcal`

  switch (exercise.category) {
    case 'cardio': {
      const pace: number | undefined = calculatePace(exercise)
      const paceText: string = pace === undefined ? '' : ` | Ritmo: ${pace.toFixed(2)} min/km`
      return `${duration} | ${exercise.distanceKm} km${paceText} | Zona ${exercise.heartRateZone} | ${exercise.caloriesBurned} kcal quemadas`
    }
    case 'strength':
      return `${duration} | ${exercise.sets} series x ${exercise.repetitions} reps | ${exercise.weightKg} kg levantados | ${calories}`
    case 'flexibility': {
      const commentsText: string =
        exercise.comments !== undefined && exercise.comments !== ''
          ? ` | "${exercise.comments}"`
          : ''
      return `${duration} | ${exercise.poses} poses${commentsText} | ${calories}`
    }
  }
}

// Resumen corto de la información específica de cada categoría.
export function describeCategoryDetail(exercise: Exercise): string {
  switch (exercise.category) {
    case 'cardio':
      return `${exercise.caloriesBurned} kcal quemadas`
    case 'strength':
      return `${exercise.weightKg} kg levantados`
    case 'flexibility':
      return exercise.comments !== undefined && exercise.comments !== ''
        ? `"${exercise.comments}"`
        : `${exercise.poses} poses`
  }
}

// Agrupa los ejercicios y suma sus totales.
export const getCategorySummary: CategorySummaryCalculator = (
  routine: WeeklyRoutine,
  category: ExerciseCategory,
): CategorySummary => {
  const summary: CategorySummary = { entries: [], totalMinutes: 0, totalCalories: 0 }

  for (const entry of getRoutineEntries(routine)) {
    if (entry.exercise.category === category) {
      summary.entries.push(entry)
      summary.totalMinutes += entry.exercise.durationMinutes
      summary.totalCalories += calculateCalories(entry.exercise)
    }
  }

  return summary
}
