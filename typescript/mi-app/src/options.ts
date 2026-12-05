import type {
  ExerciseCategory,
  ExperienceLevel,
  HeartRateZone,
  MembershipPlan,
  WeekDay,
} from './types.ts'

// Opciones y etiquetas del perfil.
export const experienceLevels: readonly ExperienceLevel[] = [
  'beginner',
  'intermediate',
  'advanced',
]
export const experienceLevelNames: Record<ExperienceLevel, string> = {
  beginner: 'Principiante',
  intermediate: 'Intermedio',
  advanced: 'Avanzado',
}

export const membershipPlans: readonly MembershipPlan[] = ['basic', 'premium']
export const membershipPlanNames: Record<MembershipPlan, string> = {
  basic: 'Básico',
  premium: 'Premium',
}

// Opciones y etiquetas de los ejercicios.
export const categories: readonly ExerciseCategory[] = ['cardio', 'strength', 'flexibility']
export const categoryNames: Record<ExerciseCategory, string> = {
  cardio: 'Cardio',
  strength: 'Fuerza',
  flexibility: 'Flexibilidad',
}

export const weekDays: readonly WeekDay[] = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
  'Domingo',
]

export const heartRateZones: readonly HeartRateZone[] = [1, 2, 3, 4, 5]

// Validadores de las uniones para datos de formulario.
export function isExperienceLevel(value: unknown): value is ExperienceLevel {
  return experienceLevels.some((level: ExperienceLevel): boolean => level === value)
}

export function isMembershipPlan(value: unknown): value is MembershipPlan {
  return membershipPlans.some((plan: MembershipPlan): boolean => plan === value)
}

export function isExerciseCategory(value: unknown): value is ExerciseCategory {
  return categories.some((category: ExerciseCategory): boolean => category === value)
}

export function isWeekDay(value: unknown): value is WeekDay {
  return weekDays.some((day: WeekDay): boolean => day === value)
}

export function isHeartRateZone(value: unknown): value is HeartRateZone {
  return heartRateZones.some((zone: HeartRateZone): boolean => zone === value)
}
