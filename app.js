const $ = (id) => document.getElementById(id);
const STORE = "keri-applications-v1";
const state = { profile: {}, signature: "", extraDates: [], templates: [], templateIndex: 0, generated: null };
const templateNames = ["विनम्र एवं पारंपरिक","संक्षिप्त कार्यालयीन","विस्तृत औपचारिक","सरल एवं शिष्ट","प्रभावशाली निवेदन","प्रशासनिक शैली"];
const purposeRules = [
  {keys:["lucknow ghumane jana","lucknow ghoomne jana","lucknow ghumne jana","lucknow ghumne jaana","lucknow ghoomne jaana"], text:"लखनऊ भ्रमण हेतु जाना आवश्यक होने के कारण"},
  {keys:["ghumane jana","ghoomne jana","ghumne jana","ghumne jaana","ghoomne jaana","sair karne jana","sair ko jana"], text:"भ्रमण हेतु जाना आवश्यक होने के कारण"},
  {keys:["सरदर्द","सिरदर्द","सिर दर्द","सिर में दर्द","headache"], text:"सिरदर्द एवं अस्वस्थता के कारण"},
  {keys:["बुखार","ज्वर","fever","ताप","bukhar","bukhaar","bukhar aur ilaaj","bukhar aur ilaj","bukhar hai","fever hai"], text:"बुखार से पीड़ित होने तथा उपचार चलने के कारण"},
  {keys:["खांसी","जुकाम","सर्दी","cold","cough"], text:"सर्दी-जुकाम एवं अस्वस्थता के कारण"},
  {keys:["पूजा","पूजन","हवन","धार्मिक आयोजन"], text:"घर पर धार्मिक पूजा/आयोजन निर्धारित होने के कारण"},
  {keys:["मुंडन","मुण्डन"], text:"पुत्र के मुंडन संस्कार का आयोजन होने के कारण"},
  {keys:["शादी","विवाह","बारात","विवाह समारोह"], text:"पारिवारिक वैवाहिक समारोह में सम्मिलित होना आवश्यक होने के कारण"},
  {keys:["बैंक","पासबुक","केवाईसी","kyc"], text:"आवश्यक बैंक संबंधी व्यक्तिगत कार्य के कारण"},
  {keys:["गांव","ग्राम","घर जाना","गृह ग्राम"], text:"आवश्यक पारिवारिक कार्यवश गृह ग्राम जाना आवश्यक होने के कारण"},
  {keys:["बच्चे का स्कूल","स्कूल का काम","बच्चे के स्कूल"], text:"बच्चे से संबंधित आवश्यक विद्यालयीन कार्य के कारण"},
  {keys:["व्यक्तिगत","निजी काम","जरूरी काम","आवश्यक काम","जरूरी कार्य"], text:"अपरिहार्य व्यक्तिगत एवं आवश्यक कार्यों के कारण"},
  {keys:["डॉक्टर","जांच","चिकित्सक","अस्पताल","doctor","dawai","dava","ilaaj","ilaj"], text:"आवश्यक चिकित्सकीय परामर्श/उपचार के कारण"}
];
function load(){try{const saved=JSON.parse(localStorage.getItem(STORE)||"{}");state.profile=saved.profile||{};state.signature=saved.signature||"";}catch(e){}}
function persist(){localStorage.setItem(STORE,JSON.stringify({profile:state.profile,signature:state.signature}));}
function switchView(view){$("createView").classList.toggle("hidden",view!=="create");$("profileView").classList.toggle("hidden",view!=="profile");$("pageTitle").textContent=view==="create"?"नया अवकाश आवेदन":"मेरी प्रोफाइल";document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===view));if(view==="profile")fillProfile();}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>switchView(b.dataset.view)));
$("profileShortcut").addEventListener("click",()=>switchView("profile"));$("signatureShortcut").addEventListener("click",()=>switchView("profile"));
function fillProfile(){ $("employeeName").value=state.profile.name||"";$("designation").value=state.profile.designation||"";$("headDesignation").value=state.profile.headDesignation||"";$("defaultOffice").value=state.profile.office||"";renderSignature(); }
function updateProfileChip(){$("profileChipName").textContent=state.profile.name||"प्रोफाइल सेट करें";$("signatureStatus").textContent=state.signature?"नीली स्याही का हस्ताक्षर सेव है और आवेदन में अपने आप लगेगा।":"अभी हस्ताक्षर अपलोड नहीं है। प्रोफाइल में जाकर जोड़ें।";}
$("saveProfile").addEventListener("click",()=>{state.profile={name:$("employeeName").value.trim(),designation:$("designation").value.trim(),headDesignation:$("headDesignation").value.trim(),office:$("defaultOffice").value.trim()};persist();updateProfileChip();$("office").value=state.profile.office||$("office").value;switchView("create");});
function renderSignature(){const box=$("signaturePreview");box.innerHTML=state.signature?'<img alt="नीली स्याही का हस्ताक्षर" src="'+state.signature+'">':"यहाँ हस्ताक्षर का प्रीव्यू दिखेगा";$("removeSignature").classList.toggle("hidden",!state.signature);}
$("signatureFile").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;try{const data=await processSignature(file);state.signature=data;persist();renderSignature();updateProfileChip();}catch(err){alert("इस तस्वीर को प्रोसेस नहीं किया जा सका। दूसरी तस्वीर चुनें।");}e.target.value="";});
$("removeSignature").addEventListener("click",()=>{state.signature="";persist();renderSignature();updateProfileChip();});
function processSignature(file){return new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{const max=1100,scale=Math.min(1,max/Math.max(img.width,img.height)),canvas=document.createElement("canvas");canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);const ctx=canvas.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,canvas.width,canvas.height);const im=ctx.getImageData(0,0,canvas.width,canvas.height),d=im.data;for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],bright=(r+g+b)/3,spread=Math.max(r,g,b)-Math.min(r,g,b);let ink=Math.max(0,Math.min(1,(247-bright)/95));if(bright>242&&spread<22)ink=0;else if(bright>225&&spread<18)ink*=.55;d[i]=22;d[i+1]=70;d[i+2]=145;d[i+3]=Math.round(d[i+3]*ink);}ctx.putImageData(im,0,0);URL.revokeObjectURL(url);resolve(canvas.toDataURL("image/png"));};img.onerror=reject;img.src=url;});}
async function polishPurposeWithAI(){
 const raw=$("purpose").value.trim();
 const status=$("aiStatus"),button=$("aiPolishBtn");
 if(!raw){status.textContent="पहले अवकाश का कारण लिखें।";return;}
 const endpoint=window.KERI_AI_ENDPOINT||"";
 if(!endpoint){status.textContent="AI सेवा अभी कनेक्ट नहीं है। Worker सेटअप के बाद सक्रिय होगी।";return;}
 button.disabled=true;button.textContent="AI सुधार रहा है…";status.textContent="केवल कारण का पाठ सुरक्षित AI सेवा को भेजा जा रहा है।";
 try{
  const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({purpose:raw})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data.error||"AI सेवा से उत्तर नहीं मिला।");
  if(typeof data.purpose!=="string"||!data.purpose.trim())throw new Error("AI से मान्य हिंदी पाठ नहीं मिला।");
  $("purpose").value=data.purpose.trim();
  status.textContent="कारण शुद्ध हिंदी में बदल दिया गया है। आवेदन तैयार करने से पहले इसे देख लें।";
 }catch(error){status.textContent="AI सुधार नहीं हो सका: "+error.message+" मूल पाठ सुरक्षित है।";}
 finally{button.disabled=false;button.textContent="✦ AI से शुद्ध हिंदी में बदलें";}
}
$("aiPolishBtn").addEventListener("click",polishPurposeWithAI);
function normalize(s){return s.toLocaleLowerCase("hi").replace(/[।,!?]/g," ").replace(/\s+/g," ").trim();}
function smartPurpose(raw,type){if(!raw.trim())return "व्यक्तिगत एवं आवश्यक कारणवश";const clean=normalize(raw);for(const rule of purposeRules){if(rule.keys.some(k=>clean.includes(normalize(k))))return rule.text;}if(/[a-z]/i.test(raw))return "अन्य आवश्यक व्यक्तिगत कारणों से";return raw.trim().replace(/[।]+$/,"");}
function formatDate(v){if(!v)return "................";const [y,m,d]=v.split("-").map(Number);return new Intl.DateTimeFormat("hi-IN",{day:"numeric",month:"long",year:"numeric"}).format(new Date(y,m-1,d));}
function getDates(){const result=window.KeRiCore.collectDates($("fromDate").value,$("toDate").value,state.extraDates);if(!result.ok){alert(result.error);return null;}if(!result.dates.length){alert("कृपया कम-से-कम एक अवकाश की तारीख चुनें।");return null;}return result.dates;}
function formatDateList(dates){return window.KeRiCore.formatDateList(dates,formatDate);}
function renderChips(){$("dateChips").innerHTML=state.extraDates.map(d=>'<span class="date-chip">'+formatDate(d)+' <button type="button" data-date="'+d+'" aria-label="हटाएँ">×</button></span>').join("");$("dateChips").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{state.extraDates=state.extraDates.filter(d=>d!==b.dataset.date);renderChips();}));}
$("addDate").addEventListener("click",()=>{const d=$("extraDate").value;if(!d)return;if(!state.extraDates.includes(d))state.extraDates.push(d);$("extraDate").value="";renderChips();});
document.querySelectorAll('input[name="leaveType"]').forEach(r=>r.addEventListener("change",()=>{document.querySelectorAll(".leave-option").forEach(l=>l.classList.toggle("selected",l.querySelector("input").checked));}));
function makeApplication(index){const type=document.querySelector('input[name="leaveType"]:checked').value;const purpose=smartPurpose($("purpose").value,type);const dates=getDates();if(!dates)return null;const dateText=formatDateList(dates),appDate=formatDate($("applicationDate").value),recipient=$("recipient").value.trim()||state.profile.headDesignation||"प्रधानाचार्य महोदय",office=$("office").value.trim()||state.profile.office||"................................";const subject=type==="CL"?"आकस्मिक अवकाश स्वीकृत किए जाने के संबंध में।":type==="EL"?"अर्जित अवकाश स्वीकृत किए जाने के संबंध में।":"चिकित्सा अवकाश स्वीकृत किए जाने के संबंध में।";const opening=["सविनय निवेदन है कि","महोदय, विनम्र निवेदन है कि","सादर निवेदन है कि","महोदय, निवेदन है कि","अत्यंत विनम्रतापूर्वक निवेदन है कि","महोदय, आपसे अनुरोध है कि"][index];const request=["अतः कृपया उक्त अवधि का अवकाश स्वीकृत करने की कृपा करें।","अतः आपसे अनुरोध है कि मुझे उक्त तिथियों हेतु अवकाश प्रदान करने की कृपा करें।","कृपया मेरी परिस्थिति पर सहानुभूतिपूर्वक विचार करते हुए अवकाश स्वीकृत करने का कष्ट करें।","अतः नियमानुसार अवकाश स्वीकृत करने की कृपा करें।","आपकी अति कृपा होगी।","अतः उक्त अवधि का अवकाश स्वीकृत करने की कृपा करें।"][index];const body=window.KeRiCore.buildBody({type,purpose,dates,opening,request,formatter:formatDate});return {type,purpose,dateText,appDate,recipient,office,subject,body,index};}
function renderDocument(){const d=state.generated;if(!d)return;const p=state.profile;const name=p.name||"--------------------",designation=p.designation||"--------------------";const sign=state.signature?'<img src="'+state.signature+'" alt="हस्ताक्षर">':"";const officeLine=d.office==="................................"?"................................":escapeHtml(d.office)+"।";const dateLine=d.appDate==="................"?"दिनांक: ................":"दिनांक: "+d.appDate;$("documentPreview").innerHTML='<div class="doc-date">'+dateLine+'</div><div class="doc-address">सेवा में,<br>'+escapeHtml(d.recipient)+'<br>'+officeLine+'</div><div class="doc-subject">विषय: '+escapeHtml(d.subject)+'</div><div class="doc-body">महोदय,<br>'+escapeHtml(d.body)+'<br>धन्यवाद।</div><div class="doc-closing">भवदीय,</div><div class="doc-sign">'+sign+'<b>'+escapeHtml(name)+'</b><span>'+escapeHtml(designation)+'</span></div>';$("templateCount").textContent="प्रारूप "+(d.index+1)+" / 6";$("templateName").textContent=templateNames[d.index];}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function generate(index=0){const d=makeApplication(index);if(!d)return;state.generated=d;state.templateIndex=index;$("previewSection").classList.remove("hidden");renderDocument();$("previewSection").scrollIntoView({behavior:"smooth",block:"start"});}
$("generateBtn").addEventListener("click",()=>generate(0));$("regenBtn").addEventListener("click",()=>generate((state.templateIndex+1)%6));$("nextTemplate").addEventListener("click",()=>generate((state.templateIndex+1)%6));$("prevTemplate").addEventListener("click",()=>generate((state.templateIndex+5)%6));$("printBtn").addEventListener("click",()=>window.print());
load();fillProfile();updateProfileChip();if(state.profile.office)$("office").value=state.profile.office;
