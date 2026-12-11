'use strict';
const config=window.BUSINESS_CONFIG||{};
const lang=document.documentElement.lang==='en'?'en':'ka';
const words=lang==='ka'?{
 missing:'გთხოვთ, შეავსოთ ეს ველი.',phone:'ჩაწერეთ სწორი ნომერი: 9–15 ციფრი, საჭიროების შემთხვევაში ქვეყნის კოდით.',location:'ჩაწერეთ ქალაქი ან უბანი.',description:'აღწერეთ სამუშაო სულ მცირე 10 სიმბოლოთი.',tooLong:'შეამცირეთ ტექსტი დასაშვებ სიგრძემდე.',preview:'საცდელი რეჟიმი: ველები შემოწმებულია. მოთხოვნა არ გაგზავნილა. რეალური მიღება შემოწმდება Netlify-ზე განთავსების შემდეგ.',success:'მოთხოვნა მიღებულია. დაგიკავშირდებით დეტალებისა და ფასის შესათანხმებლად.',failure:'გაგზავნა ვერ დადასტურდა. თქვენი ინფორმაცია შენარჩუნებულია. სცადეთ ხელახლა ან დაგვირეკეთ. კავშირის გაწყვეტისას განმეორებით გაგზავნამდე შეგიძლიათ მიღება ზარით გადაამოწმოთ.',noPhone:'საცდელი ვერსია: დარეკვა ამოქმედდება რეალური ტელეფონის ნომრის დამატების შემდეგ.',sending:'იგზავნება…',submit:'მოთხოვნის გაგზავნა'
}:{missing:'Please complete this field.',phone:'Enter a valid number with 9–15 digits, including the country code if needed.',location:'Enter a city or district.',description:'Describe the work using at least 10 characters.',tooLong:'Please shorten this text to the allowed length.',preview:'Preview mode: your entries have been checked. No request was sent. Actual receipt will be tested after deployment to Netlify.',success:'Request received. We will contact you to agree on the details and price.',failure:'We could not confirm delivery. Your entries have been kept. Try again or call us. If the connection was interrupted, you can call to confirm receipt before sending again.',noPhone:'Preview version: calling will work after the actual phone number is added.',sending:'Sending…',submit:'Send request'};
for(const el of document.querySelectorAll('[data-config]')){const value=config[el.dataset.config];const text=typeof value==='string'?value:value?.[lang];if(text)el.textContent=text;}
const phoneReady=/^\+\d{8,15}$/.test(config.phoneLink||'');
for(const link of document.querySelectorAll('.call-link')){
 if(phoneReady)link.href=`tel:${config.phoneLink}`;
 else link.addEventListener('click',event=>{event.preventDefault();const note=document.getElementById('phone-note');note.textContent=words.noPhone;note.scrollIntoView({block:'center',behavior:'smooth'});});
}
const localPreview=['localhost','127.0.0.1','[::1]',''].includes(location.hostname)||location.protocol==='file:';
const preview=config.previewMode!==false||localPreview;
if(!preview)document.querySelector('.demo-bar').hidden=true;
const form=document.getElementById('request-form');
const submit=form.querySelector('[type="submit"]');
const status=document.getElementById('form-status');
const errorCall=form.querySelector('.error-call');
const fields=['property','service','phone','location','description'];
submit.disabled=false;
function clearStatus(){status.textContent='';status.className='';errorCall.hidden=true;}
function validate(id){
 const el=document.getElementById(id),value=el.value.trim();let error='';
 if(!value)error=words.missing;
 else if(id==='phone'&&(!/^\+?[\d\s().-]+$/.test(value)||value.replace(/\D/g,'').length<9||value.replace(/\D/g,'').length>15))error=words.phone;
 else if(id==='location'&&value.length<2)error=words.location;
 else if(id==='description'&&value.length<10)error=words.description;
 else if(el.maxLength>0&&value.length>el.maxLength)error=words.tooLong;
 document.getElementById(`${id}-error`).textContent=error;el.setAttribute('aria-invalid',String(Boolean(error)));return !error;
}
for(const id of fields){const el=document.getElementById(id);for(const event of ['input','change'])el.addEventListener(event,()=>{if(el.getAttribute('aria-invalid')==='true')validate(id);clearStatus();});}
function choose(id,value){document.getElementById(id).value=value;validate(id);clearStatus();document.getElementById('request').scrollIntoView({block:'start',behavior:'smooth'});document.getElementById(id).focus({preventScroll:true});}
for(const button of document.querySelectorAll('[data-service]'))button.addEventListener('click',()=>choose('service',button.dataset.service));
for(const button of document.querySelectorAll('[data-property]'))button.addEventListener('click',()=>choose('property',button.dataset.property));
// Only non-personal choices are carried between language pages.
const switchLink=document.querySelector('.language-switch');
switchLink.addEventListener('click',()=>{const selected=new URLSearchParams();for(const id of ['property','service'])if(document.getElementById(id).value)selected.set(id,document.getElementById(id).value);switchLink.hash=selected.toString();});
const selected=new URLSearchParams(location.hash.slice(1));
for(const id of ['property','service']){const value=selected.get(id);if(value&&Array.from(document.getElementById(id).options).some(option=>option.value===value))document.getElementById(id).value=value;}
form.addEventListener('submit',async event=>{
 event.preventDefault();if(submit.disabled)return;
 const invalid=fields.filter(id=>!validate(id));if(invalid.length){document.getElementById(invalid[0]).focus();return;}
 clearStatus();if(preview){status.textContent=words.preview;status.className='notice';status.focus();return;}
 if(form.elements['bot-field'].value)return;
 submit.disabled=true;submit.textContent=words.sending;form.setAttribute('aria-busy','true');
 const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),20000);
 try{const response=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(new FormData(form)).toString(),signal:controller.signal});if(!response.ok)throw new Error('Request rejected');status.textContent=words.success;status.className='success';form.reset();}
 catch{status.textContent=words.failure;status.className='error';errorCall.hidden=false;}
 finally{clearTimeout(timeout);submit.disabled=false;submit.textContent=words.submit;form.removeAttribute('aria-busy');status.focus();}
});
