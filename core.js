/* Pure application rules; shared by browser app and automated tests. */
(function(root){
"use strict";
function parseDate(value){if(!/^\\d{4}-\\d{2}-\\d{2}$/.test(value||""))return null;const [y,m,d]=value.split("-").map(Number);const date=new Date(y,m-1,d,12);return date.getFullYear()===y&&date.getMonth()===m-1&&date.getDate()===d?date:null;}
function isoLocal(date){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");}
function collectDates(from,to,extras=[]){
 const dates=[...extras];
 if(from&&to){const start=parseDate(from),end=parseDate(to);if(!start||!end)return {ok:false,error:"कृपया सही तारीख चुनें।",dates:[]};if(end<start)return {ok:false,error:"अवकाश की अंतिम तारीख, प्रारंभिक तारीख से पहले नहीं हो सकती।",dates:[]};const count=Math.round((Date.UTC(end.getFullYear(),end.getMonth(),end.getDate())-Date.UTC(start.getFullYear(),start.getMonth(),start.getDate()))/86400000)+1;if(count>90)return {ok:false,error:"एक बार में अधिकतम 90 दिनों का आवेदन बनाया जा सकता है।",dates:[]};for(let i=0;i<count;i++){const d=new Date(start);d.setDate(d.getDate()+i);dates.push(isoLocal(d));}}
 else if(from||to){const single=from||to;if(!parseDate(single))return {ok:false,error:"कृपया सही तारीख चुनें।",dates:[]};dates.push(single);}
 for(const d of extras){if(!parseDate(d))return {ok:false,error:"अलग से जोड़ी गई तारीख सही नहीं है।",dates:[]};}
 const unique=[...new Set(dates)].sort();if(unique.length>90)return {ok:false,error:"एक बार में अधिकतम 90 अलग-अलग तारीखें जोड़ी जा सकती हैं।",dates:[]};return {ok:true,dates:unique};
}
function formatDateList(dates,formatter){if(!dates.length)return "................";const sorted=[...new Set(dates)].sort();if(sorted.length===1)return formatter(sorted[0]);const asDates=sorted.map(parseDate);const contiguous=asDates.every((d,i)=>i===0||d- asDates[i-1]===86400000);if(contiguous)return formatter(sorted[0])+" से "+formatter(sorted[sorted.length-1])+" तक";return sorted.map(formatter).join(", ");}
function buildBody({type,purpose,dates,opening,request,formatter=v=>v}){const dateText=formatDateList(dates,formatter);const cleanPurpose=purpose.trim();const cause=/(?:के कारण|कारणवश|हेतु)$/u.test(cleanPurpose)?cleanPurpose:cleanPurpose+" के कारण";let dateSentence;if(dates.length===1)dateSentence="मुझे दिनांक "+dateText+" को अवकाश की आवश्यकता है।";else if(dateText.includes(" से ")&&dateText.includes(" तक"))dateSentence="मुझे "+dateText+" अवकाश की आवश्यकता है।";else dateSentence="मुझे निम्नलिखित तिथियों पर अवकाश की आवश्यकता है: "+dateText+"।";if(type==="MED")return opening+" "+cause+" मैं अपने कर्तव्यों का निर्वहन करने में असमर्थ हूँ। "+dateSentence+" "+request;return opening+" "+cause+" "+dateSentence+" "+request;}
root.KeRiCore={collectDates,formatDateList,buildBody};
if(typeof module!=="undefined"&&module.exports)module.exports=root.KeRiCore;
})(typeof globalThis!=="undefined"?globalThis:this);
