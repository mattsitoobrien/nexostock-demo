# NexoStock · Simulador académico SAP MM

Prototipo web en HTML, CSS, JavaScript y Bootstrap 5. Representa cinco casos de uso de gestión de materiales, inspirados en SAP MM y organizados con información del modelo académico Alicorp desarrollado por el grupo.

## Alcance honesto

Es una simulación en el navegador. No es el software SAP ni usa sus pantallas oficiales; no tiene backend, no se conecta a SAP ni a proveedores, y los movimientos y decisiones se pierden al recargar.

## Cómo abrirlo

1. Abre la carpeta en Visual Studio Code.
2. Desde la terminal en esta carpeta ejecuta: python -m http.server 8000
3. Visita http://localhost:8000.

Bootstrap 5 e iconos se cargan desde CDN; se requiere conexión a internet.

## Cinco casos de uso

- CU-01 Consulta de inventario: maestro de materiales, centros, stock, valorización, movimientos, búsqueda, filtros y exportación CSV.
- CU-02 Recepción: registra una entrada 101 simulada con referencia a una orden del modelo.
- CU-03 Salida: simula movimientos 261 (consumo en producción) y 601 (salida por venta), validando el stock.
- CU-04 Solicitud de compra: crea una solicitud local con material, cantidad, prioridad y justificación.
- CU-05 Aprobación de solicitudes: aprueba o rechaza solicitudes y muestra el cambio de estado.

## Datos y supuestos

- Materiales, proveedores, órdenes, movimientos y precios provienen del modelo académico PA1 del grupo.
- Existencias derivadas de stock valorizado / precio estándar en el modelo.
- Mínimos y máximos son parámetros ficticios para mostrar alertas.
- Lotes LOTE-DEMO y vencimientos son ilustrativos.
- Solicitudes SOL-DEMO son ejemplos ficticios añadidos para demostrar CU-05.
- Los cambios se mantienen en memoria hasta recargar o presionar Restablecer.

## Archivos

- index.html: estructura y librerías.
- styles.css: tema responsive inspirado en SAP Fiori.
- data.js: datos del modelo y datos ficticios de demostración.
- app.js: navegación, pantallas, validaciones y acciones de los cinco CU.

## Flujo sugerido

1. CU-01: muestra los materiales, centros y valores del modelo; aclara qué datos son demo.
2. CU-02: elige una orden, revisa material, proveedor y centro, y registra una entrada pequeña.
3. CU-03: registra un consumo 261 pequeño; prueba una cantidad excesiva para mostrar la validación.
4. CU-04: solicita reposición de MAT-10004, que inicia bajo el mínimo de demostración.
5. CU-05: revisa y aprueba o rechaza; explica que no crea una orden real.
6. Regresa a CU-01 y usa Restablecer para repetir.

Descríbelo como un prototipo HTML que representa algunos flujos SAP MM con fines académicos. No afirmes que guarda o envía movimientos a SAP.
