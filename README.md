# Transporte JP Zampa — prototipo interactivo

Prototipo navegable para la presentación del Proyecto Final. Es una demo local en JavaScript vanilla, sin backend ni base de datos. El sistema final previsto utiliza Angular, NestJS y MySQL.

## Roles

- **Administrador**: gestiona viajes, comprobantes, alertas, mantenimiento y operaciones administrativas.
- **Chofer**: consulta sus viajes, historial, liquidaciones, perfil y notificaciones. La vista es de solo lectura.

El login usa un único formulario: un email ingresa como Administrador y un legajo numérico como Chofer.

Credenciales demo:

- Administrador: `juan.zampa@jpzampa.com` / `jpzampa2026`
- Chofer: `1042` / `jpzampa2026`

## Organización

- `app.js`: autenticación, navegación, sesión y eventos generales.
- `data/store.js`: dataset en memoria y reglas del prototipo.
- `roles/administrador/`: pantallas del Administrador.
- `roles/chofer/`: pantallas móviles de consulta del Chofer.
- `modulos/ia/`: asistente IA simulado para el Administrador.
- `docs/`: documentación final y referencias visuales.

## Cómo iniciar

```bash
npm start
```

Abrir [http://localhost:5173](http://localhost:5173). No abrir `index.html` con `file://`, porque los módulos ES necesitan un servidor HTTP.

## Guion breve de demo

1. Ingresar como Administrador.
2. Consultar el dashboard, viajes, alertas y mantenimiento.
3. Abrir Gestión de viajes y revisar el alta de un nuevo viaje.
4. Cerrar sesión desde el menú del perfil.
5. Ingresar como Chofer y consultar Viajes, Historial, Perfil y Notificaciones.

Desde el perfil del Administrador también se puede usar **Reiniciar demo** para volver al dataset inicial sin recargar la página. Los datos se guardan únicamente en memoria y se pierden al recargar.

## Guion completo de 5 minutos

1. Ingresar como Administrador con `juan.zampa@jpzampa.com` y `jpzampa2026`.
2. Revisar el dashboard, la alerta de IEV y la campanita de notificaciones.
3. Crear un viaje desde Gestión de viajes, completarlo y verificar la estimación inteligente.
4. Iniciar el viaje, cargar un comprobante con OCR simulado y finalizarlo para mostrar el IEV.
5. Registrar el pago de la liquidación y consultar Cartera de cheques, Cuentas corrientes y Mantenimiento.
6. Cerrar sesión desde el perfil e ingresar como Chofer con legajo `1042`.
7. Consultar Viajes, Historial, Perfil y Notificaciones en modo solo lectura.

La fuente principal de requisitos es `docs/documentacion.pdf`; las referencias visuales están en `docs/prototipo-administrador.pdf` y `docs/prototipo-chofer.pdf`.
