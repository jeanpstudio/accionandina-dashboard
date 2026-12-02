# Dashboard de Comunicaciones — Acción Andina

Plataforma web interna para coordinar la supervisión de proyectos y socios de Acción Andina, registrar reportes de comunicación y organizar campañas, historias y producción de contenidos. Reúne herramientas operativas y de productividad en una interfaz con acceso autenticado y datos respaldados por Supabase.

- **Aplicación desplegada:** [accionandina-dashboard.vercel.app](https://accionandina-dashboard.vercel.app)
- **Repositorio:** [jeanpstudio/accionandina-dashboard](https://github.com/jeanpstudio/accionandina-dashboard)

> **Importante:** este dashboard está diseñado para uso interno. No introduzcas credenciales, claves privadas ni datos sensibles en el código fuente. La seguridad de los datos depende también de las políticas de Supabase (RLS), permisos de Storage y configuración del proyecto; ocultar opciones en la interfaz no sustituye la autorización en el servidor.

## Índice

- [Qué permite hacer](#qué-permite-hacer)
- [Módulos y rutas](#módulos-y-rutas)
- [Acceso y permisos](#acceso-y-permisos)
- [Tecnologías](#tecnologías)
- [Requisitos e instalación](#requisitos-e-instalación)
- [Variables de entorno](#variables-de-entorno)
- [Base de datos y migraciones](#base-de-datos-y-migraciones)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Desarrollo y despliegue](#desarrollo-y-despliegue)
- [Notas de alcance](#notas-de-alcance)

## Qué permite hacer

El sistema conecta el seguimiento de proyectos con el trabajo de comunicaciones: desde el registro periódico de entregables de los socios hasta el análisis de avances, la planificación de campañas y la preparación de materiales para publicación.

### Resumen operativo

El panel principal muestra indicadores agregados —como producción de videos y avance global—, tareas pendientes y alertas de supervisión. Entre las alertas contempladas están reportes mensuales faltantes, proyectos activos sin reportes, avance inferior al esperado y entregas de video pendientes. El avance se calcula usando las metas y duración de temporada aplicables a cada proyecto.

### Supervisión de socios, proyectos y reportes

Es el módulo de seguimiento técnico de la red. Permite administrar socios (partners) y proyectos/paisajes, configurar parámetros de seguimiento y registrar reportes por mes y temporada.

Los reportes pueden incluir, entre otros datos:

- Cantidad de fotos recibidas y publicaciones realizadas, con comentarios.
- Avance de sitios web, enlaces y observaciones.
- Enlaces a publicaciones de redes sociales.
- Participación en campañas, videos y material de Milkywire.
- Comentario de cierre del periodo y marcadores de inicio/final de temporada.

La creación de reportes reutiliza información del reporte anterior de **la misma temporada** para reducir la entrada repetitiva. Las reglas de temporada y del proyecto determinan metas, duración y meses de entrega. Si un video o material de Milkywire es obligatorio y no se registra, el formulario solicita una justificación. Las ediciones pueden guardar un historial de cambios de campos seleccionados.

La vista de historial permite revisar la evolución de un proyecto y preparar resúmenes/exportaciones. El reporte global agrega métricas de los proyectos, ofrece filtros por temporada y periodo (acumulado o trimestral) y exporta los datos visibles a Excel.

### Campañas

Tablero Kanban con los estados **Ideación → Producción → Revisión → Programado → Publicado**. Incluye filtro por socio, alertas, ficha de ejecución, estrategia y configuración de cada campaña. La ficha contempla objetivos, audiencia, mensajes, indicadores, entregables, tareas/fases, recursos y presupuesto. Los usuarios autorizados pueden crear, editar, mover y eliminar campañas; ciertos campos se guardan mientras se editan.

### Banco de historias

Organiza historias de socios por temporada y mes en dos vistas: **Banco General** y **Plan de Trabajo**. Las historias pueden asociarse a un socio, marcarse como favoritas, calificarse, recibir notas editoriales y avanzar con indicadores como revisado, fotos listas, redactado y aprobado.

Para las historias seleccionadas para producción, el flujo incorpora herramientas especializadas para preparar:

- Guiones y tomas de video.
- Copies y materiales para redes sociales.
- Artículos editoriales.

Se pueden añadir tareas generales al plan de temporada y exportar el contenido mostrado a Google Docs mediante HTML copiado al portapapeles.

### Video Lab

Espacio de planificación de proyectos audiovisuales, con clasificación de producción (interna, agencia o socio), estado, responsables, fechas y presupuesto. La ficha reúne estrategia (concepto y objetivo), logística de rodaje, guion técnico y copy social, además de storyboard e imágenes. Admite enlaces a videos publicados y exportación de una ficha HTML para copiar en Google Docs. Las imágenes se cargan a Supabase Storage.

### Sala de Prensa

Combina un registro de menciones externas (clippings con título, medio, enlace y fecha) y un editor de comunicados propios. Los comunicados pueden guardarse como borradores o publicarse; el módulo presenta contadores de menciones, publicaciones y borradores. Las portadas se alojan en Supabase Storage.

### Mailing Lab

Constructor visual de boletines de correo a partir de bloques reordenables: cabecera, imagen principal, banner, texto, artículo, dos columnas, video, botón y pie. Ofrece vista previa de escritorio/móvil, edición de contenido y estilos básicos, carga de imágenes y copia del resultado HTML para pegarlo en un cliente de correo. La cabecera y el pie se mantienen en posiciones fijas.

### Mi Administración y tareas

Herramienta de organización personal basada en un foco mensual. Se divide en:

- **Plan:** organización de tareas por semana, backlog de tareas no completadas, categorías, subtareas y carga de listas pegadas.
- **Ejecución:** calendario móvil de cuatro días, planificación de fechas, horas estimadas, progreso y subtareas; bitácora diaria con notas y enlaces.
- **Cierre:** reflexión mensual sobre logros, dificultades y aprendizajes; métricas de cumplimiento, tareas críticas/completadas y modo de presentación de resultados.

También existe un modal de planificación diaria. El módulo usa `personal_tasks`, `personal_daily_logs_data`, `personal_reflections` y `personal_categories`.

### Gestión de usuarios y permisos

La pantalla de administración de perfiles permite asignar un rol, asociar un usuario a un socio, habilitar permisos de lectura/edición por módulo y asignar acceso a proyectos específicos mediante `user_project_access`. La interfaz aplica una cascada: habilitar edición habilita lectura, y deshabilitar lectura deshabilita edición. Desde esta pantalla también se puede crear una cuenta de autenticación; la confirmación de correo depende de la configuración de Supabase Auth.

### Meeting Room: componente presente, ruta no conectada

El repositorio contiene `src/features/meetings/MeetingsDashboard.jsx`, una interfaz para agenda, participantes, minutas y acuerdos, con estadísticas mensuales y sincronización de reuniones con tareas. Sin embargo, en el `src/App.jsx` revisado no se encontró una ruta para este componente ni aparece en el menú lateral actual. Por tanto, su presencia en el código **no implica que sea accesible desde la aplicación desplegada**.

## Módulos y rutas

Las rutas se definen en `src/App.jsx`. `/login` es la entrada pública; las demás rutas se renderizan dentro del layout principal para una sesión autenticada.

| Ruta | Módulo |
| --- | --- |
| `/login` | Inicio de sesión con Supabase Auth. |
| `/` | Resumen operativo. |
| `/supervision` | Supervisión de socios y proyectos. |
| `/supervision/nuevo-reporte/:projectId` | Crear reporte mensual de un proyecto. |
| `/supervision/editar-reporte/:projectId/:reportId` | Editar un reporte. |
| `/supervision/ver-reporte/:projectId/:reportId` | Consultar un reporte en modo lectura. |
| `/supervision/historial/:projectId` | Historial de un proyecto. |
| `/new-project/:partnerId`, `/edit-project/:projectId` | Crear o editar proyectos. |
| `/new-partner`, `/edit-partner/:partnerId` | Crear o editar socios. |
| `/global-report` | Reporte agregado de supervisión y exportación Excel. |
| `/campaigns` | Tablero de campañas. |
| `/videos` | Video Lab. |
| `/mailing` | Constructor de boletines. |
| `/prensa` | Sala de Prensa. |
| `/historias` | Banco y plan de historias. |
| `/admin` | Mi Administración y tareas. |
| `/admin-users` | Gestión de usuarios y accesos. |

> Las rutas y opciones visibles dependen de la versión desplegada y de la lógica de permisos. Meeting Room no figura entre las rutas conectadas en `App.jsx` en la versión examinada.

## Acceso y permisos

- La autenticación se gestiona con Supabase Auth mediante correo y contraseña. `AuthContext` recupera la sesión existente y escucha cambios de inicio/cierre de sesión.
- Los perfiles de `profiles` contienen un rol y permisos granulares. El menú lateral usa permisos `perm_*` para mostrar módulos; varios módulos consultan además permisos `edit_*` para decidir si presentan controles de edición.
- La asignación de proyectos a usuarios se representa en `user_project_access`.
- Los permisos de interfaz son controles de experiencia, **no una barrera de seguridad suficiente**. Configura políticas RLS restrictivas para cada tabla y políticas de Storage por usuario/rol; prueba los accesos con cuentas reales de cada tipo.
- Revisa las políticas antes de poner datos reales. Algunas migraciones contienen políticas de lectura con `USING (true)`, que permiten lectura amplia a nivel de base de datos si se aplican tal cual. Adecúalas a las reglas de privacidad de la organización.

## Tecnologías

- **Interfaz:** React 19 y JavaScript (JSX).
- **Desarrollo y build:** Vite 7.
- **Navegación:** React Router 7.
- **Datos, autenticación y archivos:** Supabase JS (`@supabase/supabase-js`), PostgreSQL y Supabase Storage.
- **Estilos:** Tailwind CSS 4 y plugin de Vite.
- **Iconos:** Lucide React.
- **Interacciones:** `@hello-pangea/dnd` para arrastrar y soltar.
- **Exportación:** `xlsx` para hojas de cálculo; `jspdf` y `jspdf-autotable` están incluidas como dependencias para documentos PDF.
- **Calidad:** ESLint.

## Requisitos e instalación

- Node.js 20 o superior (`.node-version` indica Node 20; `package.json` requiere `>=20`).
- npm.
- Proyecto Supabase configurado con las tablas, políticas y buckets que requieren los módulos que se vayan a utilizar.

```bash
git clone https://github.com/jeanpstudio/accionandina-dashboard.git
cd accionandina-dashboard
npm install
```

Configura las variables de entorno indicadas a continuación y arranca el servidor:

```bash
npm run dev
```

Vite imprimirá en la terminal la dirección local de desarrollo. Inicia sesión con un usuario configurado en el proyecto Supabase asociado.

## Variables de entorno

Crea un archivo `.env.local` en la raíz (no lo subas al repositorio):

```dotenv
VITE_SUPABASE_URL=https://TU_PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICABLE
```

El cliente Supabase se inicializa en `src/app/supabase.js`. Las variables con prefijo `VITE_` se exponen al bundle del navegador: utiliza únicamente la clave publicable/anónima prevista para cliente y protege los datos mediante RLS. **Nunca uses `service_role`, contraseñas ni secretos de servidor en el frontend.**

Si faltan estas variables, el cliente muestra una advertencia en consola y las operaciones de datos no funcionarán correctamente.

## Base de datos y migraciones

El directorio `supabase/migrations/` contiene migraciones SQL versionadas. Entre las áreas cubiertas están:

- Esquema base de supervisión y campañas de temporada.
- Historial de correcciones en reportes mensuales.
- Registro y configuración de temporadas.
- Comentarios generales de reportes.
- Configuración de proyectos por temporada.
- Ajustes a políticas RLS de proyectos.

La aplicación consulta también entidades de gestión como `profiles`, `partners`, `projects`, `monthly_reports`, `campaigns`, `videos`, `partner_stories`, `personal_tasks`, `meetings`, `press_clippings` y `press_releases`, además de datos de temporada, accesos, tareas y bitácoras. No todas las tablas que usan los módulos están definidas en las migraciones incluidas en el repositorio; algunas pueden pertenecer a la configuración existente del proyecto Supabase.

Aplica las migraciones pendientes en el orden previsto por el proyecto (con Supabase CLI o el flujo de migraciones de tu equipo), revisa cada SQL antes de ejecutarlo y confirma que las políticas RLS y los buckets de Storage correspondan a tu entorno. No ejecutes scripts de producción sin respaldo y revisión.

Buckets referenciados por código incluyen `story-attachments` (Video Lab y Mailing Lab) y `press-images` (Sala de Prensa). Configura las reglas de carga/lectura apropiadas; la aplicación obtiene URL públicas para los archivos que utiliza.

## Estructura del repositorio

```text
src/
├── App.jsx                         # Rutas, autenticación y composición de módulos
├── main.jsx                        # Arranque React, Router y proveedores globales
├── app/supabase.js                 # Cliente Supabase
├── context/
│   ├── AuthContext.jsx             # Sesión y cierre de sesión
│   └── LayoutContext.jsx           # Preferencias responsivas del layout
├── layouts/                        # Layout y navegación lateral
├── features/
│   ├── auth/                       # Inicio de sesión
│   ├── dashboard/                  # Resumen operativo
│   ├── supervision/                # Proyectos, socios, reportes e historial
│   ├── campaigns/                  # Gestión estratégica de campañas
│   ├── stories/                    # Banco y producción de historias
│   ├── videos/                     # Planificación audiovisual
│   ├── mailing/                    # Constructor de correos
│   ├── prensa/                     # Clippings y comunicados
│   ├── admin/                      # Tareas y administración de usuarios
│   └── meetings/                   # Componente de reuniones (sin ruta actual)
├── components/                     # Editores, widgets, modales y pestañas
└── lib/                            # Configuración por temporada y flags

supabase/migrations/                # Migraciones de base de datos
public/                             # Recursos estáticos
```

## Desarrollo y despliegue

Scripts definidos en `package.json`:

| Comando | Uso |
| --- | --- |
| `npm run dev` | Servidor de desarrollo Vite. |
| `npm run build` | Compilación de producción en `dist/`. |
| `npm run preview` | Vista local de la compilación. |
| `npm run lint` | Análisis de código con ESLint. |

El repositorio incluye `vercel.json`, configurado para ejecutar `npm run build`, publicar `dist/` y redirigir las rutas de la SPA a `index.html`. Para desplegar:

1. Importa el repositorio en Vercel.
2. Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en las variables de entorno del proyecto.
3. Despliega y valida login, navegación y operaciones de base de datos con perfiles de distintos permisos.
4. Después de cambiar variables de entorno, genera un nuevo despliegue.

## Notas de alcance

Esta guía se basa en los archivos y rutas presentes en el repositorio. La disponibilidad exacta depende del esquema Supabase, sus políticas, los permisos del perfil y la versión desplegada. En particular, el código incluye un componente de reuniones que no está conectado a una ruta en `App.jsx`; documentarlo aquí no lo habilita en producción. Para verificar el estado vigente, consulta `src/App.jsx`, `src/layouts/Sidebar.jsx`, `src/features/` y `supabase/migrations/`.
