const $ = (q,root=document) => root.querySelector(q);
const $$ = (q,root=document) => [...root.querySelectorAll(q)];
const invitation=$('#invitation'), envelopeScreen=$('#envelopeScreen'), envelopeButton=$('#openInvitation');
const giftsById=new Map(); let gifts=[]; let selectedGift=null; let toastTimer; let adminClickCount=0, adminClickTimer; let musicEnabled=false, musicStopTimer=null; const weddingAudio=new Audio('/river-flows-in-you.mp3'); weddingAudio.loop=false; weddingAudio.preload='auto'; weddingAudio.volume=0.125;

function showToast(message){const el=$('#toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3400)}
function showAdminError(message){const el=$('#adminActionError');if(el){el.textContent=message;el.hidden=false;el.scrollIntoView({block:'nearest',behavior:'smooth'})}else showToast(message)}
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

// Música enviada pelos noivos: reprodução do arquivo MP3 local.
async function toggleMusic(){
  const button=$('#musicToggle');
  try{
    if(!musicEnabled){await weddingAudio.play();musicEnabled=true;clearTimeout(musicStopTimer);musicStopTimer=setTimeout(()=>{weddingAudio.pause();weddingAudio.currentTime=0;musicEnabled=false;button.setAttribute('aria-pressed','false');button.setAttribute('aria-label','Ativar música de fundo');$('#musicLabel').textContent='Música';},90000)}
    else{weddingAudio.pause();musicEnabled=false;clearTimeout(musicStopTimer)}
    button.setAttribute('aria-pressed',String(musicEnabled));
    button.setAttribute('aria-label',musicEnabled?'Pausar música de fundo':'Ativar música de fundo');
    $('#musicLabel').textContent=musicEnabled?'Tocando':'Música';
  }catch(error){musicEnabled=false;button.setAttribute('aria-pressed','false');$('#musicLabel').textContent='Música';showToast('Não foi possível reproduzir a música neste navegador.');console.error(error)}
}
weddingAudio.addEventListener('ended',()=>{clearTimeout(musicStopTimer);musicEnabled=false;$('#musicToggle').setAttribute('aria-pressed','false');$('#musicToggle').setAttribute('aria-label','Ativar música de fundo');$('#musicLabel').textContent='Música'});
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

// O acesso administrativo abre com um clique; a API decide se é necessário login.
$('#adminTrigger').addEventListener('click',()=>{openAdmin()});
$('#adminLoginForm').addEventListener('submit',async e=>{e.preventDefault();const error=$('#loginError'),button=$('button[type="submit"]',e.currentTarget);button.disabled=true;error.textContent='';try{const response=await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password:$('#adminPassword').value})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Não foi possível entrar.');$('#adminLoginDialog').close();$('#adminPassword').value='';await openAdmin()}catch(err){error.textContent=err.message}finally{button.disabled=false}});
async function openAdmin(){
  try{
    const response=await fetch('/api/admin/gifts',{method:'GET',credentials:'same-origin',headers:{'Accept':'application/json'},cache:'no-store'});
    const data=await response.json().catch(()=>({error:'O servidor não retornou uma resposta válida.'}));
    if(response.status===401){showDialog($('#adminLoginDialog'));return}
    if(!response.ok)throw new Error(data.error||`Não foi possível carregar a administração (HTTP ${response.status}).`);
    renderAdmin(data.gifts||[]);
    const adminError=$('#adminActionError');if(adminError)adminError.textContent='';
    showDialog($('#adminDialog'));
  }catch(e){
    console.error('Falha ao abrir administração:',e);
    showDialog($('#adminLoginDialog'));
    const loginError=$('#loginError');if(loginError)loginError.textContent=e.message||'Não foi possível abrir a administração.';
  }
}
function renderAdmin(items){
 const root=$('#adminGiftList');root.replaceChildren();
 const categories=[...new Set(items.map(g=>g.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'pt-BR'));
 const addCategory=$('#addGiftForm select[name=category]');const selectedAddCategory=addCategory.value;
 addCategory.replaceChildren(new Option('Selecione uma categoria',''));
 categories.forEach(category=>addCategory.add(new Option(category,category)));
 if(categories.includes(selectedAddCategory))addCategory.value=selectedAddCategory;
 const groups=new Map();items.forEach(g=>{if(!groups.has(g.category))groups.set(g.category,[]);groups.get(g.category).push(g)});
 groups.forEach((rows,category)=>{
  const heading=document.createElement('h3');heading.className='admin-category';heading.textContent=category;root.append(heading);
  rows.forEach(g=>{
   const row=document.createElement('div');row.className='admin-row';row.dataset.id=g.id;
   const name=document.createElement('input');name.dataset.field='name';name.value=g.name;name.placeholder='Nome do presente';name.setAttribute('aria-label','Nome do presente');row.append(name);
   const categorySelect=document.createElement('select');categorySelect.dataset.field='category';categorySelect.setAttribute('aria-label','Categoria do presente');categories.forEach(option=>categorySelect.add(new Option(option,option)));categorySelect.value=g.category;row.append(categorySelect);
   const reserved=document.createElement('input');reserved.dataset.field='reservedBy';reserved.value=g.reservedBy||'';reserved.placeholder='Nome de quem reservou (vazio libera)';reserved.setAttribute('aria-label','Nome de quem reservou; deixe vazio para liberar');row.append(reserved);
   const save=document.createElement('button');save.type='button';save.textContent='Salvar';save.dataset.action='update';
   const del=document.createElement('button');del.type='button';del.className='delete';del.textContent='Excluir';del.dataset.action='delete';row.append(save,del);root.append(row);
  });
 });
}
$('#adminGiftList').addEventListener('click',async e=>{
 const button=e.target instanceof Element?e.target.closest('button[data-action]'):null;
 if(!button || button.disabled)return;
 const row=button.closest('.admin-row');
 if(!row)return;
 const id=Number(row.dataset.id), action=button.dataset.action;
 if(!Number.isSafeInteger(id)||id<=0){showAdminError('Não consegui identificar este presente. Atualize a página.');return}
 if(action==='delete' && !window.confirm('Tem certeza de que deseja excluir este presente?'))return;
 button.disabled=true;
 try{
  const body={action,id};
  if(action==='update')$$('input, select',row).forEach(input=>body[input.dataset.field]=input.value);
  const response=await fetch('/api/admin/gifts',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(body),cache:'no-store'});
  const data=await response.json().catch(()=>({error:'O servidor não retornou uma resposta válida.'}));
  if(response.status===401){$('#adminDialog').close();showDialog($('#adminLoginDialog'));throw new Error('Sua sessão administrativa expirou. Entre novamente.')}
  if(!response.ok)throw new Error(data.error||`Não foi possível ${action==='delete'?'excluir':'salvar'} (HTTP ${response.status}).`);
  await refreshAdmin();
  showToast(action==='delete'?'Presente excluído com sucesso.':'Alterações salvas.');
 }catch(err){console.error('Falha na ação administrativa:',err);showAdminError(err.message||'Não foi possível concluir a operação.')}
 finally{button.disabled=false}
});
async function refreshAdmin(){const r=await fetch('/api/admin/gifts',{credentials:'same-origin'});const data=await r.json().catch(()=>({}));if(r.status===401){$('#adminDialog').close();showDialog($('#adminLoginDialog'));throw new Error('Sua sessão administrativa expirou. Entre novamente.')}if(!r.ok)throw new Error(data.error||`Não foi possível atualizar a lista (HTTP ${r.status}).`);renderAdmin(data.gifts||[])}
$('#addGiftForm').addEventListener('submit',async e=>{
  e.preventDefault();
  const form=e.currentTarget, nameField=form.elements.namedItem('name'), categoryField=form.elements.namedItem('category');
  const name=nameField.value.trim(), category=categoryField.value;
  const button=form.querySelector('button[type=submit]');
  $('#adminActionError').textContent='';
  if(!name||!category){showAdminError('Informe o nome do presente e escolha uma categoria.');return}
  button.disabled=true; const originalLabel=button.textContent; button.textContent='Adicionando…';
  try{
   const response=await fetch('/api/admin/gifts',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({action:'add',name,category})});
   const data=await response.json().catch(()=>({error:'O servidor não retornou uma resposta válida.'}));
   if(response.status===401){$('#adminDialog').close();showDialog($('#adminLoginDialog'));throw new Error('Sua sessão administrativa expirou. Entre novamente.')}
   if(!response.ok)throw new Error(data.error||`Falha ao adicionar (HTTP ${response.status}).`);
   form.reset();
   await refreshAdmin();
   showToast('Presente adicionado com sucesso.');
  }catch(err){console.error('Falha ao adicionar presente:',err);showAdminError(err.message||'Não foi possível adicionar o presente.')}
  finally{button.disabled=false;button.textContent=originalLabel}
});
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
