import type {
  CaloriePercentageCalculator,
  CardioExercise,
  CardioPaceCalculator,
  CategoryMinutes,
  DaySession,
  DurationFormatter,
  Exercise,
  ExerciseCaloriesCalculator,
  RestRecommendation,
  RestRecommendationCalculator,
  RoutineExerciseFinder,
  RoutineMetricCalculator,
  WeeklyLoad,
  WeeklyLoadCalculator,
  WeeklyRoutine,
} from './types.ts'
import { weekDays } from './options.ts'
import { getRoutineEntries } from './routine.ts'

// Calorías de un ejercicio.
export const calculateCalories: ExerciseCaloriesCalculator = (exercise: Exercise): number => {
  if (exercise.category === 'cardio') {
    return exercise.caloriesBurned
  }

  return exercise.durationMinutes * exercise.caloriesPerMinute
}

// Ritmo en minutos por kilómetro.
export const calculatePace: CardioPaceCalculator = (
  exercise: CardioExercise,
): number | undefined => {
  if (exercise.distanceKm <= 0) {
    return undefined
  }

  return Number((exercise.durationMinutes / exercise.distanceKm).toFixed(2))
}

// Calorías de toda la rutina.
export const calculateTotalCalories: RoutineMetricCalculator = (
  routine: WeeklyRoutine,
): number => {
  let total: number = 0

  for (const entry of getRoutineEntries(routine)) {
    total += calculateCalories(entry.exercise)
  }

  return total
}

// Promedio de los días con ejercicio.
export const calculateDailyAverage: RoutineMetricCalculator = (
  routine: WeeklyRoutine,
): number => {
  const load: WeeklyLoad = calculateWeeklyLoad(routine)

  if (load.trainingDays === 0) {
    return 0
  }

  return load.totalCalories / load.trainingDays
}

// Duración con horas y minutos.
export const formatDuration: DurationFormatter = (minutes: number): string => {
  const hours: number = Math.floor(minutes / 60)
  const remainingMinutes: number = minutes % 60

  if (hours === 0) {
    return `${remainingMinutes}min`
  }

  if (remainingMinutes === 0) {
    return `${hours}h`
  }

  return `${hours}h ${remainingMinutes}min`
}

// Ejercicio con mayor duración.
export const getLongestExercise: RoutineExerciseFinder = (
  routine: WeeklyRoutine,
): Exercise | undefined => {
  let longest: Exercise | undefined

  for (const entry of getRoutineEntries(routine)) {
    if (longest === undefined || entry.exercise.durationMinutes > longest.durationMinutes) {
      longest = entry.exercise
    }
  }

  return longest
}

// Ejercicio con más calorías.
export const getMostCaloricExercise: RoutineExerciseFinder = (
  routine: WeeklyRoutine,
): Exercise | undefined => {
  let mostCaloric: Exercise | undefined

  for (const entry of getRoutineEntries(routine)) {
    if (
      mostCaloric === undefined ||
      calculateCalories(entry.exercise) > calculateCalories(mostCaloric)
    ) {
      mostCaloric = entry.exercise
    }
  }

  return mostCaloric
}

// Porcentaje de calorías de un ejercicio.
export const calculateCaloriePercentage: CaloriePercentageCalculator = (
  exercise: Exercise,
  total: number,
): number => {
  if (total === 0) {
    return 0
  }

  return Math.round((calculateCalories(exercise) / total) * 100)
}

// Carga semanal total y distribución de minutos por categoría.
export const calculateWeeklyLoad: WeeklyLoadCalculator = (routine: WeeklyRoutine): WeeklyLoad => {
  let trainingDays: number = 0
  let totalMinutes: number = 0
  let totalCalories: number = 0
  const minutesByCategory: CategoryMinutes = {
    cardio: 0,
    strength: 0,
    flexibility: 0,
  }

  for (const day of weekDays) {
    const session: DaySession | undefined = routine.sessions[day]

    if (session !== undefined && session.exercises.length > 0) {
      trainingDays += 1

      for (const exercise of session.exercises) {
        totalMinutes += exercise.durationMinutes
        totalCalories += calculateCalories(exercise)
        minutesByCategory[exercise.category] += exercise.durationMinutes
      }
    }
  }

  return {
    trainingDays,
    totalMinutes,
    totalCalories,
    minutesByCategory,
  }
}

// Recomendación de descanso según días entrenados y minutos semanales.
export const getRestRecommendation: RestRecommendationCalculator = (
  routine: WeeklyRoutine,
): RestRecommendation => {
  const load: WeeklyLoad = calculateWeeklyLoad(routine)

  if (load.trainingDays > 5 || load.totalMinutes > 300) {
    return {
      level: 'high',
      message:
        'Superaste los 5 días o los 300 minutos semanales. Considerá incluir más descanso esta semana.',
    }
  }

  if (load.trainingDays < 3 || load.totalMinutes < 150) {
    return {
      level: 'low',
      message:
        'Entrenaste menos de 3 días o menos de 150 minutos. Considerá agregar un día más de entrenamiento esta semana.',
    }
  }

  return {
    level: 'balanced',
    message: 'Tu carga semanal está equilibrada. Mantené tus días de descanso.',
  }
}
