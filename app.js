window.KLAS_API_URL = "https://klaskompas-leercoach.yassin-2b9.workers.dev/api/coach";
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const toast=msg=>{const t=$("#toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2400)};
let grade="3";
$("#grade").addEventListener("change",e=>{grade=e.target.value;$("#coachLevel").textContent=`Leerhulp voor het ${grade}de leerjaar`;});
$("#menuToggle").addEventListener("click",()=>{const n=$("#mainNav");n.classList.toggle("open");$("#menuToggle").setAttribute("aria-expanded",n.classList.contains("open"));});
$$("nav a").forEach(a=>a.addEventListener("click",()=>$("#mainNav").classList.remove("open")));

function coachReply(q){
 const s=q.toLowerCase();
 if(/3\s*\/\s*4|drie vierde|breuk/.test(s))return "Goed dat je dit vraagt! 🌟 De noemer vertelt in hoeveel gelijke delen je verdeelt. Bij 3/4 van 20: wat is 20 gedeeld door 4? Probeer eerst die stap eens.";
 if(/staartdeling|delen/.test(s))return "We pakken het rustig aan. 😊 Kijk eerst hoeveel keer de deler in het eerste stukje van het deeltal past. Welke deling probeer je precies?";
 if(/bijvoeglijk|bijwoord|woordsoort/.test(s))return "Een bijvoeglijk naamwoord vertelt meer over een zelfstandig naamwoord. In ‘de rode fiets’ vertelt ‘rode’ iets over de fiets. Kun jij het bijvoeglijk naamwoord vinden in ‘De kleine hond blaft.’?";
 if(/oppervlakte/.test(s))return "Denk aan de ruimte binnen de rand van een figuur. Bij een rechthoek vermenigvuldig je de lengte met de breedte. Welke maten heb je?";
 if(/spelling|werkwoord|dt/.test(s))return "We zoeken eerst het onderwerp en de persoonsvorm. Wie doet iets? En wanneer gebeurt het? Typ een voorbeeldzin, dan bekijken we samen de regel.";
 if(/\+|optel|som/.test(s))return "Bij optellen voeg je hoeveelheden samen. Probeer eerst de tientallen en daarna de eenheden te tellen. Welke stap zou jij eerst zetten?";
 return `Dank je voor je vraag! 😊 We doen het stap voor stap op het niveau van het ${grade}de leerjaar. Wat weet je zelf al, of welke stap vind je moeilijk?`;
}
function addBubble(text,who){const d=document.createElement("div");d.className=`bubble ${who}`;d.textContent=text;$("#chatMessages").append(d);$("#chatMessages").scrollTop=$("#chatMessages").scrollHeight;
 if(who==="assistant"){const b=document.createElement("button");b.className="text-btn";b.textContent="🔊 Lees voor";b.addEventListener("click",()=>speak(text));d.append(document.createElement("br"),b);}
}
async function sendChat(q){
 q=q.trim();if(!q)return;
 if(q.length>1200){toast("Je vraag is te lang. Maak ze wat korter.");return;}
 addBubble(q,"user");$("#chatInput").value="";
 let reply;
 if(window.KLAS_API_URL){
  try{const r=await fetch(window.KLAS_API_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:q,grade})});const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error(data.error||"De leercoach is tijdelijk niet beschikbaar.");reply=data.reply||"Ik kon geen antwoord ophalen.";}
  catch(e){reply="ℹ️ De online leercoach is nog niet aangesloten. Je gebruikt nu de oefenmodus.\n\n"+coachReply(q);}
 }else reply="ℹ️ Je gebruikt de oefenmodus. De echte AI-leercoach is nog niet aangesloten.\n\n"+coachReply(q);
 addBubble(reply,"assistant");
}
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();sendChat($("#chatInput").value);});
$$(".suggestions .chip").forEach(b=>b.addEventListener("click",()=>sendChat(b.dataset.prompt)));

function speak(text){if(!("speechSynthesis"in window)){toast("Voorlezen wordt niet ondersteund door deze browser.");return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="nl-BE";u.rate=.92;speechSynthesis.speak(u);}
$("#readAloud").addEventListener("click",()=>{const t=$("#readText").value.trim();if(t)speak(t);else toast("Typ of plak eerst een tekst.");});
$("#stopReading").addEventListener("click",()=>speechSynthesis.cancel());
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
$("#voiceInput").addEventListener("click",()=>{if(!SR){toast("Spraakherkenning is niet beschikbaar in deze browser.");return;}const rec=new SR();rec.lang="nl-BE";rec.interimResults=false;$("#voiceStatus").textContent="Ik luister...";rec.onresult=e=>{$("#chatInput").value=e.results[0][0].transcript;$("#voiceStatus").textContent="Je spraak is omgezet naar tekst."};rec.onerror=()=>$("#voiceStatus").textContent="Dat lukte niet. Probeer opnieuw.";rec.onend=()=>{if($("#voiceStatus").textContent==="Ik luister...")$("#voiceStatus").textContent="Klaar.";};rec.start();});

let mathAnswer=0;
function makeMath(){const topic=$("#mathTopic").value;let a=Math.ceil(Math.random()*12),b=Math.ceil(Math.random()*10),q="";
 if(topic==="plus"){mathAnswer=a+b;q=`${a} + ${b} = ?`;}
 if(topic==="minus"){if(b>a)[a,b]=[b,a];mathAnswer=a-b;q=`${a} − ${b} = ?`;}
 if(topic==="multiply"){mathAnswer=a*b;q=`${a} × ${b} = ?`;}
 if(topic==="divide"){a=b*Math.ceil(Math.random()*10);mathAnswer=a/b;q=`${a} ÷ ${b} = ?`;}
 if(topic==="fraction"){const den=[2,3,4,5][Math.floor(Math.random()*4)];const num=1+Math.floor(Math.random()*(den-1));a=den*(1+Math.floor(Math.random()*8));mathAnswer=a/den*num;q=`${num}/${den} van ${a} = ?`;}
 $("#mathProblem").textContent=q;$("#mathAnswer").value="";$("#mathFeedback").textContent="Neem rustig de tijd.";
}
$("#mathTopic").addEventListener("change",makeMath);$("#newMath").addEventListener("click",makeMath);makeMath();
$("#mathForm").addEventListener("submit",e=>{e.preventDefault();const val=Number($("#mathAnswer").value.replace(",","."));$("#mathFeedback").textContent=val===mathAnswer?"🎉 Helemaal juist! Knap gedaan. Leg eens uit hoe je het hebt aangepakt.":"Nog niet helemaal. Geen probleem! Kijk nog eens naar de bewerking en probeer een tussenstap. 💪";$("#mathFeedback").style.color=val===mathAnswer?"#268456":"#a16a20";});
function drawFraction(){const d=Number($("#fractionDenom").value);let n=Math.min(Number($("#fractionNum").value),d);$("#fractionNum").innerHTML=Array.from({length:d},(_,i)=>`<option value="${i+1}" ${i+1===n?"selected":""}>${i+1}</option>`).join("");$("#fractionBar").innerHTML=Array.from({length:d},(_,i)=>`<div class="fraction-part ${i<n?"filled":""}"></div>`).join("");$("#fractionLabel").textContent=`${n} van de ${d} delen = ${n}/${d}`;}
$("#fractionDenom").addEventListener("change",drawFraction);$("#fractionNum").addEventListener("change",drawFraction);drawFraction();

const definitions={"vrolijk":"Blij en opgewekt. Bijvoorbeeld: Zij is vrolijk omdat ze jarig is.","verdwijnen":"Niet meer te zien zijn of weggaan.","nauwkeurig":"Iets heel precies en zorgvuldig doen.","tegenstelling":"Een woord of idee dat het omgekeerde betekent, zoals warm en koud.","bijvoeglijk naamwoord":"Een woord dat iets vertelt over een zelfstandig naamwoord, zoals ‘rode’ in ‘de rode bal’."};
$("#wordForm").addEventListener("submit",e=>{e.preventDefault();const w=$("#wordInput").value.trim();$("#wordResult").textContent=definitions[w.toLowerCase()]||`We bekijken het woord ‘${w}’. Zoek de betekenis in je cursus of woordenboek en probeer het daarna in een eigen zin te gebruiken.`;});

const canvas=$("#drawingCanvas"),ctx=canvas.getContext("2d");let drawing=false,erase=false,last=null;
function resizeCanvas(){const rect=canvas.getBoundingClientRect();const old=document.createElement("canvas");old.width=canvas.width;old.height=canvas.height;old.getContext("2d").drawImage(canvas,0,0);canvas.width=Math.max(1,Math.floor(rect.width*devicePixelRatio));canvas.height=Math.max(1,Math.floor(rect.height*devicePixelRatio));ctx.scale(devicePixelRatio,devicePixelRatio);if(old.width&&old.height)ctx.drawImage(old,0,0,old.width,old.height,0,0,rect.width,rect.height);}
new ResizeObserver(resizeCanvas).observe(canvas);resizeCanvas();
function point(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
canvas.addEventListener("pointerdown",e=>{drawing=true;last=point(e);canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener("pointermove",e=>{if(!drawing)return;const p=point(e);ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.lineWidth=Number($("#drawSize").value);ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle=erase?"#ffffff":$("#drawColor").value;ctx.stroke();last=p;});
["pointerup","pointercancel","lostpointercapture"].forEach(ev=>canvas.addEventListener(ev,()=>{drawing=false;last=null;}));
$("#pencil").addEventListener("click",()=>{erase=false;$("#pencil").classList.add("active");$("#eraser").classList.remove("active");});
$("#eraser").addEventListener("click",()=>{erase=true;$("#eraser").classList.add("active");$("#pencil").classList.remove("active");});
$("#clearCanvas").addEventListener("click",()=>{ctx.clearRect(0,0,canvas.width,canvas.height);});
$("#saveDrawing").addEventListener("click",()=>{const a=document.createElement("a");a.download="mijn-tekening.png";a.href=canvas.toDataURL("image/png");a.click();});

const chosenFiles=[];
$("#fileUpload").addEventListener("change",e=>{const f=e.target.files[0];if(!f)return;if(f.size>15*1024*1024){toast("Dit bestand is groter dan 15 MB.");e.target.value="";return;}if(!f.type.startsWith("image/")&&f.type!=="application/pdf"){toast("Kies een PDF of afbeelding.");return;}chosenFiles.push({file:f,url:URL.createObjectURL(f)});renderFiles();$("#fileStatus").textContent=`${f.name} is lokaal geopend. Het bestand wordt niet geüpload.`;e.target.value="";});
function renderFiles(){const list=$("#fileList");$("#fileCount").textContent=`${chosenFiles.length} bestand${chosenFiles.length===1?"":"en"}`;list.innerHTML="";if(!chosenFiles.length){list.textContent="Je gekozen bestanden verschijnen hier zolang deze pagina openstaat.";list.className="pdf-list muted tiny";return;}list.className="pdf-list";chosenFiles.forEach((item,i)=>{const row=document.createElement("div");row.className="pdf-item";const icon=document.createElement("span");icon.className="pdf-icon";icon.textContent=item.file.type==="application/pdf"?"📕":"🖼️";const meta=document.createElement("div");meta.className="pdf-meta";const name=document.createElement("b");name.textContent=item.file.name;const size=document.createElement("small");size.textContent=`${Math.max(1,Math.round(item.file.size/1024))} KB · alleen op dit toestel`;meta.append(name,size);const actions=document.createElement("div");actions.className="pdf-actions";const open=document.createElement("button");open.textContent="Open";open.addEventListener("click",()=>window.open(item.url,"_blank","noopener"));const del=document.createElement("button");del.className="delete";del.textContent="Wis";del.addEventListener("click",()=>{URL.revokeObjectURL(item.url);chosenFiles.splice(i,1);renderFiles();});actions.append(open,del);row.append(icon,meta,actions);list.append(row);});}
