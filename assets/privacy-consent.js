(function () {
'use strict';
var key='dfb-analytics-consent-v1', id='G-LY7R8Z40HE', choice=null, loaded=false;
try { choice=localStorage.getItem(key); } catch(e) {}
if(choice!=='granted'&&choice!=='denied')choice=null;
window.dfbAnalyticsAllowed=false;
window['ga-disable-'+id]=true;
window.dataLayer=window.dataLayer||[];
window.gtag=function(){window.dataLayer.push(arguments);};
var denied={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
window.gtag('consent','default',denied);
function enable(){
 if(loaded)return;
 loaded=true;window.dfbAnalyticsAllowed=true;window['ga-disable-'+id]=false;
 window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 window.gtag('js',new Date());
 window.gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false});
 var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.appendChild(s);
}
function clearCookies(){
 document.cookie.split(';').forEach(function(c){
 var n=c.split('=')[0].trim();if(!/^_ga(?:_|$)/.test(n))return;
 ['',location.hostname,'.'+location.hostname,'.davidbrake.me'].forEach(function(d){document.cookie=n+'=; Max-Age=0; path=/'+(d?'; domain='+d:'')+'; SameSite=Lax';});
 });
}
var panel=document.createElement('section');panel.className='dfb-consent';panel.id='dfb-consent-panel';panel.hidden=true;panel.setAttribute('aria-labelledby','dfb-consent-title');
panel.innerHTML='<h2 id="dfb-consent-title" tabindex="-1">Your privacy matters</h2><p>Optional analytics help us understand website engagement. You can accept or decline without losing access to any content.</p><p data-consent-status></p><div class="dfb-consent-actions"><button type="button" data-choice="granted">Accept analytics</button><button type="button" data-choice="denied">Decline analytics</button></div><p><a href="/privacy.html">Privacy notice</a></p><button type="button" class="dfb-consent-close" data-close>Close preferences</button>';
var footer=document.querySelector('footer');
if(footer)footer.appendChild(panel);else document.body.appendChild(panel);
function setVisible(visible){panel.hidden=!visible;panel.style.setProperty('display',visible?'block':'none','important');document.querySelectorAll('[data-privacy-preferences]').forEach(function(b){b.setAttribute('aria-expanded',String(visible));});}
setVisible(false);
var opener=null;
var controls=document.querySelectorAll('[data-privacy-preferences]');
function updateStatus(){panel.querySelector('[data-consent-status]').textContent=choice==='granted'?'Current preference: analytics accepted.':choice==='denied'?'Current preference: analytics declined.':'No preference recorded.';}
function closePanel(){setVisible(false);if(opener)opener.focus();}

function show(focus){updateStatus();setVisible(true);if(focus){panel.scrollIntoView({block:'nearest',behavior:'instant'});panel.querySelector('h2').focus();}}
document.querySelectorAll('[data-privacy-preferences]').forEach(function(b){b.hidden=false;b.setAttribute('aria-controls','dfb-consent-panel');b.addEventListener('click',function(){opener=b;if(panel.hidden)show(true);else closePanel();});});
panel.querySelectorAll('[data-choice]').forEach(function(b){b.addEventListener('click',function(){
 var next=b.getAttribute('data-choice'), persisted=false;
 try{localStorage.setItem(key,next);persisted=localStorage.getItem(key)===next;}catch(e){}
 if(next==='denied'){
 window.dfbAnalyticsAllowed=false;window['ga-disable-'+id]=true;clearCookies();
 if(loaded){if(persisted){location.reload();return;} /* Keep the GA disable flag set when storage is unavailable. */}
 }else{if(loaded){window.dfbAnalyticsAllowed=true;window['ga-disable-'+id]=false;window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});}else{enable();}}
 choice=next;setVisible(false);if(opener)opener.focus();else{var target=document.querySelector('main h1, main, h1');if(target){target.setAttribute('tabindex','-1');target.focus();}}
 });});
panel.querySelector('[data-close]').addEventListener('click',closePanel);
panel.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();closePanel();}});
window.addEventListener('storage',function(e){if(e.key!==key&&e.key!==null)return;if(e.newValue!=='granted'){window.dfbAnalyticsAllowed=false;window['ga-disable-'+id]=true;clearCookies();}location.reload();});
if(choice==='granted')enable();else clearCookies();
}());