import { useState } from 'react'
import type { ChangeEvent, FormEvent, JSX } from 'react'
import type {
  BaseExercise,
  Exercise,
  ExerciseCategory,
  HeartRateZone,
  RoutineEntry,
  WeekDay,
} from '../types.ts'
import {
  categories,
  categoryNames,
  heartRateZones,
  isExerciseCategory,
  isHeartRateZone,
  isWeekDay,
  weekDays,
} from '../options.ts'

interface ExerciseFormProps {
  onAddExercise: (entry: RoutineEntry) => void
}

// Formulario para registrar un ejercicio nuevo según su categoría.
export function ExerciseForm({ onAddExercise }: ExerciseFormProps): JSX.Element {
  const [category, setCategory] = useState<ExerciseCategory | ''>('')

  // Cambia los campos del ejercicio.
  function changeCategory(event: ChangeEvent<HTMLSelectElement>): void {
    const value: string = event.currentTarget.value
    setCategory(isExerciseCategory(value) ? value : '')
  }

  // Valida y agrega un ejercicio a la rutina y al catálogo.
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()

    if (category === '') {
      return
    }

    const form: HTMLFormElement = event.currentTarget
    const data: FormData = new FormData(form)
    const name: string = String(data.get('exerciseName')).trim()
    const rawDay: FormDataEntryValue | null = data.get('day')

    if (name === '' || !isWeekDay(rawDay)) {
      return
    }

    const durationMinutes: number = Number(data.get('durationMinutes'))
    const caloriesPerMinute: number = Number(data.get('caloriesPerMinute'))

    const baseExercise: BaseExercise = {
      id: crypto.randomUUID(),
      name,
      durationMinutes,
      caloriesPerMinute,
      completed: false,
    }

    let exercise: Exercise

    switch (category) {
      case 'cardio': {
        const rawZone: number = Number(data.get('heartRateZone'))

        if (!isHeartRateZone(rawZone)) {
          return
        }

        exercise = {
          ...baseExercise,
          category: 'cardio',
          distanceKm: Number(data.get('distanceKm')),
          heartRateZone: rawZone,
          caloriesBurned: Number((durationMinutes * caloriesPerMinute).toFixed(2)),
        }
        break
      }
      case 'strength':
        exercise = {
          ...baseExercise,
          category: 'strength',
          sets: Number(data.get('sets')),
          repetitions: Number(data.get('repetitions')),
          weightKg: Number(data.get('weightKg')),
        }
        break
      case 'flexibility': {
        const rawComments: string = String(data.get('comments') ?? '').trim()

        exercise =
          rawComments === ''
            ? {
                ...baseExercise,
                category: 'flexibility',
                poses: Number(data.get('poses')),
              }
            : {
                ...baseExercise,
                category: 'flexibility',
                poses: Number(data.get('poses')),
                comments: rawComments,
              }
        break
      }
    }

    onAddExercise({ day: rawDay, exercise })
    form.reset()
    setCategory('')
  }

  return (
    <section>
      <h2>Registrar ejercicio nuevo</h2>
      <form onSubmit={handleSubmit}>
        <label htmlFor="category">Categoría</label>
        <select id="category" name="category" value={category} onChange={changeCategory} required>
          <option value="">Selecciona una categoría</option>
          {categories.map((exerciseCategory: ExerciseCategory): JSX.Element => (
            <option key={exerciseCategory} value={exerciseCategory}>
              {categoryNames[exerciseCategory]}
            </option>
          ))}
        </select>

        {category !== '' && (
          <>
            <label htmlFor="exerciseName">Nombre del ejercicio</label>
            <input id="exerciseName" name="exerciseName" type="text" required />

            <label htmlFor="day">Día de la semana</label>
            <select id="day" name="day" defaultValue={weekDays[0]}>
              {weekDays.map((day: WeekDay): JSX.Element => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>

            <label htmlFor="durationMinutes">Duración (minutos)</label>
            <input id="durationMinutes" name="durationMinutes" type="number" min="1" step="1" required />

            <label htmlFor="caloriesPerMinute">Calorías por minuto</label>
            <input id="caloriesPerMinute" name="caloriesPerMinute" type="number" min="0" step="0.01" required />

            <fieldset key={category}>
              <legend>Detalles de {categoryNames[category]}</legend>
              {category === 'cardio' && (
                <>
                  <label htmlFor="distanceKm">Distancia (km)</label>
                  <input id="distanceKm" name="distanceKm" type="number" min="0.01" step="0.01" required />

                  <label htmlFor="heartRateZone">Zona de frecuencia cardíaca</label>
                  <select id="heartRateZone" name="heartRateZone" defaultValue={String(heartRateZones[0])}>
                    {heartRateZones.map((zone: HeartRateZone): JSX.Element => (
                      <option key={zone} value={zone}>
                        Zona {zone}
                      </option>
                    ))}
                  </select>
                </>
              )}
              {category === 'strength' && (
                <>
                  <label htmlFor="sets">Número de series</label>
                  <input id="sets" name="sets" type="number" min="1" step="1" required />

                  <label htmlFor="repetitions">Repeticiones por serie</label>
                  <input id="repetitions" name="repetitions" type="number" min="1" step="1" required />

                  <label htmlFor="weightKg">Peso (kg)</label>
                  <input id="weightKg" name="weightKg" type="number" min="0" step="0.01" required />
                </>
              )}
              {category === 'flexibility' && (
                <>
                  <label htmlFor="poses">Número de poses</label>
                  <input id="poses" name="poses" type="number" min="1" step="1" required />

                  <label htmlFor="comments">Comentarios (opcional)</label>
                  <input id="comments" name="comments" type="text" placeholder="Ej. Buen estiramiento" />
                </>
              )}
            </fieldset>

            <button type="submit">Agregar ejercicio</button>
          </>
        )}
      </form>
    </section>
  )
}
