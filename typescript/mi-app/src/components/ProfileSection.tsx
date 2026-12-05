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

type ProfileSectionProps = {
  user: User | null
  onSaveProfile: (personalData: PersonalData, membershipData: MembershipData) => void
}

// Formulario y resumen del perfil del usuario.
export function ProfileSection({ user, onSaveProfile }: ProfileSectionProps): JSX.Element {
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault()
    const data: FormData = new FormData(event.currentTarget)
    const name: string = String(data.get('name')).trim()
    const age: number = Number(data.get('age'))
    const rawLevel: FormDataEntryValue | null = data.get('experienceLevel')
    const rawPlan: FormDataEntryValue | null = data.get('plan')

    if (name === '' || !isExperienceLevel(rawLevel) || !isMembershipPlan(rawPlan)) {
      return
    }

    const personalData: PersonalData = {
      id: user?.id ?? crypto.randomUUID(),
      name,
      age,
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
      <h2>Perfil de usuario</h2>
      <form onSubmit={handleSubmit}>
        <label htmlFor="name">Nombre</label>
        <input id="name" name="name" type="text" required />

        <label htmlFor="age">Edad</label>
        <input id="age" name="age" type="number" min="1" step="1" required />

        <label htmlFor="experienceLevel">Nivel de experiencia</label>
        <select id="experienceLevel" name="experienceLevel" defaultValue={experienceLevels[0]}>
          {experienceLevels.map((level: ExperienceLevel): JSX.Element => (
            <option key={level} value={level}>
              {experienceLevelNames[level]}
            </option>
          ))}
        </select>

        <label htmlFor="plan">Plan de membresía</label>
        <select id="plan" name="plan" defaultValue={membershipPlans[0]}>
          {membershipPlans.map((plan: MembershipPlan): JSX.Element => (
            <option key={plan} value={plan}>
              {membershipPlanNames[plan]}
            </option>
          ))}
        </select>

        <label htmlFor="startDate">Fecha de inicio de membresía</label>
        <input id="startDate" name="startDate" type="date" required />

        <label className="checkbox-label" htmlFor="isActive">
          <input id="isActive" name="isActive" type="checkbox" defaultChecked />
          Membresía activa
        </label>

        <button type="submit">Guardar perfil</button>
      </form>

      {user !== null && (
        <div aria-live="polite">
          <p><strong>Nombre:</strong> {user.name}</p>
          <p><strong>Edad:</strong> {user.age}</p>
          <p><strong>Nivel:</strong> {experienceLevelNames[user.experienceLevel]}</p>
          <p><strong>Membresía:</strong> {membershipPlanNames[user.plan]}</p>
          <p><strong>Fecha de inicio:</strong> {user.startDate}</p>
          <p><strong>Estado:</strong> {user.isActive ? 'Activa' : 'Inactiva'}</p>
        </div>
      )}
    </section>
  )
}
