# ADA — Gestión de no conformidades - Agustina Guerendiain

Prueba técnica frontend

Aplicación de consulta y seguimiento de no conformidades (NC), orientada a facilitar la comprensión del estado del trabajo
del equipo, identificar registros que requieren atención y consultar su información detallada.

Se desarrollo el frontend sobre el esqueleto proporcionado y se implemento como plus un endpoint de indicadores agregados en el backend.

## Instalación y ejecución

Se mantiene el procedimiento de instalación y ejecución del proyecto original.
Las instrucciones originales de arranque y las credenciales de prueba se encuentran al final de este documento.

## Tecnologías

### Frontend

- Vue 3
- Vite
- PrimeVue y PrimeIcons
- Pinia
- Vue Router
- Axios
- CSS nativo
- Vitest (agregado)

### Backend

Se mantiene el stack proporcionado. Para el endpoit de agregados utilice criteria, una libreria que ya estaban utlizando previamente.

## Funcionalidades implementadas

### Autenticación

- Inicio de sesión contra la API proporcionada
- Cierre y persistencia de sesión
- Protección de rutas privadas
- Incorporación del token JWT a las peticiones mediante un interceptor de Axios.
- Gestión de errores de autenticación

### Cuadro de mando

El cuadro de mando permite consultar:

- Total de no conformidades
- Cantidad y porcentaje de no conformidades abiertas, en progreso y cerradas
- No conformidades vencidas
- No conformidades de prioridad crítica

Los indicadores de vencimiento y prioridad crítica son interactivos y permiten acceder directamente al listado correspondiente

### Filtros generales

Afectan tanto a los indicadores como al listado:

- Hotel
- Sección
- Rango de fechas de apertura

Los filtros aplicados se representan mediante etiquetas que permiten identificar el contexto de consulta y eliminar cada filtro de forma individual

### Filtros del listado

Afectan únicamente al listado de no conformidades:

- Búsqueda por título o descripción
- Estado
- Prioridad
- Solo vencidas

El filtrado y la paginación se realizan en el servidor

### Detalle de una no conformidad

Permite consultar:

- Identificador, título y descripción
- Hotel y sección
- Estado y prioridad
- Responsable
- Fecha de vencimiento
- Auditoría de origen
- Fechas de apertura y cierre
- Historial de cambios de estado

El historial se representa mediante una línea de tiempo que facilita la comprensión del ciclo de vida de cada NC.
El detalle es de solo lectura. El cambio de estado desde la interfaz no fue implementado en esta entrega.

## Decisiones de diseño y experiencia de usuario

### Organización del cuadro de mando

Se priorizó una visualización que permita responder rápidamente a tres preguntas:

- ¿Qué volumen de trabajo existe?
- ¿En qué estado se encuentra?
- ¿Qué registros requieren especial atención?

Para ello, se organizó la información en tres niveles:

1. Contexto de consulta mediante filtros generales.
2. Resumen visual mediante indicadores.
3. Listado de no conformidades y acceso a su detalle.

La distribución por estado se representa mediante una barra proporcional, acompañada de cantidades y porcentajes.

Se eligió esta representación por su sencillez y porque permite comparar los estados sin ocupar demasiado espacio ni introducir una librería adicional de gráficos.

Los indicadores de vencimiento y prioridad crítica se destacan visualmente y permiten filtrar el listado, reduciendo los pasos necesarios para acceder a la información relevante.

### Separación de filtros

Se decidió diferenciar los filtros generales de los filtros particulares del listado.

Los filtros generales establecen el contexto sobre el que se desea trabajar, mientras que los particulares permiten explorar los registros sin perder la visión global.

Por ejemplo, al seleccionar un hotel y filtrar el listado por estado abierto, los indicadores siguen mostrando la distribución completa de estados de ese hotel.

### Diseño responsive

La interfaz se ha desarrollado siguiendo un enfoque mobile first

Para el listado se utilizaron dos representaciones:

- Tabla en pantallas de escritorio
- Acordeón en dispositivos móviles y tablets

En escritorio se aprovecha el espacio disponible para mostrar y comparar información entre registros.

En dispositivos móviles se priorizan los datos más relevantes de cada no conformidad, dejando la información secundaria disponible al expandir el registro.

Se optó por el acordeón en lugar de una tabla con desplazamiento horizontal o tarjetas que mostraran toda la información simultáneamente.

Esta decisión permite reducir el desplazamiento vertical y mantener visibles los datos necesarios para identificar cada no conformidad.

Ambas representaciones comparten los datos, los filtros y la paginación.

### Identidad visual

Se personalizó el tema de PrimeVue tomando como referencia la identidad visual de Preverisk.

Se buscó mantener una interfaz clara, consistente y adecuada para una herramienta de gestión, utilizando jerarquías visuales, espacios, colores semánticos y componentes
reutilizables.

También se incorporaron estados de carga, mensajes de error y mensajes para consultas sin resultados.

## Ejemplo de consulta

**¿Cuántas no conformidades vencidas tiene el área de cocina del Hotel Cardumen de Tiza y cuáles son?**

1. Iniciar sesión con uno de los usuarios de prueba.
2. Seleccionar el Hotel Cardumen de Tiza.
3. Seleccionar la sección Cocina.
4. Consultar el indicador de no conformidades vencidas.
5. Pulsar sobre el indicador para filtrar el listado.
6. Acceder al detalle de una NC para consultar su descripción, responsable, vencimiento, auditoría e historial.

Durante las comprobaciones realizadas, este contexto devolvió cuatro no conformidades, de las cuales una estaba vencida.

Al pulsar sobre el indicador de vencimiento, el listado mostró únicamente ese registro, conservando el contexto general y el resto de indicadores.

La cantidad de no conformidades vencidas puede variar según la fecha de ejecución.

## Arquitectura frontend

```text
frontend/src/
├── api/           # Servicios y configuración HTTP
├── components/    # Componentes reutilizables de interfaz
├── composables/   # Lógica reactiva y gestión de datos
├── constants/     # Configuración compartida
├── layouts/       # Estructura de las vistas privadas
├── router/        # Navegación y protección de rutas
├── stores/        # Estado global de autenticación
├── theme/         # Personalización del tema de PrimeVue
├── utils/         # Funciones auxiliares
├── views/         # Vistas de la aplicación
├── App.vue
├── main.js
└── style.css      # Variables y estilos globales
```

## Decisiones técnicas

### Separación de responsabilidades

Se separaron los componentes visuales, la gestión de datos, las peticiones HTTP y las funciones auxiliares para facilitar la lectura, el mantenimiento y la reutilización del código.

Los principales composables del cuadro de mando son:

- `useIssueFilters`: gestiona los filtros y construye los parámetros de consulta para el backend

- `useDashboardData`: gestiona las peticiones al backend, los resultados, la paginación y los estados de carga y error

Se utilizaron observadores de Vue para actualizar los datos cuando cambian los parámetros de consulta.

### Gestión del estado

Se utilizó Pinia para gestionar la sesión, ya que se trata de información compartida entre distintas partes de la aplicación.

El estado del cuadro de mando se mantiene mediante la reactividad nativa de Vue y composables.

Se evitó trasladar a un store global información que pertenece únicamente a una vista, si la aplicación creciera esto seria una mejora a implementar.

### Filtrado y paginación en servidor

Inicialmente se contempló el procesamiento de los datos en el cliente. Tras implementar el endpoint de agregados, se optó por trasladar el cálculo de indicadores, el filtrado y la paginación al servidor.

Esto permite reducir la cantidad de información transferida y evita descargar todos los registros para mostrar únicamente una página.

Se mantuvo el contrato original de la API, adaptando el frontend a los parámetros disponibles.

Los indicadores y el listado se consultan de manera independiente:

- Los filtros generales actualizan ambas consultas
- Los filtros particulares y la paginación actualizan únicamente el listado

### Conservación del estado

Se utilizó `KeepAlive` para conservar el estado del cuadro de mando al acceder al detalle de una no conformidad y regresar al listado.

De esta manera, el usuario no pierde los filtros ni la página que estaba consultando.

### Gestión de fechas

Se utilizan funciones auxiliares para formatear y representar las fechas de manera consistente.

Los rangos seleccionados se convierten al formato esperado por la API utilizando la fecha local, evitando desplazamientos de día derivados de conversiones innecesarias a UTC.

El filtro de fechas se aplica únicamente cuando el rango está completo.

### Estilos

Los estilos se organizaron mediante:

- CSS nativo.
- Metodología BEM.
- Estilos scoped por componente.
- Variables CSS globales para colores, tipografía,
  radios y sombras.
- Personalización de los design tokens de PrimeVue.
- Flexbox y CSS Grid.

Se buscó mantener un equilibrio entre la reutilización de estilos y el encapsulamiento de cada componente

## Ampliación del backend — Plus opcional

Se implementó un endpoint de agregados para obtener los indicadores del cuadro de mando directamente desde la base de datos.

### GET /api/issues/summary

Devuelve los indicadores correspondientes a los filtros generales seleccionados.

Requiere autenticación mediante JWT.

#### Parámetros opcionales

| Parámetro | Descripción                            |
| --------- | -------------------------------------- |
| `hotelId` | Identificador del hotel                |
| `section` | Sección                                |
| `from`    | Fecha inicial de apertura (YYYY-MM-DD) |
| `to`      | Fecha final de apertura (YYYY-MM-DD)   |

Las fechas filtran sobre `openedAt`, tanto el día inicial como el final están incluidos.

#### Ejemplo de petición

```http
GET /api/issues/summary?hotelId=1&section=COCINA
```

#### Ejemplo de respuesta

```json
{
  "total": 4,
  "open": 1,
  "inProgress": 2,
  "closed": 1,
  "overdue": 1,
  "critical": 0
}
```

### Criterios de cálculo

- Total: todas las NC que coinciden con los filtros generales.
- Abiertas: NC con estado `OPEN`.
- En progreso: NC con estado `IN_PROGRESS`.
- Cerradas: NC con estado `CLOSED`.
- Vencidas: NC no cerradas cuya fecha de vencimiento es anterior a la fecha actual.
- Críticas: NC de prioridad `CRITICAL`, independientemente de su estado.

### Implementación

Se utilizó Criteria API y funciones de agregación para realizar los cálculos directamente en la base de datos.

Se reutilizaron las specifications existentes para mantener la coherencia de los filtros entre el listado y los indicadores.

La implementación se organizó mediante:

- `IssueSummaryResponse`: estructura de la respuesta.
- `IssueSummaryRepository`: construcción y ejecución de la consulta de agregación.
- `IssueController`: incorporación del nuevo endpoint.

Se documentó el nuevo endpoint mediante Swagger / OpenAPI. El cuadro de mando consume directamente este endpoin para mostrar sus indicadores.

## Cómo probar la aplicación

Una vez iniciados el backend y el frontend siguiendo las instrucciones originales, se pueden comprobar los siguientes escenarios:

- Inicio de sesión con credenciales válidas e inválidas.
- Acceso a rutas privadas y cierre de sesión.
- Carga inicial del cuadro de mando.
- Aplicación y eliminación de filtros generales.
- Combinación de filtros particulares.
- Activación y desactivación de indicadores interactivos.
- Búsqueda por título o descripción.
- Cambio de página y cantidad de registros.
- Consultas sin resultados.
- Acceso al detalle y consulta del historial.
- Conservación de filtros y paginación al regresar al listado.
- Visualización en distintos tamaños de pantalla.

El endpoint de agregados también puede probarse de forma independiente desde Swagger, con y sin filtros.

## Tests

### Frontend

Se añadieron cinco tests unitarios con Vitest para comprobar el comportamiento de `useIssueFilters`:

- Construcción de parámetros generales.
- Independencia de los filtros particulares.
- Aplicación de rangos de fechas completos.
- Activación y desactivación de filtros mediante indicadores.
- Incompatibilidad entre el estado cerrado y el filtro de vencidas.

Para ejecutarlos:

```bash
cd frontend
npm run test
```

Para generar la compilación del frontend:

```bash
cd frontend
npm run build
```

### Backend

Se añadieron cuatro tests de integración para el endpoint de agregados:

- Resumen general.
- Coherencia de los indicadores.
- Consultas sin resultados.
- Rechazo de parámetros inválidos.

Para ejecutar todos los tests del backend:

```bash
cd backend
./mvnw verify
```

También es posible ejecutar los tests mediante Docker,
sin instalar Java localmente. Desde la raíz del proyecto,
en PowerShell:

```powershell
docker run --rm -v "$($PWD.Path)/backend:/app" -w /app eclipse-temurin:22-jdk-alpine sh ./mvnw verify
```

### Validaciones realizadas

Durante el desarrollo se obtuvieron los siguientes resultados:

- Backend: 36 tests superados, incluidos los cuatro añadidos.
- Frontend: 5 tests superados.
- Compilación del frontend correcta.
- Comprobación del endpoint de agregados mediante Swagger.
- Comprobaciones funcionales de navegación, filtros,
  indicadores y paginación.
- Revisión responsive en anchos de 320, 390, 768, 1024
  y 1280 píxeles.

## Qué mejoraría con más tiempo

### Ampliación del cuadro de mando

- Incorporar gráficos de evolución temporal de las NC
  abiertas, cerradas y vencidas.
- Añadir comparativas entre hoteles, secciones y responsables.
- Incorporar indicadores de tiempo medio de resolución,
  porcentaje de cierres dentro de plazo y carga de trabajo.
- Implementar filtrado cruzado entre gráficos (cross-filtering),
  permitiendo que la selección de un elemento de un gráfico
  actualice otras visualizaciones y el listado.
- Evaluar qué indicadores adicionales aportan valor según
  las necesidades reales de los responsables de equipo.

### Funcionalidades

- Implementar el endpoint de cambio de estado y su integración
  con la interfaz, respetando las transiciones válidas y
  registrando los cambios en el historial.
- Incorporar ordenación por columnas utilizando las
  posibilidades que ya ofrece la API.
- Ampliar las opciones de filtrado según las necesidades
  de los usuarios.
- Evaluar la exportación de resultados para facilitar
  la elaboración de informes.

### Rendimiento y gestión de datos

- Incorporar debounce en el buscador para reducir el número
  de peticiones al servidor.
- Implementar un mecanismo de cancelación o control de
  peticiones simultáneas. Actualmente, ante cambios rápidos
  de filtros y respuestas con distinta latencia, una respuesta
  anterior podría sobrescribir los resultados más recientes.
- Optimizar la carga inicial mediante carga diferida de vistas.
- Evaluar estrategias de caché para consultas recurrentes.

### Seguridad y autenticación

- Centralizar la gestión de respuestas HTTP 401.
- Gestionar la expiración de la sesión y la redirección
  al inicio de sesión.
- Evaluar alternativas de almacenamiento del token JWT
  en función de los requisitos de seguridad del proyecto.

### Diseño y accesibilidad

- Profundizar en las comprobaciones de accesibilidad,
  contraste y navegación mediante teclado.
- Mejorar la asociación accesible de determinadas etiquetas
  de los campos de selección.
- Revisar la gestión del foco durante los cambios de vista.
- Consolidar patrones de estilos compartidos a medida que
  crezca la aplicación.
- Realizar pruebas adicionales en dispositivos físicos
  y con usuarios reales.

### Calidad y mantenimiento

- Ampliar los tests unitarios y de integración.
- Incorporar tests de componentes y pruebas end-to-end.
- Añadir cobertura específica para peticiones simultáneas,
  paginación y errores de red.
- Ampliar los tests de correspondencia entre los indicadores
  agregados y los resultados del listado.

## Alcance de la entrega

Se ha priorizado el desarrollo de una interfaz funcional,
responsive y fácil de utilizar, así como una arquitectura
comprensible y mantenible.

Las decisiones se han tomado teniendo en cuenta el alcance
de la prueba técnica, evitando incorporar funcionalidades
o abstracciones que no fueran necesarias para resolver
los objetivos principales.

# Instrucciones originales de instalación y ejecución

# README ANTERIOR

# Prueba técnica ADA: gestión de NC

Mini-plataforma de no conformidades (NC) de auditorías hoteleras. Material de prueba técnica para un perfil front (Vue 3). El back (Spring Boot) es plus opcional.

Contexto, alcance, tiempos y criterios de entrega: [ENUNCIADO.md](./ENUNCIADO.md).

Los datos del seed son 100 % ficticios. No hay clientes, hoteles ni auditorías reales de Preverisk/ADA.

## Cómo arrancar

### Backend

JDK 22, Spring Boot 3.3.0. Maven Wrapper 3.9.6 incluido.

```bash
cd backend
./mvnw spring-boot:run
```

- API: http://localhost:8080
- Swagger UI: http://localhost:8080/swagger-ui.html
- OpenAPI: http://localhost:8080/v3/api-docs
- H2 console: http://localhost:8080/h2-console  
  JDBC URL `jdbc:h2:mem:ada_nc` · usuario `sa` · contraseña vacía

Tests:

```bash
cd backend
./mvnw verify
```

Docker (imagen `eclipse-temurin:22-jdk-alpine`, perfil H2):

```bash
docker build -t ada-nc-api ./backend
docker run --rm -p 8080:8080 ada-nc-api
# o: docker compose --profile api up --build
```

MySQL 8 (opcional):

```bash
docker compose up -d
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=mysql
```

Con MySQL el desplazamiento de fechas del seed solo se aplica en la primera migración. Para refrescar los datos al día de hoy: `docker compose down -v && docker compose up -d`.

Regenerar el SQL de seed (determinista, no hace falta para arrancar):

```bash
python3 backend/scripts/generate_seed.py
```

El seed (8 hoteles, 60 auditorías, 400 NC) cubre los últimos 12 meses hasta el día de arranque.

### Frontend (esqueleto)

Node 20+. Es un punto de partida: login vacío con un TODO.

```bash
cd frontend
npm install
npm run dev
```

http://localhost:5173 — Vite proxifica `/api` hacia `:8080`. CORS también admite el origen `http://localhost:5173` si el cliente llama a `http://localhost:8080` (ver `frontend/.env.example`).

## Usuarios demo

Contraseña de todos: `password`

| Usuario             | Nombre            | Rol     |
| ------------------- | ----------------- | ------- |
| `idoia.cebrian`     | Idoia Cebrián     | AUDITOR |
| `eneko.irigoyen`    | Eneko Irigoyen    | GESTOR  |
| `aranzazu.pellicer` | Aránzazu Pellicer | ADMIN   |

```http
POST /api/auth/login
Content-Type: application/json

{"username":"idoia.cebrian","password":"password"}
```

## API ya implementada

| Método | Ruta                                                                                                             |
| ------ | ---------------------------------------------------------------------------------------------------------------- |
| `POST` | `/api/auth/login`                                                                                                |
| `GET`  | `/api/issues` (`page`, `size`, `sort`, `status`, `priority`, `hotelId`, `section`, `overdue`, `from`, `to`, `q`) |
| `GET`  | `/api/issues/{id}`                                                                                               |
| `GET`  | `/api/hotels`                                                                                                    |
| `GET`  | `/api/audits`                                                                                                    |

Plus opcional (ver enunciado): un endpoint de agregados para el cuadro de mando y `PATCH /api/issues/{id}/status`. El front se puede completar entero con la API ya implementada.
