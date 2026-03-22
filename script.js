// ============================================================
//  BAYMAX — ElevenLabs API direta (sem Puter, sem login extra)
//  Voz: "George" — masculina, grave, emotiva, como dublador
//  + Wikipedia API + Reconhecimento de Voz
//  Design original preservado 100%
// ============================================================

// ══════════════════════════════════════════════════════════
//  🔑 COLOQUE SUA CHAVE AQUI
//  Crie grátis em: elevenlabs.io → Login com Google
//  → Profile → API Keys → Create API Key
//  Sem cartão de crédito. Plano gratuito = 10min/mês de áudio.
// ══════════════════════════════════════════════════════════
const ELEVEN_API_KEY = '043611120d5b0014f2f8d3b1986f3b5a8d7e82ee4cf763d2a05d6f8179fc13b4'; // ← troque pela sua nova chave



const ELEVEN_VOICE_ID  = 'TxGEqnHWrfWFTfGW9XjX'; //  — masculino, leve, levemente grave, caloroso e fofo
const ELEVEN_MODEL     = 'eleven_multilingual_v2';

// ──────────────────────────────────────────────────────────
const input = document.querySelector('input[aria-label="Como posso ajudar?"]');

// -------- Injeta UI sem tocar no design --------
function injectUI() {
  const wrapper = input.parentElement;

  // Microfone
  const micBtn = document.createElement('button');
  micBtn.id = 'micBtn';
  micBtn.title = 'Falar com o Baymax';
  micBtn.innerHTML = `
    <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8"
         stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">
      <rect x="9" y="2" width="6" height="11" rx="3"/>
      <path d="M5 10a7 7 0 0 0 14 0"/>
      <line x1="12" y1="19" x2="12" y2="22"/>
      <line x1="9" y1="22" x2="15" y2="22"/>
    </svg>`;
  micBtn.style.cssText = `
    position:absolute;left:14px;top:50%;transform:translateY(-50%);
    background:rgba(255,255,255,0.15);border:1.5px solid rgba(255,255,255,0.4);
    border-radius:50%;width:40px;height:40px;cursor:pointer;
    display:flex;align-items:center;justify-content:center;
    color:rgba(255,255,255,0.85);transition:all 0.2s;z-index:20;
    backdrop-filter:blur(8px);
  `;
  wrapper.appendChild(micBtn);
  input.style.paddingLeft = '62px';

  // Balão de resposta
  const bubble = document.createElement('div');
  bubble.id = 'bayBubble';
  bubble.style.cssText = `
    position:fixed;bottom:calc(15vh + 90px);left:50%;transform:translateX(-50%);
    background:rgba(255,255,255,0.96);backdrop-filter:blur(14px);
    border-radius:22px;padding:16px 22px;
    max-width:min(88vw,420px);min-width:190px;
    box-shadow:0 8px 32px rgba(80,120,150,0.22);
    font-family:'Inter',sans-serif;font-size:14px;line-height:1.7;
    color:#2a3a4a;text-align:center;
    opacity:0;transition:opacity 0.35s ease;pointer-events:none;z-index:100;
  `;
  bubble.innerHTML = `
    <div id="bubbleSource" style="font-size:10px;color:#7a9db5;font-weight:600;
         letter-spacing:0.06em;text-transform:uppercase;margin-bottom:7px;display:none">
      📖 Wikipedia
    </div>
    <div id="bubbleText"></div>`;
  document.body.appendChild(bubble);

  // Status pill
  const pill = document.createElement('div');
  pill.id = 'bayPill';
  pill.style.cssText = `
    position:fixed;bottom:calc(15vh + 16px);left:50%;transform:translateX(-50%);
    background:rgba(255,255,255,0.2);backdrop-filter:blur(8px);
    border:1px solid rgba(255,255,255,0.45);border-radius:20px;
    padding:5px 16px;font-size:11px;color:white;font-weight:600;
    letter-spacing:0.05em;text-transform:uppercase;
    display:flex;align-items:center;gap:8px;z-index:100;
  `;
  pill.innerHTML = `
    <div style="width:7px;height:7px;border-radius:50%;
         background:#7ded9a;box-shadow:0 0 8px #7ded9a;
         animation:dotPulse 2s infinite"></div>
    <span id="pillText">Pronto — fale ou digite</span>`;
  document.body.appendChild(pill);

  // Waveform
  const wave = document.createElement('div');
  wave.id = 'bayWave';
  wave.style.cssText = `
    display:none;align-items:center;gap:3px;height:20px;
    position:fixed;bottom:calc(15vh + 20px);left:calc(50% + 110px);z-index:101;
  `;
  wave.innerHTML = [6,14,22,16,8].map((h,i)=>
    `<div style="width:3px;height:${h}px;border-radius:3px;
     background:rgba(255,255,255,0.85);
     animation:waveAnim 0.8s ${i*0.1}s infinite ease-in-out"></div>`
  ).join('');
  document.body.appendChild(wave);

  // Banner de configuração (aparece se chave não foi colocada)
  const banner = document.createElement('div');
  banner.id = 'keyBanner';
  banner.style.cssText = `
    position:fixed;top:16px;left:50%;transform:translateX(-50%);
    background:rgba(255,255,255,0.97);backdrop-filter:blur(14px);
    border-radius:18px;padding:14px 20px;
    max-width:min(92vw,400px);
    box-shadow:0 6px 28px rgba(80,120,150,0.28);
    font-family:'Inter',sans-serif;font-size:13px;
    color:#2a3a4a;text-align:center;z-index:200;
    border:1.5px solid rgba(180,210,230,0.6);
    display:none;
  `;
  banner.innerHTML = `
    <div style="font-size:20px;margin-bottom:6px">🎙️</div>
    <div style="font-weight:700;color:#3a7a9a;margin-bottom:4px;font-size:15px">
      Ative a voz do Baymax
    </div>
    <div style="color:#5a7080;font-size:12px;line-height:1.6;margin-bottom:12px">
      Crie uma chave <strong>grátis</strong> no ElevenLabs<br>
      (só precisa de conta Google, sem cartão)
    </div>
    <div style="display:flex;flex-direction:column;gap:8px;">
      <a href="https://elevenlabs.io/app/api" target="_blank" style="
        background:linear-gradient(135deg,#3a7a9a,#5ab0d0);
        color:white;text-decoration:none;border-radius:10px;
        padding:9px 16px;font-size:13px;font-weight:600;
        display:block;
      ">1. Criar chave grátis no ElevenLabs →</a>
      <div style="display:flex;gap:6px;">
        <input id="keyInput" placeholder="Cole sua chave aqui…" style="
          flex:1;border:1.5px solid #cde;border-radius:8px;
          padding:8px 10px;font-size:12px;color:#2a3a4a;outline:none;
        "/>
        <button id="saveKeyBtn" style="
          background:#3a7a9a;color:white;border:none;
          border-radius:8px;padding:8px 14px;cursor:pointer;
          font-size:12px;font-weight:600;white-space:nowrap;
        ">Salvar</button>
      </div>
    </div>
    <div id="closeBannerBtn" style="
      margin-top:10px;font-size:11px;color:#9ab0be;cursor:pointer;
    ">Fechar e usar voz básica ✕</div>
  `;
  document.body.appendChild(banner);

  // CSS
  const s = document.createElement('style');
  s.textContent = `
    @keyframes dotPulse{0%,100%{opacity:1}50%{opacity:0.3}}
    @keyframes waveAnim{0%,100%{transform:scaleY(0.45);opacity:0.55}50%{transform:scaleY(1.2);opacity:1}}
    @keyframes micPulse{0%,100%{box-shadow:0 0 0 0 rgba(255,90,70,0.55)}50%{box-shadow:0 0 0 12px rgba(255,90,70,0)}}
    @keyframes slideDown{from{opacity:0;transform:translateX(-50%) translateY(-12px)}to{opacity:1;transform:translateX(-50%) translateY(0)}}
    #micBtn:hover{background:rgba(255,255,255,0.28)!important;transform:translateY(-50%) scale(1.08)!important;}
    #micBtn.listening{
      background:rgba(200,50,30,0.45)!important;
      border-color:rgba(255,110,90,0.75)!important;
      animation:micPulse 0.75s infinite!important;
    }
    #keyBanner.show{display:block!important;animation:slideDown 0.35s ease;}
    #saveKeyBtn:hover{background:#2a6a8a!important;}
  `;
  document.head.appendChild(s);

  return { micBtn, bubble, wave, banner };
}

const { micBtn, bubble, wave, banner } = injectUI();

// -------- Chave salva no localStorage --------
let apiKey = localStorage.getItem('eleven_api_key') || ELEVEN_API_KEY;

function temChaveValida(){
  return apiKey && apiKey !== 'SUA_CHAVE_AQUI' && apiKey.trim().length > 10;
}

// Salvar chave pelo banner
document.getElementById('saveKeyBtn').addEventListener('click', ()=>{
  const val = document.getElementById('keyInput').value.trim();
  if(val.length > 10){
    apiKey = val;
    localStorage.setItem('eleven_api_key', val);
    banner.classList.remove('show');
    setPill('✅ Voz ativada!');
    setTimeout(()=>setPill('Pronto — fale ou digite'), 2000);
  }
});
document.getElementById('closeBannerBtn').addEventListener('click', ()=>{
  banner.classList.remove('show');
});

// -------- Estado --------
let isListening  = false;
let isSpeaking   = false;
let currentAudio = null;
let recognition  = null;

function setPill(t){ document.getElementById('pillText').textContent = t; }
function showBubble(text, wiki=false){
  document.getElementById('bubbleText').textContent = text;
  document.getElementById('bubbleSource').style.display = wiki?'block':'none';
  bubble.style.opacity='1';
}
function hideBubble(){ bubble.style.opacity='0'; }

function stopAudio(){
  if(currentAudio){ currentAudio.pause(); currentAudio.src=''; currentAudio=null; }
  window.speechSynthesis?.cancel();
  isSpeaking=false;
  wave.style.display='none';
  if(!isListening) setPill('Pronto — fale ou digite');
}

// -------- ElevenLabs TTS direto --------
async function speakElevenLabs(text){
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${ELEVEN_VOICE_ID}`, {
    method: 'POST',
    headers: {
      'xi-api-key'  : apiKey,
      'Content-Type': 'application/json',
      'Accept'      : 'audio/mpeg'
    },
    body: JSON.stringify({
      text,
      model_id: ELEVEN_MODEL,
      voice_settings: {
        stability        : 0.35,   // menos estabilidade = mais expressivo, emotivo
        similarity_boost : 0.85,
        style            : 0.60,   // estilo elevado = mais energia e emoção
        use_speaker_boost: true
      }
    })
  });

  if(!res.ok) throw new Error(`ElevenLabs error: ${res.status}`);

  const blob = await res.blob();
  const url  = URL.createObjectURL(blob);
  const audio= new Audio(url);
  currentAudio = audio;

  return new Promise((resolve, reject)=>{
    audio.onended  = ()=>{ URL.revokeObjectURL(url); resolve(); };
    audio.onerror  = reject;
    audio.play();
  });
}

// -------- Fallback: Web Speech API --------
function speakFallback(text){
  window.speechSynthesis.cancel();
  const sentences = text.match(/[^.!?]+[.!?]*/g)||[text];
  let i=0;
  function next(){
    if(i>=sentences.length||!isSpeaking){ stopAudio(); return; }
    const utt=new SpeechSynthesisUtterance(sentences[i].trim());
    utt.lang='pt-BR'; utt.rate=0.85; utt.pitch=0.8; utt.volume=1;
    const vs=speechSynthesis.getVoices();
    const v=vs.find(v=>v.lang.startsWith('pt'))||vs[0];
    if(v) utt.voice=v;
    utt.onend=()=>{ i++; next(); };
    utt.onerror=()=>{ i++; next(); };
    speechSynthesis.speak(utt);
  }
  setTimeout(next,80);
}

// -------- Orquestrador --------
async function speak(text){
  stopAudio();
  isSpeaking=true;
  wave.style.display='flex';
  setPill('Falando…');

  if(temChaveValida()){
    try {
      await speakElevenLabs(text);
      stopAudio();
    } catch(e){
      console.warn('ElevenLabs falhou:', e.message);
      speakFallback(text);
    }
  } else {
    speakFallback(text);
  }
}

// -------- Wikipedia API --------
async function searchWikipedia(query){
  const base='https://pt.wikipedia.org/w/api.php';
  const sRes=await fetch(`${base}?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*&srlimit=1`);
  const sData=await sRes.json();
  const hits=sData.query?.search;
  if(!hits?.length) return null;

  const title=hits[0].title;
  const eRes=await fetch(`${base}?action=query&prop=extracts&exintro&explaintext&titles=${encodeURIComponent(title)}&format=json&origin=*`);
  const eData=await eRes.json();
  const page=Object.values(eData.query.pages)[0];
  if(!page?.extract) return null;

  const frases=page.extract
    .replace(/\n+/g,' ')
    .split(/(?<=[.!?])\s+/)
    .filter(f=>f.trim().length>30)
    .slice(0,3)
    .join(' ');

  return { title, text:frases };
}

// -------- Processa pergunta --------
async function processQuery(query){
  query=query.trim();
  if(query.length<2) return;
  stopAudio();
  hideBubble();
  setPill('Buscando…');
  input.value='';

  try {
    const result=await searchWikipedia(query);
    if(result){
      const reply=`Sobre ${result.title}: ${result.text}`;
      showBubble(reply,true);
      speak(reply);
    } else {
      const msg='Hmm, não encontrei nada sobre isso. Tente reformular a pergunta!';
      showBubble(msg); speak(msg);
    }
  } catch {
    const msg='Tive um problema de conexão. Pode tentar de novo?';
    showBubble(msg); speak(msg);
  }
}

// -------- Reconhecimento de voz --------
function setupRecognition(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){
    micBtn.style.opacity='0.35'; micBtn.style.cursor='not-allowed';
    micBtn.title='Use o Chrome para reconhecimento de voz';
    return null;
  }
  const rec=new SR();
  rec.lang='pt-BR'; rec.continuous=false; rec.interimResults=true;
  rec.onstart=()=>{
    isListening=true; micBtn.classList.add('listening');
    input.placeholder='Ouvindo… fale agora 🎙️'; setPill('Ouvindo…');
  };
  rec.onresult=e=>{
    const t=Array.from(e.results).map(r=>r[0].transcript).join('');
    input.value=t;
    if(e.results[e.results.length-1].isFinal){ finishListening(); processQuery(t); }
  };
  rec.onerror=e=>{
    finishListening();
    if(e.error==='not-allowed') setPill('Microfone bloqueado');
    else if(e.error!=='no-speech') setPill('Não entendi, tente de novo');
    else setPill('Pronto — fale ou digite');
  };
  rec.onend=finishListening;
  return rec;
}

function finishListening(){
  isListening=false; micBtn.classList.remove('listening');
  input.placeholder='Como posso ajudar?';
  if(!isSpeaking) setPill('Pronto — fale ou digite');
}

recognition=setupRecognition();

// -------- Eventos --------
micBtn.addEventListener('click',()=>{
  if(!recognition) return;
  if(isListening){ recognition.stop(); return; }
  if(isSpeaking) stopAudio();
  try{ recognition.start(); }catch{ setTimeout(()=>recognition.start(),300); }
});
input.addEventListener('keydown',e=>{ if(e.key==='Enter') processQuery(input.value); });
const stetho=document.querySelector('.absolute.right-5');
if(stetho){ stetho.style.cursor='pointer'; stetho.addEventListener('click',()=>processQuery(input.value)); }
document.addEventListener('touchmove',e=>{ if(e.target.tagName!=='INPUT') e.preventDefault(); },{passive:false});

// -------- Inicialização --------
function saudacao(){
  const texto='Olá! Sou o Baymax, seu assistente pessoal de saúde. Fique tranquilo, você está em boas mãos!';
  showBubble(texto);
  speak(texto);
}

if(!temChaveValida()){
  setTimeout(()=> banner.classList.add('show'), 1500);
}

if(speechSynthesis.getVoices().length>0){
  setTimeout(saudacao, 900);
} else {
  speechSynthesis.onvoiceschanged=()=>{
    speechSynthesis.onvoiceschanged=null;
    setTimeout(saudacao, 900);
  };
}