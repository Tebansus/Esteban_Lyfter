import type { FormEvent, JSX } from 'react'
import type {
  ExperienceLevel,
  MembershipData,
  MembershipPlan,
  PersonalData,
  User,
} from '../types.ts'
import {
  experienceLevelNames,
  experienceLevels,
  isExperienceLevel,
  isMembershipPlan,
  membershipPlanNames,
  membershipPlans,
} from '../options.ts'

interface ProfileSectionProps {
  user: User | null
  onSaveProfile: (personalData: PersonalData, membershipData: MembershipData) => void
  onStartNewUser: () => void
}

// Formulario y resumen del perfil del usuario.
export function ProfileSection({
  user,
  onSaveProfile,
  onStartNewUser,
}: ProfileSectionProps): JSX.Element {
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const data: FormData = new FormData(event.currentTarget)
    const name: string = String(data.get('name')).trim()
    const email: string = String(data.get('email')).trim()
    const age: number = Number(data.get('age'))
    const rawLevel: FormDataEntryValue | null = data.get('experienceLevel')
    const rawPlan: FormDataEntryValue | null = data.get('plan')

    if (name === '' || email === '' || !isExperienceLevel(rawLevel) || !isMembershipPlan(rawPlan)) {
      return
    }

    const personalData: PersonalData = {
      id: user?.id ?? crypto.randomUUID(),
      name,
      age,
      email,
      experienceLevel: rawLevel,
    }
    const membershipData: MembershipData = {
      plan: rawPlan,
      startDate: String(data.get('startDate')),
      isActive: data.get('isActive') === 'on',
    }

    onSaveProfile(personalData, membershipData)
  }

  return (
    <section>
      <div className="section-header">
        <h2>Perfil de usuario</h2>
        {user !== null && (
          <button type="button" className="secondary-button" onClick={onStartNewUser}>
            Nuevo usuario
          </button>
        )}
      </div>

      {user !== null && (
        <div className="profile-summary" aria-live="polite">
          <p>
            <strong>Nombre:</strong> {user.name} | <strong>Edad:</strong> {user.age} |{' '}
            <strong>Nivel:</strong> {experienceLevelNames[user.experienceLevel]} ({user.experienceLevel})
          </p>
          <p>
            <strong>Email:</strong> {user.email} | <strong>Membresía:</strong>{' '}
            {membershipPlanNames[user.plan]} ({user.isActive ? 'Activa' : 'Inactiva'}, inicio{' '}
            {user.startDate})
          </p>
        </div>
      )}

      <form key={user?.id ?? 'new-user'} onSubmit={handleSubmit}>
        <label htmlFor="name">Nombre</label>
        <input id="name" name="name" type="text" defaultValue={user?.name ?? ''} required />

        <label htmlFor="age">Edad</label>
        <input
          id="age"
          name="age"
          type="number"
          min="1"
          step="1"
          defaultValue={user?.age ?? ''}
          required
        />

        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" defaultValue={user?.email ?? ''} required />

        <label htmlFor="experienceLevel">Nivel de experiencia</label>
        <select
          id="experienceLevel"
          name="experienceLevel"
          defaultValue={user?.experienceLevel ?? experienceLevels[0]}
        >
          {experienceLevels.map((level: ExperienceLevel): JSX.Element => (
            <option key={level} value={level}>
              {experienceLevelNames[level]}
            </option>
          ))}
        </select>

        <label htmlFor="plan">Plan de membresía</label>
        <select id="plan" name="plan" defaultValue={user?.plan ?? membershipPlans[0]}>
          {membershipPlans.map((plan: MembershipPlan): JSX.Element => (
            <option key={plan} value={plan}>
              {membershipPlanNames[plan]}
            </option>
          ))}
        </select>

        <label htmlFor="startDate">Fecha de inicio de membresía</label>
        <input
          id="startDate"
          name="startDate"
          type="date"
          defaultValue={user?.startDate ?? ''}
          required
        />

        <label className="checkbox-label" htmlFor="isActive">
          <input
            id="isActive"
            name="isActive"
            type="checkbox"
            defaultChecked={user?.isActive ?? true}
          />
          Membresía activa
        </label>

        <button type="submit">{user === null ? 'Crear usuario' : 'Guardar perfil'}</button>
      </form>
    </section>
  )
}
