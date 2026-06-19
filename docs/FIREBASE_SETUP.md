# Firebase y Remote Config

1. Crea un proyecto en Firebase Console.
2. Registra una aplicación web.
3. Copia las credenciales en `src/environments/environment.ts` y `src/environments/environment.prod.ts`.
4. En Remote Config crea estos parámetros booleanos:
   - `categories_enabled`: `true` o `false`.
   - `advanced_task_form_enabled`: `true` o `false`.
5. Publica los cambios en Firebase Remote Config.

La app tiene valores locales por defecto en `true`, por lo que compila y funciona aunque las credenciales reales todavía no hayan sido reemplazadas.
