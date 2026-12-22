// Identificadores del sistema.
export type EntityId = string
export type ExerciseId = EntityId
export type UserId = EntityId
export type RoutineId = EntityId
export type InstructorId = EntityId

// Opciones del perfil, los ejercicios y recomendaciones.
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced'
export type MembershipPlan = 'basic' | 'premium'
export type HeartRateZone = 1 | 2 | 3 | 4 | 5
export type RecommendationLevel = 'low' | 'balanced' | 'high'

export type WeekDay =
  | 'Lunes'
  | 'Martes'
  | 'Miércoles'
  | 'Jueves'
  | 'Viernes'
  | 'Sábado'
  | 'Domingo'

// Datos comunes de los ejercicios.
export interface BaseExercise {
  id: ExerciseId
  name: string
  durationMinutes: number
  caloriesPerMinute: number
  completed: boolean
}

// Datos de cada categoría.
export interface CardioExercise extends BaseExercise {
  category: 'cardio'
  distanceKm: number
  heartRateZone: HeartRateZone
  caloriesBurned: number
}

export interface StrengthExercise extends BaseExercise {
  category: 'strength'
  sets: number
  repetitions: number
  weightKg: number
}

export interface FlexibilityExercise extends BaseExercise {
  category: 'flexibility'
  poses: number
  comments?: string
}

export type Exercise = CardioExercise | StrengthExercise | FlexibilityExercise
export type ExerciseCategory = Exercise['category']

// Referencia de un ejercicio asignado a un día.
export interface RoutineEntry {
  day: WeekDay
  exercise: Exercise
}

// Sesión diaria con uno o más ejercicios y nota opcional.
export interface DaySession {
  day: WeekDay
  exercises: Exercise[]
  notes?: string
}

// Sesiones por día de la semana (no todos los días tienen sesión).
export interface WeeklySessions {
  Lunes?: DaySession
  Martes?: DaySession
  Miércoles?: DaySession
  Jueves?: DaySession
  Viernes?: DaySession
  Sábado?: DaySession
  Domingo?: DaySession
}

// Rutina semanal con fecha de inicio y sesiones.
export interface WeeklyRoutine {
  id: RoutineId
  name: string
  startDate: string
  sessions: WeeklySessions
}

// Datos comunes de cualquier persona del sistema.
export interface Person {
  id: EntityId
  name: string
  age: number
  email: string
}

// Datos personales del usuario de FitTracker.
export interface PersonalData extends Person {
  id: UserId
  experienceLevel: ExperienceLevel
}

// Datos de la membresía.
export interface MembershipData {
  plan: MembershipPlan
  startDate: string
  isActive: boolean
}

// Perfil completo del usuario.
export interface User extends PersonalData, MembershipData {
  routine: WeeklyRoutine
}

// Instructor que supervisa usuarios.
export interface Instructor extends Person {
  id: InstructorId
  specialty?: string
  assignedUsers: User[]
}

// Totales de una categoría.
export interface CategorySummary {
  entries: RoutineEntry[]
  totalMinutes: number
  totalCalories: number
}

// Minutos acumulados por categoría.
export interface CategoryMinutes {
  cardio: number
  strength: number
  flexibility: number
}

// Carga semanal de una rutina.
export interface WeeklyLoad {
  trainingDays: number
  totalMinutes: number
  totalCalories: number
  minutesByCategory: CategoryMinutes
}

// Recomendación de descanso según la carga semanal.
export interface RestRecommendation {
  level: RecommendationLevel
  message: string
}

// Contratos de funciones de cálculo.
export interface ExerciseCaloriesCalculator {
  (exercise: Exercise): number
}

export interface CardioPaceCalculator {
  (exercise: CardioExercise): number | undefined
}

export interface RoutineMetricCalculator {
  (routine: WeeklyRoutine): number
}

export interface DurationFormatter {
  (minutes: number): string
}

export interface RoutineExerciseFinder {
  (routine: WeeklyRoutine): Exercise | undefined
}

export interface CaloriePercentageCalculator {
  (exercise: Exercise, total: number): number
}

export interface CategorySummaryCalculator {
  (routine: WeeklyRoutine, category: ExerciseCategory): CategorySummary
}

export interface WeeklyLoadCalculator {
  (routine: WeeklyRoutine): WeeklyLoad
}

export interface RestRecommendationCalculator {
  (routine: WeeklyRoutine): RestRecommendation
}

// Contratos de operaciones inmutables sobre rutinas e instructores.
export interface RoutineEntriesExtractor {
  (routine: WeeklyRoutine): RoutineEntry[]
}

export interface SessionExerciseAdder {
  (routine: WeeklyRoutine, day: WeekDay, exercise: Exercise): WeeklyRoutine
}

export interface SessionExerciseRemover {
  (routine: WeeklyRoutine, day: WeekDay, exerciseId: ExerciseId): WeeklyRoutine
}

export interface ExerciseCompletionToggler {
  (routine: WeeklyRoutine, day: WeekDay, exerciseId: ExerciseId): WeeklyRoutine
}

export interface SessionNotesUpdater {
  (routine: WeeklyRoutine, day: WeekDay, notes: string): WeeklyRoutine
}

export interface RoutineDetailsUpdater {
  (routine: WeeklyRoutine, name: string, startDate: string): WeeklyRoutine
}

export interface InstructorUserUpdater {
  (instructor: Instructor, updatedUser: User): Instructor
}

export interface InstructorUserAdder {
  (instructor: Instructor, newUser: User): Instructor
}
