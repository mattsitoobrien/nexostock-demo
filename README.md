# NexoStock — demo de gestión de inventario

Prototipo web empresarial para presentar cinco casos de uso: **CU-01 Consulta de inventario, CU-02 Recepción de material, CU-03 Salida de material, CU-04 Solicitud de compra y CU-05 Aprobación de solicitudes**.

> **Demo académica:** todos los registros y precios son datos ficticios. Las operaciones se procesan en el navegador y se pierden al recargar la página. No hay backend, persistencia, autenticación real, SAP ni conexión con proveedores.

## Cómo ejecutarla

1. Descomprime o abre esta carpeta en tu equipo.
2. Inicia un servidor estático desde esta carpeta, por ejemplo:

   ```bash
   python -m http.server 8000
   ```

3. Abre <http://localhost:8000> en un navegador moderno.

También puedes abrir `index.html` directamente, aunque un servidor local suele dar una experiencia más consistente. Bootstrap 5.3.3, Bootstrap Icons y la fuente Manrope se cargan desde CDN, por lo que necesitan conexión a internet.

## Qué se puede demostrar

- **CU-01:** consultar, buscar y filtrar materiales; observar mínimos, alertas, lotes y vencimientos; exportar una lista CSV.
- **CU-02:** recibir una cantidad y actualizar el stock; registrar lote y vencimiento de ejemplo.
- **CU-03:** validar stock, evitar salidas superiores a la existencia y advertir si el movimiento deja el material bajo el mínimo. La guía FEFO muestra la lógica de consumir primero el lote con vencimiento más cercano.
- **CU-04:** crear solicitudes con cantidad, prioridad y justificación; consultar el costo referencial y el historial.
- **CU-05:** aprobar o rechazar las solicitudes pendientes y revisar el historial de decisiones.

## Flujo sugerido de demostración — 6 minutos

1. **0:00–0:45 · Presentación.** Introduce NexoStock como prototipo para dar visibilidad a existencias y ordenar el flujo interno de materiales. Aclara que los datos son simulados.
2. **0:45–1:40 · CU-01 Consulta.** Revisa los KPI, busca “casco” y muestra el material bajo mínimo. Explica los indicadores, lotes y la pauta FEFO.
3. **1:40–2:30 · CU-02 Recepción.** Recibe 10 cajas de guantes, agrega una referencia y confirma. Regresa a inventario para mostrar el aumento.
4. **2:30–3:20 · CU-03 Salida.** Registra una salida pequeña de guantes. Opcionalmente prueba una cantidad mayor que el stock para mostrar la validación.
5. **3:20–4:20 · CU-04 Solicitud.** Solicita 20 rollos de cinta de embalaje con prioridad alta y una justificación. Muestra el total referencial y el estado pendiente.
6. **4:20–5:25 · CU-05 Aprobación.** Abre la solicitud nueva, revisa material, stock y justificación, y apruébala. Enseña el historial actualizado.
7. **5:25–6:00 · Cierre.** Resume la trazabilidad del ciclo. Si quieres repetir la demo, usa el botón de restablecer datos en la barra superior.

## Estructura

- `index.html`: shell de la aplicación y carga de Bootstrap 5.
- `styles.css`: diseño adaptable, colores corporativos azul marino, azul, blanco y grises.
- `app.js`: navegación por hash, datos simulados, validaciones y transiciones del flujo.
