
const D=window.DATA,$=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const norm=s=>(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const tok=s=>new Set(norm(s).split(' ').filter(w=>w.length>3));
const EP='Educación Parvularia',PO='Lengua y Cultura de los Pueblos Originarios (Interculturalidad)',ING='Idioma Extranjero: Inglés',NIV=['Sala cuna','Nivel medio','Nivel transición'];
const A={};D.basica.forEach(o=>(A[o.asignatura]=A[o.asignatura]||new Set()).add(o.curso));D.ingles_1a4.forEach(o=>(A[ING]=A[ING]||new Set()).add(o.curso));
A[PO]=new Set([1,2,3,4,5,6]);A[EP]=new Set(NIV);
const LAB={OA_NO_COINCIDE:'OA que no coinciden con las bases',OA_NUMERO:'OA con número equivocado',OA_OTRA_ASIG:'OA de otra asignatura citados',OA_OTRO_CURSO:'OA de otra asignatura o curso',OA_PARCIAL:'OA con redacción distinta a la oficial',OA_SIN_DECLARAR:'OA sin declarar en formato numerado',EVAL_ETAPAS:'Faltan etapas de evaluación',EVAL_SIN_DIAGNOSTICA:'Unidad sin evaluación diagnóstica',SIN_INDICADORES:'Sin indicadores de logro',SIN_DUA:'Sin apartado DUA',SIN_ADECUACION:'Sin adecuaciones',NEE_NO_ESPECIFICADA:'NEE no especificada',SIN_OBJ_CLASES:'Sin objetivos de clase',SIN_PME:'Sin vínculo con el PME',POCAS_UNIDADES:'Pocas unidades detectadas',TALLER_FECHA_DIA:'Fechas fuera del día del taller',TALLER_NUM_DUP:'Numeración de sesiones repetida',TALLER_TIEMPO:'Sesiones que exceden el horario',TALLER_SIN_FECHAS:'Taller sin fechas legibles',DATOS_PERSONALES:'Posibles datos personales (RUT)',EJES_NO_CUBIERTOS:'Ejes de Pueblos Originarios sin trabajar',DUA_INCOMPLETO:'DUA sin los tres principios',SIN_RETROALIMENTACION:'Sin retroalimentación declarada',SIN_PACI:'Sin referencia al PACI',ELIMINA_OA:'Eliminación de aprendizajes',EPA_ADEC_OA:'Parvularia: ajustes a OA',HAB_SIN_DECLARAR:'Habilidades de Historia sin declarar',HAB_NO_COINCIDE:'Habilidades que no coinciden con las bases',HAB_PARCIAL:'Habilidades con redacción distinta',HAB_LETRA:'Letra de habilidad equivocada',HAB_GENERICA:'Habilidades declaradas de forma genérica',OA_INEXISTENTE:'OA que no existen en las bases',OA_SIN_TEXTO:'OA declarados solo con número',OA_SIN_CLASE:'OA declarados que ninguna clase cita',OA_NO_DECLARADO:'OA citados en clases sin declarar',ASIGNATURA_VACIA:'Encabezado sin asignatura',ANUAL_FORMATO:'Anual fuera del formato del colegio',ES_EJEMPLO:'Documento marcado como ejemplo',ASIG_DISTINTA:'Asignatura distinta a la elegida',NIVEL_VACIO:'Nivel educativo vacío',NIVEL_DISTINTO:'Nivel distinto al elegido',DOCENTE_VACIO:'Sin docentes indicados',SEMANAS_SIN_DATO:'Sin número de semanas',SEMANAS_RARAS:'Semanas fuera de rango',CARGA_SIN_DATO:'Sin carga horaria semanal',UNIDADES_NO_DETECTADAS:'Unidades no detectadas',UNIDAD_SIN_TITULO:'Unidades sin título',UNIDAD_SIN_OA:'Unidades sin OA',UNIDAD_SIN_EVAL:'Unidades sin evaluación',UNIDAD_SIN_FORMATIVA:'Unidades sin evaluación formativa',UNIDAD_SIN_SUMATIVA:'Unidades sin evaluación sumativa',ANUAL_SIN_DIAGNOSTICA:'Anual sin evaluación diagnóstica',UNIDAD_POCO_DETALLE:'Unidades con poco detalle',UNIDAD_CARGADA:'Unidades con carga alta de OA',UNIDAD_SIN_DURACION:'Unidades sin duración',SEMANAS_EXCEDEN:'Unidades suman más semanas que el total',SEMANAS_FALTAN:'Semanas sin asignar',OA_SIN_UNIDAD:'OA declarados que ninguna unidad trabaja',OA_NIVEL_SIN_PLANIFICAR:'OA del nivel que no aparecen en el año',NUCLEOS_NO_MENCIONADOS:'Núcleos de parvularia sin mencionar',SIN_PME_DIM:'PME sin dimensión'};
/* Servicios locales para el sitio web (sin cuenta ni servidor). */
const LS={get(k){try{return JSON.parse(localStorage.getItem(k)||'[]')}catch(e){return[]}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const SERV={
 db:{collection:n=>({add:async o=>{const a=LS.get('rev_'+n);a.push(o);LS.set('rev_'+n,a)},get:async()=>({docs:LS.get('rev_'+n).map(x=>({data:()=>x}))})})},
 downloads:{save:async({filename,data})=>{const u=URL.createObjectURL(new Blob([data],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'})),a=document.createElement('a');a.href=u;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return{status:'saved'}}}
};
/* IA: Google Gemini a través de Google Apps Script (config.js). Sin dirección configurada, solo reglas. */
const IA=(window.CFG||{}).ia||'';
if(IA)SERV.sample=async(pr,{signal,onText}={})=>{let k='';try{k=localStorage.getItem('clave_ia')||''}catch(e){}
 const ms=(typeof pr==='string'?[{role:'user',content:pr}]:pr).map(m=>({role:m.role==='assistant'?'model':'user',text:m.content}));
 const id=Date.now().toString(36)+Math.random().toString(36).slice(2,10);
 const go=async()=>{const r=await fetch(IA,{method:'POST',body:JSON.stringify({mensajes:ms,clave:k,id}),signal});return r.json()};
 /* Safari corta esperas largas: si la conexión cae, se consulta el resultado guardado en el servidor (hasta 4 min). */
 const rec=async()=>{for(let i=0;i<48;i++){if(signal&&signal.aborted)throw{code:'aborted'};await new Promise(r=>setTimeout(r,5000));
  try{const x=await(await fetch(IA+'?id='+id,{signal})).json();if(x.servicio)throw{code:'version',message:'el servicio de IA tiene publicada una versión antigua. En Apps Script: Implementar → Gestionar implementaciones → lápiz → Versión: Nueva versión → Implementar'};if(!x.pendiente)return x}catch(e){if(e&&e.name==='AbortError')throw{code:'aborted'};if(e&&e.code==='version')throw e}}
  throw{code:'red',message:'el servicio de IA no respondió a tiempo'}};
 let j;try{j=await go()}catch(e){if(e&&e.name==='AbortError')throw{code:'aborted'};j=null}
 /* Si la conexión se cortó o Google redirigió la solicitud (respuesta sin texto ni error), se recupera el resultado guardado. */
 if(!j||(!j.text&&!j.error)){onText&&onText({text:'Pensando… (la respuesta está tardando; sigo esperando)'});j=await rec()}
 if(j.error==='clave'){k=(prompt('Código de acceso del colegio para la revisión con IA:')||'').trim();if(!k)throw{code:'not_granted'};try{localStorage.setItem('clave_ia',k)}catch(e){}j=await go();if(j.error==='clave'){try{localStorage.removeItem('clave_ia')}catch(e){}throw{code:'error',message:'código incorrecto'}}}
 if(j.error==='limite')throw{code:'rate_limited'};if(j.error)throw{code:'error',message:j.detalle||j.error};if(!j.text)throw{code:'error',message:'el servicio de IA no devolvió texto'+(j.servicio?' (versión antigua publicada en Apps Script)':'')};
 onText&&onText({text:j.text||''});return{text:j.text||''}};
async function use(n){return SERV[n]||null}
const cur=()=>{const c=$('cu').value;return A[$('as').value]&&NIV.includes(c)?c:+c};
function fillAs(){$('as').innerHTML=Object.keys(A).sort().map(a=>`<option>${esc(a)}</option>`).join('');fillCu()}
function fillCu(){const l=[...A[$('as').value]];$('cu').innerHTML=l.map(c=>`<option value="${esc(c)}">${typeof c==='number'?c+'° básico':esc(c)}</option>`).join('')}
$('as').onchange=fillCu;fillAs();
/* Lector de PDF (pdf.js), cargado solo cuando se elige un PDF. Los PDF escaneados (imagen) no traen texto. */
const PDFJS='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const cargaPdf=()=>window.pdfjsLib?Promise.resolve(window.pdfjsLib):new Promise((ok,ko)=>{const s=document.createElement('script');s.src=PDFJS+'pdf.min.js';s.onload=async()=>{for(let i=0;i<50&&!window.pdfjsLib;i++)await new Promise(r=>setTimeout(r,100));if(!window.pdfjsLib)return ko();if(!pdfjsLib.GlobalWorkerOptions.workerSrc)pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.js';ok(pdfjsLib)};s.onerror=ko;document.head.appendChild(s)});
async function textoPdf(f){const L=await cargaPdf(),doc=await L.getDocument({data:await f.arrayBuffer()}).promise;let out='';
 for(let n=1;n<=doc.numPages;n++){const c=await(await doc.getPage(n)).getTextContent();out+=c.items.map(x=>x.str+(x.hasEOL?'\n':' ')).join('').replace(/[ \t]+\n/g,'\n')+'\n\n'}return out.replace(/\n{3,}/g,'\n\n').trim()}
const fmsg=m=>{$('fs').textContent=m};
$('fi').onchange=async e=>{const f=e.target.files[0];if(!f)return;fmsg('Leyendo '+f.name+'…');
 try{let x='';if(/\.docx$/i.test(f.name)){if(!window.mammoth)throw new Error('sin lector de Word');x=(await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()})).value}
  else if(/\.pdf$/i.test(f.name)){x=await textoPdf(f);if(x.replace(/\s/g,'').length<80){fmsg('Este PDF parece escaneado (es una imagen) y no trae texto. Usa el Word original o pega el texto.');return}}
  else if(/\.(txt|md)$/i.test(f.name))x=await f.text();
  else{fmsg('Formato no admitido. Usa Word (.docx), PDF o texto.');return}
  $('tx').value=x;fmsg('Archivo cargado: '+f.name+'. Revisa el texto y pulsa Revisar.')}
 catch(err){fmsg('No pude leer el archivo. Pega el texto en el cuadro.')}};
function pool(a,c){
 if(a===EP)return D.parvularia.filter(o=>o.nivel===c).map(o=>({k:`OA ${o.oa} (${o.nucleo})`,n:null,t:o.texto,l:o.texto}));
 if(a===PO)return D.pueblos_originarios.filter(o=>o.curso==c&&(o.contexto===null||o.contexto==='sensibilización')).map(o=>({k:`OA ${o.oa} (${o.eje.split(',')[0]})`,n:null,t:o.texto,l:o.texto}));
 return D.basica.filter(o=>o.asignatura===a&&o.curso==c).concat(a===ING?D.ingles_1a4.filter(o=>o.curso==c):[]).map(o=>({k:'OA '+o.oa,n:o.oa,t:o.texto+' '+(o.items||[]).join(' '),l:o.texto}));
}
const m=(a,b)=>{const x=tok(a),y=tok(b);if(!x.size||!y.size)return 0;let i=0;y.forEach(w=>x.has(w)&&i++);return Math.min(i/y.size,i/x.size)};
function oaSec(t){
 const a=t.search(/Objetivos?\s+de\s+Aprendizaje\s*(\(basales?\))?\s*:?/i);if(a<0)return null;
 let s=t.slice(a);const e=s.slice(10).search(/Habilidades|Actitudes|Objetivo de Aprendizaje Transversal|Integraci[oó]n de otras/i);
 if(e>=0)s=s.slice(0,e+10);return s.slice(0,1500)}
/* Prefijo de OA: “OA 3”, “OA3”, “OA N° 3”, “OA Nº3”, “OA: 3”, “OA-03”, “O.A. 3”, “Objetivo de Aprendizaje 3”. */
const OAP='(?:\\bO\\.?A\\.?|\\bObjetivos? de Aprendizaje)\\s*(?:N\\s*[°ºo]\\.?|#)?\\s*[:\\-–]?\\s*';
const OARX=new RegExp(OAP+'(\\d{1,2})\\b\\s*[:.\\-–]?\\s*','gi');
function segs(t){const X=[...t.matchAll(OARX)];return X.map((x,i)=>{const s=x.index+x[0].length,e=i+1<X.length?X[i+1].index:Math.min(t.length,s+700);let g=t.slice(s,e);const c=g.search(/Habilidades|Actitudes|Objetivo de Aprendizaje Transversal|Integraci[oó]n de otras|Contenidos?\s*[:(]|Conocimientos? previos?|Objetivos? de (las )?clases?|Actividades\s*:|Evaluaci[oó]n\s*(diagn|formativ|sumativ|para el|:)|\n\s*\n/i);if(c>3)g=g.slice(0,c);return{n:+x[1],pre:norm(t.slice(Math.max(0,x.index-30),x.index).split(/[.;:\n]/).pop()),post:norm(t.slice(x.index+x[0].length,x.index+x[0].length+28).split(/[.;:\n]/)[0]),cx:t.slice(Math.max(0,x.index-60),x.index+x[0].length+40).replace(/\s+/g,' ').trim(),t:g.replace(/^[\s;,.:–-]+|(\s+y)?[\s;,.]+$/g,'').trim().slice(0,700)}})}
/* Proporción del enunciado oficial presente en lo declarado: tolera texto extra pegado después del OA. */
const cont=(a,l)=>{const x=tok(a),y=tok(l);if(y.size<4)return 0;let i=0;y.forEach(w=>x.has(w)&&i++);return i/y.size};
/* Busca el texto en todas las asignaturas y cursos de básica (para detectar selección equivocada). */
/* Lo declarado (≥3 palabras de contenido, primera oración) aparece casi completo dentro del OA oficial del mismo número. */
function abrev(s,x){if(!x)return null;const d=tok(s.split(/(?<=[a-záéíóú])\.\s|\n/)[0].slice(0,300)),y=tok(x.t);if(d.size<3)return null;let i=0;d.forEach(w=>y.has(w)&&i++);return i/d.size>=.85?x:null}
function otro(s){let b=null;D.basica.concat(D.ingles_1a4||[]).forEach(o=>{const q=Math.max(m(s,o.texto),cont(s,o.texto));if(q>=.9&&(!b||q>b.q))b={q,o}});return b&&b.o}
const ASIG_RX=[['Lenguaje y Comunicación',/\blenguaje\b/],['Matemática',/\bmatematica/],['Ciencias Naturales',/\bciencias naturales\b|\bciencias\b(?! sociales)/],['Historia, Geografía y Ciencias Sociales',/\bhistoria\b|ciencias sociales/],['Idioma Extranjero: Inglés',/\bingles\b|\benglish\b/],['Artes Visuales',/\bartes?\b/],['Música',/\bmusica\b/],['Educación Física y Salud',/educacion fisica/],['Orientación',/\borientacion\b/],['Tecnología',/\btecnologia\b/]];
/* Asignatura nombrada justo antes ("Lenguaje OA 14") o después ("OA 14 de Lenguaje") de la referencia, sin punto entre medio. */
function otraAsig(s){const R=ASIG_RX.filter(([a])=>a!==$('as').value);let ot=R.find(([,r])=>new RegExp('^\\d* ?(de |del |de la asignatura de )?(?:'+r.source+')').test(s.post));
 if(!ot){const pr=s.pre.split(/[.;:]/).pop();let bi=-1;R.forEach(a=>{const mm=[...pr.matchAll(new RegExp(a[1].source,'g'))].pop();if(mm&&mm.index>bi){bi=mm.index;ot=a}})}return ot&&ot[0]}
function checkOA(t,P,o){
 const S=segs(oaSec(t)||t),seen=new Set(),dec=[];
 if(!S.length){o.push(['obs','OA_SIN_DECLARAR','No encontré OA numerados con el formato “OA 3”. Revisa que el documento los declare.']);return}
 S.forEach(s=>{const ot=otraAsig(s);if(ot){o.push(['obs','OA_OTRA_ASIG',`OA ${s.n} aparece junto a “${ot}”: se asume que es de otra asignatura y no se verifica. Contexto: “…${s.cx}…”`]);return}if(seen.has(s.n))return;seen.add(s.n);dec.push(s.n);
  if(s.t.length<25){const l=P.find(x=>x.n===s.n);
   if(l)o.push(['ok','OA_OK',`OA ${s.n} existe en las bases: “${l.l.slice(0,110)}…”`]);
   else if(P.some(x=>x.n!==null)){o.push(['error','OA_INEXISTENTE',`OA ${s.n} no existe en ${$('as').value} (${$('cu').selectedOptions[0].text}; tiene ${P.filter(x=>x.n!==null).length} OA). Contexto: “…${s.cx}…”`])}
   else o.push(['obs','OA_SIN_TEXTO',`OA ${s.n}: declarado solo con número; escribe su redacción para poder verificarlo.`]);return}
  const best=C=>{let b=null;C.forEach(x=>{const q=Math.max(m(s.t,x.t),m(s.t,x.l),cont(s.t,x.l));if(!b||q>b.q)b={q,x}});return b||{q:0}};
  let b=best(P.filter(x=>x.n===s.n));const ab=abrev(s.t,P.find(x=>x.n===s.n));if(b.q<.9&&ab){o.push(['ok','OA_OK',`OA ${s.n}: coincide con las bases (enunciado abreviado de ${ab.k}).`]);return}
  if(b.q<.9){const g=best(P);if(g.q>=.9){o.push(['error','OA_NUMERO',`El texto declarado como OA ${s.n} corresponde al ${g.x.k} de ${$('as').value} (${$('cu').selectedOptions[0].text}). Corrige el número.`]);return}
   if(b.q<.55){const z=otro(s.t);if(z){o.push(['error','OA_OTRO_CURSO',`OA ${s.n}: el texto corresponde al OA ${z.oa} de ${z.asignatura} (${z.curso}° básico), no a la asignatura y curso seleccionados. Revisa la selección arriba.`]);return}}}
  if(b.q>=.9)o.push(['ok','OA_OK',`OA ${s.n}: coincide con las bases (${b.x.k}).`]);
  else if(b.q>=.55)o.push(['obs','OA_PARCIAL',`OA ${s.n}: la redacción difiere de la oficial (${b.x.k}). Texto oficial: “${b.x.l.slice(0,170)}…”`]);
  else o.push(['error','OA_NO_COINCIDE',`OA ${s.n}: no coincide con ningún OA de ${$('as').value} (${$('cu').selectedOptions[0].text}). Texto leído: “${s.t.slice(0,140)}…”`])});
 const ci=t.search(/Objetivos?\s+de\s+(las\s+)?clases?/i);
 if(ci>=0&&dec.length){const cited=new Set();[...t.slice(ci).matchAll(new RegExp(OAP+'(\\d{1,2}(?:\\s*(?:,|y|e)\\s*\\d{1,2})*)','gi'))].forEach(x=>(x[1].match(/\d+/g)||[]).forEach(n=>cited.add(+n)));
  if(cited.size){const a=dec.filter(n=>!cited.has(n)),b=[...cited].filter(n=>!dec.includes(n));
   a.length&&o.push(['obs','OA_SIN_CLASE',`OA declarados que ninguna clase cita: ${a.join(', ')}.`]);
   b.length&&o.push(['error','OA_NO_DECLARADO',`OA citados en las clases pero no declarados: ${b.join(', ')}.`]);
   a.length||b.length||o.push(['ok','OA_CLASES_OK','Todos los OA declarados se trabajan en alguna clase y las clases no citan OA sin declarar.'])}}}
function checkUnidad(t,o,as){
 /Asignatura\s*:\s*\n?\s*Nivel/i.test(t)&&o.push(['obs','ASIGNATURA_VACIA','El campo Asignatura está vacío en el encabezado.']);
 const R=[['formativ','formativa']].concat(as===EP?[]:[['sumativ','sumativa']]),ms=R.filter(r=>!new RegExp(r[0],'i').test(t)).map(r=>r[1]),dg=/diagn[oó]stic/i.test(t);
 ms.length&&o.push(['error','EVAL_ETAPAS','Falta evaluación '+ms.join(' y ')+' (pauta del colegio'+(as===EP?'':'; decreto 67, art. 4')+').']);
 dg||o.push(['obs','EVAL_SIN_DIAGNOSTICA','No aparece evaluación diagnóstica'+(as===EP?' (práctica de la pauta del colegio).':'. El decreto 67 no la exige; es una práctica de la pauta del colegio.')]);
 !ms.length&&dg&&o.push(['ok','EVAL_OK','Están las etapas de evaluación de la pauta del colegio.']);
 /indicadores?\s+de\s+logro/i.test(t)||o.push(['obs','SIN_INDICADORES','No hay indicadores de logro explícitos; el formato solo trae “criterios”. Revisa su alineación con los OA.']);
 /\bDUA\b/.test(t)||o.push(['error','SIN_DUA','No aparece el apartado de DUA.']);
 /adecuaci[oó]n/i.test(t)||o.push(['error','SIN_ADECUACION','No aparece el apartado de adecuaciones.']);
 /\b(NEE|TEA|TEL|TDL|CEA|TDAH|DEA|FIL|discapacidad|dificultades? (de|del) aprendizaje)\b/i.test(t.replace(/\(\s*Considerar[^)]*\)/i,''))||o.push(['obs','NEE_NO_ESPECIFICADA','Las adecuaciones no indican qué tipo de NEE consideran, así que no se ve a qué necesidad responden.']);
 /objetivos?\s+de\s+(las\s+)?clases?/i.test(t)||o.push(['obs','SIN_OBJ_CLASES','No encontré “Objetivos de las clases”.'])}
let EST='',UNI=[];
function checkAnual(t,o,P,as,c){
 t=t.replace(/\u00a0/g,' ');EST='';
 const g=(a,b)=>{const i=t.search(a);if(i<0)return null;let s=t.slice(i);if(b){const j=s.slice(8).search(b);if(j>=0)s=s.slice(0,j+8)}return s};
 const S={dat:g(/1\.?\s*DATOS\s+INFORMATIVOS/i,/2\.?\s*TIEMPO/i),tie:g(/2\.?\s*TIEMPO/i,/3\.?\s*OBJETIVOS/i),obj:g(/3\.?\s*OBJETIVOS/i,/4\.?\s*OBJETIVOS\s+PME/i),pme:g(/4\.?\s*OBJETIVOS\s+PME/i,/DESARROLLO\s+DE\s+UNIDADES/i),uni:g(/DESARROLLO\s+DE\s+UNIDADES/i)};
 const falta=[['dat','1. Datos informativos'],['tie','2. Tiempo'],['obj','3. Objetivos'],['pme','4. Objetivos PME'],['uni','Desarrollo de unidades']].filter(x=>!S[x[0]]).map(x=>x[1]);
 falta.length&&o.push(['error','ANUAL_FORMATO','El documento no sigue el formato anual del colegio: no encontré '+falta.join(', ')+'. Algunas revisiones no se pudieron hacer.']);
 /\(\s*ejemplo\s*\)/i.test(t)&&o.push(['obs','ES_EJEMPLO','El título dice “(ejemplo)”. Borra esa marca antes de entregar la planificación.']);
 const val=(x,a,b)=>{const i=x.search(a);if(i<0)return null;let s=x.slice(i).replace(a,'');const j=b?s.search(b):-1;if(j>=0)s=s.slice(0,j);return s.replace(/\s+/g,' ').trim()};
 if(S.dat){const A1=val(S.dat,/Asignatura\s*:/i,/Docente/i),Dc=val(S.dat,/Docente\(?s?\)?\s*:/i,/Nivel\s+Educativo/i),Nv=val(S.dat,/Nivel\s+Educativo\s*:/i,null);
  if(!A1)o.push(['obs','ASIGNATURA_VACIA','El campo Asignatura está vacío en los datos informativos.']);
  else if(m(A1,as)<.5&&!norm(as).includes(norm(A1))&&!norm(A1).includes(norm(as)))o.push(['obs','ASIG_DISTINTA',`El documento dice “${A1.slice(0,60)}” y en la herramienta elegiste ${as}. Verifica que sea la asignatura correcta.`]);
  if(!Nv)o.push(['obs','NIVEL_VACIO','El campo Nivel Educativo está vacío.']);
  else if(typeof c==='number'){const OR={primero:1,primer:1,segundo:2,tercero:3,tercer:3,cuarto:4,quinto:5,sexto:6};let nn=null;Object.keys(OR).forEach(k=>{if(norm(Nv).split(' ').includes(k))nn=OR[k]});if(nn===null){const q=Nv.match(/\b([1-6])\s*(?:°|º|ro\b|do\b|er\b|to\b|mo\b|b[aá]sico|a[nñ]o)/i);if(q)nn=+q[1]}
   nn!==null&&nn!==c&&o.push(['error','NIVEL_DISTINTO',`El documento indica ${nn}° y en la herramienta elegiste ${c}°. Los OA se comparan con ${c}°.`])}
  if(!Dc||/nombres del equipo/i.test(Dc))o.push(['obs','DOCENTE_VACIO','No se indican los docentes que elaboran la planificación (aparece el texto de ayuda del formato o está vacío).'])}
 let sem=null;
 if(S.tie){const tt=S.tie.replace(/^\s*2\.?\s*TIEMPO/i,'').replace(/\s+/g,' '),vp=tt.replace(/^.*semanas\s+de\s+trabajo/i,''),nums=[...vp.matchAll(/\b(\d{1,2})\b/g)].map(x=>+x[1]);
  sem=nums.length?nums[nums.length-1]:null;const hr=nums.length>1?nums[0]:null;
  if(sem===null)o.push(['error','SEMANAS_SIN_DATO','No encontré el número de semanas de trabajo.']);
  else if(sem<30||sem>42)o.push(['obs','SEMANAS_RARAS',`Se declaran ${sem} semanas de trabajo, fuera del rango habitual de un año escolar (30 a 42).`]);
  if(hr===null&&/seg[uú]n la malla/i.test(vp))o.push(['obs','CARGA_SIN_DATO','La carga horaria dice “Según la malla curricular”. Escribe las horas semanales para poder revisar la distribución de las unidades.']);
  else if(hr===null&&nums.length<2)o.push(['obs','CARGA_SIN_DATO','No encontré la carga horaria semanal.']);
  EST+=`Semanas de trabajo: ${sem===null?'no indicadas':sem}. Carga horaria semanal: ${hr===null?'no indicada':hr+' horas'}.\n`}
 const ob=S.obj||t,SG=segs(ob),dec=[...new Set(SG.map(x=>x.n))];
 if(as!==PO)checkOA(ob,P,o);
 const body0=S.uni||'',hi=body0.search(/Duraci[oó]n\s*/i),body=hi>=0?body0.slice(hi).replace(/^Duraci[oó]n\s*/i,''):body0,U=[];let last=0;
 [...body.matchAll(/(\d{1,2}(?:[.,]\d)?)\s*semanas?/gi)].forEach(x=>{U.push({txt:body.slice(last,x.index+x[0].length),sem:parseFloat(x[1].replace(',','.'))});last=x.index+x[0].length});
 const rest=body.slice(last).replace(/^\s*\d\s*[-–.:)]?\s*$/gm,'').replace(/[^A-Za-zÁÉÍÓÚáéíóúñÑ]/g,'');
 U.forEach((u,i)=>{u.n=i+1;const ps=u.txt.split(/\n+/).map(x=>x.replace(/\s+/g,' ').trim()).filter(x=>x&&!/^\d\s*[-–.:)]?$/.test(x)&&!/^unidad\s*\d+\s*[:.\-–]?$/i.test(x));
  u.tit=/^OA\b/i.test(ps[0]||'')?'':(ps[0]||'').replace(/^unidad\s*\d+\s*[:.\-–]?\s*/i,'').slice(0,80);u.oa=new Set();
  [...u.txt.matchAll(new RegExp(OAP+'(\\d{1,2}(?:\\s*(?:,|y|e|al|-|–)\\s*\\d{1,2})*)','gi'))].forEach(x=>(x[1].match(/\d+/g)||[]).forEach(n=>u.oa.add(+n)));u.l=u.txt.replace(/[^A-Za-zÁÉÍÓÚáéíóúñÑ]/g,'').length;
  u.lb=`Unidad ${u.n}${u.tit?' ('+u.tit+')':''}`});
 UNI=U;
 if(!U.length){o.push(['error','UNIDADES_NO_DETECTADAS','No pude detectar unidades con su duración en semanas (por ejemplo “4 semanas”). Revisa la tabla “Desarrollo de unidades”.']);}
 else{const n0=o.length,L=f=>U.filter(f).map(u=>u.lb).join('; ');let q;
  (q=L(u=>!u.tit))&&o.push(['obs','UNIDAD_SIN_TITULO','Sin título legible: unidad '+U.filter(u=>!u.tit).map(u=>u.n).join(', ')+'.']);
  (q=L(u=>!u.oa.size))&&o.push(['error','UNIDAD_SIN_OA','Sin OA citados (escríbelos como “OA 3”): '+q+'.']);
  if(P.some(x=>x.n!==null)){U.forEach(u=>{const b=[...u.oa].filter(n=>!P.some(x=>x.n===n));b.length&&o.push(['error','OA_INEXISTENTE',`${u.lb} cita OA que no existen en ${as} (${c}°): ${b.join(', ')}.`])})}
  (q=L(u=>!/evalua|prueba|r[uú]brica|lista de cotejo|control|portafolio|exposici|producto|informe|proyecto|ticket|quiz|autoevaluaci/i.test(u.txt)))&&o.push(['error','UNIDAD_SIN_EVAL','Sin evaluación indicada: '+q+'.']);
  (q=L(u=>!/formativ/i.test(u.txt)))&&o.push(['obs','UNIDAD_SIN_FORMATIVA','No mencionan evaluación formativa: '+q+'.']);
  (q=L(u=>!/sumativ/i.test(u.txt)))&&o.push(['obs','UNIDAD_SIN_SUMATIVA','No mencionan evaluación sumativa: '+q+'.']);
  /diagn[oó]stic/i.test(body)||o.push(['obs','ANUAL_SIN_DIAGNOSTICA','Ninguna unidad menciona evaluación diagnóstica. El decreto 67 no la exige, pero tu pauta considera las tres etapas.']);
  (q=L(u=>u.l<120))&&o.push(['obs','UNIDAD_POCO_DETALLE','Casi sin contenidos, estrategias o evaluación: '+q+'.']);
  (q=U.filter(u=>u.oa.size>=4&&u.oa.size/u.sem>=3).map(u=>`${u.lb}: ${u.oa.size} OA en ${u.sem} semana${u.sem===1?'':'s'}`).join('; '))&&o.push(['obs','UNIDAD_CARGADA','Carga alta de OA para el tiempo asignado: '+q+'.']);
  rest.length>40&&o.push(['obs','UNIDAD_SIN_DURACION','Hay una unidad con contenido pero sin duración en semanas (después de la unidad '+U.length+').']);
  const sum=U.reduce((a,u)=>a+u.sem,0);
  if(sem!==null){if(sum>sem)o.push(['error','SEMANAS_EXCEDEN',`Las unidades suman ${sum} semanas y el total declarado es ${sem}.`]);else if(sum<sem)o.push(['obs','SEMANAS_FALTAN',`Las unidades suman ${sum} semanas de ${sem}: quedan ${sem-sum} sin asignar (¿evaluaciones, recuperación, imprevistos?).`]);else o.push(['ok','SEMANAS_OK',`Las unidades suman ${sem} semanas, igual al total declarado.`])}
  const used=new Set();U.forEach(u=>u.oa.forEach(n=>used.add(n)));
  if(dec.length){const a=dec.filter(n=>!used.has(n)),b=[...used].filter(n=>!dec.includes(n));
   a.length&&o.push(['obs','OA_SIN_UNIDAD','OA declarados en “3. Objetivos” que ninguna unidad trabaja: '+a.join(', ')+'.']);
   b.length&&o.push(['error','OA_NO_DECLARADO','OA citados en las unidades pero no declarados en “3. Objetivos”: '+b.join(', ')+'.'])}
  if(P.some(x=>x.n!==null)){const all=new Set([...dec,...used]),miss=P.filter(x=>!all.has(x.n)).map(x=>x.n).sort((x,y)=>x-y);
   miss.length?o.push(['obs','OA_NIVEL_SIN_PLANIFICAR',`OA de ${as} (${c}°) que no aparecen en el año: ${miss.join(', ')} (${P.length-miss.length} de ${P.length} cubiertos). Si es intencional, déjalo explicado.`]):o.push(['ok','OA_NIVEL_CUBIERTO',`Todos los OA del nivel (${P.length}) aparecen en el año.`])}
  if(as===EP){const N=[...new Set(P.map(x=>(x.k.match(/\(([^)]+)\)/)||[])[1]).filter(Boolean))],ms=N.filter(n=>!norm(t).includes(norm(n)));ms.length&&o.push(['obs','NUCLEOS_NO_MENCIONADOS','Núcleos que no se nombran en la planificación: '+ms.join(', ')+'.'])}
  o.length===n0&&o.push(['ok','UNIDADES_OK',`${U.length} unidades con título, OA, evaluación y duración.`]);
  EST+='Unidades detectadas:\n'+U.map(u=>`${u.n}) ${u.tit||'(sin título)'} | OA: ${[...u.oa].join(', ')||'ninguno'} | ${u.sem} semanas | evaluación: ${['diagnóstica','formativa','sumativa'].filter(k=>new RegExp(k.slice(0,6),'i').test(u.txt)).join(', ')||'no se menciona'}`).join('\n')+'\n';
  EST+=`OA declarados en “3. Objetivos”: ${dec.join(', ')||'ninguno'}.\n`}
 const Pm=(S.pme||'').replace(/\s+/g,' '),oi=Pm.search(/\bOBJETIVO\b/i),dimOk=/Pedag[oó]gic|Liderazgo|Convivencia|Gesti[oó]n/i.test(Pm),objOk=oi>=0&&Pm.slice(oi+8).trim().length>40;
 if(S.pme){!dimOk&&o.push(['error','SIN_PME_DIM','El apartado del PME no indica la dimensión.']);!objOk&&o.push(['error','SIN_PME','El apartado del PME no indica el objetivo.']);dimOk&&objOk&&o.push(['ok','PME_OK','Declara dimensión y objetivo del PME.'])}
 else/PME/i.test(t)?o.push(['ok','PME_OK','Menciona el PME.']):o.push(['error','SIN_PME','No aparece el vínculo con el PME.'])}
function checkTaller(t,o){
 const hm=t.match(/horario\s*:?\s*\**\s*(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado)/i)||t.match(/lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado/i),day=((hm&&(hm[1]||hm[0]))||'').toLowerCase().replace('é','e').replace('á','a'),DN={lunes:1,martes:2,miercoles:3,jueves:4,viernes:5,sabado:6},yr=+((t.match(/\b(20\d\d)\b/)||[0,new Date().getFullYear()])[1]),ds=[...t.matchAll(/(?:^|\|)\s*\**\s*(\d{1,2})\s*\**\s*\**\s*(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?(?!\d)/gm)].filter(x=>+x[3]>=1&&+x[3]<=12&&+x[2]>=1&&+x[2]<=31).map(x=>{const r=[x[2]+'/'+x[3],x[2],x[3],x[4]||yr];r.index=x.index;r.num=+x[1];return r});
 if(!ds.length){o.push(['obs','TALLER_SIN_FECHAS','No encontré fechas de sesión con formato dd/mm.']);return}
 const bad=[],nums=[];ds.forEach(x=>{const d=new Date(+x[3],+x[2]-1,+x[1]);if(day&&d.getDay()!==DN[day])bad.push(x[0]);nums.push(x.num)});
 const n0=o.length;
 bad.length&&o.push(['error','TALLER_FECHA_DIA',`Fechas que no caen en ${day}: ${bad.join(', ')}.`]);
 const dup=[...new Set(nums.filter((n,i)=>nums.indexOf(n)!==i))];dup.length&&o.push(['error','TALLER_NUM_DUP',`Número de sesión repetido: ${dup.join(', ')}.`]);
 const h=t.match(/(\d{1,2})[:.](\d{2})\s*(?:a|-|–|hasta)\s*(\d{1,2})[:.](\d{2})/);
 if(h){const dur=(+h[3]*60+ +h[4])-(+h[1]*60+ +h[2]),ix=ds.map(x=>x.index).concat([t.length]),ov=[];
  ds.forEach((x,i)=>{let s=0;[...t.slice(ix[i],ix[i+1]).matchAll(/(\d{1,3})\s*(?:min|minutos)\b/gi)].forEach(y=>s+=+y[1]);if(s>dur)ov.push(`${x[0]} (${s} min)`)});
  ov.length&&o.push(['error','TALLER_TIEMPO',`Sesiones que superan los ${dur} min del horario: ${ov.join(', ')}.`])}
 o.length===n0&&o.push(['ok','TALLER_OK','Fechas, numeración y tiempos sin inconsistencias detectables.'])}
function checkEjes(t,c,o){const T=tok(t),ms=[];[['Lengua, tradición oral','Lengua'],['Territorio','Territorio'],['Cosmovisión','Cosmovisión'],['Patrimonio','Patrimonio']].forEach(([k,n])=>{let b=0;D.pueblos_originarios.filter(x=>x.curso==c&&x.eje.startsWith(k)&&(x.contexto===null||x.contexto==='sensibilización')).forEach(x=>{const y=tok(x.texto);let i=0;y.forEach(w=>T.has(w)&&i++);b=Math.max(b,i/(y.size||1))});if(b<.3&&!(n!=='Lengua'&&norm(t).includes(norm(n))))ms.push(n)});ms.length?o.push(['error','EJES_NO_CUBIERTOS','No se aprecia trabajo de los ejes: '+ms.join(', ')+'. Las bases piden trabajarlos de forma integrada.']):o.push(['ok','EJES_OK','Se aprecian los cuatro ejes.'])}
function checkDec(t,o,ep){
 const P=[['presentaci[oó]n|representaci[oó]n','presentación de la información'],['expresi[oó]n|ejecuci[oó]n','expresión'],['participaci[oó]n|compromiso|motivaci[oó]n|activaci[oó]n','participación y compromiso']];
 const di=t.search(/\bDUA\b|Dise[ñn]o Universal/);if(di>=0){const sd=t.slice(di,di+1500),f=P.filter(p=>!new RegExp(p[0],'i').test(sd)).map(p=>p[1]);f.length&&o.push(['obs','DUA_INCOMPLETO','El DUA no menciona el principio de: '+f.join(', ')+' (decreto 83: múltiples medios de presentación, de expresión y de participación).'])}
 /retroaliment/i.test(t)||o.push(['obs','SIN_RETROALIMENTACION',ep?'No se menciona retroalimentación a niñas y niños (BCEP 2018, evaluación formativa; en parvularia no rige el decreto 67).':'No se menciona retroalimentación de las actividades de evaluación (decreto 67, art. 18 letra d).']);
 /graduaci[oó]n|priorizaci[oó]n|temporalizaci[oó]n|enriquecimiento|eliminaci[oó]n|adecuaci[oó]n(es)? (curricular(es)? )?(a|en) los (OA|objetivos)|significativ/i.test(t)&&!/\bPACI\b|plan de adecuaci/i.test(t)&&o.push(['obs','SIN_PACI','Se mencionan adecuaciones a los objetivos de aprendizaje, pero no el PACI: esas adecuaciones se registran en un Plan de Adecuaciones Curriculares Individualizado (decreto 83).']);
 /eliminaci[oó]n|eliminar/i.test(t)&&o.push(['obs','ELIMINA_OA','Se menciona eliminar aprendizajes: el decreto 83 lo permite solo en última instancia y sin afectar los aprendizajes básicos imprescindibles.']);
 ep&&/graduaci[oó]n|priorizaci[oó]n|temporalizaci[oó]n|enriquecimiento|eliminaci[oó]n/i.test(t)&&o.push(['obs','EPA_ADEC_OA','En Educación Parvularia el decreto 83 prefiere adecuaciones de acceso y no ajustes a los OA.'])}
function checkHab(t,c,o){
 const H=(D.hab_historia||[]).filter(x=>x.curso==c);if(!H.length)return;
 const i=t.search(/habilidades?\s*:?/i);
 if(i<0){o.push(['obs','HAB_SIN_DECLARAR','No encontré habilidades declaradas.']);return}
 let s=t.slice(i).replace(/^habilidades?\s*:?/i,''),e=s.search(/Actitudes|Objetivo de Aprendizaje Transversal|Contenidos?\s*:|Integraci[oó]n de otras|Conocimientos? previos?/i);
 if(e>0)s=s.slice(0,e);s=s.slice(0,1200);
 const P=s.split(/\n+|•|;|\.\s+(?=[A-ZÁÉÍÓÚ])/).map(x=>x.trim()).filter(x=>x.length>12);
 if(!P.length){o.push(['obs','HAB_SIN_DECLARAR','La sección de habilidades no tiene texto legible.']);return}
 P.forEach(p=>{const L=(p.match(/^\(?([a-n])[).:\-–]\s/)||[])[1],x=p.replace(/^\(?[a-n][).:\-–]\s/,'');
  if(H.some(h=>norm(x)===norm(h.grupo))){o.push(['ok','HAB_OK','Grupo de habilidades declarado: '+x+'.']);return}
  let b=null;H.forEach(h=>{const q=m(x,h.texto);if(!b||q>b.q)b={q,h}});
  const z=H[H.length-1].habilidad;
  if(b.q>=.9){o.push(['ok','HAB_OK',`Habilidad ${b.h.habilidad}) coincide con las bases.`]);if(L&&L!==b.h.habilidad)o.push(['error','HAB_LETRA',`La letra “${L}” no corresponde: ese texto es la habilidad ${b.h.habilidad}) de ${c}° básico.`])}
  else if(b.q>=.5)o.push(['obs','HAB_PARCIAL',`Habilidad ${b.h.habilidad}): la redacción difiere de la oficial: “${b.h.texto.slice(0,140)}…”`]);
  else if(x.split(/\s+/).length<=12)o.push(['obs','HAB_GENERICA',`“${x}”: habilidad genérica; las bases de ${c}° básico las redactan por curso (letras a–${z}).${b.q>=.3?` Posible equivalente: ${b.h.habilidad}) “${b.h.texto.slice(0,120)}…”`:''}`]);
  else o.push(['error','HAB_NO_COINCIDE',`“${x.slice(0,70)}…” no coincide con ninguna habilidad de las bases de ${c}° básico.`])})}
const PAUTA={unidad:'1) Los OA declarados coinciden con las bases. 2) Los objetivos de clase siguen una progresión coherente que lleva al logro de los OA (señala OA declarados que ninguna clase trabaja y OA trabajados que no se declaran). 3) La evaluación tiene diagnóstica, formativa y sumativa, con instrumentos pertinentes que recogen evidencia (decreto 67). 4) Los indicadores o criterios se alinean con los OA. 5) El apartado final de DUA, adecuaciones de acceso y curriculares es coherente con las necesidades del grupo y el decreto 83.',anual:'1) Los OA declarados corresponden a las bases y no faltan OA relevantes del nivel. 2) La distribución de OA por unidad y las semanas asignadas son coherentes con la carga horaria, y la secuencia de unidades muestra progresión. 3) Los contenidos y las estrategias de cada unidad permiten lograr los OA que se le asignan. 4) La evaluación de cada unidad tiene etapas diagnóstica, formativa y sumativa con instrumentos pertinentes (decreto 67: retroalimentación y actividades diversificadas). 5) Objetivo y dimensión del PME presentes y conectados con las unidades. 6) Las estrategias consideran la diversidad de los estudiantes (DUA, decreto 83). El formato anual del colegio no tiene apartado de DUA ni de indicadores de logro: no lo señales como falta, esos se revisan en las planificaciones de unidad.',taller:'1) Cada sesión tiene un objetivo claro. 2) Secuencia de inicio, desarrollo y cierre coherente con el tiempo. 3) Progresión entre sesiones. 4) Estrategias diversificadas. 5) Adecuación individual con códigos de estudiantes (nunca nombres), indicando la habilidad descendida y una estrategia pertinente.'};
let ctl=null;
function fmt(t){return esc(t).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/^#+\s*(.+)$/gm,'<h3>$1</h3>')}
$('st').onclick=()=>ctl&&ctl.abort();
let LAST=null;
const xe=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function wp(t,o={}){return `<w:p><w:pPr><w:spacing w:after="${o.h?120:80}" w:before="${o.h?240:0}"/>${o.i?'<w:ind w:left="360" w:hanging="260"/>':''}</w:pPr><w:r><w:rPr>${o.b?'<w:b/>':''}${o.c?'<w:color w:val="'+o.c+'"/>':''}<w:sz w:val="${o.s||22}"/></w:rPr><w:t xml:space="preserve">${xe(t)}</w:t></w:r></w:p>`}
async function descargar(){
 const m=$('dm');if(!LAST)return;const dw=await use('downloads');if(!dw){m.textContent='La descarga no está disponible en esta vista.';return}
 const L=LAST,TP={unidad:'Planificación de unidad',anual:'Planificación anual',taller:'Taller de reforzamiento'},fe=new Date().toLocaleDateString('es-CL',{day:'numeric',month:'long',year:'numeric'});
 let b=wp('Informe de revisión de planificación',{b:1,s:36,h:1})+wp(`${TP[L.tp]} · ${L.as} · ${L.cu}`,{s:22})+wp(`Fecha de revisión: ${fe}`,{s:20,c:'5B6A72'});
 [['error','Errores comprobables','A42E2E'],['obs','Observaciones','A85A0B'],['ok','Cumple','1D7448']].forEach(([k,ti,co])=>{const a=L.o.filter(x=>x[0]===k);b+=wp(ti,{b:1,s:26,h:1,c:co});b+=a.length?a.map(x=>wp('• '+x[2],{i:1})).join(''):wp('Sin hallazgos.',{c:'5B6A72'})});
 b+=wp('Revisión pedagógica',{b:1,s:26,h:1});
 [...$('ai').childNodes].forEach(n=>{if(n.nodeType===1&&/^H/.test(n.tagName))b+=wp(n.textContent,{b:1,s:24,h:1});else String(n.textContent).split(/\n+/).map(x=>x.trim()).filter(Boolean).forEach(x=>{b+=wp(x)})});
 b+=wp('Informe de apoyo generado automáticamente. Las decisiones sobre la planificación corresponden a la docente y a UTP.',{s:18,c:'5B6A72',h:1});
 const z=new JSZip();
 z.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
 z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
 z.file('word/document.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+b+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>');
 try{const d=await z.generateAsync({type:'uint8array'});await dw.save({filename:`Revision_${L.tp}_${L.as.split(' ')[0]}_${String(L.cu).replace(/[^\wÁ-ú]+/g,'_')}.docx`,data:d});m.textContent='Informe guardado.'}catch(e){m.textContent=e&&e.code==='declined'?'Descarga cancelada.':'No se pudo guardar el informe.'}}
$('go').onclick=async()=>{
 const t=$('tx').value.trim();if(t.length<80){alert('Carga o pega la planificación completa.');return}
 const tp=$('tp').value,as=$('as').value,c=cur(),P=pool(as,c),o=[];
 if(/\b\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]\b/.test(t))o.push(['error','DATOS_PERSONALES','El texto contiene algo parecido a un RUT. Quita datos personales antes de compartir.']);
 if(tp==='unidad'&&as!==PO)checkOA(t,P,o);
 tp==='anual'?checkAnual(t,o,P,as,c):({unidad:checkUnidad,taller:checkTaller})[tp](t,o,as);
 if(as===PO&&tp!=='taller')checkEjes(t,c,o);
 if(tp==='unidad')checkDec(t,o,as===EP);
 if(tp==='unidad'&&as.startsWith('Historia'))checkHab(t,c,o);
 const N={error:0,obs:0,ok:0};o.forEach(x=>N[x[0]]++);const T=N.error+N.obs+N.ok||1,cuT=$('cu').selectedOptions[0].text,TPN={unidad:'Planificación de unidad',anual:'Planificación anual',taller:'Taller de reforzamiento'}[tp];
 const V=N.error?['error','Requiere corrección',`${N.error} ${N.error>1?'errores comprobables':'error comprobable'} antes de aprobar.`]:N.obs?['obs','Aprobable con observaciones','Sin errores comprobables; revisa las observaciones.']:['ok','Cumple la pauta','Sin errores ni observaciones automáticas.'];
 const G=k=>o.filter(x=>x[0]===k).map(x=>`<div class="f ${k}">${LAB[x[1]]?`<span class="k">${esc(LAB[x[1]])}</span>`:''}${esc(x[2])}</div>`).join('')||'<p class="e">Sin hallazgos.</p>';
 const SEC=(id,k,ti,n,op,b)=>`<details class="sec" id="${id}"${op?' open':''}><summary><span class="dot ${k}"></span><h3>${ti}</h3>${n===null?'':`<span class="cnt">${n}</span>`}</summary><div class="body">${b}</div></details>`;
 $('out').innerHTML=`<article class="c pad" aria-labelledby="h-res"><div class="sum"><h2 id="h-res">Resultado de la revisión</h2><div class="verdict"><span class="pill ${V[0]}">${V[1]}</span><p>${V[2]}</p></div>
<div class="kpis"><a class="kpi error" href="#s-error"><b>${N.error}</b><span>Errores</span></a><a class="kpi obs" href="#s-obs"><b>${N.obs}</b><span>Observaciones</span></a><a class="kpi ok" href="#s-ok"><b>${N.ok}</b><span>Cumple</span></a></div>
<div class="bar" role="img" aria-label="${N.error} errores, ${N.obs} observaciones, ${N.ok} cumple"><i class="error" style="width:${N.error/T*100}%"></i><i class="obs" style="width:${N.obs/T*100}%"></i><i class="ok" style="width:${N.ok/T*100}%"></i></div>
<p class="meta">${esc(TPN)} · ${esc(as)} · ${esc(cuT)}</p></div>
${SEC('s-error','error','Errores comprobables',N.error,N.error>0,G('error'))}${SEC('s-obs','obs','Observaciones',N.obs,true,G('obs'))}${SEC('s-ok','ok','Cumple',N.ok,false,G('ok'))}
${SEC('s-rp','rp','Revisión pedagógica por reglas',null,true,`<div id="rp">${revPed(t,tp,as,c,P,tp==='anual'?UNI:null)}</div>`)}
</article>
<article class="c pad ia-card" aria-labelledby="h-ia"><header class="ia-h"><div><p class="kick">Complementaria · Gemini</p><h2 id="h-ia">Revisión con IA</h2></div><p class="n">Lectura pedagógica generada por IA a partir de la planificación, las bases y los hallazgos anteriores. Verifica antes de usarla.</p></header><div class="ai" id="ai"><span class="wait"><i></i>Analizando la planificación… puede tardar hasta dos minutos.</span></div><div id="chat" class="chat" hidden><h3>Conversar sobre esta revisión</h3><p class="e">Corrige o pregunta. La corrección vale solo para esta revisión.</p><div id="cm"></div><label for="ci">Tu mensaje</label><textarea id="ci" placeholder="Ej.: El OA 5 sí está en las bases de 4° básico, revísalo de nuevo."></textarea><div class="row"><button id="cs">Enviar</button><span class="n" id="cn"></span></div></div></article>
<div class="row dl"><button id="dl" class="s">Descargar informe en Word</button><span class="n" id="dm"></span></div>`;
 if(innerWidth<900)$('out').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 document.querySelectorAll('.kpi').forEach(a=>a.onclick=()=>{const d=$(a.getAttribute('href').slice(1));if(d)d.open=true});
 LAST={tp,as,cu:$('cu').selectedOptions[0].text,o};$('dl').onclick=descargar;
 const db=await use('db');if(db){try{await db.collection('revisiones').add({f:Date.now(),tipo:tp,asig:as,curso:String(c),cod:[...new Set(o.filter(x=>x[0]!=='ok').map(x=>x[1]))]})}catch(e){}}
 const S=await use('sample'),ai=$('ai');if(!S){ai.innerHTML='<span class="e">La revisión con IA no está configurada en este sitio.</span>';return}
 const hab=(D.hab_historia||[]).filter(x=>x.curso==c&&as.startsWith('Historia')).map(x=>x.habilidad+') '+x.texto).join(' | '),act=D.actitudes.filter(x=>x.asignatura===as).map(x=>'- '+x.texto).join('\n'),ref=P.map(x=>`${x.k}: ${x.l}`).join('\n').slice(0,9000);
 const pr=`Eres un asesor técnico-pedagógico de un colegio chileno. Revisa una planificación de tipo “${tp}” de ${as}, ${$('cu').selectedOptions[0].text}.\n\nPAUTA DE REVISIÓN:\n${PAUTA[tp]}${as===PO?' Enfoque de esta asignatura: proceso formativo; verifica que los cuatro ejes (Lengua, Territorio, Cosmovisión, Patrimonio) se trabajen de forma integrada, que la interculturalidad sea transversal y que la evaluación tenga sentido formativo.':''}\n\nREFERENCIA OFICIAL (OA de las bases curriculares vigentes para este nivel; no inventes OA que no estén aquí):\n${ref}\n\n${hab?'Habilidades del nivel (Historia): '+hab+'\n\n':''}Actitudes de la asignatura:\n${act||'(no aplica)'}\n\nHALLAZGOS AUTOMÁTICOS YA DETECTADOS (no los repitas, complétalos):\n${o.filter(x=>x[0]!=='ok').map(x=>'- '+x[2]).join('\n')||'(ninguno)'}\n\n${tp==='anual'&&EST?'ESTRUCTURA DETECTADA EN LA PLANIFICACIÓN ANUAL:\n'+EST+'\n':''}PLANIFICACIÓN:\n${t.slice(0,14000)}\n\nFORMATO: responde en español, en no más de 450 palabras y con un máximo de cuatro puntos breves por sección, con cuatro secciones con estos títulos: “Lo que cumple”, “Errores comprobables”, “Observaciones pedagógicas” y “Sugerencias concretas”. Distingue lo comprobable contra la referencia de lo que es criterio profesional. Cita el OA o el texto de la planificación al que se refiere cada punto. Decretos: D.83 — el DUA tiene tres principios (múltiples medios de presentación, de ejecución y expresión, y de participación y compromiso); las adecuaciones de acceso (presentación de la información, formas de respuesta, entorno, organización del tiempo) se consideran primero y deben ser congruentes con la evaluación; las adecuaciones a los OA son graduación de complejidad, priorización, temporalización, enriquecimiento y, solo en última instancia, eliminación, sin afectar los aprendizajes básicos imprescindibles; las adecuaciones individuales se registran en un PACI a partir de la evaluación diagnóstica individual; en Educación Parvularia se prefieren las adecuaciones de acceso. D.67 — la evaluación formativa se integra a la enseñanza para monitorear y acompañar, y su evidencia la usan docentes y estudiantes para decidir los siguientes pasos; la sumativa certifica logros; no se puede eximir de asignaturas y deben diversificarse las actividades y la evaluación; los criterios se comunican a los estudiantes y las actividades evaluativas, incluidas las tareas, se retroalimentan. El decreto 67 no exige una evaluación diagnóstica: esa etapa es una práctica del colegio. No cites otros artículos ni la ley 20.845. Si aparecen nombres de estudiantes, adviértelo y no los repitas. Sé breve y concreto.`;
 ctl=new AbortController();$('st').hidden=false;$('go').disabled=true;
 try{const r=await S(pr,{signal:ctl.signal,onText:({text})=>{ai.innerHTML=fmt(text)}});if(r&&r.text)chat(S,[{role:'user',content:pr},{role:'assistant',content:r.text}],typeof REF!=='undefined'?REF:null)}catch(e){if(e&&e.code==='not_granted')ai.innerHTML='<span class="e">Necesito tu autorización para generar la revisión pedagógica. Vuelve a pulsar Revisar.</span>';else if(e&&e.code==='rate_limited')ai.innerHTML='<p class="e">Gemini alcanzó su límite de uso gratuito en todos los modelos disponibles. Vuelve a intentarlo más tarde; la revisión automática de arriba sigue siendo válida.</p>';else if(!(e&&e.code==='aborted'))ai.innerHTML='<p class="e">No se pudo completar la revisión con IA'+(e&&e.message?': '+esc(e.message):'')+'. La revisión por reglas sigue siendo válida.</p>'}
 $('st').hidden=true;$('go').disabled=false};
/* Chat de corrección: mantiene el historial (planificación, referencia y revisión) y pide a la IA contrastar cada corrección con las bases. */
const PRE='Mensaje de la docente o de UTP sobre tu revisión. Antes de aceptar una corrección, contrástala con la REFERENCIA OFICIAL y los decretos del primer mensaje y con el texto de la planificación. Si tiene razón, reconócelo y entrega el punto corregido. Si no, explica por qué citando el OA o el texto. No inventes OA. Responde breve y en español.\n\nMensaje: ';
function chat(S,H,REF){const box=$('chat'),cm=$('cm'),ci=$('ci'),cs=$('cs'),cn=$('cn'),V=[];box.hidden=false;cm.innerHTML='';ci.value='';
 const add=(c,txt)=>{const d=document.createElement('div');d.className='msg '+c;d.innerHTML=txt;cm.appendChild(d);return d};
 const send=async()=>{const q=ci.value.trim();if(!q||cs.disabled)return;if(V.length>=20){cn.textContent='Límite de 10 mensajes por revisión. Vuelve a pulsar Revisar para empezar otra.';return}
  add('mu',esc(q));const d=add('ma','<span class="e">Pensando…</span>');ci.value='';cs.disabled=true;cn.textContent='';
  const M=H.concat(V,[{role:'user',content:PRE+q}]);
  try{const r=await S(M,{onText:({text})=>{d.innerHTML=fmt(text)}});const a=(r&&r.text)||'';d.innerHTML=fmt(a);V.push({role:'user',content:PRE+q},{role:'assistant',content:a});
   if(REF){try{await REF.update({chat:V.map(x=>(x.role==='user'?'DOCENTE: '+x.content.slice(PRE.length):'IA: '+x.content)).join('\n\n').slice(0,60000)})}catch(e){}}}
  catch(e){d.innerHTML='<span class="e">'+(e&&e.code==='rate_limited'?'Gemini alcanzó su límite de uso gratuito. Vuelve a intentarlo más tarde.':'No se pudo responder'+(e&&e.message?': '+esc(e.message):'')+'.')+'</span>';ci.value=q}
  cs.disabled=false};
 cs.onclick=send;ci.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();send()}}}
$('rs').onclick=async()=>{
 const db=await use('db'),r=$('out');if(!db){r.innerHTML='<div class="c pad"><p class="e">El historial no está disponible en este navegador.</p></div>';return}
 try{const s=await db.collection('revisiones').get(),R=s.docs.map(d=>d.data()),C={},B={};
  R.forEach(x=>{B[x.asig]=(B[x.asig]||0)+1;(x.cod||[]).forEach(k=>C[k]=(C[k]||0)+1)});
  const T=O=>Object.entries(O).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<tr><td>${esc(LAB[k]||k)}</td><td>${v}</td></tr>`).join('')||'<tr><td class="e">Sin datos todavía.</td><td></td></tr>';
  r.innerHTML=`<article class="c pad"><h2>Resumen UTP</h2><p class="meta">${R.length} revisiones guardadas en este navegador</p><h3 class="sh">Nudos críticos más repetidos</h3><table>${T(C)}</table><h3 class="sh">Revisiones por asignatura</h3><table>${T(B)}</table></article>`}
 catch(e){r.innerHTML='<div class="c pad"><p class="e">No pude leer el historial.</p></div>'}};
