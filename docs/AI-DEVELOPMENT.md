# EloMetrics — Desarrollo frontend asistido por IA

**Autor:** Jaime Romero  
**Fecha:** 2026

## 1. Introducción

EloMetrics es una aplicación web orientada a entrenadores y jugadores de ajedrez que tiene como objetivo facilitar la organización y el registro de los entrenamientos. Surge de la necesidad de centralizar las sesiones de entrenamiento, gestionar grupos de trabajo y compartir material de estudio entre entrenadores y alumnos.

Como parte del desafío propuesto durante mi formación, desarrollé el backend utilizando PHP y Laravel, mientras que para el desarrollo del frontend me apoyé en herramientas de inteligencia artificial (IA).

Antes de comenzar, contaba con conocimientos muy básicos de React y TypeScript. Aproveché esta experiencia para profundizar en estas tecnologías, comprender el código generado y aprender a integrar un cliente web con una API REST.

## 2. Selección de la inteligencia artificial

Antes de iniciar el desarrollo del frontend, consulté a ChatGPT, Gemini y Claude para identificar las herramientas y tecnologías más adecuadas para el proyecto.

| Herramienta | Uso en el proyecto |
| --- | --- |
| Gemini | Recomendación inicial de Google Stitch y Orval. |
| Google Stitch | Generación de una primera propuesta visual de la aplicación. |
| Claude | Revisión y mejora de la documentación OpenAPI del backend. |
| ChatGPT | Planificación, resolución de dudas, explicación de código, diseño visual y elaboración de prompts. |
| Codex | Implementación, modificación y revisión de código directamente sobre el proyecto. |

Finalmente, elegí ChatGPT y Codex como mis principales herramientas de asistencia, tanto por disponer de una suscripción de pago como por la posibilidad de combinar el aprendizaje guiado con la implementación directa de código. ChatGPT me permitió entender y delimitar las tareas, mientras que Codex me permitió abordar las funcionalidades más complejas dentro del repositorio.

## 3. Metodología de trabajo

Comencé con Google Stitch para definir una estructura visual básica. Posteriormente, inicié una conversación con ChatGPT para recibir orientación durante la configuración del proyecto y la implementación de las primeras funcionalidades. Mi intención era comprender la estructura del frontend y el flujo del código antes de delegar tareas más complejas.

Una vez establecidas las bases, incorporé Codex para agilizar el desarrollo, utilizando ChatGPT como apoyo para definir requisitos y elaborar prompts.

Durante el proceso mantuve las siguientes prácticas:

- **TDD:** desarrollo orientado a pruebas, comenzando por definir el comportamiento esperado.
- **Gitflow:** organización del trabajo mediante ramas de desarrollo y funcionalidades.
- **Commits pequeños:** registro de cambios incrementales y específicos.
- **Pull requests:** integración de cada funcionalidad una vez implementada y verificada.
- **Revisión del código:** análisis de las propuestas de la IA y ajustes cuando era necesario.

```mermaid
flowchart TD
    A[Definir requisitos y pruebas] --> B[Elaborar prompt con ChatGPT]
    B --> C[Implementar con Codex]
    C --> D[Revisar código y ejecutar pruebas]
    D --> E{¿Resultado correcto?}
    E -->|No| F[Refinar instrucciones y corregir]
    F --> C
    E -->|Sí| G[Commit]
    G --> H[Pull request al completar la funcionalidad]
```

Esta metodología me permitió conservar el control sobre el desarrollo y utilizar la IA como una herramienta de asistencia integrada en mi flujo de trabajo.

## 4. Registro de interacciones con la IA

Las siguientes interacciones representan distintas etapas del desarrollo. Los prompts y las respuestas se presentan de forma resumida, salvo cuando se indica que son citas textuales.

### 4.1. Planificación y diseño inicial

**Herramientas:** ChatGPT y Google Stitch.

- **Solicitud:** definir las tecnologías y pantallas del frontend a partir de las funcionalidades y roles existentes en mi API.
- **Respuesta:** ChatGPT propuso React, TypeScript, Vite, Tailwind CSS y React Router, y elaboró prompts para generar las primeras interfaces con Stitch.
- **Resultado:** obtuve una base visual adaptable a escritorio y móvil. Descarté funcionalidades propuestas que no estaban contempladas en el backend.

![Propuesta inicial de las interfaces en Google Stitch](screenshots/stitch-initial-design.webp)

### 4.2. Orval y TanStack Query

**Herramienta:** ChatGPT.

**Solicitud (resumen):** valorar la recomendación de utilizar Orval y TanStack Query para generar hooks de React y gestionar estados de carga, errores y caché.

**Respuesta:** la IA explicó cómo Orval podía generar tipos, funciones HTTP y hooks a partir de la especificación OpenAPI, mientras que TanStack Query gestionaría las consultas, mutaciones y la caché.

**Resultado:** incorporé ambas herramientas para reducir la duplicación de código y mantener la comunicación con la API alineada con su contrato.

### 4.3. Configuración inicial y resolución de errores

**Herramienta:** ChatGPT.

Durante la configuración de Orval apareció un error `ENOENT` relacionado con la ubicación de `src/api/axios.ts`. Compartí el error con la IA para identificar su causa.

**Respuesta y resultado:** separé la instancia personalizada de Axios del directorio de código generado. De esta forma pude regenerar los modelos y hooks sin perder la configuración propia del cliente HTTP.

### 4.4. Implementación de la autenticación

**Herramientas:** ChatGPT y Codex.

**Prompt (resumen):**

> Implementar la autenticación utilizando los hooks generados por Orval, Laravel Passport y un proveedor de autenticación. Gestionar la restauración de la sesión y proteger las rutas privadas. Ejecutar las comprobaciones correspondientes al finalizar.

La implementación se realizó progresivamente: inicio de sesión, registro, recuperación del usuario autenticado, protección de rutas, cierre de sesión y limpieza de la caché privada.

**Resultado:** un sistema de autenticación acompañado de pruebas automatizadas. La IA me ayudó a identificar situaciones adicionales, como sesiones expiradas y respuestas asíncronas que podrían afectar a una sesión nueva.

### 4.5. Depuración de pruebas

**Herramientas:** ChatGPT y Codex.

Durante la implementación de respuestas de alumnos, una prueba falló al intentar localizar el botón «Redactar respuesta»:

```tsx
await user.click(
    await screen.findByRole('button', { name: 'Redactar respuesta' })
);
```

Compartí el error de React Testing Library con la IA para revisar el comportamiento esperado de la interfaz y corregir el problema. Después de verificar que las pruebas pasaban, integré la funcionalidad mediante una pull request.

### 4.6. Evolución del diseño visual

**Herramientas:** ChatGPT, generación de imágenes y Codex.

Tras desarrollar las primeras funcionalidades, consideré que el diseño era demasiado básico y decidí explorar una estética retro-tech. Compartí una referencia visual con ChatGPT y pregunté:

> Podemos usarlo como base para el proyecto de elometrics?

La IA generó propuestas visuales que fui revisando y refinando hasta encontrar una identidad más adecuada para la aplicación. Posteriormente, utilicé estas propuestas como referencia para las instrucciones de implementación en Codex.

El resultado mantuvo el borgoña y los tonos cálidos, incorporando una jerarquía visual más clara y una identidad de cuaderno de entrenamiento.

![Dashboard de EloMetrics](screenshots/elometrics-final-design.webp)

El visor de estudios integra el tablero, la navegación entre partidas, la lista de movimientos y el acceso al motor Stockfish dentro de la misma interfaz.

![Visor de partidas de EloMetrics](screenshots/elometrics-study-viewer.webp)

## 5. Análisis del código generado

Los siguientes fragmentos corresponden al código del proyecto y muestran cómo se integran las diferentes responsabilidades del frontend. La IA asistió la configuración y la implementación; Orval, por su parte, genera código de forma automatizada a partir de OpenAPI.

### 5.1. Generación automática del cliente de la API

**Archivo:** `orval.config.ts`

```typescript
import { defineConfig } from 'orval';

export default defineConfig({
    elometrics: {
        input: './api-docs.json',
        output: {
            mode: 'tags-split',
            target: './src/api/generated/endpoints.ts',
            schemas: './src/api/generated/models',
            client: 'react-query',
            httpClient: 'axios',
            override: {
                mutator: {
                    path: './src/api/axios.ts',
                    name: 'customInstance',
                },
            },
        },
    },
});
```

| Configuración | Función |
| --- | --- |
| `input` | Archivo que contiene el contrato OpenAPI. |
| `tags-split` | Organiza el código generado por etiquetas de la API. |
| `target` y `schemas` | Ubicación de las operaciones y modelos generados. |
| `client` | Genera hooks compatibles con TanStack Query. |
| `httpClient` | Utiliza Axios para las peticiones HTTP. |
| `mutator` | Conecta las operaciones generadas con mi cliente Axios personalizado. |

**Ajuste:** mantuve el cliente Axios fuera del directorio generado para evitar perderlo durante futuras regeneraciones.

**Aprendizaje:** comprendí la importancia de mantener OpenAPI como contrato actualizado entre frontend y backend.

### 5.2. Cliente HTTP

**Archivo:** `src/api/axios.ts`

```typescript
export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: {
        Accept: 'application/json',
    },
});
```

La instancia centraliza la URL del backend y las cabeceras comunes. El interceptor de peticiones añade el token Bearer únicamente si la petición se dirige al origen de la API y su ruta no es pública. También registra la sesión asociada a la petición para que el interceptor de respuestas pueda invalidar únicamente la sesión correspondiente cuando recibe un `401 Unauthorized`.

```typescript
export async function customInstance<T>(
    config: AxiosRequestConfig,
    options?: AxiosRequestConfig,
): Promise<T> {
    const response = await api.request<T>({
        ...config,
        ...options,
    });

    return response.data;
}
```

Esta función conecta el código generado por Orval con Axios y devuelve directamente los datos de las respuestas.

**Aprendizaje:** comprendí la función de los interceptores HTTP, las variables de entorno y la centralización de las peticiones autenticadas.

### 5.3. Gestión del estado de autenticación

**Archivo:** `AuthProvider.tsx`

El proveedor utiliza React Context para compartir el estado de autenticación entre los componentes. `useSyncExternalStore` sincroniza los cambios del almacén de sesión con React.

```typescript
const currentUser = useGetCurrentUser({
    query: {
        enabled: Boolean(token),
        queryKey: [...getGetCurrentUserQueryKey(), version],
        retry: false,
        gcTime: 0,
    },
});
```

El hook recupera los datos del usuario cuando existe un token, utilizando la versión de sesión como parte de la clave de consulta. Esto permite distinguir consultas de diferentes sesiones.

```typescript
const logout = useLogout({
    request: { timeout: 10_000 },
    mutation: {
        networkMode: 'always',
        retry: false,
        onMutate: () => getSession().version,
        onSuccess: (_data, _variables, requestVersion) => {
            if (requestVersion === getSession().version) {
                setAccessToken(null);
            }
        },
    },
});
```

El cierre de sesión comprueba que la petición corresponde a la sesión actual antes de eliminar el token. Además, el proveedor cancela y elimina las consultas privadas cuando cambia una sesión previamente autenticada, conservando la consulta pública de disponibilidad del backend.

**Aprendizaje:** entendí cómo gestionar el ciclo de vida de una sesión y evitar que permanezcan datos privados de una sesión anterior en la caché de TanStack Query.

### 5.4. Consumo de la API desde un componente React

**Archivo:** `LoginPage.tsx`

```tsx
login.mutate({
    data: {
        email: String(formData.get('email')),
        password: String(formData.get('password')),
    },
}, {
    onSuccess: ({ token }) => {
        startSession(token.access_token);
        login.reset();
    },
});
```

El componente utiliza `useLogin`, generado por Orval, para enviar las credenciales al backend. Si la petición finaliza correctamente, inicia la sesión mediante el proveedor de autenticación. El componente utiliza también los estados `isPending` e `isError` para deshabilitar temporalmente el botón y presentar mensajes adaptados a las respuestas HTTP `401` y `422`.

**Ajuste:** durante la revisión eliminé mensajes `console.log` que habían quedado en el código tras la depuración.

**Aprendizaje:** comprendí cómo conectar un formulario de React con una API REST y utilizar los estados que proporciona TanStack Query.

### 5.5. Pruebas automatizadas

**Archivo:** `LoginPage.test.tsx`

Utilicé Vitest para ejecutar las pruebas, React Testing Library para verificar el comportamiento de la interfaz y MSW para simular las respuestas HTTP del backend.

| Prueba | Comportamiento esperado |
| --- | --- |
| `renders the login form` | El formulario muestra los campos y el botón correspondientes. |
| `displays an error when credentials are invalid` | La interfaz muestra el mensaje de error ante una respuesta `401`. |
| `redirects to dashboard after successful login` | El usuario accede al dashboard y el token queda almacenado. |

En la prueba de inicio de sesión exitoso, MSW simula las respuestas de `/login` y `/users/me`. Tras completar el formulario, el test verifica el resultado:

```tsx
expect(
    await screen.findByRole('heading', { name: 'Dashboard' })
).toBeInTheDocument();

expect(sessionStorage.getItem('elometrics.accessToken'))
    .toBe('test-token');
```

**Aprendizaje:** aprendí a simular las respuestas de una API, reproducir interacciones del usuario y comprobar el comportamiento del frontend sin necesidad de ejecutar el backend durante estas pruebas.

### 5.6. Resultados de las pruebas

Resultados registrados en la ejecución del 1 de diciembre de 2026:

| Proyecto | Herramienta | Tests aprobados |
| --- | --- | ---: |
| Backend | Pest | 181 |
| Frontend | Vitest | 124 |
| **Total** | | **305** |

En el backend se registraron 573 aserciones y en el frontend se aprobaron los 19 archivos de pruebas. Estos resultados respaldan el proceso de validación, aunque una suite de pruebas no garantiza por sí sola la ausencia de errores.

## 6. Conexión entre frontend y backend

La integración se realizó mediante una API REST desarrollada en Laravel y documentada con OpenAPI. La documentación sirve como entrada para Orval, mientras que la comunicación en tiempo de ejecución se realiza mediante Axios.

```mermaid
flowchart TD
    A[Componentes React] --> B[Hooks de TanStack Query]
    B --> C[Cliente Axios]
    C -->|HTTP y JSON| D[API REST Laravel]
    D --> E[MySQL]
    F[Contrato OpenAPI] --> G[Orval]
    G -->|Generación de código| B
```

El backend aplica las reglas de negocio, la validación, los permisos y la autenticación mediante Laravel Passport. El frontend consume los endpoints y presenta los resultados al usuario.

### Configuración del entorno

La dirección de la API se definió mediante una variable de entorno de Vite:

```env
VITE_API_URL=http://127.0.0.1:8000/api/v1
```

También configuré CORS en Laravel con la orientación de la IA para permitir la comunicación entre el frontend y el backend durante el desarrollo local. La configuración funcionó correctamente.

### Dificultades y soluciones

| Dificultad | Solución |
| --- | --- |
| Cliente Axios no encontrado durante la generación de Orval. | Separar el cliente personalizado del directorio de código generado. |
| Dos instancias del frontend ejecutándose simultáneamente. | Identificar y detener la instancia duplicada. |
| Gestión de sesiones expiradas. | Gestionar las respuestas no autorizadas mediante interceptores y el estado de sesión. |
| Consultas privadas almacenadas en caché al cambiar de sesión. | Cancelar y eliminar las consultas privadas de TanStack Query. |

**Aprendizaje:** comprendí cómo conectar dos aplicaciones independientes mediante un contrato de API, gestionar la autenticación y mantener separadas las responsabilidades de cada proyecto.

## 7. Reflexión personal

Uno de los aspectos más interesantes del proyecto fue trabajar con la metodología TDD. Me permitió comprender la importancia de las pruebas automatizadas y desarrollar nuevas funcionalidades con mayor confianza.

La principal dificultad estuvo relacionada con el diseño de la base de datos, especialmente con las relaciones entre entidades, la integridad de los datos y las consecuencias de las operaciones de eliminación y desvinculación. Tuve que prestar especial atención a qué información debía conservarse y cómo afectaban estos cambios al resto de la aplicación.

Respecto al uso de la inteligencia artificial, considero que es una herramienta capaz de potenciar nuestras ideas, acelerar el desarrollo y facilitar el aprendizaje de nuevas tecnologías. Sin embargo, también encontré situaciones en las que proponía soluciones excesivamente complejas o funcionalidades que no se ajustaban a los requisitos del proyecto.

Esto me permitió comprender la importancia de formular instrucciones precisas, delimitar el alcance de cada tarea y revisar críticamente el código generado antes de incorporarlo al proyecto. También aprendí a utilizar la documentación de la API como punto de conexión entre ambas aplicaciones y a interpretar mejor los errores durante el desarrollo.

Volvería a utilizar esta metodología en futuros proyectos, combinando la asistencia de la IA con buenas prácticas de programación, pruebas automatizadas y control de versiones.

**Mi principal conclusión es que la inteligencia artificial no sustituye el criterio del desarrollador, sino que amplifica sus capacidades.**

## 8. Repositorios del proyecto

| Repositorio | Tecnologías principales | Código fuente |
| --- | --- | --- |
| Backend | PHP, Laravel, MySQL | [api-elometrics](https://github.com/imjrbarreto/api-elometrics) |
| Frontend | React, TypeScript, Vite | [chess-t](https://github.com/imjrbarreto/chess-t) |

Ambos repositorios permiten consultar el código fuente, las pruebas automatizadas y el historial de desarrollo.
