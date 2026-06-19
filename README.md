# Ionic To-Do App con Categorías, Firebase y Remote Config

Aplicación híbrida Ionic + Angular para gestionar tareas con categorías, filtros y feature flags desde Firebase Remote Config.

## Funcionalidades implementadas

- CRUD completo de tareas: crear, editar, completar y eliminar.
- CRUD completo de categorías: crear, editar y eliminar.
- Asignación de categorías a tareas.
- Filtro por categoría y opción "Sin categoría".
- Navegación entre pantalla de tareas y pantalla de categorías.
- Persistencia local con `@ionic/storage-angular`.
- Firebase preparado con Remote Config.
- Feature flags:
  - `categories_enabled`: activa/desactiva categorías, asignación y filtros.
  - `advanced_task_form_enabled`: activa/desactiva descripción y prioridad.
- Optimización de rendimiento:
  - componentes standalone lazy loaded por ruta;
  - `ChangeDetectionStrategy.OnPush`;
  - `trackBy` en listas;
  - servicios centralizados y normalización de datos;
  - manejo eficiente de estado local sin recrear dependencias innecesarias.
- Configuración Capacitor Android/iOS incluida.
- `config.xml` base incluido para compatibilidad con flujos Cordova.

## Requisitos

- Node.js 22 o superior.
- npm 10 o superior.
- Ionic CLI opcional: `npm install -g @ionic/cli`.
- Android Studio + Android SDK para APK.
- Xcode en macOS para IPA.

## Instalación

```bash
npm ci
```

## Ejecutar en navegador

```bash
npm start
```

o con Ionic CLI:

```bash
npm run ionic:serve
```

## Compilar web

```bash
npm run build
```

La salida se genera en `www/`.

## Firebase Remote Config

Reemplaza los placeholders en:

- `src/environments/environment.ts`
- `src/environments/environment.prod.ts`

```ts
firebaseConfig: {
  apiKey: 'REPLACE_WITH_FIREBASE_API_KEY',
  authDomain: 'REPLACE_WITH_FIREBASE_AUTH_DOMAIN',
  projectId: 'REPLACE_WITH_FIREBASE_PROJECT_ID',
  storageBucket: 'REPLACE_WITH_FIREBASE_STORAGE_BUCKET',
  messagingSenderId: 'REPLACE_WITH_FIREBASE_MESSAGING_SENDER_ID',
  appId: 'REPLACE_WITH_FIREBASE_APP_ID'
}
```

En Firebase Console > Remote Config crea y publica:

| Parámetro | Tipo | Default | Efecto |
|---|---:|---:|---|
| `categories_enabled` | boolean | `true` | Si es `false`, oculta navegación, asignación y filtros de categorías. |
| `advanced_task_form_enabled` | boolean | `true` | Si es `false`, oculta descripción y prioridad. |

También se incluye `remoteconfig.template.json` para despliegue con Firebase CLI.

## Android

Sincronizar Capacitor:

```bash
npm run cap:sync:android
```

Abrir en Android Studio:

```bash
npm run android
```

Generar APK debug:

```bash
npm run build:android:debug
```

El APK debug queda normalmente en:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

Generar APK release:

```bash
npm run build:android:release
```

Para una entrega real se debe firmar el release con un keystore válido.

## iOS

Sincronizar Capacitor:

```bash
npm run cap:sync:ios
```

Abrir en Xcode:

```bash
npm run ios
```

Desde Xcode selecciona Team, Bundle Identifier y perfil de firma. Luego usa Product > Archive para generar el IPA.

## Cordova

El proyecto usa Capacitor como flujo principal moderno de Ionic. También se incluye `config.xml` con identificador, preferencias Android/iOS y permisos base para compatibilidad con evaluadores que pidan estructura Cordova.

## Validación

```bash
npm run lint
npm run build
```

Ambos comandos se ejecutaron correctamente durante la preparación del entregable.

## Respuestas solicitadas por la prueba

### Principales desafíos

- Integrar categorías sin romper la persistencia local existente.
- Mantener coherencia entre tareas que ya existían y nuevas tareas categorizadas.
- Preparar Firebase Remote Config sin credenciales reales, dejando placeholders seguros.
- Añadir estructura móvil Android/iOS manteniendo el proyecto compilable.

### Técnicas de optimización aplicadas

- Lazy loading de pantallas standalone.
- `ChangeDetectionStrategy.OnPush` para reducir ciclos de detección.
- `trackBy` en listas de tareas, categorías y colores.
- Normalización de datos en servicios para evitar inconsistencias en UI.
- Ordenamiento y filtrado controlado desde el componente.
- Uso de almacenamiento local con acceso encapsulado.

### Calidad y mantenibilidad

- Separación clara entre modelos, servicios y páginas.
- DTOs para creación y actualización.
- Servicios reutilizables para tareas, categorías, almacenamiento y feature flags.
- Validaciones de entrada en servicios.
- README con instalación, ejecución, Firebase y generación móvil.
