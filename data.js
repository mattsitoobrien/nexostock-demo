/* Modelo académico PA1. Stock inicial = valor stock / precio estándar.
   Mínimos, máximos, lotes, fechas y solicitudes DEMO son ficticios para la exposición. */
window.NexoData = {
  items: [
    {id:'MAT-10001',name:'Aceite de palma crudo (CPO)',group:'Materia prima - grasas y aceites',type:'ROH · Materia prima',unit:'KG',stock:25000,min:20000,max:40000,price:4.85,center:'CD01 · Callao',lot:'LOTE-DEMO-CPO-01',expiry:'2027-12-31'},
    {id:'MAT-10002',name:'Trigo duro para molienda',group:'Materia prima - cereales',type:'ROH · Materia prima',unit:'TON',stock:12000,min:10000,max:20000,price:3.20,center:'CD02 · Trujillo',lot:'LOTE-DEMO-TRI-02',expiry:'2027-06-30'},
    {id:'MAT-10003',name:'Envase PET 900 ml',group:'Material de empaque',type:'VERP · Embalaje',unit:'UN',stock:80000,min:25000,max:100000,price:0.35,center:'CD03 · Arequipa',lot:'LOTE-DEMO-PET-03',expiry:''},
    {id:'MAT-10004',name:'Detergente en polvo a granel',group:'Producto semiterminado - cuidado del hogar',type:'HALB · Semiterminado',unit:'KG',stock:4500,min:5000,max:10000,price:2.10,center:'PL01 · Planta Ventanilla',lot:'LOTE-DEMO-DET-04',expiry:'2027-04-30'},
    {id:'MAT-10005',name:'Fideos spaghetti 500 g',group:'Producto terminado - pastas',type:'FERT · Producto terminado',unit:'CAJ',stock:3000,min:1500,max:5000,price:6.75,center:'CD01 · Callao',lot:'LOTE-DEMO-FID-05',expiry:'2027-10-31'}
  ],
  suppliers: [
    {id:'PROV-2001',name:'Palmas del Oriente S.A.C.',country:'Perú'},
    {id:'PROV-2002',name:'Agroindustrias Molinera S.A.C.',country:'Perú'},
    {id:'PROV-2003',name:'Amcor Packaging Perú S.A.',country:'Perú'},
    {id:'PROV-2004',name:'BASF Química Andina S.A.',country:'Alemania'},
    {id:'PROV-2005',name:'Cargill International S.A.',country:'Estados Unidos'}
  ],
  orders: [
    {id:'OC-500123',supplier:'PROV-2001',item:'MAT-10001',qty:25000,date:'2026-10-15',center:'CD01 · Callao'},
    {id:'OC-500124',supplier:'PROV-2002',item:'MAT-10002',qty:12000,date:'2026-10-20',center:'CD02 · Trujillo'},
    {id:'OC-500125',supplier:'PROV-2003',item:'MAT-10003',qty:80000,date:'2026-10-05',center:'CD03 · Arequipa'},
    {id:'OC-500126',supplier:'PROV-2004',item:'MAT-10004',qty:5000,date:'2026-10-12',center:'PL01 · Planta Ventanilla'},
    {id:'OC-500127',supplier:'PROV-2005',item:'MAT-10001',qty:30000,date:'2026-10-28',center:'CD01 · Callao'}
  ],
  movements: [
    {id:'MB-900001',item:'MAT-10001',type:'101 · Entrada por OC',qty:25000,center:'CD01 · Callao',ref:'OC-500123',date:'2026-10-15'},
    {id:'MB-900002',item:'MAT-10002',type:'101 · Entrada por OC',qty:12000,center:'CD02 · Trujillo',ref:'OC-500124',date:'2026-10-20'},
    {id:'MB-900003',item:'MAT-10005',type:'601 · Salida por venta',qty:3000,center:'CD01 · Callao',ref:'VENTA-DEMO',date:'2026-10-22'},
    {id:'MB-900004',item:'MAT-10004',type:'261 · Consumo en producción',qty:4500,center:'PL01 · Planta Ventanilla',ref:'ORD-PROD-DEMO',date:'2026-10-24'},
    {id:'MB-900005',item:'MAT-10003',type:'101 · Entrada por OC',qty:80000,center:'CD03 · Arequipa',ref:'OC-500125',date:'2026-10-05'}
  ],
  requests: [
    {id:'SOL-DEMO-001',item:'MAT-10004',qty:1500,priority:'Alta',reason:'Reposición de demostración: stock bajo el mínimo de prueba.',requester:'María Cárdenas',date:'2026-12-11',status:'Pendiente',supplier:'PROV-2004'},
    {id:'SOL-DEMO-002',item:'MAT-10001',qty:5000,priority:'Media',reason:'Solicitud ficticia para mostrar el flujo de abastecimiento.',requester:'Luis Herrera',date:'2026-12-11',status:'Pendiente',supplier:'PROV-2001'}
  ],
  centers:['CD01 · Callao','CD02 · Trujillo','CD03 · Arequipa','PL01 · Planta Ventanilla']
};
