// ----- Configurações de login -----
const validPasswords = {
  'posto2025': 'Colaborador 1',
  'saude2025': 'Colaborador 2',
  'Te6574582': 'Colaborador 3'
};

const loginBtn = document.getElementById('loginBtn');
const loginModal = document.getElementById('loginModal');
const adminPanel = document.getElementById('adminPanel');
const loginSubmit = document.getElementById('loginSubmit');
const loginClose = document.getElementById('loginClose');
const closeAdmin = document.getElementById('closeAdmin');
const logoutBtn = document.getElementById('logoutBtn');
const passwordInput = document.getElementById('passwordInput');
const usuarioSelect = document.getElementById('usuarioSelect');

const campaignUploader = document.getElementById('campaignUploader');
const muralGrid = document.getElementById('muralGrid');
const muralPreview = document.getElementById('muralPreview');
const saveBtn = document.getElementById('saveBtn');

// ----- Inicializa imagens do mural -----
let images = JSON.parse(localStorage.getItem('campaignImages') || 'null') || [
  'imagens/mural/campanha1.svg',
  'imagens/mural/campanha2.svg',
  'imagens/mural/campanha3.svg',
  'imagens/mural/campanha4.svg'
];

function renderMural() {
  muralGrid.innerHTML = '';
  images.forEach((src, i) => {
    const img = document.createElement('img');
    img.src = src;
    img.classList.toggle('active', i === 0);
    muralGrid.appendChild(img);
  });
  muralGrid.style.width = `${images.length * 100}%`;
}
renderMural();

// ----- Cronograma (datas editáveis via input date) -----
const scheduleKeys = ['mon','tue','wed','thu','fri'];
function loadSchedule() {
  const data = JSON.parse(localStorage.getItem('scheduleData') || '{}');
  scheduleKeys.forEach(day => {
    const doc = document.querySelector(`#adminSchedule [data-key="${day}_doc"]`);
    const time = document.querySelector(`#adminSchedule [data-key="${day}_time"]`);
    const note = document.querySelector(`#adminSchedule [data-key="${day}_note"]`);
    const input = document.querySelector(`[data-key="${day}_date_input"]`);
    if(doc && data[day+'_doc']) doc.textContent = data[day+'_doc'];
    if(time && data[day+'_time']) time.textContent = data[day+'_time'];
    if(note && data[day+'_note']) note.textContent = data[day+'_note'];
    if(input && data[day+'_date']) input.value = data[day+'_date'];
  });
}
function saveSchedule() {
  const data = {};
  scheduleKeys.forEach(day => {
    const doc = document.querySelector(`#adminSchedule [data-key="${day}_doc"]`);
    const time = document.querySelector(`#adminSchedule [data-key="${day}_time"]`);
    const note = document.querySelector(`#adminSchedule [data-key="${day}_note"]`);
    const input = document.querySelector(`[data-key="${day}_date_input"]`);
    data[day+'_doc'] = doc ? doc.textContent.trim() : '';
    data[day+'_time'] = time ? time.textContent.trim() : '';
    data[day+'_note'] = note ? note.textContent.trim() : '';
    data[day+'_date'] = input ? input.value : '';
  });
  localStorage.setItem('scheduleData', JSON.stringify(data));
  alert('Cronograma salvo com sucesso!');
}
loadSchedule();

// ----- Login logic -----
loginBtn.addEventListener('click', ()=>{loginModal.classList.remove('hidden'); passwordInput.focus();});
loginClose.addEventListener('click', ()=>loginModal.classList.add('hidden'));
closeAdmin.addEventListener('click', ()=>adminPanel.classList.add('hidden'));
logoutBtn.addEventListener('click', ()=>{adminPanel.classList.add('hidden'); loginModal.classList.remove('hidden');});

function validateLogin() {
  const pass = passwordInput.value.trim();
  if(validPasswords[pass]){
    loginModal.classList.add('hidden');
    adminPanel.classList.remove('hidden');
    passwordInput.value='';
    renderPreview();
    loadSchedule();
  } else document.getElementById('loginError').textContent='Senha incorreta!';
}
loginSubmit.addEventListener('click', validateLogin);
passwordInput.addEventListener('keydown', e=>{if(e.key==='Enter') validateLogin();});

// ----- Upload imagens e preview -----
function renderPreview(){
  muralPreview.innerHTML='';
  images.forEach((src,i)=>{
    const im=document.createElement('img');
    im.src=src;
    im.alt='campanha-'+(i+1);
    im.dataset.index=i;
    // clique na imagem para substituir via upload
    im.addEventListener('click',()=>{document.getElementById('campaignUploader').click(); document.getElementById('campaignUploader').dataset.replaceIndex=i;});
    muralPreview.appendChild(im);
  });
}

campaignUploader.addEventListener('change', e=>{
  const files = Array.from(e.target.files).slice(0,10);
  const replaceIndex = e.target.dataset.replaceIndex;
  const readers = files.map(f=>new Promise((res,rej)=>{
    const r=new FileReader();
    r.onload=ev=>res(ev.target.result);
    r.onerror=rej;
    r.readAsDataURL(f);
  }));
  Promise.all(readers).then(results=>{
    if(replaceIndex!==undefined){
      images[replaceIndex]=results[0]; // substitui a imagem clicada
      delete e.target.dataset.replaceIndex;
    } else {images = images.concat(results).slice(-20);}
    localStorage.setItem('campaignImages',JSON.stringify(images));
    renderMural();
    renderPreview();
    e.target.value=''; // reset file input
    alert('Imagens atualizadas com sucesso!');
  });
});

// ----- Salvar alterações (cronograma e imagens) -----
saveBtn.addEventListener('click', ()=>{
  saveSchedule();
  localStorage.setItem('campaignImages',JSON.stringify(images));
  renderMural();
  alert('Alterações salvas!');
});

// ----- Mural automatico e rollover -----
let muralIndex=0;
function showMuralIndex(n){
  const imgs=document.querySelectorAll('#muralGrid img');
  if(!imgs.length) return;
  muralIndex=(n+imgs.length)%imgs.length;
  imgs.forEach((im,i)=>im.classList.toggle('active',i===muralIndex));
}
showMuralIndex(0);
document.querySelector('.prev').addEventListener('click',()=>showMuralIndex(muralIndex-1));
document.querySelector('.next').addEventListener('click',()=>showMuralIndex(muralIndex+1));
setInterval(()=>{showMuralIndex(muralIndex+1);},10000);
document.getElementById('muralGrid').addEventListener('mouseover',()=>{showMuralIndex(muralIndex+1);});
