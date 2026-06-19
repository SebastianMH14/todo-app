# Validación realizada

- `npm ci`: instalación limpia de dependencias.
- `npm install @angular/fire firebase`: Firebase SDK y AngularFire agregados.
- `npm install @capacitor/android @capacitor/ios --save-dev`: plataformas móviles agregadas.
- `npm run lint`: validación ESLint correcta.
- `npm run build`: compilación Angular/Ionic correcta.
- `npx cap add android`: estructura Android generada.
- `npx cap add ios`: estructura iOS generada.

Nota: los binarios APK/IPA requieren Android SDK/Xcode y firma local. El proyecto incluye los scripts y la estructura nativa para generarlos en la máquina de entrega.
