# Orbi

Orbi es una plataforma web para educación jurídica, servicios profesionales y comunidad académica.

## Estado actual

La aplicación de producto activa está construida con Next.js. Django permanece como resto inicial y no está conectado al frontend.

Rutas implementadas:

- `/`
- `/servicios`
- `/conviertete-en-profesor`
- `/registro`
- `/iniciar-sesion`
- `/dashboard/estudiante`
- `/dashboard/profesor`
- `/dashboard/profesor/agenda`
- `/dashboard/profesor/servicios`
- `/dashboard/profesor/perfil-publico`
- `/profesores/[slug]`

Los dashboards y formularios actuales usan datos en memoria o validación local. No existe persistencia ni autenticación real.

## Requisitos

- Node.js compatible con Next.js 16
- npm
- Python 3.14 para el resto Django existente

## Ejecutar Next.js

```powershell
cd web
npm install
npm run dev
```

Aplicación: `http://127.0.0.1:3000`

## Verificación

```powershell
cd web
npm run lint
npx tsc --noEmit
npm run build
```

## Ejecutar el resto Django

```powershell
python manage.py check
python manage.py runserver 127.0.0.1:8000
```

## Documentación

- `PRODUCTO.md`: definición del producto.
- `docs/DECISIONES.md`: decisiones pendientes D1-D20.
- `docs/PENDIENTES.md`: pendientes priorizados.
- `docs/DATOS.md`: inventario inicial de datos.
