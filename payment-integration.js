/* JR DENT / CulqiLink API. Abre checkout seguro externo, sin guardar datos de tarjeta. */
(()=>{'use strict';
const API=String(window.JRDENT_PAYMENT_API_URL||'').replace(/\/$/,'');
async function start(order){
 if(!API||!window.JRDENT_PAYMENTS_READY)throw Error('CulqiLink no está habilitado');
 if(!order.customer.email)throw Error('Ingresa un correo electrónico');
 // Abrir la pestaña inmediatamente al hacer clic para evitar bloqueo de ventanas emergentes.
 let tab;try{tab=window.open('about:blank','_blank')}catch(_){}
 if(tab){try{tab.document.title='Conectando con Culqi';tab.document.body.textContent='Preparando página de pago segura…'}catch(_){}}
 try{
  const response=await fetch(API+'/api/culqi/link',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(order)});
  const data=await response.json();if(!response.ok||!data.ok)throw Error(data.error||'No se pudo crear el enlace de pago');
  const dest=new URL(data.checkout_url);
  if(dest.protocol!=='https:'&&dest.protocol!=='http:')throw Error('Enlace inseguro');
  if(dest.protocol!=='https:'||!(dest.hostname==='culqi.com'||dest.hostname.endsWith('.culqi.com')))throw Error('La URL de destino no pertenece a Culqi');
  sessionStorage.setItem('jrdent_pending_checkout',JSON.stringify({reference:data.reference,createdAt:Date.now(),provider:'CulqiLink',amount:data.amount}));
  if(tab && !tab.closed)tab.location.replace(dest.href);else location.assign(dest.href);
  if(window.JRDent?.flash)window.JRDent.flash('Se abrió Culqi en otra pestaña. JR DENT verificará el pago antes de entregar el pedido.');
 }catch(e){if(tab&&!tab.closed)tab.close();throw e}
}
async function status(reference){
 if(!API||!reference)return null;
 const r=await fetch(API+'/api/culqi/estado?pedido='+encodeURIComponent(reference));
 if(!r.ok)return null;return r.json();
}
window.JRPay={start,status};
})();
