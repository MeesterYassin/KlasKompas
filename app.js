/* KlasKompas - zelfstandige GitHub Pages basisversie */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const toast = msg => { const t=$("#toast"); t.textContent=msg; t.classList.add("show"); setTimeout(()=>t.classList.remove("show"),2600); };
let grade = "3";
$("#grade").addEventListener("change", e=>{grade=e.target.value;$("#coachLevel").textContent=`Begeleiding voor het ${grade}de leerjaar`;});
$("#menuToggle").addEventListener("click",()=>{const n=$("#mainNav");n.classList.toggle("open");$("#menuToggle").setAttribute("aria-expanded",n.classList.contains("open"));});
$$("nav a").forEach(a=>a.addEventListener("click",()=>$("#mainNav").classList.remove("open")));

function coachReply(q){
 const s=q.toLowerCase();
 if(/3\s*\/\s*4|drie vierde|breuk/.test(s)) return "Goed dat je dit vraagt! 🌟 Bij een breuk vertelt de noemer (het onderste getal) in hoeveel gelijke delen je verdeelt. Bij 3/4 van 20: wat is 20 gedeeld door 4? Probeer eerst die stap eens.";
 if(/staartdeling|delen/.test(s)) return "We pakken het rustig aan. 😊 Bij een staartdeling kijk je eerst hoeveel keer het getal van de deler in het eerste stukje van het deeltal past. Welke deling probeer je precies? Schrijf ze hier eens op.";
 if(/bijvoeglijk|bijwoord|woordsoort/.test(s)) return "Een bijvoeglijk naamwoord vertelt meer over een zelfstandig naamwoord. Bijvoorbeeld: 'de rode fiets'. Rood vertelt hoe de fiets eruitziet. Kun jij in deze zin het bijvoeglijk naamwoord vinden: 'De kleine hond blaft.'?";
 if(/oppervlakte/.test(s)) return "Denk aan de ruimte die binnen de rand van een figuur zit. Bij een rechthoek vermenigvuldig je de lengte met de breedte. Welke lengte en breedte heeft jouw rechthoek?";
 if(/som|optel|plus|\+/.test(s)) return "Bij optellen mag je de getallen samenvoegen. Probeer eerst de tientallen en daarna de eenheden te tellen. Welke stap zou jij als eerste doen?";
 if(/spelling|werkwoord|dt/.test(s)) return "We zoeken eerst het onderwerp en de persoonsvorm. Wie doet iets? En wanneer gebeurt het? Typ de volledige zin, dan bekijken we samen de regel.";
 return `Dank je voor je vraag! 😊 We doen het stap voor stap op het niveau van het ${grade}de leerjaar. Wat weet je zelf al over deze oefening, of welke stap vind je moeilijk?`;
}
function addBubble(text,who){const d=document.createElement("div");d.className=`bubble ${who}`;d.textContent=text;$("#chatMessages").append(d);$("#chatMessages").scrollTop=$("#chatMessages").scrollHeight;
 if(who==="assistant"){const b=document.createElement("button");b.className="text-btn";b.textContent="🔊 Lees voor";b.addEventListener("click",()=>speak(text));d.append(document.createElement("br"));d.append(b);}
}
async function sendChat(q){
 if(!q.trim())return; addBubble(q,"user");$("#chatInput").value="";
 // Optional secure backend: set window.KLAS_API_URL in config.js. Never put API keys in this file.
 let reply;
 if(window.KLAS_API_URL){try{const r=await fetch(window.KLAS_API_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:q,grade})});if(!r.ok)throw Error("API-fout");const data=await r.json();reply=data.reply||"Ik kon geen antwoord ophalen.";}catch(e){reply="De AI-dienst is momenteel niet bereikbaar. We kunnen wel verder oefenen: "+coachReply(q);}}
 else reply=coachReply(q);
 addBubble(reply,"assistant");
}
$("#chatForm").addEventListener("submit",e=>{e.preventDefault();sendChat($("#chatInput").value);});
$$(".suggestions .chip").forEach(b=>b.addEventListener("click",()=>sendChat(b.dataset.prompt)));
function speak(text){if(!("speechSynthesis" in window)){toast("Voorlezen wordt niet ondersteund door deze browser.");return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="nl-BE";u.rate=.92;const voices=speechSynthesis.getVoices();const v=voices.find(x=>x.lang.toLowerCase()==="nl-be")||voices.find(x=>x.lang.toLowerCase().startsWith("nl"));if(v)u.voice=v;speechSynthesis.speak(u);}
$("#readAloud").addEventListener("click",()=>speak($("#readText").value));$("#stopReading").addEventListener("click",()=>speechSynthesis.cancel());
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
$("#voiceInput").addEventListener("click",()=>{if(!SR){toast("Spraakherkenning is niet beschikbaar. Probeer Chrome.");return;}const rec=new SR();rec.lang="nl-BE";rec.interimResults=false;$("#voiceStatus").textContent="Ik luister...";rec.onresult=e=>{$("#chatInput").value=e.results[0][0].transcript;$("#voiceStatus").textContent="Je spraak is omgezet naar tekst."};rec.onerror=()=>$("#voiceStatus").textContent="Dat lukte niet. Probeer opnieuw.";rec.onend=()=>{if($("#voiceStatus").textContent==="Ik luister...")$("#voiceStatus").textContent="Klaar.";};rec.start();});

let mathAnswer=0;
function makeMath(){const topic=$("#mathTopic").value;let a=Math.ceil(Math.random()*12),b=Math.ceil(Math.random()*10),q="";
 if(topic==="plus"){mathAnswer=a+b;q=`${a} + ${b} = ?`;}
 if(topic==="minus"){if(b>a)[a,b]=[b,a];mathAnswer=a-b;q=`${a} − ${b} = ?`;}
 if(topic==="multiply"){mathAnswer=a*b;q=`${a} × ${b} = ?`;}
 if(topic==="divide"){a=b*(Math.ceil(Math.random()*10));mathAnswer=a/b;q=`${a} ÷ ${b} = ?`;}
 if(topic==="fraction"){const den=[2,3,4,5][Math.floor(Math.random()*4)];const num=1+Math.floor(Math.random()*(den-1));a=den*(1+Math.floor(Math.random()*8));mathAnswer=a/den*num;q=`${num}/${den} van ${a} = ?`;}
 $("#mathProblem").textContent=q;$("#mathAnswer").value="";$("#mathFeedback").textContent="Neem rustig de tijd.";
}
$("#mathTopic").addEventListener("change",makeMath);$("#newMath").addEventListener("click",makeMath);makeMath();
$("#mathForm").addEventListener("submit",e=>{e.preventDefault();const val=Number($("#mathAnswer").value.replace(",","."));$("#mathFeedback").textContent=val===mathAnswer?"🎉 Helemaal juist! Knap gedaan. Leg eens uit hoe je het hebt aangepakt.":"Nog niet helemaal. Geen probleem! Kijk nog eens naar de bewerking en probeer een tussenstap. 💪";$("#mathFeedback").style.color=val===mathAnswer?"#268456":"#a16a20";});
function drawFraction(){const d=Number($("#fractionDenom").value),n=Math.min(Number($("#fractionNum").value),d);$("#fractionNum").innerHTML=Array.from({length:d},(_,i)=>`<option ${i+1===n?"selected":""}>${i+1}</option>`).join("");$("#fractionBar").innerHTML=Array.from({length:d},(_,i)=>`<div class="fraction-part ${i<n?"filled":""}"></div>`).join("");$("#fractionLabel").textContent=`${n} van de ${d} delen = ${n}/${d}`;}
$("#fractionDenom").addEventListener("change",drawFraction);$("#fractionNum").addEventListener("change",drawFraction);drawFraction();
$("#wordForm").addEventListener("submit",e=>{e.preventDefault();const w=$("#wordInput").value.trim();const definitions={"vrolijk":"Blij en opgewekt. Bijvoorbeeld: Zij is vrolijk omdat ze jarig is.","verdwijnen":"Niet meer te zien zijn of weggaan.","nauwkeurig":"Iets heel precies en zorgvuldig doen.","tegenstelling":"Een woord of idee dat het omgekeerde betekent, zoals warm en koud.","bijvoeglijk naamwoord":"Een woord dat iets vertelt over een zelfstandig naamwoord, zoals 'rode' in 'de rode bal'."};$("#wordResult").textContent=definitions[w.toLowerCase()]||`We bekijken het woord '${w}'. Probeer het in een zin te gebruiken. Wat denk je dat het betekent? Je kunt ook een woordenboek raadplegen.`;});

// Tekencanvas met pointer events, werkt met muis, vinger en stylus.
const canvas=$("#drawingCanvas"),ctx=canvas.getContext("2d");let drawing=false,last=null,tool="pen",undo=[];
function resizeCanvas(){const old=document.createElement("canvas");old.width=canvas.width;old.height=canvas.height;if(canvas.width&&canvas.height)old.getContext("2d").drawImage(canvas,0,0);const r=canvas.getBoundingClientRect();const ratio=window.devicePixelRatio||1;canvas.width=Math.round(r.width*ratio);canvas.height=Math.round(r.height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);ctx.lineCap="round";ctx.lineJoin="round";if(old.width)ctx.drawImage(old,0,0,old.width,old.height,0,0,r.width,r.height);}
function snapshot(){undo.push(canvas.toDataURL());if(undo.length>25)undo.shift();}
function point(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
canvas.addEventListener("pointerdown",e=>{e.preventDefault();canvas.setPointerCapture(e.pointerId);snapshot();drawing=true;last=point(e);ctx.beginPath();ctx.moveTo(last.x,last.y);});
canvas.addEventListener("pointermove",e=>{if(!drawing)return;const p=point(e);ctx.strokeStyle=tool==="eraser"?"#ffffff":$("#penColor").value;ctx.lineWidth=tool==="eraser"?Number($("#penSize").value)*4:Number($("#penSize").value);ctx.lineTo(p.x,p.y);ctx.stroke();last=p;});
["pointerup","pointercancel","lostpointercapture"].forEach(ev=>canvas.addEventListener(ev,()=>drawing=false));
$("#penTool").addEventListener("click",()=>{tool="pen";$("#penTool").classList.add("active");$("#eraserTool").classList.remove("active");});
$("#eraserTool").addEventListener("click",()=>{tool="eraser";$("#eraserTool").classList.add("active");$("#penTool").classList.remove("active");});
$("#undoDraw").addEventListener("click",()=>{const data=undo.pop();if(!data)return;const im=new Image();im.onload=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(im,0,0,canvas.clientWidth,canvas.clientHeight);};im.src=data;});
$("#clearDraw").addEventListener("click",()=>{snapshot();ctx.clearRect(0,0,canvas.width,canvas.height);});
$("#saveDraw").addEventListener("click",()=>{const a=document.createElement("a");a.download="mijn-tekening.png";a.href=canvas.toDataURL("image/png");a.click();});
function example(type){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.strokeStyle="#244a91";ctx.fillStyle="#244a91";ctx.lineWidth=3;ctx.font="17px Nunito";const w=canvas.clientWidth,h=canvas.clientHeight;
 if(type==="fraction"){const x=50,y=90,ww=Math.min(w-100,600),hh=55;for(let i=0;i<4;i++){ctx.strokeRect(x+i*ww/4,y,ww/4,hh);if(i<3){ctx.fillStyle="#f5b64e";ctx.fillRect(x+i*ww/4+2,y+2,ww/4-4,hh-4);}}ctx.fillStyle="#244a91";ctx.fillText("3/4",x,y+90);}
 if(type==="division"){ctx.fillText("84 ÷ 4 = 21",50,75);ctx.beginPath();ctx.moveTo(110,95);ctx.lineTo(110,235);ctx.lineTo(260,235);ctx.stroke();ctx.fillText("4 ) 84",50,130);ctx.fillText("− 8",120,165);ctx.fillText("04",120,195);ctx.fillText("− 4",120,220);ctx.fillText("0",120,250);}
 if(type==="cube"){ctx.strokeRect(90,110,130,130);ctx.strokeRect(145,65,130,130);[[90,110,145,65],[220,110,275,65],[220,240,275,195],[90,240,145,195]].forEach(p=>{ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p[2],p[3]);ctx.stroke();});}
 if(type==="triangle"){ctx.beginPath();ctx.moveTo(w/2,55);ctx.lineTo(w/2-110,250);ctx.lineTo(w/2+110,250);ctx.closePath();ctx.stroke();ctx.fillText("driehoek",w/2-35,280);}
 if(type==="numberline"){ctx.beginPath();ctx.moveTo(50,h/2);ctx.lineTo(w-50,h/2);ctx.stroke();for(let i=0;i<=10;i++){let x=50+(w-100)*i/10;ctx.beginPath();ctx.moveTo(x,h/2-8);ctx.lineTo(x,h/2+8);ctx.stroke();ctx.fillText(String(i),x-4,h/2+30);}}
}
$$("[data-example]").forEach(b=>b.addEventListener("click",()=>example(b.dataset.example)));
new ResizeObserver(resizeCanvas).observe(canvas.parentElement);resizeCanvas();

// IndexedDB for locally stored PDF courses.
const DB_NAME="klaskompas-pdfs",STORE="courses";let db,currentPdf=null,currentPage=1;
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(DB_NAME,1);req.onupgradeneeded=()=>req.result.createObjectStore(STORE,{keyPath:"id",autoIncrement:true});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function dbAction(mode,fn){const d=await openDB();return new Promise((resolve,reject)=>{const tx=d.transaction(STORE,mode),s=tx.objectStore(STORE),req=fn(s);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function listPdfs(){try{const all=await dbAction("readonly",s=>s.getAll());$("#pdfCount").textContent=`${all.length} bestanden`;$("#pdfList").innerHTML="";if(!all.length){$("#pdfList").innerHTML='<p class="muted">Je hebt nog geen cursus toegevoegd.</p>';return;}all.forEach(item=>{const row=document.createElement("div");row.className="pdf-item";const icon=document.createElement("span");icon.className="pdf-icon";icon.textContent="📕";const meta=document.createElement("div");meta.className="pdf-meta";const name=document.createElement("b");name.textContent=item.name;const small=document.createElement("small");small.textContent=`${(item.size/1024/1024).toFixed(1)} MB`;meta.append(name,small);const actions=document.createElement("div");actions.className="pdf-actions";const open=document.createElement("button");open.textContent="Open";open.onclick=()=>openPdf(item);const del=document.createElement("button");del.className="delete";del.textContent="Wis";del.onclick=async()=>{if(confirm("Deze cursus uit deze browser verwijderen?")){await dbAction("readwrite",s=>s.delete(item.id));listPdfs();}};actions.append(open,del);row.append(icon,meta,actions);$("#pdfList").append(row);});}catch(e){$("#pdfList").textContent="Lokale opslag is niet beschikbaar in deze browser.";}}
$("#pdfUpload").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;if(f.type!=="application/pdf"&&!f.name.toLowerCase().endsWith(".pdf")){toast("Kies een PDF-bestand.");return;}if(f.size>15*1024*1024){toast("Dit bestand is groter dan 15 MB.");return;}try{const bytes=await f.arrayBuffer();if(!window.pdfjsLib)throw Error("PDF-lezer niet geladen");await pdfjsLib.getDocument({data:bytes.slice(0)}).promise;await dbAction("readwrite",s=>s.add({name:f.name,size:f.size,blob:f,added:Date.now()}));$("#uploadStatus").textContent="✓ Cursus toegevoegd aan deze browser.";listPdfs();toast("Je PDF-cursus is toegevoegd!");}catch(err){$("#uploadStatus").textContent="Dit bestand kon niet worden geopend. Controleer of het een geldige PDF is."; }e.target.value="";});
async function openPdf(item){try{if(!window.pdfjsLib)throw Error();pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";currentPdf=await pdfjsLib.getDocument({data:await item.blob.arrayBuffer()}).promise;currentPage=1;$("#readerTitle").textContent=item.name;$("#pdfReader").hidden=false;await renderPdfPage();$("#pdfReader").scrollIntoView({behavior:"smooth"});}catch(e){toast("Deze PDF kon niet worden geopend.");}}
async function renderPdfPage(){if(!currentPdf)return;const page=await currentPdf.getPage(currentPage),viewport=page.getViewport({scale:1.25}),c=$("#pdfCanvas"),cx=c.getContext("2d");c.width=viewport.width;c.height=viewport.height;await page.render({canvasContext:cx,viewport}).promise;const text=await page.getTextContent();$("#pdfText").textContent=text.items.map(x=>x.str).join(" ")||"Er kon geen selecteerbare tekst uit deze pagina worden gehaald. Dit kan een ingescande afbeelding zijn.";$("#pageInfo").textContent=`Pagina ${currentPage} van ${currentPdf.numPages}`;$("#prevPage").disabled=currentPage<=1;$("#nextPage").disabled=currentPage>=currentPdf.numPages;}
$("#prevPage").addEventListener("click",()=>{if(currentPage>1){currentPage--;renderPdfPage();}});$("#nextPage").addEventListener("click",()=>{if(currentPdf&&currentPage<currentPdf.numPages){currentPage++;renderPdfPage();}});$("#closeReader").addEventListener("click",()=>{$("#pdfReader").hidden=true;currentPdf=null;});$("#readPdfPage").addEventListener("click",()=>speak($("#pdfText").textContent));
listPdfs();

const topics={"3":["Getallen tot 1 000","Optellen en aftrekken","Tafels en delen","Halve en kwart","Kloklezen","Spelling en zinnen"],"4":["Getallen tot 100 000","Cijferen","Tafels en staartdelingen","Breuken herkennen","Lengte en gewicht","Woordsoorten"],"5":["Grote getallen","Kommagetallen","Breuken vergelijken","Oppervlakte en omtrek","Werkwoorden","Begrijpend lezen"],"6":["Bewerkingen met kommagetallen","Breuken en procenten","Verhoudingen","Inhoud en volume","Zinsontleding","Wereldoriëntatie"]};
function showTopics(g){$("#libraryTopics").innerHTML=topics[g].map((t,i)=>`<div class="topic"><b>${["➗","📐","🔤","🌍","🧠","📖"][i]} ${t}</b><span>Oefen en herhaal de leerstof.</span></div>`).join("");}
$$(".grade-tab").forEach(b=>b.addEventListener("click",()=>{$$(".grade-tab").forEach(x=>x.classList.remove("active"));b.classList.add("active");showTopics(b.dataset.libgrade);}));showTopics("3");
