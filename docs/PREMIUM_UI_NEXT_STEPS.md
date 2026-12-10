# NutriFit Premium UI — próximos pasos

## Objetivo

Evolucionar NutriFit hacia una experiencia de entrenamiento elegante, sobria y de alta gama, sin sacrificar claridad, accesibilidad ni velocidad durante una sesión.

La dirección visual será **performance premium**: azul noche, grafito, negro suave, superficies gris frío y acentos de color reservados para acciones y estados.

## Diagnóstico actual

La interfaz ya es funcional, clara y consistente en sus flujos principales. Para alcanzar una percepción realmente premium se debe reducir el ruido visual:

- Hay demasiados colores compitiendo dentro de una misma tarjeta.
- Se utilizan muchas cápsulas, bordes y fondos coloreados simultáneamente.
- Los emojis producen un lenguaje más informal que sofisticado.
- Algunos encabezados presentan demasiada información con la misma importancia.
- Verde y ámbar ocupan superficies completas; deben comunicar estado sin dominar la pantalla.
- La jerarquía entre ejercicio, serie, carga, técnica y datos secundarios puede ser más marcada.

## Sistema visual propuesto

### Paleta base

| Rol | Color |
| --- | --- |
| Fondo principal | `#070B14` |
| Superficie elevada | `#101722` |
| Tarjetas | `#151E2B` |
| Bordes | `#263244` |
| Texto principal | `#F8FAFC` |
| Texto secundario | `#94A3B8` |
| Azul de marca | `#3B82F6` |
| Azul destacado | `#60A5FA` |
| Éxito | `#22C55E` |
| Espera | `#F59E0B` |
| Cancelación/error | `#EF4444` |

Los colores semánticos se usarán en indicadores, líneas, barras y acciones puntuales. No deben convertirse en el fondo dominante de tarjetas completas.

### Principios de interfaz

1. Predominio de superficies oscuras con elevación y sombras sutiles.
2. Una sola acción principal claramente identificable por pantalla.
3. Verde exclusivamente para confirmar una acción completada.
4. Menos cápsulas: conservar sólo estado, calorías y serie actual cuando aporten información.
5. Iconografía vectorial consistente en lugar de emojis.
6. Números tabulares y de alta legibilidad para peso, cronómetro y progreso.
7. Espaciado generoso, bordes discretos y alineación vertical uniforme.
8. Transiciones de 180–250 ms sin desplazamientos innecesarios.
9. Contraste y objetivos táctiles compatibles con accesibilidad móvil.
10. Los componentes deben consumir variantes del sistema visual, no estilos aislados por página.

## Experiencia del bloque activo

El componente `ActiveBlockStage` será la referencia para la experiencia de entrenamiento:

- Barra superior compacta con bloque, serie y progreso.
- Nombre del ejercicio como elemento principal.
- Animación dentro de un escenario limpio y uniforme.
- Carga sugerida con alta jerarquía visual.
- Técnica e instrucciones en una superficie secundaria discreta.
- Acción principal fija y accesible con una mano.
- Durante ejercicio y descanso no se renderizarán los demás bloques.

## Orden de implementación

### Fase 1 — Fundamentos

- Crear tokens globales de color, tipografía, espaciado, radios, sombras y movimiento.
- Definir variantes compartidas para superficie, botón, indicador, barra de progreso y estado.
- Establecer iconografía y eliminar emojis funcionales.
- Validar contraste, áreas táctiles y estados de foco.

### Fase 2 — Entrenamiento

- Aplicar el sistema al listado del día y a `ActiveBlockStage`.
- Simplificar encabezados y metadatos de los bloques.
- Refinar cronómetro, carga sugerida, instrucciones y navegación entre ejercicios.
- Mantener colores semánticos como acentos, no como grandes fondos.

### Fase 3 — Producto completo

- Extender el lenguaje visual a dashboard, nutrición, progreso, autenticación y navegación.
- Unificar estados vacíos, carga, error y confirmación.
- Revisar coherencia de escritorio, móvil y modo instalable PWA.

### Fase 4 — Pulido y validación

- Probar en tamaños reales de iPhone y Android.
- Verificar funcionamiento con teclado, lector de pantalla y reducción de movimiento.
- Revisar rendimiento de GIF/imágenes y estabilidad visual.
- Ejecutar una auditoría final de consistencia antes de integrar a la rama principal.

## Criterios de aceptación

- La interfaz utiliza una única identidad visual en todas las secciones.
- Ninguna pantalla combina colores semánticos innecesarios.
- El usuario identifica ejercicio, serie, carga y acción principal en menos de un vistazo.
- No existen saltos de contenido durante ejercicio o descanso.
- Los componentes comparten tokens y variantes reutilizables.
- La experiencia mantiene contraste accesible y objetivos táctiles adecuados.
- La compilación, el flujo móvil y la instalación PWA continúan funcionando.

## Fuera de alcance inmediato

- Cambiar reglas de entrenamiento o nutrición.
- Introducir datos de negocio en el frontend.
- Rediseñar por separado cada pantalla sin crear primero el sistema visual compartido.
