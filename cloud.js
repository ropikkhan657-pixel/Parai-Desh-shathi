(()=>{
const C=window.CFG||{},FB=window.firebase,ready=!!(FB&&C.firebase&&C.firebase.apiKey);
let A,D;if(ready){FB.initializeApp(C.firebase);A=FB.auth();D=FB.firestore();A.languageCode='hi'}
document.body.appendChild(Object.assign(document.createElement('div'),{id:'rc'}));
const em=p=>p+'@padhai.app',on=()=>navigator.onLine;
const hash=async(a,b)=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(a+':'+b)))].map(x=>x.toString(16).padStart(2,'0')).join('');
const val=n=>{const d={name:$('#nm').value.trim(),phone:$('#mb').value.trim(),pw:$('#pw').value,photo:tmp.photo};
if(!/^\d{10}$/.test(d.phone)){err('10 अंकों का मोबाइल नंबर डालिए');return 0}
if(d.pw.length<6){err('पासवर्ड कम से कम 6 अक्षर का हो');return 0}
if(n&&!d.name){err('नाम लिखिए');return 0}
if(n&&!d.photo){err('फ़ोटो चुनिए');return 0}return d};
async function pull(){if(!ready||!on())return;try{const s=await D.doc('config/codes').get();S.codes=s.exists?(s.data().map||{}):{};save()}catch(e){}}
async function doLogin(){const d=val(0);if(!d)return;const ph=await hash(d.pw,d.phone);
if(ready&&on()){try{const r=await A.signInWithEmailAndPassword(em(d.phone),d.pw);const s=await D.doc('users/'+r.user.uid).get();S.user=Object.assign({},s.data(),{pwh:ph});S.out=false;save();await pull();return home()}catch(e){return err('फ़ोन नंबर या पासवर्ड गलत है')}}
if(S.user&&S.user.phone===d.phone&&S.user.pwh===ph){S.out=false;save();return home()}
err('इस फ़ोन पर पहली बार लॉगिन के लिए इंटरनेट चालू कीजिए')}
async function doNew(){const d=val(1);if(!d)return;
if(!ready)return err('config.js में Firebase की जानकारी भरिए');if(!on())return err('इंटरनेट चालू कीजिए');
try{if(window.rv)window.rv.clear();window.rv=new FB.auth.RecaptchaVerifier('rc',{size:'invisible'});
const cf=await A.signInWithPhoneNumber('+91'+d.phone,window.rv);
view('OTP वेरिफ़िकेशन',`<div class="mu">+91 ${esc(d.phone)} पर SMS भेजा गया है।</div><input id="ot" inputmode="numeric" placeholder="OTP डालिए"><div class="er" id="er"></div><button id="go">वेरिफ़ाई करें</button>`,login);
$('#go').onclick=async()=>{try{const r=await cf.confirm($('#ot').value.trim());
await r.user.linkWithCredential(FB.auth.EmailAuthProvider.credential(em(d.phone),d.pw));
const u={name:d.name,phone:d.phone,photo:d.photo};await D.doc('users/'+r.user.uid).set(u);
S.user=Object.assign({},u,{pwh:await hash(d.pw,d.phone)});S.out=false;save();await pull();home()}
catch(e){err(e.code==='auth/email-already-in-use'||e.code==='auth/provider-already-linked'?'ये नंबर पहले से रजिस्टर है, लॉगिन कीजिए':'OTP गलत है या पुराना हो गया')}}}
catch(e){err('OTP नहीं भेज सका। नंबर और इंटरनेट जाँचिए')}}

const L0=login;
login=function(){L0();const g=$('#go');g.textContent='🆕 नया अकाउंट (OTP से)';g.className='g';g.onclick=doNew;
const b=document.createElement('button');b.textContent='🔑 लॉगिन (अकाउंट पहले से है)';b.onclick=doLogin;g.before(b)};

enter=function(c){if(!S.codes[c]||U.has(c))return subj(c);
view(`कक्षा ${c} का कोड`,'<input id="cd" placeholder="Owner से मिला कोड"><div class="er" id="er"></div><button id="go">अंदर जाएँ</button>',home);
$('#go').onclick=async()=>{const v=$('#cd').value.trim();if(v&&(S.codes[c]===await hash(v,c)||S.codes[c]===v)){U.add(c);subj(c)}else err('कोड गलत है')}};

owner=function(){
if(!(ready&&C.ownerPhone&&S.user.phone===C.ownerPhone)){view('👑 Owner','<div class="mu">ये पैनल सिर्फ़ Owner के नंबर से लॉगिन करने पर खुलता है।</div>',home);return}
view('👑 कक्षा के कोड',`<div class="mu">नया कोड लिखिए। हटाने के लिए "-" लिखिए। खाली छोड़ने पर कोई बदलाव नहीं।</div>${[6,7,8,9,10,11,12].map(c=>`<div class="row"><b style="min-width:70px">कक्षा ${c}</b><input data-k="${c}" placeholder="${S.codes[c]?'🔒 कोड लगा है':'कोई कोड नहीं'}"></div>`).join('')}<div class="er" id="er"></div><button id="go">सेव करें</button>`,home);
$('#go').onclick=async()=>{const m=Object.assign({},S.codes);
for(const i of app.querySelectorAll('input[data-k]')){const v=i.value.trim(),k=i.dataset.k;if(v==='-')delete m[k];else if(v)m[k]=await hash(v,k)}
try{await D.doc('config/codes').set({map:m});S.codes=m;save();home()}catch(e){err('सेव नहीं हुआ। इंटरनेट और Firestore rules जाँचिए')}}};

const PR={qa:'इस पाठ से 6 से 8 ज़रूरी प्रश्न और उनके सरल उत्तर बनाओ।',ex:'इसे आसान भाषा में उदाहरण के साथ समझाओ।',qz:'इससे 5 बहुविकल्पीय प्रश्न (MCQ) बनाओ और अंत में सही उत्तर दो।'};
const img64=f=>new Promise(r=>{const fr=new FileReader();fr.onload=()=>{const i=new Image();i.onload=()=>{const k=Math.min(1,1280/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);r(c.toDataURL('image/jpeg',.8).split(',')[1])};i.src=fr.result};fr.readAsDataURL(f)});
ask=async function(c,s){const f=$('#fl').files[0],t=$('#tx').value.trim(),o=$('#out');err('');
if(!f&&!t)return err('स्क्रीनशॉट डालिए या कुछ लिखिए');
if(!C.geminiKey)return err('AI की key config.js में नहीं भरी है');
if(!on())return err('AI के लिए इंटरनेट चाहिए');
o.textContent='⏳ सोच रहा हूँ…';
try{const parts=[];if(f)parts.push({inline_data:{mime_type:'image/jpeg',data:await img64(f)}});
parts.push({text:`कक्षा ${c}, विषय ${s}। ${PR[MODE]} जवाब सरल हिंदी में, सादे टेक्स्ट में दो।\n\n${t}`});
const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${C.geminiModel||'gemini-2.5-flash'}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':C.geminiKey},body:JSON.stringify({contents:[{parts}]})});
const j=await r.json(),x=((j.candidates&&j.candidates[0].content.parts)||[]).map(p=>p.text||'').join('');
if(!x)throw 0;o.textContent=x;S.xp+=10;save()}catch(e){o.textContent='';err('अभी जवाब नहीं आया, फिर कोशिश कीजिए')}};

if(S.user&&S.user.photo&&!S.out){pull();home()}else login();
})();
