import type { JSX } from 'react'
import type { Instructor, User, UserId, WeeklyLoad } from '../types.ts'
import { experienceLevelNames } from '../options.ts'
import { calculateWeeklyLoad } from '../statistics.ts'

interface InstructorViewProps {
  instructor: Instructor
  selectedUserId: UserId | null
  onSelectUser: (userId: UserId) => void
}

// Vista del instructor con el resumen semanal de sus usuarios asignados.
export function InstructorView({
  instructor,
  selectedUserId,
  onSelectUser,
}: InstructorViewProps): JSX.Element {
  return (
    <section>
      <h2>Vista del instructor</h2>
      <p>
        <strong>Instructor:</strong> {instructor.name} ({instructor.age} años) |{' '}
        <strong>Email:</strong> {instructor.email}
      </p>
      {instructor.specialty !== undefined && (
        <p>
          <strong>Especialidad:</strong> {instructor.specialty}
        </p>
      )}

      <h3>Usuarios supervisados ({instructor.assignedUsers.length})</h3>
      <ul className="instructor-users">
        {instructor.assignedUsers.map((assignedUser: User): JSX.Element => {
          const load: WeeklyLoad = calculateWeeklyLoad(assignedUser.routine)
          const isSelected: boolean = assignedUser.id === selectedUserId

          return (
            <li
              key={assignedUser.id}
              className={`instructor-user-card${isSelected ? ' instructor-user-active' : ''}`}
            >
              <div>
                <p>
                  <strong>{assignedUser.name}</strong> ({assignedUser.experienceLevel} —{' '}
                  {experienceLevelNames[assignedUser.experienceLevel]})
                </p>
                <p>
                  <strong>Rutina:</strong> {assignedUser.routine.name} (inicio{' '}
                  {assignedUser.routine.startDate})
                </p>
                <p>
                  <strong>Semana:</strong> {load.trainingDays}{' '}
                  {load.trainingDays === 1 ? 'día' : 'días'} | {load.totalMinutes} min |{' '}
                  {Number(load.totalCalories.toFixed(2))} kcal
                </p>
              </div>
              <button
                type="button"
                className={isSelected ? 'secondary-button' : undefined}
                disabled={isSelected}
                onClick={(): void => onSelectUser(assignedUser.id)}
              >
                {isSelected ? 'Usuario activo' : 'Ver rutina'}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
