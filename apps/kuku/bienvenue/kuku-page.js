// Shared by the pages KUKU opens (Discover KUKU: apps/kuku/bienvenue/, dictionary page: apps/kuku/dico/).
// The app passes ?lang= (explanations), ?explore= (languages explored), ?age= (child profile only) and ?pkg= (its
// package, for "Continue in KUKU"); they follow the visitor from page to page and through Stripe and back.
(function(){
var P=new URLSearchParams(location.search),LANGS=["en","fr","es","it","nl","de"],T=null;
var KEEP={lang:/^(en|fr|es|it|nl|de)$/,pkg:/^tech\.noon\.pop(\.recette)?$/,age:/^\d{1,2}$/,explore:/^[a-z]{2}(-[A-Z]{2})?(,[a-z]{2}(-[A-Z]{2})?){0,9}$/};
function param(k){var v=P.get(k);return typeof v==="string"&&KEEP[k].test(v)?v:null;}
var pkg=param("pkg"),age=param("age"),explore=(param("explore")||"").split(",").filter(Boolean);
function sel(){return document.getElementById("site-language");}
function lang(){var v=sel()&&sel().value;return LANGS.indexOf(v)>=0?v:"en";}
// a text is an English sentence translated by assets/i18n-kuku.js, or an object {en, fr, es, it, nl, de}
function tr(s){
 if(s&&typeof s==="object")return s[lang()]||s.en||"";
 if(!T){T={};(window.NOON_JODER||[]).forEach(function(r){T[r[0]]=r});}
 var r=T[s],k=LANGS.indexOf(lang());return r&&r[k]?r[k]:s;}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
function langName(code){try{return new Intl.DisplayNames([lang()],{type:"language"}).of(code)}catch(e){return code}}
// the parameters to carry on (the site language is the one chosen on the page)
function keep(){var o=["lang="+lang()];if(pkg)o.push("pkg="+pkg);if(age)o.push("age="+age);if(explore.length)o.push("explore="+explore.join(","));return o.join("&");}
function explored(code){return explore.some(function(e){return e===code||e.split("-")[0]===String(code).split("-")[0]})?1:0;}
// "Continue in KUKU": only when KUKU opened the page, on Android; back to the app, its choices untouched
function backBar(){
 var b=document.getElementById("back");if(!b||!pkg||!/Android/i.test(navigator.userAgent))return;
 document.getElementById("back-link").href="intent://open#Intent;scheme=kuku;package="+pkg+";end";b.hidden=false;}
// a free file is offered only once it is on the site: until then its preview reads "coming soon"
function files(paths){var o={};return Promise.all(paths.map(function(u){
 return fetch(u,{method:"HEAD",cache:"no-cache"}).then(function(r){if(r.ok)o[u]=true}).catch(function(){})})).then(function(){return o});}
var loaded=new Promise(function(r){document.readyState==="complete"?r():window.addEventListener("load",r)});
window.KUKU_PAGE={tr:tr,el:el,langName:langName,keep:keep,explored:explored,age:age==null?null:+age,pkg:pkg,param:function(k){return P.get(k)},
 ready:function(p){return Promise.all([p,loaded]).then(function(v){return v[0]})},
 // the free files that are really on this site (signed files are added apart from the page): {path: true}
 files:files,
 onLang:function(f){sel().addEventListener("change",f)},
 // the shop: the protected acceptance site serves it itself (Stripe test mode); elsewhere, not open yet
 shop:location.hostname==="kuku-recette.noontech-hola.workers.dev"?location.origin:""};
document.addEventListener("DOMContentLoaded",backBar);
})();
