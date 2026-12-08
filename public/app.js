const $ = (q,root=document) => root.querySelector(q);
const $$ = (q,root=document) => [...root.querySelectorAll(q)];
const invitation=$('#invitation'), envelopeScreen=$('#envelopeScreen'), envelopeButton=$('#openInvitation');
const giftsById=new Map(); let gifts=[]; let selectedGift=null; let toastTimer; let adminClickCount=0, adminClickTimer; let audioContext=null, musicTimer=null, musicEnabled=false, noteIndex=0;

function showToast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3400)}
function showDialog(dialog){if(!dialog.open)dialog.showModal()}
$$('[data-close]').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
$$('dialog').forEach(dialog=>dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()}));

envelopeButton.addEventListener('click',()=>{
  if(envelopeButton.disabled)return;
  envelopeButton.disabled=true;
  envelopeButton.setAttribute('aria-label','Abrindo o convite de Vitória e Wagner');
  envelopeButton.classList.add('seal-pressed');
  toggleMusic();
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [crackAt,flapAt,letterAt,revealAt]=reduced?[40,100,190,360]:[340,900,1760,2840];
  setTimeout(()=>envelopeButton.classList.add('seal-cracking'),crackAt);
  setTimeout(()=>envelopeButton.classList.add('flap-opening'),flapAt);
  setTimeout(()=>envelopeButton.classList.add('letter-rising'),letterAt);
  setTimeout(()=>{envelopeScreen.classList.add('is-revealing');invitation.classList.add('is-visible');invitation.setAttribute('aria-hidden','false');document.body.style.overflow='auto';loadGifts()},revealAt);
  setTimeout(()=>{envelopeScreen.hidden=true;window.scrollTo({top:0,behavior:reduced?'auto':'smooth'})},revealAt+(reduced?80:900));
});

const weddingAt=new Date('2027-02-03T19:30:00-03:00').getTime();
function updateCountdown(){let seconds=Math.max(0,Math.floor((weddingAt-Date.now())/1000));const days=Math.floor(seconds/86400);seconds%=86400;const hours=Math.floor(seconds/3600);seconds%=3600;const minutes=Math.floor(seconds/60);seconds%=60;$('#days').textContent=days;$('#hours').textContent=String(hours).padStart(2,'0');$('#minutes').textContent=String(minutes).padStart(2,'0');$('#seconds').textContent=String(seconds).padStart(2,'0')}
updateCountdown();setInterval(updateCountdown,1000);

const giftList=$('#giftList'), categoryFilter=$('#categoryFilter');let expandedGiftCategory=null;
async function loadGifts(){giftList.innerHTML='<div class="loading-state"><span class="loader"></span> Carregando a lista com carinho…</div>';try{const response=await fetch('/api/gifts');const data=await response.json();if(!response.ok)throw new Error(data.error);gifts=data.gifts||[];renderGifts()}catch(error){giftList.innerHTML='<p class="loading-state">A lista de presentes ficará disponível assim que o banco de dados for conectado.</p>';console.error(error)}}
function renderGifts(){giftsById.clear();gifts.forEach(g=>giftsById.set(String(g.id),g));const search=$('#giftSearch').value.trim().toLocaleLowerCase('pt-BR');const categories=[...new Set(gifts.map(g=>g.category))];const previous=categoryFilter.value;categoryFilter.replaceChildren(new Option('Todas as categorias',''));categories.forEach(cat=>categoryFilter.add(new Option(cat,cat)));if(categories.includes(previous))categoryFilter.value=previous;
 const visible=gifts.filter(g=>(!categoryFilter.value||g.category===categoryFilter.value)&&(!search||g.name.toLocaleLowerCase('pt-BR').includes(search)||g.category.toLocaleLowerCase('pt-BR').includes(search)));
 giftList.replaceChildren();if(!visible.length){const empty=document.createElement('p');empty.className='loading-state';empty.textContent=gifts.length?'Nenhum presente encontrado.':'A lista ainda não tem presentes.';giftList.append(empty);return}
 const groups=new Map();visible.forEach(g=>{if(!groups.has(g.category))groups.set(g.category,[]);groups.get(g.category).push(g)});
 if(expandedGiftCategory===null||(expandedGiftCategory&&!groups.has(expandedGiftCategory)))expandedGiftCategory=categoryFilter.value||groups.keys().next().value;
 let panelIndex=0;groups.forEach((items,category)=>{const section=document.createElement('section');section.className='gift-category';section.dataset.category=category;const panelId=`gift-panel-${panelIndex++}`;const toggle=document.createElement('button');toggle.type='button';toggle.className='gift-category-toggle';toggle.setAttribute('aria-expanded',String(category===expandedGiftCategory));toggle.setAttribute('aria-controls',panelId);const title=document.createElement('span');title.className='gift-category-title';title.textContent=category;const count=document.createElement('span');count.className='gift-category-count';count.textContent=`${items.length} ${items.length===1?'presente':'presentes'}`;const chevron=document.createElement('span');chevron.className='gift-category-chevron';chevron.setAttribute('aria-hidden','true');chevron.innerHTML='<svg viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg>';toggle.append(title,count,chevron);const rows=document.createElement('div');rows.className='gift-items';rows.id=panelId;rows.hidden=category!==expandedGiftCategory;items.forEach(g=>{const row=document.createElement('div');row.className='gift-row';const name=document.createElement('span');name.className='gift-name';name.textContent=g.name;const button=document.createElement('button');button.className='gift-reserve';button.type='button';button.dataset.giftId=g.id;if(g.reserved){button.disabled=true;button.textContent='Já reservado'}else button.textContent='Reservar ♡';row.append(name,button);rows.append(row)});toggle.addEventListener('click',()=>{expandedGiftCategory=expandedGiftCategory===category?'':category;renderGifts()});section.append(toggle,rows);giftList.append(section)});
}
categoryFilter.addEventListener('change',renderGifts);$('#giftSearch').addEventListener('input',renderGifts);
giftList.addEventListener('click',e=>{const button=e.target.closest('[data-gift-id]');if(!button||button.disabled)return;selectedGift=giftsById.get(button.dataset.giftId);if(!selectedGift)return;$('#selectedGift').textContent=selectedGift.name;$('#reserveError').textContent='';$('#guestName').value='';showDialog($('#reserveDialog'));setTimeout(()=>$('#guestName').focus(),80)});
$('#reserveForm').addEventListener('submit',async e=>{e.preventDefault();const submit=$('button[type="submit"]',e.currentTarget),error=$('#reserveError');submit.disabled=true;submit.textContent='Reservando…';error.textContent='';try{const response=await fetch('/api/reserve',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:selectedGift.id,name:$('#guestName').value})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Não foi possível reservar.');$('#reserveDialog').close();showToast('Presente reservado com carinho. Obrigado!');await loadGifts()}catch(err){error.textContent=err.message}finally{submit.disabled=false;submit.innerHTML='Reservar presente <span>♡</span>'}});

// A gentle, original plucked melody is synthesized locally, so no copyrighted audio file is needed.
const melody=[523.25,659.25,783.99,659.25,587.33,698.46,783.99,698.46,523.25,659.25,880,783.99,698.46,659.25,587.33,523.25];
function playNote(){if(!audioContext||audioContext.state!=='running'||!musicEnabled)return;const now=audioContext.currentTime;const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type='sine';osc.frequency.value=melody[noteIndex++%melody.length];gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.035,now+.025);gain.gain.exponentialRampToValueAtTime(.0001,now+1.05);osc.connect(gain);gain.connect(audioContext.destination);osc.start(now);osc.stop(now+1.08)}
async function toggleMusic(){try{if(!audioContext)audioContext=new(window.AudioContext||window.webkitAudioContext)();if(!musicEnabled){await audioContext.resume();musicEnabled=true;playNote();musicTimer=setInterval(playNote,680)}else{musicEnabled=false;clearInterval(musicTimer);await audioContext.suspend()}$('#musicToggle').setAttribute('aria-pressed',String(musicEnabled));$('#musicToggle').setAttribute('aria-label',musicEnabled?'Pausar música de fundo':'Ativar música de fundo');$('#musicLabel').textContent=musicEnabled?'Tocando':'Música'}catch(e){showToast('Não foi possível iniciar a música neste navegador.');console.error(e)}}
$('#musicToggle').addEventListener('click',toggleMusic);

const rsvpDialog=$('#rsvpDialog'), rsvpForm=$('#rsvpForm'), attendeeCount=$('#attendeeCount'), companionFields=$('#companionFields'), companionNames=$('#companionNames');
$$('[data-open-rsvp]').forEach(button=>button.addEventListener('click',()=>{ $('#rsvpError').textContent=''; showDialog(rsvpDialog); setTimeout(()=>$('#attendeeName').focus(),80); }));
function syncCompanionFields(){const needsNames=Number(attendeeCount.value)>1;companionFields.hidden=!needsNames;companionNames.required=needsNames;if(!needsNames)companionNames.value='';}
attendeeCount.addEventListener('input',syncCompanionFields);
attendeeCount.addEventListener('change',syncCompanionFields);
rsvpForm.addEventListener('submit',e=>{
  e.preventDefault();
  const name=$('#attendeeName').value.trim(), total=Number(attendeeCount.value), error=$('#rsvpError');
  const companions=companionNames.value.split(/\r?\n/).map(value=>value.trim()).filter(Boolean);
  error.textContent='';
  if(name.length<2){error.textContent='Informe seu nome para confirmar.';return;}
  if(!Number.isInteger(total)||total<1){error.textContent='Informe uma quantidade válida de pessoas.';return;}
  if(companions.length!==total-1){error.textContent=total===1?'':'Informe o nome de cada acompanhante, um por linha.';return;}
  const message=[
    'Olá, Vitória e Wagner! 💜',
    '',
    'Confirmo minha presença no casamento de vocês.',
    '',
    `Nome: ${name}`,
    `Total de pessoas: ${total}`,
    `Acompanhantes: ${companions.length?companions.join(', '):'Não levarei acompanhantes.'}`,
    '',
    'Estou muito feliz por celebrar esse dia com vocês! ✨'
  ].join('\n');
  const whatsappUrl=`https://wa.me/5585997782898?text=${encodeURIComponent(message)}`;
  rsvpDialog.close();
  const whatsappWindow=window.open(whatsappUrl,'_blank');
  if(whatsappWindow)whatsappWindow.opener=null;
  else window.location.href=whatsappUrl;
});

$('#adminTrigger').addEventListener('click',()=>{adminClickCount++;clearTimeout(adminClickTimer);if(adminClickCount>=3){adminClickCount=0;fetch('/api/admin/gifts').then(r=>r.ok?openAdmin():showDialog($('#adminLoginDialog'))).catch(()=>showDialog($('#adminLoginDialog')))}else adminClickTimer=setTimeout(()=>adminClickCount=0,1700)});
$('#adminLoginForm').addEventListener('submit',async e=>{e.preventDefault();const error=$('#loginError'),button=$('button[type="submit"]',e.currentTarget);button.disabled=true;error.textContent='';try{const response=await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:$('#adminPassword').value})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Não foi possível entrar.');$('#adminLoginDialog').close();$('#adminPassword').value='';await openAdmin()}catch(err){error.textContent=err.message}finally{button.disabled=false}});
async function openAdmin(){try{const response=await fetch('/api/admin/gifts');const data=await response.json();if(response.status===401){showDialog($('#adminLoginDialog'));return}if(!response.ok)throw new Error(data.error||'Não foi possível carregar os presentes.');renderAdmin(data.gifts||[]);showDialog($('#adminDialog'))}catch(e){showToast(e.message)}}
function renderAdmin(items){const root=$('#adminGiftList');root.replaceChildren();const groups=new Map();items.forEach(g=>{if(!groups.has(g.category))groups.set(g.category,[]);groups.get(g.category).push(g)});groups.forEach((rows,category)=>{const heading=document.createElement('h3');heading.className='admin-category';heading.textContent=category;root.append(heading);rows.forEach(g=>{const row=document.createElement('div');row.className='admin-row';row.dataset.id=g.id;[['name',g.name,'Presente'],['category',g.category,'Categoria'],['reservedBy',g.reservedBy||'','Reservado por (vazio libera)']].forEach(([key,value,label])=>{const input=document.createElement('input');input.dataset.field=key;input.value=value;input.setAttribute('aria-label',label);row.append(input)});const save=document.createElement('button');save.type='button';save.textContent='Salvar';save.dataset.action='save';const del=document.createElement('button');del.type='button';del.className='delete';del.textContent='Excluir';del.dataset.action='delete';row.append(save,del);root.append(row)})})}
$('#adminGiftList').addEventListener('click',async e=>{const button=e.target.closest('[data-action]');if(!button)return;const row=button.closest('.admin-row'),id=Number(row.dataset.id);button.disabled=true;try{let body={action:button.dataset.action,id};if(body.action==='save')$$('input',row).forEach(input=>body[input.dataset.field]=input.value);const response=await fetch('/api/admin/gifts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const data=await response.json();if(!response.ok)throw new Error(data.error);showToast(body.action==='delete'?'Presente removido.':'Alterações salvas.');await refreshAdmin()}catch(err){showToast(err.message)}finally{button.disabled=false}});
async function refreshAdmin(){const r=await fetch('/api/admin/gifts');if(r.ok)renderAdmin((await r.json()).gifts||[])}
$('#addGiftForm').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,values=new FormData(form);const button=$('button',form);button.disabled=true;try{const response=await fetch('/api/admin/gifts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'add',name:values.get('name'),category:values.get('category')})});const data=await response.json();if(!response.ok)throw new Error(data.error);form.reset();showToast('Presente adicionado.');await refreshAdmin()}catch(err){showToast(err.message)}finally{button.disabled=false}});
$('#logoutButton').addEventListener('click',async()=>{await fetch('/api/admin/logout',{method:'POST'});$('#adminDialog').close();showToast('Você saiu da área administrativa.')});
document.body.style.overflow='hidden';
const stickyRsvp=$('.sticky-rsvp');
const stickyRsvpButton=$('.sticky-rsvp .button');
const mapButton=$('.map-button');
let scrollFrame=false;
function updateStickyRsvp(){
  if(scrollFrame)return;
  scrollFrame=true;
  requestAnimationFrame(()=>{
    const isVisible=window.scrollY>Math.min(180,window.innerHeight*.22);
    stickyRsvp.classList.toggle('is-visible',isVisible);
    const mapRect=mapButton.getBoundingClientRect(),rsvpRect=stickyRsvpButton.getBoundingClientRect();
    const overlap=isVisible&&mapRect.bottom>rsvpRect.top&&mapRect.top<rsvpRect.bottom&&mapRect.right>rsvpRect.left&&mapRect.left<rsvpRect.right;
    mapButton.classList.toggle('is-obscured',overlap);
    scrollFrame=false;
  });
}
window.addEventListener('scroll',updateStickyRsvp,{passive:true});
window.addEventListener('resize',updateStickyRsvp,{passive:true});
updateStickyRsvp();
