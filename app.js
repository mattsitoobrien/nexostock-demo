/* NexoStock - Simulador académico SAP MM
   Secciones: datos auxiliares, renderizado de casos de uso y acciones. */
(function () {
  'use strict';
  const seed = window.NexoData;
  const app = document.querySelector('#app');
  const toastEl = document.querySelector('#appToast');
  const toast = new bootstrap.Toast(toastEl, {delay:3200});
  const titles = {'CU-01':'Consulta de inventario','CU-02':'Recepción de material','CU-03':'Salida de material','CU-04':'Solicitud de compra','CU-05':'Aprobación de solicitudes'};
  const initial = {items:structuredClone(seed.items),movements:structuredClone(seed.movements),requests:structuredClone(seed.requests)};
  let items = structuredClone(initial.items);
  let movements = structuredClone(initial.movements);
  let requests = structuredClone(initial.requests);

  // Funciones auxiliares
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function money(value) { return 'S/ ' + Number(value).toLocaleString('es-PE',{minimumFractionDigits:2,maximumFractionDigits:2}); }
  function dateText(value) {
    if (!value) return 'No aplica';
    const p=value.split('-'); return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:value;
  }
  function item(id) { return items.find(function (r) { return r.id===id; }); }
  function vendor(id) { return seed.suppliers.find(function (r) { return r.id===id; }); }
  function inventoryValue(r) { return r.stock*r.price; }
  function stockState(r) { return r.stock<=r.min?'low':r.stock<=r.min*1.25?'warn':'ok'; }
  function statusBadge(r) {
    const s=stockState(r);
    if(s==='low') return '<span class="badge-soft badge-low">Bajo mínimo demo</span>';
    if(s==='warn') return '<span class="badge-soft badge-warn">Cerca del mínimo</span>';
    return '<span class="badge-soft badge-ok">Disponible</span>';
  }
  function stockBar(r) {
    const pct=Math.min(100,Math.round(r.stock/r.max*100)),s=stockState(r);
    return '<div class="d-flex align-items-center gap-2"><div class="progress-thin flex-grow-1"><span class="'+(s==='ok'?'':s)+'" style="width:'+pct+'%"></span></div><small>'+pct+'%</small></div>';
  }
  function heading(code,title,description) {
    return '<div class="page-heading"><div><div class="eyebrow">Gestión de materiales · '+code+'</div><h1>'+title+'</h1><p>'+description+'</p></div><div class="transaction-chip"><i class="bi bi-display"></i><span>Simulación</span><b>· '+code+'</b></div></div>';
  }
  function panel(title,body,note) {
    return '<section class="panel"><div class="panel-header"><div><h2>'+title+'</h2>'+(note?'<p>'+note+'</p>':'')+'</div></div>'+body+'</section>';
  }
  function notify(message) {
    document.querySelector('#toastMessage').textContent=message;
    toastEl.className='toast align-items-center border-0 is-success';toast.show();
  }
  function materialOptions() {
    return '<option value="">Selecciona material...</option>'+items.map(function(r){return '<option value="'+r.id+'">'+r.id+' · '+r.name+' ('+r.stock.toLocaleString('es-PE')+' '+r.unit+')</option>';}).join('');
  }
  function centerOptions(selected) {
    return seed.centers.map(function(c){return '<option'+(c===selected?' selected':'')+'>'+c+'</option>';}).join('');
  }

  // CU-01: consulta y exportación del inventario
  function inventoryRow(r) {
    const search=[r.id,r.name,r.group,r.center,r.type].join(' ').toLowerCase();
    return '<tr data-search="'+esc(search)+'" data-group="'+esc(r.group)+'"><td><span class="code">'+r.id+'</span><div class="subline">'+r.type+'</div></td>'+
      '<td><div class="material-name">'+r.name+'</div><div class="subline">'+r.group+'</div></td><td>'+r.center+'</td>'+
      '<td><strong>'+r.stock.toLocaleString('es-PE')+'</strong> '+r.unit+'<div class="subline">Mín. demo: '+r.min.toLocaleString('es-PE')+'</div></td>'+
      '<td>'+stockBar(r)+'</td><td>'+statusBadge(r)+'</td><td><span class="code">'+r.lot+'</span><div class="subline">Vence demo: '+dateText(r.expiry)+'</div></td><td>'+money(inventoryValue(r))+'</td></tr>';
  }
  function movementRow(m) {
    const r=item(m.item),inbound=m.type.indexOf('101')===0;
    return '<tr><td><span class="code">'+m.id+'</span></td><td><span class="code">'+m.item+'</span><div class="subline">'+(r?r.name:'')+'</div></td>'+
      '<td><span class="badge-soft '+(inbound?'badge-ok':'badge-info')+'">'+m.type+'</span></td><td>'+(inbound?'+':'−')+m.qty.toLocaleString('es-PE')+' '+(r?r.unit:'')+
      '</td><td>'+m.center+'</td><td><span class="code">'+m.ref+'</span></td><td>'+dateText(m.date)+'</td></tr>';
  }
  function renderInventory() {
    const low=items.filter(function(r){return r.stock<=r.min;}).length;
    const units=items.reduce(function(sum,r){return sum+r.stock;},0);
    const total=items.reduce(function(sum,r){return sum+inventoryValue(r);},0);
    const alertRows=items.filter(function(r){return r.stock<=r.min*1.25;});
    const groups=Array.from(new Set(items.map(function(r){return r.group;})));
    app.innerHTML=heading('CU-01','Consulta de inventario','Consulta materiales, centros, niveles de stock y movimientos del modelo del grupo.')+
      '<div class="stat-grid"><div class="stat-card"><div class="stat-top">Materiales del modelo<span class="stat-icon"><i class="bi bi-boxes"></i></span></div><div class="stat-value">'+items.length+'</div><div class="stat-foot">Maestro académico</div></div>'+
      '<div class="stat-card"><div class="stat-top">Unidades registradas<span class="stat-icon"><i class="bi bi-stack"></i></span></div><div class="stat-value">'+units.toLocaleString('es-PE')+'</div><div class="stat-foot">UMs distintas · indicador visual</div></div>'+
      '<div class="stat-card"><div class="stat-top">Alertas de reposición<span class="stat-icon"><i class="bi bi-exclamation-triangle"></i></span></div><div class="stat-value">'+low+'</div><div class="stat-foot">Según mínimo de demostración</div></div>'+
      '<div class="stat-card"><div class="stat-top">Stock valorizado<span class="stat-icon"><i class="bi bi-currency-exchange"></i></span></div><div class="stat-value" style="font-size:19px">'+money(total)+'</div><div class="stat-foot">Modelo PA1 · valores del grupo</div></div></div>'+
      '<div class="callout mb-3"><strong>Datos:</strong> materiales, proveedores, órdenes, movimientos y precios provienen del modelo académico PA1. Mínimos, máximos, lotes y vencimientos son ficticios para esta demo.</div>'+
      '<div class="dashboard-grid"><div>'+panel('Maestro de materiales','<div class="panel-body"><div class="table-tools"><div class="search-box"><i class="bi bi-search"></i><input class="form-control" id="searchInput" placeholder="Buscar código, material o centro..."></div><select class="form-select filter-select" id="groupFilter"><option value="">Todos los grupos</option>'+groups.map(function(g){return '<option>'+g+'</option>';}).join('')+'</select><button class="outline-btn" id="exportBtn"><i class="bi bi-download"></i> CSV</button></div><div class="table-responsive"><table class="table"><thead><tr><th>Material</th><th>Descripción · grupo</th><th>Centro</th><th>Stock · mínimo</th><th>Nivel</th><th>Estado</th><th>Lote · vence (demo)</th><th>Valor stock</th></tr></thead><tbody id="inventoryBody">'+items.map(inventoryRow).join('')+'</tbody></table></div><div class="empty-state" id="emptyState" style="display:none">No se encontraron materiales.</div></div>','Datos del maestro del caso.')+'</div>'+
      '<div>'+panel('Revisión del almacén','<div class="panel-body">'+(alertRows.length?'<div class="alert-row"><i class="bi bi-exclamation-triangle-fill"></i><span><strong>'+alertRows.length+' material(es) requieren atención</strong><br>Los umbrales se configuraron solo para la demo.</span></div>':'<div class="callout success">Sin alertas de reposición.</div>')+
      '<div class="activity-list">'+alertRows.map(function(r){return '<div class="activity-item"><div class="activity-icon"><i class="bi bi-box"></i></div><div class="activity-text"><strong>'+r.name+'</strong><span>Stock '+r.stock.toLocaleString('es-PE')+' '+r.unit+' · mínimo demo '+r.min.toLocaleString('es-PE')+'</span></div><span class="badge-soft badge-low">Revisar</span></div>';}).join('')+'</div><div class="callout warning mt-3"><strong>FEFO:</strong> si hay vencimientos, prioriza la salida del lote que vence primero. Fechas ilustrativas.</div></div>','')+'</div></div>'+
      panel('Movimientos de materiales del modelo PA1','<div class="table-responsive"><table class="table"><thead><tr><th>Documento</th><th>Material</th><th>Tipo</th><th>Cantidad</th><th>Centro · almacén</th><th>Referencia</th><th>Fecha</th></tr></thead><tbody>'+movements.slice().reverse().map(movementRow).join('')+'</tbody></table></div>','Documentos de ejemplo MB-900001 a MB-900005.')+
      '<div class="demo-note">La suma combina KG, TON, UN y CAJ; se muestra como indicador visual, no como magnitud comparable.</div>';
    document.querySelector('#searchInput').oninput=filterInventory;
    document.querySelector('#groupFilter').onchange=filterInventory;
    document.querySelector('#exportBtn').onclick=exportCsv;
  }
  function filterInventory() {
    const q=document.querySelector('#searchInput').value.toLowerCase(),g=document.querySelector('#groupFilter').value;
    let count=0;
    document.querySelectorAll('#inventoryBody tr').forEach(function(row){
      const show=row.dataset.search.indexOf(q)>=0&&(!g||row.dataset.group===g);
      row.style.display=show?'':'none';if(show)count++;
    });
    document.querySelector('#emptyState').style.display=count?'none':'block';
  }
  function exportCsv() {
    const header='Código,Material,Grupo,Tipo,Centro,Stock,Unidad,Mínimo demo,Precio estándar,Valor stock,Lote demo,Vencimiento demo';
    const rows=items.map(function(r){return [r.id,r.name,r.group,r.type,r.center,r.stock,r.unit,r.min,r.price,inventoryValue(r),r.lot,r.expiry].map(function(v){return '"'+String(v).replaceAll('"','""')+'"';}).join(',');});
    const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff'+[header].concat(rows).join('\n')],{type:'text/csv;charset=utf-8'}));
    link.download='nexostock-alicorp-demo.csv';link.click();URL.revokeObjectURL(link.href);notify('Se descargó el CSV de demostración.');
  }

  // CU-02 y CU-03: entradas y salidas
  function renderMovement(route) {
    const receipt=route==='CU-02';
    const orders=seed.orders.map(function(o){return '<option value="'+o.id+'">'+o.id+' · '+o.item+' · '+o.qty.toLocaleString('es-PE')+'</option>';}).join('');
    const suppliers=seed.suppliers.map(function(v){return '<option value="'+v.id+'">'+v.id+' · '+v.name+'</option>';}).join('');
    const typeField=receipt?'<select class="form-select" id="moveType"><option>101 · Entrada por OC</option></select>':'<select class="form-select" id="moveType"><option>261 · Consumo en producción</option><option>601 · Salida por venta</option></select>';
    const extraFields=receipt?'<div><label class="form-label" for="moveRef">Orden de compra</label><select class="form-select" id="moveRef"><option value="">Selecciona referencia...</option>'+orders+'</select></div><div><label class="form-label" for="moveSupplier">Proveedor</label><select class="form-select" id="moveSupplier"><option value="">Selecciona proveedor...</option>'+suppliers+'</select></div><div><label class="form-label" for="moveLot">Lote demo</label><input class="form-control" id="moveLot" placeholder="LOTE-DEMO-001"></div><div><label class="form-label" for="moveExpiry">Vencimiento demo</label><input class="form-control" id="moveExpiry" type="date"></div>':
      '<div><label class="form-label" for="moveRef">Documento de referencia</label><input class="form-control" id="moveRef" placeholder="Orden de producción o venta"></div><div><label class="form-label" for="moveArea">Área responsable</label><input class="form-control" id="moveArea" placeholder="Ej. producción"></div>';
    app.innerHTML=heading(route,receipt?'Recepción de material':'Salida de material',receipt?'Registra una entrada con referencia a una orden del modelo.':'Registra un consumo o salida por venta y valida el stock.')+
      '<div class="form-layout"><div>'+panel(receipt?'Registrar entrada · movimiento 101':'Registrar salida · movimiento 261 o 601','<div class="panel-body"><form id="movementForm" novalidate><div class="form-grid">'+
      '<div class="full"><label class="form-label" for="moveItem">Material *</label><select class="form-select" id="moveItem">'+materialOptions()+'</select><div class="inline-error">Selecciona material.</div></div>'+
      '<div><label class="form-label" for="moveQty">Cantidad *</label><input class="form-control" id="moveQty" type="number" min="1" step="1" placeholder="Cantidad entera"><div class="inline-error">Ingresa un entero mayor que cero.</div></div>'+
      '<div><label class="form-label" for="moveType">Tipo de movimiento</label>'+typeField+'</div>'+extraFields+
      '<div><label class="form-label" for="moveCenter">Centro / almacén</label><select class="form-select" id="moveCenter">'+centerOptions(receipt?seed.centers[0]:seed.centers[3])+'</select></div>'+
      '<div><label class="form-label" for="moveDate">Fecha</label><input class="form-control" id="moveDate" type="date" value="2026-12-11"></div>'+
      '<div class="full"><label class="form-label" for="moveNote">Observación</label><textarea class="form-control" id="moveNote" rows="2" placeholder="Comentario opcional"></textarea></div></div>'+
      '<div id="movementError" class="callout warning mt-3" style="display:none"></div><div class="d-flex justify-content-end gap-2 mt-3"><button type="button" class="outline-btn" id="cancelMovement">Cancelar</button><button type="submit" class="primary-btn"><i class="bi bi-check2-circle"></i>Contabilizar en demo</button></div></form><div class="demo-note">Actualiza solo el navegador; no crea un documento SAP.</div></div>','Formulario académico inspirado en SAP MM.')+'</div>'+
      '<div>'+panel('Vista previa del material','<div class="panel-body" id="movementPreview"><div class="empty-state"><i class="bi bi-box"></i>Selecciona material.</div></div>','Revisa stock y centro antes de confirmar.')+
      panel('Referencia del modelo','<div class="panel-body"><div class="callout">'+(receipt?'101 · Entrada por orden de compra':'261 · Consumo en producción / 601 · Salida por venta')+'</div><div class="activity-item mt-2"><div class="activity-icon"><i class="bi bi-database"></i></div><div class="activity-text"><strong>Documentos del informe</strong><span>MB-900001 a MB-900005 · modelo PA1</span></div></div></div>','')+'</div></div>';
    document.querySelector('#moveItem').onchange=updateMovePreview;
    document.querySelector('#cancelMovement').onclick=function(){navigate('CU-01');};
    if(receipt)document.querySelector('#moveRef').onchange=function(event){
      const order=seed.orders.find(function(o){return o.id===event.target.value;});if(!order)return;
      document.querySelector('#moveItem').value=order.item;document.querySelector('#moveSupplier').value=order.supplier;
      document.querySelector('#moveCenter').value=order.center;updateMovePreview();
    };
    document.querySelector('#movementForm').onsubmit=function(event){submitMovement(event,receipt);};
  }
  function updateMovePreview() {
    const r=item(document.querySelector('#moveItem').value),box=document.querySelector('#movementPreview');
    if(!r){box.innerHTML='<div class="empty-state"><i class="bi bi-box"></i>Selecciona material.</div>';return;}
    box.innerHTML='<div class="material-name">'+r.name+'</div><div class="subline">'+r.id+' · '+r.type+'</div><div class="item-summary"><div><span>Centro</span><strong>'+r.center+'</strong></div><div><span>Stock actual</span><strong>'+r.stock.toLocaleString('es-PE')+' '+r.unit+'</strong></div><div><span>Mínimo demo</span><strong>'+r.min.toLocaleString('es-PE')+' '+r.unit+'</strong></div><div><span>Lote demo</span><strong>'+r.lot+'</strong></div></div><div class="mt-3">'+stockBar(r)+'</div>';
  }
  function validField(el,ok) { el.parentElement.classList.toggle('has-error',!ok);return ok; }
  function submitMovement(event,receipt) {
    event.preventDefault();
    const select=document.querySelector('#moveItem'),qtyInput=document.querySelector('#moveQty'),r=item(select.value),qty=Number(qtyInput.value);
    const valid=validField(select,!!r)&validField(qtyInput,Number.isInteger(qty)&&qty>0);if(!valid)return;
    const error=document.querySelector('#movementError');error.style.display='none';
    if(!receipt&&qty>r.stock){error.style.display='block';error.innerHTML='<strong>Stock insuficiente.</strong> Disponible: '+r.stock.toLocaleString('es-PE')+' '+r.unit+'.';validField(qtyInput,false);return;}
    if(!receipt&&qty>r.stock-r.min&&!window.confirm('La salida dejará el material bajo el mínimo de demostración. ¿Continuar?'))return;
    const refInput=document.querySelector('#moveRef'),order=receipt&&seed.orders.find(function(o){return o.id===refInput.value;});
    const type=document.querySelector('#moveType').value;
    if(receipt)r.stock+=qty;else r.stock-=qty;
    if(receipt){const lot=document.querySelector('#moveLot').value.trim(),expiry=document.querySelector('#moveExpiry').value;if(lot)r.lot=lot;if(expiry)r.expiry=expiry;}
    const serial=movements.filter(function(m){return m.id.indexOf('MB-DEMO-')===0;}).length+1;
    movements.push({id:'MB-DEMO-'+String(serial).padStart(3,'0'),item:r.id,type:type,qty:qty,center:document.querySelector('#moveCenter').value,ref:(order&&order.id)||refInput.value||'MOV-DEMO',date:document.querySelector('#moveDate').value});
    notify((receipt?'Entrada':'Salida')+' registrada en la demo. Nuevo stock: '+r.stock.toLocaleString('es-PE')+' '+r.unit+'.');navigate('CU-01');
  }

  // CU-04: solicitud de compra
  function requestTable() {
    const rows=requests.map(function(q){
      const r=item(q.item),v=vendor(q.supplier),badge=q.status==='Pendiente'?'badge-warn':q.status==='Aprobada'?'badge-ok':'badge-low';
      return '<tr><td><span class="code">'+q.id+'</span></td><td><div class="material-name">'+(r?r.name:q.item)+'</div><div class="subline">'+q.qty+' '+(r?r.unit:'')+'</div></td><td>'+(v?v.name:'Por definir')+'</td><td>'+q.requester+'</td><td>'+dateText(q.date)+'</td><td><span class="badge-soft '+badge+'">'+q.status+'</span></td></tr>';
    }).join('');
    return panel('Solicitudes de ejemplo y de esta sesión','<div class="table-responsive"><table class="table"><thead><tr><th>Solicitud</th><th>Material · cantidad</th><th>Proveedor ref.</th><th>Solicitante</th><th>Fecha</th><th>Estado</th></tr></thead><tbody>'+rows+'</tbody></table></div>','SOL-DEMO son registros ficticios.');
  }
  function renderRequest() {
    const vendors=seed.suppliers.map(function(v){return '<option value="'+v.id+'">'+v.id+' · '+v.name+'</option>';}).join('');
    app.innerHTML=heading('CU-04','Solicitud de compra','Registra una necesidad de abastecimiento para revisión del responsable.')+
      '<div class="form-layout"><div>'+panel('Crear solicitud de compra','<div class="panel-body"><form id="requestForm" novalidate><div class="form-grid">'+
      '<div class="full"><label class="form-label" for="reqItem">Material *</label><select class="form-select" id="reqItem">'+materialOptions()+'</select><div class="inline-error">Selecciona material.</div></div>'+
      '<div><label class="form-label" for="reqQty">Cantidad requerida *</label><input class="form-control" id="reqQty" type="number" min="1" step="1" placeholder="Cantidad entera"><div class="inline-error">Ingresa un entero mayor que cero.</div></div>'+
      '<div><label class="form-label" for="reqPriority">Prioridad</label><select class="form-select" id="reqPriority"><option>Media</option><option>Alta</option><option>Baja</option></select></div>'+
      '<div class="full"><label class="form-label" for="reqSupplier">Proveedor referencial</label><select class="form-select" id="reqSupplier"><option value="">Por definir</option>'+vendors+'</select><div class="form-hint">No se genera ni envía una orden de compra.</div></div>'+
      '<div class="full"><label class="form-label" for="reqReason">Justificación *</label><textarea class="form-control" id="reqReason" rows="3" placeholder="Explica brevemente la necesidad"></textarea><div class="inline-error">Escribe al menos 8 caracteres.</div></div></div>'+
      '<div class="callout mt-3">Al enviar, el estado pasa a <strong>Pendiente</strong> en la bandeja de la demo.</div><div class="d-flex justify-content-end gap-2 mt-3"><button type="button" class="outline-btn" id="cancelRequest">Cancelar</button><button type="submit" class="primary-btn"><i class="bi bi-send"></i>Enviar solicitud demo</button></div></form></div>','Solicitud local, no transmitida a SAP.')+'</div>'+
      '<div>'+panel('Resumen de solicitud','<div class="panel-body" id="requestPreview"><div class="empty-state"><i class="bi bi-file-earmark-text"></i>Selecciona material y cantidad.</div></div>','Validación previa.')+
      panel('Flujo de compra','<div class="panel-body"><div class="activity-list"><div class="activity-item"><div class="activity-icon">1</div><div class="activity-text"><strong>Solicitud enviada</strong><span>Estado pendiente</span></div></div><div class="activity-item"><div class="activity-icon">2</div><div class="activity-text"><strong>Revisión responsable</strong><span>Aprobar o rechazar en CU-05</span></div></div><div class="activity-item"><div class="activity-icon">3</div><div class="activity-text"><strong>Orden de compra</strong><span>Fuera de esta simulación</span></div></div></div></div>','')+'</div></div><div class="section-gap">'+requestTable()+'</div>';
    document.querySelector('#reqItem').onchange=updateRequestPreview;document.querySelector('#reqQty').oninput=updateRequestPreview;document.querySelector('#reqSupplier').onchange=updateRequestPreview;
    document.querySelector('#cancelRequest').onclick=function(){navigate('CU-01');};document.querySelector('#requestForm').onsubmit=submitRequest;
  }
  function updateRequestPreview() {
    const r=item(document.querySelector('#reqItem').value),qty=Number(document.querySelector('#reqQty').value),v=vendor(document.querySelector('#reqSupplier').value),box=document.querySelector('#requestPreview');
    if(!r){box.innerHTML='<div class="empty-state"><i class="bi bi-file-earmark-text"></i>Selecciona material y cantidad.</div>';return;}
    box.innerHTML='<div class="material-name">'+r.name+'</div><div class="subline">'+r.id+' · '+r.type+'</div><div class="item-summary"><div><span>Stock actual</span><strong>'+r.stock.toLocaleString('es-PE')+' '+r.unit+'</strong></div><div><span>Costo referencial</span><strong>'+(qty>0?money(qty*r.price):money(r.price)+' / unidad')+'</strong></div><div><span>Centro</span><strong>'+r.center+'</strong></div><div><span>Proveedor</span><strong>'+(v?v.id:'Por definir')+'</strong></div></div>'+(r.stock<=r.min?'<div class="callout warning mt-3">Stock bajo el mínimo de demostración.</div>':'');
  }
  function submitRequest(event) {
    event.preventDefault();
    const select=document.querySelector('#reqItem'),qtyInput=document.querySelector('#reqQty'),reasonInput=document.querySelector('#reqReason');
    const r=item(select.value),qty=Number(qtyInput.value),reason=reasonInput.value.trim();
    const valid=validField(select,!!r)&validField(qtyInput,Number.isInteger(qty)&&qty>0)&validField(reasonInput,reason.length>=8);if(!valid)return;
    const serial=requests.filter(function(q){return q.id.indexOf('SOL-DEMO-')===0;}).length+1;
    requests.unshift({id:'SOL-DEMO-'+String(serial).padStart(3,'0'),item:r.id,qty:qty,priority:document.querySelector('#reqPriority').value,reason:reason,requester:'María Cárdenas',date:'2026-12-11',status:'Pendiente',supplier:document.querySelector('#reqSupplier').value});
    notify('Solicitud creada y pendiente de aprobación.');navigate('CU-05');
  }

  // CU-05: revisión y decisión
  function approvalCard(q) {
    const r=item(q.item),v=vendor(q.supplier);
    return '<article class="approval-card"><div class="approval-top"><div><h3>'+(r?r.name:q.item)+'</h3><div class="approval-meta"><span class="code">'+q.id+'</span> · '+dateText(q.date)+' · '+q.requester+'</div></div><span class="badge-soft '+(q.priority==='Alta'?'badge-low':'badge-warn')+'">Prioridad '+q.priority+'</span></div>'+
      '<p class="approval-desc">'+esc(q.reason)+'</p><div class="approval-footer"><span class="badge-soft badge-neutral">Solicita '+q.qty+' '+(r?r.unit:'')+'</span><span class="badge-soft '+(r&&r.stock<=r.min?'badge-low':'badge-info')+'">Stock '+(r?r.stock.toLocaleString('es-PE'):'—')+' · Mín. demo '+(r?r.min.toLocaleString('es-PE'):'—')+'</span><span class="subline">'+(v?v.name:'Proveedor por definir')+' · '+(r?money(r.price*q.qty):'')+'</span><span class="ms-auto"><button class="outline-btn" data-id="'+q.id+'" data-status="Rechazada"><i class="bi bi-x-lg"></i>Rechazar</button> <button class="primary-btn" data-id="'+q.id+'" data-status="Aprobada"><i class="bi bi-check-lg"></i>Aprobar</button></span></div></article>';
  }
  function renderApprovals() {
    const pending=requests.filter(function(q){return q.status==='Pendiente';}),done=requests.filter(function(q){return q.status!=='Pendiente';});
    const total=pending.reduce(function(sum,q){const r=item(q.item);return sum+(r?r.price*q.qty:0);},0);
    const history=done.map(function(q){const r=item(q.item);return '<tr><td><span class="code">'+q.id+'</span></td><td>'+(r?r.name:q.item)+'</td><td>'+q.qty+' '+(r?r.unit:'')+'</td><td>'+q.requester+'</td><td><span class="badge-soft '+(q.status==='Aprobada'?'badge-ok':'badge-low')+'">'+q.status+'</span></td></tr>';}).join('');
    app.innerHTML=heading('CU-05','Aprobación de solicitudes','Revisa la necesidad y registra una decisión de demostración.')+
      '<div class="stat-grid"><div class="stat-card"><div class="stat-top">Pendientes<span class="stat-icon"><i class="bi bi-hourglass-split"></i></span></div><div class="stat-value">'+pending.length+'</div><div class="stat-foot">Esperan decisión demo</div></div>'+
      '<div class="stat-card"><div class="stat-top">Aprobadas<span class="stat-icon"><i class="bi bi-check2-circle"></i></span></div><div class="stat-value">'+requests.filter(function(q){return q.status==='Aprobada';}).length+'</div><div class="stat-foot">Solicitudes de ejemplo</div></div>'+
      '<div class="stat-card"><div class="stat-top">Rechazadas<span class="stat-icon"><i class="bi bi-x-circle"></i></span></div><div class="stat-value">'+requests.filter(function(q){return q.status==='Rechazada';}).length+'</div><div class="stat-foot">Solicitudes de ejemplo</div></div>'+
      '<div class="stat-card"><div class="stat-top">Importe solicitado<span class="stat-icon"><i class="bi bi-cash-stack"></i></span></div><div class="stat-value" style="font-size:18px">'+money(total)+'</div><div class="stat-foot">Estimación referencial</div></div></div>'+
      '<div class="dashboard-grid"><div>'+panel('Bandeja de solicitudes pendientes',pending.length?pending.map(approvalCard).join(''):'<div class="empty-state"><i class="bi bi-check2-circle"></i>No hay solicitudes pendientes.</div>','Decisiones locales para mostrar cambio de estado.')+'</div><div>'+
      panel('Criterios de revisión','<div class="panel-body"><div class="activity-list"><div class="activity-item"><div class="activity-icon"><i class="bi bi-box"></i></div><div class="activity-text"><strong>Revisar stock</strong><span>Comparar con el mínimo demo</span></div></div><div class="activity-item"><div class="activity-icon"><i class="bi bi-card-text"></i></div><div class="activity-text"><strong>Leer justificación</strong><span>Evaluar necesidad y cantidad</span></div></div><div class="activity-item"><div class="activity-icon"><i class="bi bi-check2-square"></i></div><div class="activity-text"><strong>Registrar decisión</strong><span>Aprobación o rechazo</span></div></div></div><div class="callout warning mt-3">La aprobación no crea una orden real ni se transmite a SAP.</div></div>','')+'</div></div>'+
      panel('Historial de decisiones','<div class="table-responsive"><table class="table"><thead><tr><th>Solicitud</th><th>Material</th><th>Cantidad</th><th>Solicitante</th><th>Estado</th></tr></thead><tbody>'+(history||'<tr><td colspan="5"><div class="empty-state">Aún no hay decisiones registradas.</div></td></tr>')+'</tbody></table></div>','Los cambios duran lo que dura la sesión.');
    document.querySelectorAll('[data-status]').forEach(function(button){button.onclick=function(){decide(button.dataset.id,button.dataset.status);};});
  }
  function decide(id,status) {
    const q=requests.find(function(r){return r.id===id;});if(!q||q.status!=='Pendiente')return;
    if(!window.confirm('¿Registrar '+status.toLowerCase()+' para '+id+' en esta simulación?'))return;
    q.status=status;notify(id+' figura como '+status.toLowerCase()+'.');renderApprovals();updatePendingCount();
  }

  // Navegación y reinicio
  function updatePendingCount() {
    const count=requests.filter(function(q){return q.status==='Pendiente';}).length;
    const badge=document.querySelector('#pendingCount');badge.textContent=count;badge.style.display=count?'':'none';
  }
  function navigate(route) {
    if(!titles[route])route='CU-01';
    if(location.hash!=='#'+route)location.hash=route;else render(route);
    document.querySelector('#sidebar').classList.remove('open');
  }
  function render(route) {
    const wanted=route||(location.hash||'#CU-01').slice(1),safe=titles[wanted]?wanted:'CU-01';
    document.querySelectorAll('.side-nav a').forEach(function(link){link.classList.toggle('active',link.dataset.route===safe);});
    document.querySelector('#crumbTitle').textContent=titles[safe];updatePendingCount();
    if(safe==='CU-01')renderInventory();
    else if(safe==='CU-02'||safe==='CU-03')renderMovement(safe);
    else if(safe==='CU-04')renderRequest();
    else renderApprovals();
  }
  document.querySelectorAll('.side-nav a').forEach(function(link){link.addEventListener('click',function(event){event.preventDefault();navigate(link.dataset.route);});});
  document.querySelector('.brand').addEventListener('click',function(event){event.preventDefault();navigate('CU-01');});
  window.addEventListener('hashchange',function(){render();});
  document.querySelector('#menuToggle').onclick=function(){document.querySelector('#sidebar').classList.toggle('open');};
  document.querySelector('#resetDemo').onclick=function(){
    if(!window.confirm('¿Restablecer los datos originales de la demostración?'))return;
    items=structuredClone(initial.items);movements=structuredClone(initial.movements);requests=structuredClone(initial.requests);
    navigate('CU-01');notify('Datos de demostración restablecidos.');
  };
  render();
}());
