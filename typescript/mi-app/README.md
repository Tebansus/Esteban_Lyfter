# FitTracker - Sprint 2

Aplicación de React y TypeScript para construir rutinas semanales con sesiones diarias, calcular la carga semanal con recomendación de descanso y supervisar usuarios desde la vista de un instructor. Extiende los Sprints 0 y 1 usando interfaces y contratos formales de comportamiento.

## Ejecutar

Se necesita Node.js 24 y npm.

Desde la raíz del repositorio:

```bash
cd typescript/mi-app
npm ci
npm run dev
```

Abrir la dirección que indique Vite en la terminal.

## Comprobar el proyecto

```bash
npm run typecheck
npm run lint
npm run build
```

El comando `typecheck` ejecuta TypeScript con `--strict`. Las configuraciones también tienen `strict: true`.

Para ver la compilación:

```bash
npm run preview
```

## Funcionalidades (Sprints 0, 1 y 2)

- **Vista del instructor**: muestra a la instructora Sofía Ramírez y el estado semanal (días entrenados, minutos y calorías) de sus usuarios asignados (`Carlos Mendoza` y `Ana García`), permitiendo cambiar de usuario activo.
- **Perfil de usuario**: permite editar el perfil del usuario activo (nombre, edad, email, nivel de experiencia y membresía) o crear un nuevo usuario bajo la supervisión del instructor.
- **Rutina semanal y sesiones diarias**: permite actualizar el nombre y fecha de inicio de la rutina, agregar ejercicios del catálogo a cualquier día de la semana, marcar ejercicios como completados (`✅`/`❌`), quitar ejercicios y guardar comentarios por sesión. Los días sin sesión se muestran como descanso.
- **Carga semanal y recomendación de descanso**: calcula días entrenados, minutos totales, calorías totales y minutos por categoría (`Cardio`, `Fuerza` y `Flexibilidad`). Advierte si supera los 5 días o 300 minutos, o si entrena menos de 3 días o menos de 150 minutos.
- **Registro de ejercicios, resumen por categoría y comparativo**: conserva el formulario por categoría (ahora con `caloriesBurned` en cardio y comentarios opcionales en flexibilidad), el desglose por categoría y el comparativo de mayor duración y más calorías.

Todos los datos están en memoria y se reinician al recargar la página.

## Archivos principales

- `src/types.ts`: interfaces del dominio (`Person`, `PersonalData`, `MembershipData`, `User`, `Instructor`, `BaseExercise`, `CardioExercise`, `StrengthExercise`, `FlexibilityExercise`, `DaySession`, `WeeklySessions`, `WeeklyRoutine`, `WeeklyLoad`, `RestRecommendation`) y contratos formales de funciones. `type` se reserva únicamente para uniones de literales y alias puntuales.
- `src/routine.ts`: operaciones puras e inmutables para modificar sesiones, rutinas e instructores sin mutar los objetos originales.
- `src/statistics.ts`: implementaciones tipadas de los contratos de cálculo (calorías, ritmo, carga semanal, recomendación de descanso y métricas del Sprint 0).
- `src/catalog.ts`: descripciones por categoría y subtotales de rutina.
- `src/initialData.ts`: catálogo base de ejercicios y datos iniciales del instructor y sus usuarios asignados.
- `src/options.ts`: listas de opciones, etiquetas en español y type guards.
- `src/components/`: componentes separados para la vista del instructor, perfil, rutina semanal, formulario de ejercicios, resumen por categoría y resumen comparativo.
- `src/App.tsx`: estado principal e integración inmutable de secciones.
