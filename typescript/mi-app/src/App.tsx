import { useState } from 'react'
import type { JSX } from 'react'
import type { MembershipData, PersonalData, RoutineEntry, User } from './types.ts'
import { calculateDailyAverage, calculateTotalCalories } from './statistics.ts'
import { ProfileSection } from './components/ProfileSection.tsx'
import { ExerciseForm } from './components/ExerciseForm.tsx'
import { ExerciseCatalog } from './components/ExerciseCatalog.tsx'
import { RoutineSummary } from './components/RoutineSummary.tsx'
import './App.css'

function App(): JSX.Element {
  // Datos guardados en memoria.
  const [user, setUser] = useState<User | null>(null)
  const totalCalories: number = user === null ? 0 : calculateTotalCalories(user.routine)
  const dailyAverage: number = user === null ? 0 : calculateDailyAverage(user.routine)

  // Guarda el perfil y mantiene la rutina.
  function saveProfile(personalData: PersonalData, membershipData: MembershipData): void {
    setUser({
      ...personalData,
      ...membershipData,
      routine: user?.routine ?? {
        id: crypto.randomUUID(),
        name: 'Mi rutina semanal',
        entries: [],
      },
    })
  }

  // Agrega un ejercicio a la rutina.
  function addExercise(entry: RoutineEntry): void {
    if (user === null) {
      return
    }

    setUser({
      ...user,
      routine: {
        ...user.routine,
        entries: [...user.routine.entries, entry],
      },
    })
  }

  return (
    <main>
      <header>
        <h1>FitTracker</h1>
        <p>Registra tu perfil y tus ejercicios de la semana.</p>
        <p>Los datos se borran al recargar la página.</p>
      </header>

      <ProfileSection user={user} onSaveProfile={saveProfile} />

      {user === null ? (
        <p>Guarda tu perfil para empezar a registrar ejercicios.</p>
      ) : (
        <>
          <ExerciseForm onAddExercise={addExercise} />
          <ExerciseCatalog
            routine={user.routine}
            totalCalories={totalCalories}
            dailyAverage={dailyAverage}
          />
          <RoutineSummary routine={user.routine} totalCalories={totalCalories} />
        </>
      )}
    </main>
  )
}

export default App
