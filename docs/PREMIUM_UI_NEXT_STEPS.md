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

### Fase 5 — Logros sociales y contenido motivacional

Construir una experiencia de publicación inspirada en la claridad de las rachas de Duolingo, pero con identidad visual propia de NutriFit. El objetivo es que cada entrenamiento terminado pueda convertirse en una pieza de contenido atractiva, verificable y fácil de compartir o descargar.

#### Métricas que se podrán comunicar

- **Días entrenados:** total histórico de días con al menos un bloque completado.
- **Racha actual:** continuidad de entrenamientos según los días programados del usuario; un día de descanso planificado no rompe la racha.
- **Mejor racha:** récord personal alcanzado hasta el momento.
- **Entrenamiento del día:** nombre de la sesión y ejercicios o bloques terminados.
- **Resumen opcional:** duración, calorías aproximadas, porcentaje completado y fecha.
- **Progreso opcional:** comparación elegida por el usuario, por ejemplo peso máximo, sesiones acumuladas o evolución de fuerza. Nunca se mostrará información corporal sensible sin selección explícita.

El backend será la fuente única de estas métricas. La racha no se calculará en el navegador y su regla debe vivir como política de dominio configurable. Una sesión finalizada manualmente conservará su porcentaje real; para sumar a la racha deberá cumplir el criterio mínimo definido por el backend.

#### Flujo de usuario

1. Al terminar un entrenamiento, mostrar una acción secundaria: **Crear publicación**.
2. Abrir un editor de vista previa sin sacar al usuario del resumen de la sesión.
3. Permitir elegir formato, plantilla y datos visibles mediante controles simples.
4. Generar la pieza final con nombre y logotipo de NutriFit, racha, días entrenados y mensaje motivacional.
5. Ofrecer dos acciones claras:
   - **Compartir**, usando el menú nativo del teléfono cuando esté disponible.
   - **Descargar imagen**, para guardarla, aplicarle filtros externos o publicarla más tarde.
6. Si el navegador no soporta compartir archivos, mantener siempre disponible la descarga y una opción para copiar el texto de acompañamiento.

#### Formatos y composición

El generador debe producir, como mínimo:

| Formato | Tamaño | Uso principal |
| --- | ---: | --- |
| Historia vertical | `1080 × 1920` | Instagram Stories, Facebook Stories y estados |
| Publicación vertical | `1080 × 1350` | Feed de Instagram y Facebook |
| Cuadrado | `1080 × 1080` | Publicación multipropósito |

Todas las plantillas compartirán una estructura de marca:

- Logotipo y nombre NutriFit en una zona segura y consistente.
- Número de racha como foco visual principal.
- Resumen del entrenamiento con jerarquía secundaria.
- Mensaje motivacional breve proveniente de un catálogo administrado por el backend.
- Fondo premium en azul noche, grafito y negro, con acentos de marca.
- Espacio visual suficiente para que el contenido no parezca una captura de pantalla de la aplicación.

Se iniciará con tres familias de plantilla: **racha**, **entrenamiento completado** y **progreso personal**. Los filtros internos, fondos fotográficos y composiciones avanzadas quedarán para una segunda iteración; la primera versión priorizará exportación nítida y descarga compatible con editores externos.

#### Contrato backend y modelo de datos

Crear un módulo de logros sociales desacoplado de los componentes visuales:

- `AchievementSummary`: días entrenados, racha actual, mejor racha y última sesión elegible.
- `ShareWorkoutSummary`: sesión, bloques, ejercicios, duración, calorías y porcentaje real.
- `SharePreferences`: métricas autorizadas, formato, plantilla y visibilidad de progreso.
- Endpoint de lectura para preparar el contenido y endpoint de registro para guardar únicamente el evento de exportación o uso de plantilla si se requieren analíticas.
- Identificadores de plantilla y mensajes entregados por API; el frontend no almacenará textos publicitarios ni reglas de racha hardcodeadas.
- Versionar el contrato para que nuevas plantillas no rompan clientes instalados como PWA.

La imagen puede renderizarse inicialmente en el cliente a partir del contrato del backend para obtener respuesta inmediata y permitir trabajo offline. Si más adelante se requiere consistencia tipográfica absoluta, campañas administradas o generación masiva, se podrá mover el render final a un servicio del backend sin cambiar el contrato público.

#### Privacidad y confianza

- Mostrar una vista previa exacta antes de compartir o descargar.
- Mantener ocultos por defecto peso corporal, medidas, cargas máximas y fotografías.
- Solicitar inclusión explícita para cualquier dato de progreso sensible.
- No publicar directamente en una red social sin la acción final del usuario.
- Permitir retirar cualquier métrica opcional sin perder el diseño de la tarjeta.
- Identificar calorías como estimadas y progreso como dato personal, no como promesa médica.

#### Implementación por entregas

**Entrega A — Fundamento de logros**

Estado: **implementada el 13 de diciembre de 2026**.

- [x] Definir la regla backend de días entrenados, racha actual y mejor racha.
- [x] Crear contratos, pruebas de continuidad, descansos programados y sesiones parciales.
- [x] Exponer el resumen en progreso y en el cierre del entrenamiento.

**Entrega B — Generador social MVP**

- Implementar las tres plantillas base y los tres tamaños de exportación.
- Añadir vista previa, selección de datos, descarga PNG y texto sugerido.
- Integrar Web Share API con fallback seguro a descarga.

**Entrega C — Personalización y campaña**

- Añadir temas, fondos, filtros visuales y mensajes motivacionales administrables.
- Permitir comparar progreso seleccionado por el usuario.
- Medir creación, descarga y apertura del menú de compartir sin recolectar el destino ni contenido privado.

#### Criterios de aceptación de la feature

- Una cuenta con historial válido recibe las mismas cifras de días y racha en progreso, cierre de sesión y pieza social.
- Los descansos programados no rompen la racha y las sesiones no elegibles no la inflan.
- La vista previa coincide con el PNG descargado en los tres formatos.
- El logotipo, nombre de NutriFit y contenido permanecen dentro de las zonas seguras de cada red.
- Compartir funciona en navegadores móviles compatibles y siempre existe fallback de descarga.
- El usuario decide qué métricas aparecen y los datos sensibles empiezan desactivados.
- Ninguna regla de negocio, mensaje publicitario o definición de plantilla queda duplicada en componentes del frontend.
- La generación se adapta a iPhone y Android, funciona desde la PWA y no bloquea el cierre del entrenamiento.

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
