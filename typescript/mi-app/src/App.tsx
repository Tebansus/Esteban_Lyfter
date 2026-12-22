import { useState } from 'react'
import type { JSX } from 'react'
import type {
  Exercise,
  ExerciseId,
  Instructor,
  MembershipData,
  PersonalData,
  RoutineEntry,
  User,
  UserId,
  WeekDay,
  WeeklyRoutine,
} from './types.ts'
import { calculateDailyAverage, calculateTotalCalories } from './statistics.ts'
import {
  addExerciseToSession,
  addInstructorUser,
  cloneExerciseForSession,
  removeExerciseFromSession,
  toggleExerciseCompleted,
  updateInstructorUser,
  updateRoutineDetails,
  updateSessionNotes,
} from './routine.ts'
import { initialCatalogExercises, initialInstructor } from './initialData.ts'
import { ProfileSection } from './components/ProfileSection.tsx'
import { WeeklyRoutineSection } from './components/WeeklyRoutineSection.tsx'
import { InstructorView } from './components/InstructorView.tsx'
import { ExerciseForm } from './components/ExerciseForm.tsx'
import { ExerciseCatalog } from './components/ExerciseCatalog.tsx'
import { RoutineSummary } from './components/RoutineSummary.tsx'
import './App.css'

function App(): JSX.Element {
  // Estado principal en memoria (actualizaciones inmutables).
  const [instructor, setInstructor] = useState<Instructor>(initialInstructor)
  const [selectedUserId, setSelectedUserId] = useState<UserId | null>(
    initialInstructor.assignedUsers[0]?.id ?? null,
  )
  const [catalogExercises, setCatalogExercises] = useState<Exercise[]>(initialCatalogExercises)

  const activeUser: User | null =
    instructor.assignedUsers.find((user: User): boolean => user.id === selectedUserId) ?? null
  const totalCalories: number =
    activeUser === null ? 0 : calculateTotalCalories(activeUser.routine)
  const dailyAverage: number = activeUser === null ? 0 : calculateDailyAverage(activeUser.routine)

  // Aplica una actualización inmutable a la rutina del usuario activo.
  function applyRoutineUpdate(updater: (routine: WeeklyRoutine) => WeeklyRoutine): void {
    if (activeUser === null) {
      return
    }

    const updatedUser: User = {
      ...activeUser,
      routine: updater(activeUser.routine),
    }

    setInstructor((currentInstructor: Instructor): Instructor =>
      updateInstructorUser(currentInstructor, updatedUser),
    )
  }

  // Guarda cambios del perfil o crea un usuario nuevo bajo el instructor.
  function saveProfile(personalData: PersonalData, membershipData: MembershipData): void {
    if (activeUser === null) {
      const today: string = new Date().toISOString().slice(0, 10)
      const newUser: User = {
        ...personalData,
        ...membershipData,
        routine: {
          id: crypto.randomUUID(),
          name: 'Mi rutina semanal',
          startDate: today,
          sessions: {},
        },
      }

      setInstructor((currentInstructor: Instructor): Instructor =>
        addInstructorUser(currentInstructor, newUser),
      )
      setSelectedUserId(newUser.id)
      return
    }

    const updatedUser: User = {
      ...personalData,
      ...membershipData,
      routine: activeUser.routine,
    }

    setInstructor((currentInstructor: Instructor): Instructor =>
      updateInstructorUser(currentInstructor, updatedUser),
    )
  }

  // Agrega un ejercicio personalizado al catálogo y a la sesión elegida.
  function addCustomExercise(entry: RoutineEntry): void {
    setCatalogExercises((currentCatalog: Exercise[]): Exercise[] => [
      ...currentCatalog,
      { ...entry.exercise, id: crypto.randomUUID(), completed: false },
    ])
    applyRoutineUpdate((routine: WeeklyRoutine): WeeklyRoutine =>
      addExerciseToSession(routine, entry.day, entry.exercise),
    )
  }

  // Agrega una copia de un ejercicio del catálogo a la sesión de un día.
  function addFromCatalog(day: WeekDay, exercise: Exercise): void {
    const sessionExercise: Exercise = cloneExerciseForSession(exercise)
    applyRoutineUpdate((routine: WeeklyRoutine): WeeklyRoutine =>
      addExerciseToSession(routine, day, sessionExercise),
    )
  }

  // Quita un ejercicio de una sesión.
  function removeExercise(day: WeekDay, exerciseId: ExerciseId): void {
    applyRoutineUpdate((routine: WeeklyRoutine): WeeklyRoutine =>
      removeExerciseFromSession(routine, day, exerciseId),
    )
  }

  // Marca o desmarca un ejercicio como completado.
  function toggleCompleted(day: WeekDay, exerciseId: ExerciseId): void {
    applyRoutineUpdate((routine: WeeklyRoutine): WeeklyRoutine =>
      toggleExerciseCompleted(routine, day, exerciseId),
    )
  }

  // Actualiza la nota de una sesión diaria.
  function saveSessionNotes(day: WeekDay, notes: string): void {
    applyRoutineUpdate((routine: WeeklyRoutine): WeeklyRoutine =>
      updateSessionNotes(routine, day, notes),
    )
  }

  // Actualiza nombre y fecha de inicio de la rutina.
  function saveRoutineDetails(name: string, startDate: string): void {
    applyRoutineUpdate((routine: WeeklyRoutine): WeeklyRoutine =>
      updateRoutineDetails(routine, name, startDate),
    )
  }

  return (
    <main>
      <header>
        <h1>FitTracker</h1>
        <p>Construye rutinas semanales, controla tu carga y supervisa usuarios asignados.</p>
        <p>Los datos están en memoria y se reinician al recargar la página.</p>
      </header>

      <InstructorView
        instructor={instructor}
        selectedUserId={selectedUserId}
        onSelectUser={(userId: UserId): void => setSelectedUserId(userId)}
      />

      <ProfileSection
        user={activeUser}
        onSaveProfile={saveProfile}
        onStartNewUser={(): void => setSelectedUserId(null)}
      />

      {activeUser === null ? (
        <p>Guarda el perfil del nuevo usuario para empezar a construir su rutina semanal.</p>
      ) : (
        <>
          <WeeklyRoutineSection
            routine={activeUser.routine}
            catalogExercises={catalogExercises}
            totalCalories={totalCalories}
            dailyAverage={dailyAverage}
            onAddFromCatalog={addFromCatalog}
            onRemoveExercise={removeExercise}
            onToggleCompleted={toggleCompleted}
            onUpdateNotes={saveSessionNotes}
            onUpdateRoutineDetails={saveRoutineDetails}
          />
          <ExerciseForm onAddExercise={addCustomExercise} />
          <ExerciseCatalog
            routine={activeUser.routine}
            totalCalories={totalCalories}
            dailyAverage={dailyAverage}
          />
          <RoutineSummary routine={activeUser.routine} totalCalories={totalCalories} />
        </>
      )}
    </main>
  )
}

export default App
