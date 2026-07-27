const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

function openModal(id){$(id).classList.add("open");document.body.style.overflow="hidden"}
function closeModal(id){$(id).classList.remove("open");document.body.style.overflow=""}

["#openAuthBtn","#startBtn","#ctaBtn"].forEach(id=>$(id).addEventListener("click",()=>openModal("#authModal")));
$$(".open-auth").forEach(b=>b.addEventListener("click",()=>openModal("#authModal")));
$$("[data-close]").forEach(b=>b.addEventListener("click",()=>closeModal("#authModal")));
$$("[data-close-payment]").forEach(b=>b.addEventListener("click",()=>closeModal("#paymentModal")));
$$("[data-close-photo]").forEach(b=>b.addEventListener("click",()=>closeModal("#photoModal")));
$("#analysisBtn").addEventListener("click",()=>openModal("#photoModal"));

$("#sendCodeBtn").addEventListener("click",()=>{
  if($("#phoneInput").value.trim().length<8){alert("Введите номер телефона");return}
  $("#codeStep").classList.add("show");
  $("#sendCodeBtn").textContent="Код отправлен";
});
$("#confirmCodeBtn").addEventListener("click",()=>{
  if($("#codeInput").value.trim().length<6){alert("Введите шестизначный код");return}
  closeModal("#authModal");
  $("#dashboard").scrollIntoView({behavior:"smooth"});
});

$$(".buy-btn").forEach(btn=>btn.addEventListener("click",()=>{
  $("#paymentTitle").textContent=`${btn.dataset.plan} — ${btn.dataset.price} ₽`;
  openModal("#paymentModal");
}));
$$(".pay-tab").forEach(tab=>tab.addEventListener("click",()=>{
  $$(".pay-tab").forEach(t=>t.classList.remove("active"));
  tab.classList.add("active");
  $$(".pay-pane").forEach(p=>p.classList.remove("active"));
  $(tab.dataset.pay==="card"?"#cardPane":"#sbpPane").classList.add("active");
}));
$("#payNowBtn").addEventListener("click",()=>{
  $("#payNowBtn").textContent="Оплата прошла ✓";
  setTimeout(()=>{closeModal("#paymentModal");$("#dashboard").scrollIntoView({behavior:"smooth"})},700);
});

$("#photoInput").addEventListener("change",e=>{
  const file=e.target.files[0]; if(!file)return;
  const reader=new FileReader();
  reader.onload=ev=>{$("#photoPreview").src=ev.target.result;$("#photoPreview").style.display="block"};
  reader.readAsDataURL(file);
});
$("#analyzePhotoBtn").addEventListener("click",()=>{
  $("#photoResult").classList.add("show");
  $("#analyzePhotoBtn").textContent="Разбор готов ✓";
});

const speechData={
 glowy:{
  base:"Давай усилим твои сильные стороны и соберём понятный план улучшений.",
  success:"Отлично! Glowy показывает силу — ещё один шаг к твоему Glow Up.",
  retry:"Ничего страшного. Скорректируем шаг и попробуем ещё раз."
 },
 api:{
  base:"Мы будем двигаться без давления: маленькие шаги, спокойный темп и заметный прогресс.",
  success:"Отличная работа. API отмечает твой прогресс и сохраняет победу.",
  retry:"Один сложный момент ничего не отменяет. Сделаем следующий шаг проще."
 }
};

function react(type,success){
  const card=$(`.${type}-profile`);
  const speech=$(`#${type}Speech`);
  card.classList.remove("success","retry");
  void card.offsetWidth;
  card.classList.add(success?"success":"retry");
  speech.textContent=success?speechData[type].success:speechData[type].retry;
  setTimeout(()=>card.classList.remove("success","retry"),1300);
}
$$("[data-success]").forEach(b=>b.addEventListener("click",()=>react(b.dataset.success,true)));
$$("[data-retry]").forEach(b=>b.addEventListener("click",()=>react(b.dataset.retry,false)));

const audio=$("#assistantAudio");
function browserVoice(text,card){
  if(!("speechSynthesis" in window))return;
  speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);u.lang="ru-RU";u.rate=.95;
  u.onstart=()=>card.classList.add("speaking");
  u.onend=()=>card.classList.remove("speaking");
  speechSynthesis.speak(u);
}
async function speak(type){
  const card=$(`.${type}-profile`),text=$(`#${type}Speech`).textContent;
  try{
    const r=await fetch("/api/voice",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text,helper:type})});
    if(!r.ok)throw new Error();
    const blob=await r.blob(),url=URL.createObjectURL(blob);
    audio.src=url;audio.onplay=()=>card.classList.add("speaking");
    audio.onended=()=>{card.classList.remove("speaking");URL.revokeObjectURL(url)};
    await audio.play();
  }catch(e){browserVoice(text,card)}
}
$$("[data-voice]").forEach(b=>b.addEventListener("click",()=>speak(b.dataset.voice)));

$$(".open-flow").forEach(b=>b.addEventListener("click",()=>{
  if(b.dataset.flow==="appearance")openModal("#photoModal");else openModal("#authModal");
}));

$("#completeTaskBtn").addEventListener("click",()=>{
  $("#completeTaskBtn").textContent="Готово ✓";$("#completeTaskBtn").disabled=true;
  $("#progressValue").textContent="79%";$("#progressRing").style.background="conic-gradient(var(--cyan) 79%,#ffffff12 0)";
  $("#progressRing span").textContent="7/9";$("#streakValue").textContent="6";
  react("glowy",true);
});
$("#mentalTaskBtn").addEventListener("click",()=>{react("api",true);$("#mentalTaskBtn").textContent="Готово ✓"});
