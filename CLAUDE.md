# CLAUDE.md

Instrucciones para Claude Code en este repositorio. Léelas antes de cualquier cambio y actualízalas cuando se tome una decisión nueva.

## Qué es el proyecto

"Abogado laboralista de bolsillo": SaaS de cumplimiento legal laboral y asesoramiento para pymes españolas de hasta 100 empleados, con una boutique laboral real detrás para escalar consultas.
Canal principal: gestorías (panel multi-cliente). Canal secundario: pymes directas.
Documento de diseño: https://claude.ai/artifact/X2nw6nzkZRvw1PXNE76aN4

## Principios

1. **Coste mínimo.** Servicios gratuitos o baratos hasta tener clientes. No añadir dependencias de pago sin aprobarlo.
2. **Modularidad estricta.** Se pueden añadir o quitar módulos sin romper el núcleo ni otros módulos.
3. **Móvil primero.** Toda pantalla se diseña primero para móvil y se adapta a tablet y escritorio. Instalable como PWA.
4. **Privacidad desde el diseño.** Hay datos de salud (categoría especial RGPD).
5. **El proyecto evoluciona.** Preferir soluciones simples y fáciles de cambiar.

## Stack

- Next.js (App Router) + TypeScript estricto
- Tailwind CSS (mobile-first)
- Supabase (región UE): Postgres, Auth, Storage, pgvector
- API de Claude para análisis y borradores
- Stripe para suscripciones
- Despliegue: Vercel (o Hetzner UE)

## Arquitectura modular

```
src/
  app/             # Rutas de Next.js. Único sitio que une núcleo y módulos (app/session.ts)
  core/            # Núcleo: empresas, usuarios, permisos, facturación, expediente del empleado
    api/           # API pública del núcleo: lo único que pueden importar los módulos
    auth/          # Interfaz de inicio de sesión (AuthService) y modo demo
    registry/      # Registro de módulos (tipos y activación por empresa)
    data/          # Capa de datos: interfaces (ports.ts) y adaptadores (Supabase, memoria)
  modules/
    extincion/     # Periodo de prueba, sanciones, despidos
    semaforo/      # Semáforo de cumplimiento
    protocolos/    # Acoso, desconexión digital (fase 2)
    acuerdos/      # Transacciones, novaciones, pactos (fase 2)
    index.ts       # Lista de módulos instalados: quitar un módulo = quitarlo de aquí
  shared/          # UI y utilidades sin lógica de negocio
supabase/
  migrations/      # Una carpeta o prefijo por módulo
```

Reglas:
- Cada módulo tiene su carpeta, sus tablas (prefijo `mod_<nombre>_`) y un manifiesto (`module.ts`) con nombre, versión, permisos, rutas y eventos.
- Un módulo **nunca** importa código ni lee tablas de otro módulo. Solo usa la API pública del núcleo (`src/core/api`) o eventos.
- El núcleo no depende de ningún módulo.
- Cada módulo se activa o desactiva por empresa (tabla `company_modules`). Si está desactivado, sus rutas y menús no aparecen y nada más falla.
- El expediente del empleado pertenece al núcleo. Los módulos lo leen; no lo duplican.
- **Proveedor de datos intercambiable:** solo `src/core/data/` importa Supabase. El resto usa las interfaces de `ports.ts`. Cambiar de proveedor = escribir otro adaptador, sin tocar módulos.
- **Sin dependencia del proveedor:** usar solo Postgres estándar. Lo único propio de Supabase es `auth.uid()`, encapsulado en `app.current_user_id()`. No usar Edge Functions, Realtime ni otras funciones exclusivas sin aprobarlo. El login también va detrás de una interfaz del núcleo (`src/core/auth/ports.ts`); `src/proxy.ts` exige sesión salvo en modo demostración (sin variables de Supabase).
- La empresa actual se resuelve en `app/session.ts` (`getCurrentCompany`); sin empresa, el usuario va a `/alta`. Los datos se obtienen con `createDataContext` (`src/core/data/index.ts`).
- Las migraciones SQL van en `supabase/migrations/` y, por ahora, se ejecutan a mano en el SQL Editor de Supabase; `tests/migrations.test.ts` exige RLS en cada tabla.
- `tests/architecture.test.ts` comprueba estas reglas; si falla, se corrige el código, nunca el test.

## Multi-empresa y seguridad

- Todas las tablas con datos de cliente llevan `company_id` y Row Level Security activado. Sin excepciones.
- Gestorías: una gestoría puede ver varias empresas solo si están vinculadas a ella.
- Documentos en Storage privado, accesibles con URLs firmadas de corta duración.
- Registrar accesos a datos sensibles (bajas, salud) en un log de auditoría.
- Nunca enviar a la IA más datos de los necesarios. Nunca registrar datos personales en logs.
- Secretos solo en variables de entorno. Nunca en el código.

## IA y contenido jurídico

- Las cartas y documentos se generan a partir de las plantillas de la boutique (`src/modules/<módulo>/templates/`, una por casuística), no desde cero.
- Toda respuesta jurídica muestra sus fuentes (norma, artículo, convenio) y un aviso de que es información jurídica, no asesoramiento personalizado.
- En casos de riesgo alto, ofrecer siempre "Consultar al abogado".
- Idioma de la interfaz y del contenido: español de España.

## Forma de trabajar

- Cambios pequeños, en ramas, con pull request. Nunca directamente en `main`.
- Cada funcionalidad nueva lleva tests.
- Antes de terminar: `npm run lint`, `npm run typecheck`, `npm test`.
- Todo cambio visual se revisa con capturas en móvil (390 px) y ordenador (1280 px): alineación, espaciado y textos cortados. Paleta: azul marino #203447, crema #EAE0CF, tipografía Inter.
- El fundador no es programador: explicar los cambios en lenguaje sencillo en el pull request.
- Si una decisión cambia la arquitectura, actualizar este archivo.
