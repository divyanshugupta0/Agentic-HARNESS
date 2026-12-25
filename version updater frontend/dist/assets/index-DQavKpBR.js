(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))s(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&s(o)}).observe(document,{childList:!0,subtree:!0});function t(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function s(i){if(i.ep)return;i.ep=!0;const r=t(i);fetch(i.href,r)}})();const p=(n,e=document)=>e.querySelector(n),tn=(n,e=document)=>Array.from(e.querySelectorAll(n));function R(n){if(n==null)return"";const e=document.createElement("div");return e.textContent=String(n),e.innerHTML}async function ct(n){if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(n);return}const e=document.createElement("textarea");e.value=n,e.style.position="fixed",e.style.opacity="0",document.body.appendChild(e),e.focus(),e.select();const t=document.execCommand("copy");if(e.remove(),!t)throw new Error("Clipboard copy is unavailable in this browser context.")}const Yc=()=>{};var Hr={};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const _a=function(n){const e=[];let t=0;for(let s=0;s<n.length;s++){let i=n.charCodeAt(s);i<128?e[t++]=i:i<2048?(e[t++]=i>>6|192,e[t++]=i&63|128):(i&64512)===55296&&s+1<n.length&&(n.charCodeAt(s+1)&64512)===56320?(i=65536+((i&1023)<<10)+(n.charCodeAt(++s)&1023),e[t++]=i>>18|240,e[t++]=i>>12&63|128,e[t++]=i>>6&63|128,e[t++]=i&63|128):(e[t++]=i>>12|224,e[t++]=i>>6&63|128,e[t++]=i&63|128)}return e},Jc=function(n){const e=[];let t=0,s=0;for(;t<n.length;){const i=n[t++];if(i<128)e[s++]=String.fromCharCode(i);else if(i>191&&i<224){const r=n[t++];e[s++]=String.fromCharCode((i&31)<<6|r&63)}else if(i>239&&i<365){const r=n[t++],o=n[t++],a=n[t++],l=((i&7)<<18|(r&63)<<12|(o&63)<<6|a&63)-65536;e[s++]=String.fromCharCode(55296+(l>>10)),e[s++]=String.fromCharCode(56320+(l&1023))}else{const r=n[t++],o=n[t++];e[s++]=String.fromCharCode((i&15)<<12|(r&63)<<6|o&63)}}return e.join("")},va={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(n,e){if(!Array.isArray(n))throw Error("encodeByteArray takes an array as a parameter");this.init_();const t=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,s=[];for(let i=0;i<n.length;i+=3){const r=n[i],o=i+1<n.length,a=o?n[i+1]:0,l=i+2<n.length,c=l?n[i+2]:0,u=r>>2,d=(r&3)<<4|a>>4;let h=(a&15)<<2|c>>6,f=c&63;l||(f=64,o||(h=64)),s.push(t[u],t[d],t[h],t[f])}return s.join("")},encodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(n):this.encodeByteArray(_a(n),e)},decodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(n):Jc(this.decodeStringToByteArray(n,e))},decodeStringToByteArray(n,e){this.init_();const t=e?this.charToByteMapWebSafe_:this.charToByteMap_,s=[];for(let i=0;i<n.length;){const r=t[n.charAt(i++)],a=i<n.length?t[n.charAt(i)]:0;++i;const c=i<n.length?t[n.charAt(i)]:64;++i;const d=i<n.length?t[n.charAt(i)]:64;if(++i,r==null||a==null||c==null||d==null)throw new Qc;const h=r<<2|a>>4;if(s.push(h),c!==64){const f=a<<4&240|c>>2;if(s.push(f),d!==64){const m=c<<6&192|d;s.push(m)}}}return s},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let n=0;n<this.ENCODED_VALS.length;n++)this.byteToCharMap_[n]=this.ENCODED_VALS.charAt(n),this.charToByteMap_[this.byteToCharMap_[n]]=n,this.byteToCharMapWebSafe_[n]=this.ENCODED_VALS_WEBSAFE.charAt(n),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[n]]=n,n>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(n)]=n,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(n)]=n)}}};let Qc=class extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}};const Xc=function(n){const e=_a(n);return va.encodeByteArray(e,!0)},ya=function(n){return Xc(n).replace(/\./g,"")},ba=function(n){try{return va.decodeString(n,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Zc(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ed=()=>Zc().__FIREBASE_DEFAULTS__,td=()=>{if(typeof process>"u"||typeof Hr>"u")return;const n=Hr.__FIREBASE_DEFAULTS__;if(n)return JSON.parse(n)},nd=()=>{if(typeof document>"u")return;let n;try{n=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=n&&ba(n[1]);return e&&JSON.parse(e)},Pi=()=>{try{return Yc()||ed()||td()||nd()}catch(n){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${n}`);return}},sd=n=>{var e,t;return(t=(e=Pi())==null?void 0:e.emulatorHosts)==null?void 0:t[n]},wa=()=>{var n;return(n=Pi())==null?void 0:n.config},Ea=n=>{var e;return(e=Pi())==null?void 0:e[`_${n}`]};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Ca=class{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,t)=>{this.resolve=e,this.reject=t})}wrapCallback(e){return(t,s)=>{t?this.reject(t):this.resolve(s),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(t):e(t,s))}}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Q(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function id(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(Q())}function rd(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function od(){const n=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof n=="object"&&n.id!==void 0}function ad(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function ld(){const n=Q();return n.indexOf("MSIE ")>=0||n.indexOf("Trident/")>=0}function cd(){try{return typeof indexedDB=="object"}catch{return!1}}function dd(){return new Promise((n,e)=>{try{let t=!0;const s="validate-browser-context-for-indexeddb-analytics-module",i=self.indexedDB.open(s);i.onsuccess=()=>{i.result.close(),t||self.indexedDB.deleteDatabase(s),n(!0)},i.onupgradeneeded=()=>{t=!1},i.onerror=()=>{var r;e(((r=i.error)==null?void 0:r.message)||"")}}catch(t){e(t)}})}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ud="FirebaseError";class Qe extends Error{constructor(e,t,s){super(t),this.code=e,this.customData=s,this.name=ud,Object.setPrototypeOf(this,Qe.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,An.prototype.create)}}class An{constructor(e,t,s){this.service=e,this.serviceName=t,this.errors=s}create(e,...t){const s=t[0]||{},i=`${this.service}/${e}`,r=this.errors[e],o=r?hd(r,s):"Error",a=`${this.serviceName}: ${o} (${i}).`;return new Qe(i,a,s)}}function hd(n,e){try{let t=0,s="";for(;t<n.length;){const i=n.indexOf("{$",t);if(i===-1){s+=n.substring(t);break}const r=n.indexOf("}",i+2);if(r===-1){s+=n.substring(t);break}const o=n.substring(i+2,r),a=e[o];s+=n.substring(t,i)+(a!=null?String(a):`<${o}?>`),t=r+1}return s}catch{return n}}function fd(n){for(const e in n)if(Object.prototype.hasOwnProperty.call(n,e))return!1;return!0}function xt(n,e){if(n===e)return!0;const t=Object.keys(n),s=Object.keys(e);for(const i of t){if(!s.includes(i))return!1;const r=n[i],o=e[i];if(Vr(r)&&Vr(o)){if(!xt(r,o))return!1}else if(r!==o)return!1}for(const i of s)if(!t.includes(i))return!1;return!0}function Vr(n){return n!==null&&typeof n=="object"}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Rn(n){const e=[];for(const[t,s]of Object.entries(n))Array.isArray(s)?s.forEach(i=>{e.push(encodeURIComponent(t)+"="+encodeURIComponent(i))}):e.push(encodeURIComponent(t)+"="+encodeURIComponent(s));return e.length?"&"+e.join("&"):""}function Zt(n){const e={};return n.replace(/^\?/,"").split("&").forEach(s=>{if(s){const[i,r]=s.split("=");e[decodeURIComponent(i)]=decodeURIComponent(r)}}),e}function en(n){const e=n.indexOf("?");if(!e)return"";const t=n.indexOf("#",e);return n.substring(e,t>0?t:void 0)}function pd(n,e){const t=new md(n,e);return t.subscribe.bind(t)}class md{constructor(e,t){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=t,this.task.then(()=>{e(this)}).catch(s=>{this.error(s)})}next(e){this.forEachObserver(t=>{t.next(e)})}error(e){this.forEachObserver(t=>{t.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,t,s){let i;if(e===void 0&&t===void 0&&s===void 0)throw new Error("Missing Observer.");gd(e,["next","error","complete"])?i=e:i={next:e,error:t,complete:s},i.next===void 0&&(i.next=$s),i.error===void 0&&(i.error=$s),i.complete===void 0&&(i.complete=$s);const r=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?i.error(this.finalError):i.complete()}catch{}}),this.observers.push(i),r}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let t=0;t<this.observers.length;t++)this.sendOne(t,e)}sendOne(e,t){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{t(this.observers[e])}catch(s){typeof console<"u"&&console.error&&console.error(s)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}}function gd(n,e){if(typeof n!="object"||n===null)return!1;for(const t of e)if(t in n&&typeof n[t]=="function")return!0;return!1}function $s(){}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ee(n){return n&&n._delegate?n._delegate:n}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ni(n){try{return(n.startsWith("http://")||n.startsWith("https://")?new URL(n).hostname:n).endsWith(".cloudworkstations.dev")}catch{return!1}}async function _d(n){return(await fetch(n,{credentials:"include"})).ok}let Ot=class{constructor(e,t,s){this.name=e,this.instanceFactory=t,this.type=s,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const st="[DEFAULT]";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class vd{constructor(e,t){this.name=e,this.container=t,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const t=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(t)){const s=new Ca;if(this.instancesDeferred.set(t,s),this.isInitialized(t)||this.shouldAutoInitialize())try{const i=this.getOrInitializeService({instanceIdentifier:t});i&&s.resolve(i)}catch{}}return this.instancesDeferred.get(t).promise}getImmediate(e){const t=this.normalizeInstanceIdentifier(e==null?void 0:e.identifier),s=(e==null?void 0:e.optional)??!1;if(this.isInitialized(t)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:t})}catch(i){if(s)return null;throw i}else{if(s)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(bd(e))try{this.getOrInitializeService({instanceIdentifier:st})}catch{}for(const[t,s]of this.instancesDeferred.entries()){const i=this.normalizeInstanceIdentifier(t);try{const r=this.getOrInitializeService({instanceIdentifier:i});s.resolve(r)}catch{}}}}clearInstance(e=st){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(t=>"INTERNAL"in t).map(t=>t.INTERNAL.delete()),...e.filter(t=>"_delete"in t).map(t=>t._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=st){return this.instances.has(e)}getOptions(e=st){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:t={}}=e,s=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(s))throw Error(`${this.name}(${s}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const i=this.getOrInitializeService({instanceIdentifier:s,options:t});for(const[r,o]of this.instancesDeferred.entries()){const a=this.normalizeInstanceIdentifier(r);s===a&&o.resolve(i)}return i}onInit(e,t){const s=this.normalizeInstanceIdentifier(t),i=this.onInitCallbacks.get(s)??new Set;i.add(e),this.onInitCallbacks.set(s,i);const r=this.instances.get(s);return r&&e(r,s),()=>{i.delete(e)}}invokeOnInitCallbacks(e,t){const s=this.onInitCallbacks.get(t);if(s)for(const i of s)try{i(e,t)}catch{}}getOrInitializeService({instanceIdentifier:e,options:t={}}){let s=this.instances.get(e);if(!s&&this.component&&(s=this.component.instanceFactory(this.container,{instanceIdentifier:yd(e),options:t}),this.instances.set(e,s),this.instancesOptions.set(e,t),this.invokeOnInitCallbacks(s,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,s)}catch{}return s||null}normalizeInstanceIdentifier(e=st){return this.component?this.component.multipleInstances?e:st:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function yd(n){return n===st?void 0:n}function bd(n){return n.instantiationMode==="EAGER"}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class wd{constructor(e){this.name=e,this.providers=new Map}addComponent(e){const t=this.getProvider(e.name);if(t.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);t.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);const t=new vd(e,this);return this.providers.set(e,t),t}getProviders(){return Array.from(this.providers.values())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var x;(function(n){n[n.DEBUG=0]="DEBUG",n[n.VERBOSE=1]="VERBOSE",n[n.INFO=2]="INFO",n[n.WARN=3]="WARN",n[n.ERROR=4]="ERROR",n[n.SILENT=5]="SILENT"})(x||(x={}));const Ed={debug:x.DEBUG,verbose:x.VERBOSE,info:x.INFO,warn:x.WARN,error:x.ERROR,silent:x.SILENT},Cd=x.INFO,Sd={[x.DEBUG]:"log",[x.VERBOSE]:"log",[x.INFO]:"info",[x.WARN]:"warn",[x.ERROR]:"error"},Id=(n,e,...t)=>{if(e<n.logLevel)return;const s=new Date().toISOString(),i=Sd[e];if(i)console[i](`[${s}]  ${n.name}:`,...t);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class xi{constructor(e){this.name=e,this._logLevel=Cd,this._logHandler=Id,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in x))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?Ed[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,x.DEBUG,...e),this._logHandler(this,x.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,x.VERBOSE,...e),this._logHandler(this,x.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,x.INFO,...e),this._logHandler(this,x.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,x.WARN,...e),this._logHandler(this,x.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,x.ERROR,...e),this._logHandler(this,x.ERROR,...e)}}const Td=(n,e)=>e.some(t=>n instanceof t);let Wr,zr;function kd(){return Wr||(Wr=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function Ad(){return zr||(zr=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const Sa=new WeakMap,oi=new WeakMap,Ia=new WeakMap,Hs=new WeakMap,Oi=new WeakMap;function Rd(n){const e=new Promise((t,s)=>{const i=()=>{n.removeEventListener("success",r),n.removeEventListener("error",o)},r=()=>{t(je(n.result)),i()},o=()=>{s(n.error),i()};n.addEventListener("success",r),n.addEventListener("error",o)});return e.then(t=>{t instanceof IDBCursor&&Sa.set(t,n)}).catch(()=>{}),Oi.set(e,n),e}function Pd(n){if(oi.has(n))return;const e=new Promise((t,s)=>{const i=()=>{n.removeEventListener("complete",r),n.removeEventListener("error",o),n.removeEventListener("abort",o)},r=()=>{t(),i()},o=()=>{s(n.error||new DOMException("AbortError","AbortError")),i()};n.addEventListener("complete",r),n.addEventListener("error",o),n.addEventListener("abort",o)});oi.set(n,e)}let ai={get(n,e,t){if(n instanceof IDBTransaction){if(e==="done")return oi.get(n);if(e==="objectStoreNames")return n.objectStoreNames||Ia.get(n);if(e==="store")return t.objectStoreNames[1]?void 0:t.objectStore(t.objectStoreNames[0])}return je(n[e])},set(n,e,t){return n[e]=t,!0},has(n,e){return n instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in n}};function Nd(n){ai=n(ai)}function xd(n){return n===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...t){const s=n.call(Vs(this),e,...t);return Ia.set(s,e.sort?e.sort():[e]),je(s)}:Ad().includes(n)?function(...e){return n.apply(Vs(this),e),je(Sa.get(this))}:function(...e){return je(n.apply(Vs(this),e))}}function Od(n){return typeof n=="function"?xd(n):(n instanceof IDBTransaction&&Pd(n),Td(n,kd())?new Proxy(n,ai):n)}function je(n){if(n instanceof IDBRequest)return Rd(n);if(Hs.has(n))return Hs.get(n);const e=Od(n);return e!==n&&(Hs.set(n,e),Oi.set(e,n)),e}const Vs=n=>Oi.get(n);function Ld(n,e,{blocked:t,upgrade:s,blocking:i,terminated:r}={}){const o=indexedDB.open(n,e),a=je(o);return s&&o.addEventListener("upgradeneeded",l=>{s(je(o.result),l.oldVersion,l.newVersion,je(o.transaction),l)}),t&&o.addEventListener("blocked",l=>t(l.oldVersion,l.newVersion,l)),a.then(l=>{r&&l.addEventListener("close",()=>r()),i&&l.addEventListener("versionchange",c=>i(c.oldVersion,c.newVersion,c))}).catch(()=>{}),a}const Dd=["get","getKey","getAll","getAllKeys","count"],Md=["put","add","delete","clear"],Ws=new Map;function jr(n,e){if(!(n instanceof IDBDatabase&&!(e in n)&&typeof e=="string"))return;if(Ws.get(e))return Ws.get(e);const t=e.replace(/FromIndex$/,""),s=e!==t,i=Md.includes(t);if(!(t in(s?IDBIndex:IDBObjectStore).prototype)||!(i||Dd.includes(t)))return;const r=async function(o,...a){const l=this.transaction(o,i?"readwrite":"readonly");let c=l.store;return s&&(c=c.index(a.shift())),(await Promise.all([c[t](...a),i&&l.done]))[0]};return Ws.set(e,r),r}Nd(n=>({...n,get:(e,t,s)=>jr(e,t)||n.get(e,t,s),has:(e,t)=>!!jr(e,t)||n.has(e,t)}));/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ud{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(t=>{if(Fd(t)){const s=t.getImmediate();return`${s.library}/${s.version}`}else return null}).filter(t=>t).join(" ")}}function Fd(n){const e=n.getComponent();return(e==null?void 0:e.type)==="VERSION"}const li="@firebase/app",Gr="0.16.7";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const be=new xi("@firebase/app"),Bd="@firebase/app-compat",$d="@firebase/analytics-compat",Hd="@firebase/analytics",Vd="@firebase/app-check-compat",Wd="@firebase/app-check",zd="@firebase/auth",jd="@firebase/auth-compat",Gd="@firebase/crashlytics",qd="@firebase/database",Kd="@firebase/data-connect",Yd="@firebase/database-compat",Jd="@firebase/functions",Qd="@firebase/functions-compat",Xd="@firebase/installations",Zd="@firebase/installations-compat",eu="@firebase/messaging",tu="@firebase/messaging-compat",nu="@firebase/performance",su="@firebase/performance-compat",iu="@firebase/remote-config",ru="@firebase/remote-config-compat",ou="@firebase/storage",au="@firebase/storage-compat",lu="@firebase/firestore",cu="@firebase/ai",du="@firebase/firestore-compat",uu="firebase",hu="13.4.0";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ci="[DEFAULT]",fu={[li]:"fire-core",[Bd]:"fire-core-compat",[Hd]:"fire-analytics",[$d]:"fire-analytics-compat",[Wd]:"fire-app-check",[Vd]:"fire-app-check-compat",[zd]:"fire-auth",[jd]:"fire-auth-compat",[Gd]:"fire-cls",[qd]:"fire-rtdb",[Kd]:"fire-data-connect",[Yd]:"fire-rtdb-compat",[Jd]:"fire-fn",[Qd]:"fire-fn-compat",[Xd]:"fire-iid",[Zd]:"fire-iid-compat",[eu]:"fire-fcm",[tu]:"fire-fcm-compat",[nu]:"fire-perf",[su]:"fire-perf-compat",[iu]:"fire-rc",[ru]:"fire-rc-compat",[ou]:"fire-gcs",[au]:"fire-gcs-compat",[lu]:"fire-fst",[du]:"fire-fst-compat",[cu]:"fire-vertex","fire-js":"fire-js",[uu]:"fire-js-all"};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const hn=new Map,pu=new Map,di=new Map;function qr(n,e){try{n.container.addComponent(e)}catch(t){be.debug(`Component ${e.name} failed to register with FirebaseApp ${n.name}`,t)}}function Lt(n){const e=n.name;if(di.has(e))return be.debug(`There were multiple attempts to register component ${e}.`),!1;di.set(e,n);for(const t of hn.values())qr(t,n);for(const t of pu.values())qr(t,n);return!0}function Li(n,e){const t=n.container.getProvider("heartbeat").getImmediate({optional:!0});return t&&t.triggerHeartbeat(),n.container.getProvider(e)}function ie(n){return n==null?!1:n.settings!==void 0}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const mu={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},Te=new An("app","Firebase",mu);/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class gu{constructor(e,t,s){this._isDeleted=!1,this._options={...e},this._config={...t},this._name=t.name,this._automaticDataCollectionEnabled=t.automaticDataCollectionEnabled,this._container=s,this.container.addComponent(new Ot("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw Te.create("app-deleted",{appName:this._name})}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ht=hu;function Ta(n,e={}){let t=n;typeof e!="object"&&(e={name:e});const s={name:ci,automaticDataCollectionEnabled:!0,...e},i=s.name;if(typeof i!="string"||!i)throw Te.create("bad-app-name",{appName:String(i)});if(t||(t=wa()),!t)throw Te.create("no-options");const r=hn.get(i);if(r)if(xt(t,r.options)){if(xt(s,r.config))return r;throw Te.create("duplicate-app",{appName:i,mismatchedParam:"config",oldValue:JSON.stringify(r.config),newValue:JSON.stringify(s)})}else throw Te.create("duplicate-app",{appName:i,mismatchedParam:"options",oldValue:JSON.stringify(r.options),newValue:JSON.stringify(t)});const o=new wd(i);for(const l of di.values())o.addComponent(l);const a=new gu(t,s,o);return hn.set(i,a),a}function Di(n=ci){const e=hn.get(n);if(!e&&n===ci&&wa())return Ta();if(!e)throw Te.create("no-app",{appName:n});return e}function _u(){return Array.from(hn.values())}function at(n,e,t){let s=fu[n]??n;t&&(s+=`-${t}`);const i=s.match(/\s|\//),r=e.match(/\s|\//);if(i||r){const o=[`Unable to register library "${s}" with version "${e}":`];i&&o.push(`library name "${s}" contains illegal characters (whitespace or "/")`),i&&r&&o.push("and"),r&&o.push(`version name "${e}" contains illegal characters (whitespace or "/")`),be.warn(o.join(" "));return}Lt(new Ot(`${s}-version`,()=>({library:s,version:e}),"VERSION"))}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const vu="firebase-heartbeat-database",yu=1,fn="firebase-heartbeat-store";let zs=null;function ka(){return zs||(zs=Ld(vu,yu,{upgrade:(n,e)=>{switch(e){case 0:try{n.createObjectStore(fn)}catch(t){console.warn(t)}}}}).catch(n=>{throw Te.create("idb-open",{originalErrorMessage:n.message})})),zs}async function bu(n){try{const t=(await ka()).transaction(fn),s=await t.objectStore(fn).get(Aa(n));return await t.done,s}catch(e){if(e instanceof Qe)be.warn(e.message);else{const t=Te.create("idb-get",{originalErrorMessage:e==null?void 0:e.message});be.warn(t.message)}}}async function Kr(n,e){try{const s=(await ka()).transaction(fn,"readwrite");await s.objectStore(fn).put(e,Aa(n)),await s.done}catch(t){if(t instanceof Qe)be.warn(t.message);else{const s=Te.create("idb-set",{originalErrorMessage:t==null?void 0:t.message});be.warn(s.message)}}}function Aa(n){return`${n.name}!${n.options.appId}`}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const wu=1024,Eu=30;class Cu{constructor(e){this.container=e,this._heartbeatsCache=null;const t=this.container.getProvider("app").getImmediate();this._storage=new Iu(t),this._heartbeatsCachePromise=this._storage.read().then(s=>(this._heartbeatsCache=s,s))}async triggerHeartbeat(){var e,t;try{const i=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),r=Yr();if(((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((t=this._heartbeatsCache)==null?void 0:t.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===r||this._heartbeatsCache.heartbeats.some(o=>o.date===r))return;if(this._heartbeatsCache.heartbeats.push({date:r,agent:i}),this._heartbeatsCache.heartbeats.length>Eu){const o=Tu(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(o,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(s){be.warn(s)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";const t=Yr(),{heartbeatsToSend:s,unsentEntries:i}=Su(this._heartbeatsCache.heartbeats),r=ya(JSON.stringify({version:2,heartbeats:s}));return this._heartbeatsCache.lastSentHeartbeatDate=t,i.length>0?(this._heartbeatsCache.heartbeats=i,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),r}catch(t){return be.warn(t),""}}}function Yr(){return new Date().toISOString().substring(0,10)}function Su(n,e=wu){const t=[];let s=n.slice();for(const i of n){const r=t.find(o=>o.agent===i.agent);if(r){if(r.dates.push(i.date),Jr(t)>e){r.dates.pop();break}}else if(t.push({agent:i.agent,dates:[i.date]}),Jr(t)>e){t.pop();break}s=s.slice(1)}return{heartbeatsToSend:t,unsentEntries:s}}class Iu{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return cd()?dd().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const t=await bu(this.app);return t!=null&&t.heartbeats?t:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){if(await this._canUseIndexedDBPromise){const s=await this.read();return Kr(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??s.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){if(await this._canUseIndexedDBPromise){const s=await this.read();return Kr(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??s.lastSentHeartbeatDate,heartbeats:[...s.heartbeats,...e.heartbeats]})}else return}}function Jr(n){return ya(JSON.stringify({version:2,heartbeats:n})).length}function Tu(n){if(n.length===0)return-1;let e=0,t=n[0].date;for(let s=1;s<n.length;s++)n[s].date<t&&(t=n[s].date,e=s);return e}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ku(n){Lt(new Ot("platform-logger",e=>new Ud(e),"PRIVATE")),Lt(new Ot("heartbeat",e=>new Cu(e),"PRIVATE")),at(li,Gr,n),at(li,Gr,"esm2020"),at("fire-js","")}/**
 * @license
 * Copyright 2026 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ui="firebase-js-sdk-policy",Au=["https://www.googletagmanager.com/gtag/js","https://apis.google.com/js/api.js","https://www.google.com/recaptcha/api.js","https://www.google.com/recaptcha/enterprise.js"];let Hn,Ra=!1;function Pa(n){if(!Au.some(t=>n.startsWith(t)&&(n.length===t.length||n.charAt(t.length)==="?")))throw new TypeError(`Firebase: Refusing to load untrusted script URL: ${n}`);return n}function Ru(){if(Hn===void 0){Hn=null;const n=typeof window<"u"?window.trustedTypes:void 0;if(n!=null&&n.createPolicy)try{Hn=n.createPolicy(ui,{createScriptURL:Pa})}catch{Ra=!0}}return Hn}function Pu(n,e){Pa(e);const t=Ru();if(t){n.src=t.createScriptURL(e);return}try{n.src=e}catch(s){throw Ra&&be.error(`Unable to load ${e} because this page requires Trusted Types for scripts but does not allow the "${ui}" Trusted Types policy. To fix this, add "${ui}" to the trusted-types directive of the page's Content-Security-Policy.`),s}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */ku("");function Na(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}const Nu=Na,xa=new An("auth","Firebase",Na());/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const es=new xi("@firebase/auth");function qn(n,...e){es.logLevel<=x.WARN&&es.warn(`Auth (${Ht}): ${n}`,...e)}function Kn(n,...e){es.logLevel<=x.ERROR&&es.error(`Auth (${Ht}): ${n}`,...e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ae(n,...e){throw Mi(n,...e)}function ve(n,...e){return Mi(n,...e)}function ws(n,e,t){const s={...Nu(),[e]:t};return new An("auth","Firebase",s).create(e,{appName:n.name})}function Pe(n){return ws(n,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function xu(n,e,t){const s=t;if(!(e instanceof s))throw s.name!==e.constructor.name&&ae(n,"argument-error"),ws(n,"argument-error",`Type of ${e.constructor.name} does not match expected instance.Did you pass a reference from a different Auth SDK?`)}function Mi(n,...e){if(typeof n!="string"){const t=e[0],s=[...e.slice(1)];return s[0]&&(s[0].appName=n.name),n._errorFactory.create(t,...s)}return xa.create(n,...e)}function w(n,e,...t){if(!n)throw Mi(e,...t)}function ke(n){const e="INTERNAL ASSERTION FAILED: "+n;throw Kn(e),new Error(e)}function xe(n,e){n||ke(e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function hi(){var n;return typeof self<"u"&&((n=self.location)==null?void 0:n.href)||""}function Ou(){return Qr()==="http:"||Qr()==="https:"}function Qr(){var n;return typeof self<"u"&&((n=self.location)==null?void 0:n.protocol)||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Lu(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(Ou()||od()||"connection"in navigator)?navigator.onLine:!0}function Du(){if(typeof navigator>"u")return null;const n=navigator;return n.languages&&n.languages[0]||n.language||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Pn{constructor(e,t){this.shortDelay=e,this.longDelay=t,xe(t>e,"Short delay should be less than long delay!"),this.isMobile=id()||ad()}get(){return Lu()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ui(n,e){xe(n.emulator,"Emulator should always be set here");const{url:t}=n.emulator;return e?`${t}${e.startsWith("/")?e.slice(1):e}`:t}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Oa{static initialize(e,t,s){this.fetchImpl=e,t&&(this.headersImpl=t),s&&(this.responseImpl=s)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;ke("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;ke("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;ke("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Mu={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Uu=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],Fu=new Pn(3e4,6e4);function mt(n,e){return n.tenantId&&!e.tenantId?{...e,tenantId:n.tenantId}:e}async function Xe(n,e,t,s,i={}){return La(n,i,async()=>{let r={},o={};s&&(e==="GET"?o=s:r={body:JSON.stringify(s)});const a=Rn({...o,key:n.config.apiKey}).slice(1),l=await n._getAdditionalHeaders();l["Content-Type"]="application/json",n.languageCode&&(l["X-Firebase-Locale"]=n.languageCode);const c={method:e,headers:l,...r};return rd()||(c.referrerPolicy="strict-origin-when-cross-origin"),n.emulatorConfig&&Ni(n.emulatorConfig.host)&&(c.credentials="include"),Oa.fetch()(await Da(n,n.config.apiHost,t,a),c)})}async function La(n,e,t){n._canInitEmulator=!1;const s={...Mu,...e};try{const i=new $u(n),r=await Promise.race([t(),i.promise]);i.clearNetworkTimeout();const o=await r.json();if("needConfirmation"in o)throw Vn(n,"account-exists-with-different-credential",o);if(r.ok&&!("errorMessage"in o))return o;{const a=r.ok?o.errorMessage:o.error.message,[l,c]=a.split(" : ");if(l==="FEDERATED_USER_ID_ALREADY_LINKED")throw Vn(n,"credential-already-in-use",o);if(l==="EMAIL_EXISTS")throw Vn(n,"email-already-in-use",o);if(l==="USER_DISABLED")throw Vn(n,"user-disabled",o);const u=s[l]||l.toLowerCase().replace(/[_\s]+/g,"-");if(c)throw ws(n,u,c);ae(n,u)}}catch(i){if(i instanceof Qe)throw i;ae(n,"network-request-failed",{message:String(i)})}}async function Es(n,e,t,s,i={}){const r=await Xe(n,e,t,s,i);return"mfaPendingCredential"in r&&ae(n,"multi-factor-auth-required",{_serverResponse:r}),r}async function Da(n,e,t,s){const i=`${e}${t}?${s}`,r=n,o=r.config.emulator?Ui(n.config,i):`${n.config.apiScheme}://${i}`;return Uu.includes(t)&&(await r._persistenceManagerAvailable,r._getPersistenceType()==="COOKIE")?r._getPersistence()._getFinalTarget(o).toString():o}function Bu(n){switch(n){case"ENFORCE":return"ENFORCE";case"AUDIT":return"AUDIT";case"OFF":return"OFF";default:return"ENFORCEMENT_STATE_UNSPECIFIED"}}class $u{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((t,s)=>{this.timer=setTimeout(()=>s(ve(this.auth,"network-request-failed")),Fu.get())})}}function Vn(n,e,t){const s={appName:n.name};t.email&&(s.email=t.email),t.phoneNumber&&(s.phoneNumber=t.phoneNumber);const i=ve(n,e,s);return i.customData._tokenResponse=t,i}function Xr(n){return n!==void 0&&n.enterprise!==void 0}class Hu{constructor(e){if(this.siteKey="",this.recaptchaEnforcementState=[],e.recaptchaKey===void 0)throw new Error("recaptchaKey undefined");this.siteKey=e.recaptchaKey.split("/")[3],this.recaptchaEnforcementState=e.recaptchaEnforcementState}getProviderEnforcementState(e){if(!this.recaptchaEnforcementState||this.recaptchaEnforcementState.length===0)return null;for(const t of this.recaptchaEnforcementState)if(t.provider&&t.provider===e)return Bu(t.enforcementState);return null}isProviderEnabled(e){return this.getProviderEnforcementState(e)==="ENFORCE"||this.getProviderEnforcementState(e)==="AUDIT"}isAnyProviderEnabled(){return this.isProviderEnabled("EMAIL_PASSWORD_PROVIDER")||this.isProviderEnabled("PHONE_PROVIDER")}}async function Vu(n,e){return Xe(n,"GET","/v2/recaptchaConfig",mt(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Wu(n,e){return Xe(n,"POST","/v1/accounts:delete",e)}async function ts(n,e){return Xe(n,"POST","/v1/accounts:lookup",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function nn(n){if(n)try{const e=new Date(Number(n));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}async function zu(n,e=!1){const t=Ee(n),s=await t.getIdToken(e),i=Fi(s);w(i&&i.exp&&i.auth_time&&i.iat,t.auth,"internal-error");const r=typeof i.firebase=="object"?i.firebase:void 0,o=r==null?void 0:r.sign_in_provider;return{claims:i,token:s,authTime:nn(js(i.auth_time)),issuedAtTime:nn(js(i.iat)),expirationTime:nn(js(i.exp)),signInProvider:o||null,signInSecondFactor:(r==null?void 0:r.sign_in_second_factor)||null}}function js(n){return Number(n)*1e3}function Fi(n){const[e,t,s]=n.split(".");if(e===void 0||t===void 0||s===void 0)return Kn("JWT malformed, contained fewer than 3 sections"),null;try{const i=ba(t);return i?JSON.parse(i):(Kn("Failed to decode base64 JWT payload"),null)}catch(i){return Kn("Caught error parsing JWT payload as JSON",i==null?void 0:i.toString()),null}}function Zr(n){const e=Fi(n);return w(e,"internal-error"),w(typeof e.exp<"u","internal-error"),w(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function pn(n,e,t=!1){if(t)return e;try{return await e}catch(s){throw Ma(s)&&n.auth.currentUser===n&&await n.auth.signOut(),s}}function Ma(n){return n instanceof Qe?n.code==="auth/user-disabled"||n.code==="auth/user-token-expired":!1}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ju{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(e){if(e){const t=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),t}else{this.errorBackoff=3e4;const s=(this.user.stsTokenManager.expirationTime??0)-Date.now()-3e5;return Math.max(0,s)}}schedule(e=!1){if(!this.isRunning)return;const t=this.getInterval(e);this.timerId=setTimeout(async()=>{await this.iteration()},t)}async iteration(){try{await this.user.getIdToken(!0)}catch(e){(e==null?void 0:e.code)==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class fi{constructor(e,t){this.createdAt=e,this.lastLoginAt=t,this._initializeTime()}_initializeTime(){this.lastSignInTime=nn(this.lastLoginAt),this.creationTime=nn(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function ns(n){var d;const e=n.auth,t=await n.getIdToken(),s=await pn(n,ts(e,{idToken:t}));w(s==null?void 0:s.users.length,e,"internal-error");const i=s.users[0];n._notifyReloadListener(i);const r=(d=i.providerUserInfo)!=null&&d.length?Ua(i.providerUserInfo):[],o=qu(n.providerData,r),a=n.isAnonymous,l=!(n.email&&i.passwordHash)&&!(o!=null&&o.length),c=a?l:!1,u={uid:i.localId,displayName:i.displayName||null,photoURL:i.photoUrl||null,email:i.email||null,emailVerified:i.emailVerified||!1,phoneNumber:i.phoneNumber||null,tenantId:i.tenantId||null,providerData:o,metadata:new fi(i.createdAt,i.lastLoginAt),isAnonymous:c};Object.assign(n,u)}async function Gu(n){const e=Ee(n);await ns(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function qu(n,e){return[...n.filter(s=>!e.some(i=>i.providerId===s.providerId)),...e]}function Ua(n){return n.map(({providerId:e,...t})=>({providerId:e,uid:t.rawId||"",displayName:t.displayName||null,email:t.email||null,phoneNumber:t.phoneNumber||null,photoURL:t.photoUrl||null}))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ku(n,e){const t=await La(n,{},async()=>{const s=Rn({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:i,apiKey:r}=n.config,o=await Da(n,i,"/v1/token",`key=${r}`),a=await n._getAdditionalHeaders();a["Content-Type"]="application/x-www-form-urlencoded";const l={method:"POST",headers:a,body:s};return n.emulatorConfig&&Ni(n.emulatorConfig.host)&&(l.credentials="include"),Oa.fetch()(o,l)});return{accessToken:t.access_token,expiresIn:t.expires_in,refreshToken:t.refresh_token}}async function Yu(n,e){return Xe(n,"POST","/v2/accounts:revokeToken",mt(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class kt{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e5}updateFromServerResponse(e){w(e.idToken,"internal-error"),w(typeof e.idToken<"u","internal-error"),w(typeof e.refreshToken<"u","internal-error");const t="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):Zr(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,t)}updateFromIdToken(e){w(e.length!==0,"internal-error");const t=Zr(e);this.updateTokensAndExpiration(e,null,t)}async getToken(e,t=!1){return!t&&this.accessToken&&!this.isExpired?this.accessToken:(w(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,t){const{accessToken:s,refreshToken:i,expiresIn:r}=await Ku(e,t);this.updateTokensAndExpiration(s,i,Number(r))}updateTokensAndExpiration(e,t,s){this.refreshToken=t||null,this.accessToken=e||null,this.expirationTime=Date.now()+s*1e3}static fromJSON(e,t){const{refreshToken:s,accessToken:i,expirationTime:r}=t,o=new kt;return s&&(w(typeof s=="string","internal-error",{appName:e}),o.refreshToken=s),i&&(w(typeof i=="string","internal-error",{appName:e}),o.accessToken=i),r&&(w(typeof r=="number","internal-error",{appName:e}),o.expirationTime=r),o}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new kt,this.toJSON())}_performRefresh(){return ke("not implemented")}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ue(n,e){w(typeof n=="string"||typeof n>"u","internal-error",{appName:e})}class ue{constructor({uid:e,auth:t,stsTokenManager:s,...i}){this.providerId="firebase",this.proactiveRefresh=new ju(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=e,this.auth=t,this.stsTokenManager=s,this.accessToken=s.accessToken,this.displayName=i.displayName||null,this.email=i.email||null,this.emailVerified=i.emailVerified||!1,this.phoneNumber=i.phoneNumber||null,this.photoURL=i.photoURL||null,this.isAnonymous=i.isAnonymous||!1,this.tenantId=i.tenantId||null,this.providerData=i.providerData?[...i.providerData]:[],this.metadata=new fi(i.createdAt||void 0,i.lastLoginAt||void 0)}async getIdToken(e){const t=await pn(this,this.stsTokenManager.getToken(this.auth,e));return w(t,this.auth,"internal-error"),this.accessToken!==t&&(this.accessToken=t,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),t}getIdTokenResult(e){return zu(this,e)}reload(){return Gu(this)}_assign(e){this!==e&&(w(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(t=>({...t})),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){const t=new ue({...this,auth:e,stsTokenManager:this.stsTokenManager._clone()});return t.metadata._copy(this.metadata),t}_onReload(e){w(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,t=!1){let s=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),s=!0),t&&await ns(this),await this.auth._persistUserIfCurrent(this),s&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(ie(this.auth.app))return Promise.reject(Pe(this.auth));const e=await this.getIdToken();return await pn(this,Wu(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return{uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>({...e})),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId,...this.metadata.toJSON(),apiKey:this.auth.config.apiKey,appName:this.auth.name}}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,t){const s=t.displayName??void 0,i=t.email??void 0,r=t.phoneNumber??void 0,o=t.photoURL??void 0,a=t.tenantId??void 0,l=t._redirectEventId??void 0,c=t.createdAt??void 0,u=t.lastLoginAt??void 0,{uid:d,emailVerified:h,isAnonymous:f,providerData:m,stsTokenManager:_}=t;w(d&&_,e,"internal-error");const v=kt.fromJSON(this.name,_);w(typeof d=="string",e,"internal-error"),Ue(s,e.name),Ue(i,e.name),w(typeof h=="boolean",e,"internal-error"),w(typeof f=="boolean",e,"internal-error"),Ue(r,e.name),Ue(o,e.name),Ue(a,e.name),Ue(l,e.name),Ue(c,e.name),Ue(u,e.name);const k=new ue({uid:d,auth:e,email:i,emailVerified:h,displayName:s,isAnonymous:f,photoURL:o,phoneNumber:r,tenantId:a,stsTokenManager:v,createdAt:c,lastLoginAt:u});return m&&Array.isArray(m)&&(k.providerData=m.map(F=>({...F}))),l&&(k._redirectEventId=l),k}static async _fromIdTokenResponse(e,t,s=!1){const i=new kt;i.updateFromServerResponse(t);const r=new ue({uid:t.localId,auth:e,stsTokenManager:i,isAnonymous:s});return await ns(r),r}static async _fromGetAccountInfoResponse(e,t,s){const i=t.users[0];w(i.localId!==void 0,"internal-error");const r=i.providerUserInfo!==void 0?Ua(i.providerUserInfo):[],o=!(i.email&&i.passwordHash)&&!(r!=null&&r.length),a=new kt;a.updateFromIdToken(s);const l=new ue({uid:i.localId,auth:e,stsTokenManager:a,isAnonymous:o}),c={uid:i.localId,displayName:i.displayName||null,photoURL:i.photoUrl||null,email:i.email||null,emailVerified:i.emailVerified||!1,phoneNumber:i.phoneNumber||null,tenantId:i.tenantId||null,providerData:r,metadata:new fi(i.createdAt,i.lastLoginAt),isAnonymous:!(i.email&&i.passwordHash)&&!(r!=null&&r.length)};return Object.assign(l,c),l}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const eo=new Map;function Ae(n){xe(n instanceof Function,"Expected a class definition");let e=eo.get(n);return e?(xe(e instanceof n,"Instance stored in cache mismatched with class"),e):(e=new n,eo.set(n,e),e)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Fa{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,t){this.storage[e]=t}async _get(e){const t=this.storage[e];return t===void 0?null:t}async _remove(e){delete this.storage[e]}_addListener(e,t){}_removeListener(e,t){}}Fa.type="NONE";const to=Fa;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Yn(n,e,t){return`firebase:${n}:${e}:${t}`}class lt{constructor(e,t,s){this.persistence=e,this.auth=t,this.userKey=s;const{config:i,name:r}=this.auth;this.fullUserKey=Yn(this.userKey,i.apiKey,r),this.fullPersistenceKey=Yn("persistence",i.apiKey,r),this.boundEventHandler=t._onStorageEvent.bind(t);try{this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}catch{}}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){const e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){const t=await ts(this.auth,{idToken:e}).catch(()=>{});return t?ue._fromGetAccountInfoResponse(this.auth,t,e):null}return ue._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;const t=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,t)return this.setCurrentUser(t)}delete(){try{this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}catch{}}static async create(e,t,s="authUser"){if(!t.length)return new lt(Ae(to),e,s);const i=Yn(s,e.config.apiKey,e.name);let r=null,o=null;const a=new Set;for(const h of t){let f=null;try{f=await h._get(i)}catch{a.add(h);continue}try{if(f){let m;if(typeof f=="string"){const _=await ts(e,{idToken:f}).catch(()=>{});if(!_)break;m=await ue._fromGetAccountInfoResponse(e,_,f)}else m=ue._fromJSON(e,f);r=m,o=h;break}}catch{}}const l=(await Promise.all(t.map(async h=>{try{if(await h._isAvailable())return h;h._lastProbeTimedOut&&a.add(h)}catch{return}}))).filter(h=>h);let c=l[0]||Ae(to),u=null;o&&r&&(o!==c&&(u=r),c=o);const d=l.filter(h=>h._shouldAllowMigration);return!c._shouldAllowMigration||!d.length?new lt(c,e,s):(c=d[0],u&&await c._set(i,u.toJSON()),await Promise.all(t.map(async h=>{if(h!==c&&!a.has(h))try{await h._remove(i)}catch{}})),new lt(c,e,s))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function no(n){const e=n.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if(Va(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(Ba(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(za(e))return"Blackberry";if(ja(e))return"Webos";if($a(e))return"Safari";if((e.includes("chrome/")||Ha(e))&&!e.includes("edge/"))return"Chrome";if(Wa(e))return"Android";{const t=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,s=n.match(t);if((s==null?void 0:s.length)===2)return s[1]}return"Other"}function Ba(n=Q()){return/firefox\//i.test(n)}function $a(n=Q()){const e=n.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function Ha(n=Q()){return/crios\//i.test(n)}function Va(n=Q()){return/iemobile/i.test(n)}function Wa(n=Q()){return/android/i.test(n)}function za(n=Q()){return/blackberry/i.test(n)}function ja(n=Q()){return/webos/i.test(n)}function Bi(n=Q()){return/iphone|ipad|ipod/i.test(n)||/macintosh/i.test(n)&&/mobile/i.test(n)}function Ju(n=Q()){var e;return Bi(n)&&!!((e=window.navigator)!=null&&e.standalone)}function Qu(){return ld()&&document.documentMode===10}function Ga(n=Q()){return Bi(n)||Wa(n)||ja(n)||za(n)||/windows phone/i.test(n)||Va(n)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function qa(n,e=[]){let t;switch(n){case"Browser":t=no(Q());break;case"Worker":t=`${no(Q())}-${n}`;break;default:t=n}const s=e.length?e.join(","):"FirebaseCore-web";return`${t}/JsCore/${Ht}/${s}`}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Xu{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,t){const s=r=>new Promise((o,a)=>{try{const l=e(r);o(l)}catch(l){a(l)}});s.onAbort=t,this.queue.push(s);const i=this.queue.length-1;return()=>{this.queue[i]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;const t=[];try{for(const s of this.queue)await s(e),s.onAbort&&t.push(s.onAbort)}catch(s){t.reverse();for(const i of t)try{i()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:s==null?void 0:s.message})}}}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Zu(n,e={}){return Xe(n,"GET","/v2/passwordPolicy",mt(n,e))}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const eh=6;class th{constructor(e){var s;const t=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=t.minPasswordLength??eh,t.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=t.maxPasswordLength),t.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=t.containsLowercaseCharacter),t.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=t.containsUppercaseCharacter),t.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=t.containsNumericCharacter),t.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=t.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=((s=e.allowedNonAlphanumericCharacters)==null?void 0:s.join(""))??"",this.forceUpgradeOnSignin=e.forceUpgradeOnSignin??!1,this.schemaVersion=e.schemaVersion}validatePassword(e){const t={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,t),this.validatePasswordCharacterOptions(e,t),t.isValid&&(t.isValid=t.meetsMinPasswordLength??!0),t.isValid&&(t.isValid=t.meetsMaxPasswordLength??!0),t.isValid&&(t.isValid=t.containsLowercaseLetter??!0),t.isValid&&(t.isValid=t.containsUppercaseLetter??!0),t.isValid&&(t.isValid=t.containsNumericCharacter??!0),t.isValid&&(t.isValid=t.containsNonAlphanumericCharacter??!0),t}validatePasswordLengthOptions(e,t){const s=this.customStrengthOptions.minPasswordLength,i=this.customStrengthOptions.maxPasswordLength;s&&(t.meetsMinPasswordLength=e.length>=s),i&&(t.meetsMaxPasswordLength=e.length<=i)}validatePasswordCharacterOptions(e,t){this.updatePasswordCharacterOptionsStatuses(t,!1,!1,!1,!1);let s;for(let i=0;i<e.length;i++)s=e.charAt(i),this.updatePasswordCharacterOptionsStatuses(t,s>="a"&&s<="z",s>="A"&&s<="Z",s>="0"&&s<="9",this.allowedNonAlphanumericCharacters.includes(s))}updatePasswordCharacterOptionsStatuses(e,t,s,i,r){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=t)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=s)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=i)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=r))}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class nh{constructor(e,t,s,i){this.app=e,this.heartbeatServiceProvider=t,this.appCheckServiceProvider=s,this.config=i,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new so(this),this.idTokenSubscription=new so(this),this.beforeStateQueue=new Xu(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=xa,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=i.sdkClientVersion,this._persistenceManagerAvailable=new Promise(r=>this._resolvePersistenceManagerAvailable=r)}_initializeWithPersistence(e,t){return t&&(this._popupRedirectResolver=Ae(t)),this._initializationPromise=this.queue(async()=>{var s,i,r;if(!this._deleted){try{this.persistenceManager=await lt.create(this,e)}catch(o){qn(`Failed to initialize persistence: ${o}`),this.persistenceManager=await lt.create(this,[])}finally{(s=this._resolvePersistenceManagerAvailable)==null||s.call(this)}if(!this._deleted){if((i=this._popupRedirectResolver)!=null&&i._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}try{await this.initializeCurrentUser(t)}catch(o){qn(`Failed to initialize current user: ${o}`)}this.lastNotifiedUid=((r=this.currentUser)==null?void 0:r.uid)||null,!this._deleted&&(this._isInitialized=!0)}}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;const e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{const t=await ts(this,{idToken:e}),s=await ue._fromGetAccountInfoResponse(this,t,e);await this.directlySetCurrentUser(s)}catch(t){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",t),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){var r;if(ie(this.app)){const o=this.app.settings.authIdToken;return o?new Promise(a=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(o).then(a,a))}):this.directlySetCurrentUser(null)}const t=await this.assertedPersistence.getCurrentUser();let s=t,i=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();const o=(r=this.redirectUser)==null?void 0:r._redirectEventId,a=s==null?void 0:s._redirectEventId,l=await this.tryRedirectSignIn(e);(!o||o===a)&&(l!=null&&l.user)&&(s=l.user,i=!0)}if(!s)return this.directlySetCurrentUser(null);if(!s._redirectEventId){if(i)try{await this.beforeStateQueue.runMiddleware(s)}catch(o){s=t,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(o))}return s?this.reloadAndSetCurrentUserOrClear(s):this.directlySetCurrentUser(null)}return w(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===s._redirectEventId?this.directlySetCurrentUser(s):this.reloadAndSetCurrentUserOrClear(s)}async tryRedirectSignIn(e){let t=null;try{t=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return t}async reloadAndSetCurrentUserOrClear(e){try{await ns(e)}catch(t){if(Ma(t))return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=Du()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(ie(this.app))return Promise.reject(Pe(this));const t=e?Ee(e):null;return t&&w(t.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(t&&t._clone(this))}async _updateCurrentUser(e,t=!1){if(!this._deleted)return e&&w(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),t||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return ie(this.app)?Promise.reject(Pe(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return ie(this.app)?Promise.reject(Pe(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(Ae(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();const t=this._getPasswordPolicyInternal();return t.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):t.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){const e=await Zu(this),t=new th(e);this.tenantId===null?this._projectPasswordPolicy=t:this._tenantPasswordPolicies[this.tenantId]=t}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new An("auth","Firebase",e())}onAuthStateChanged(e,t,s){return this.registerStateListener(this.authStateSubscription,e,t,s)}beforeAuthStateChanged(e,t){return this.beforeStateQueue.pushCallback(e,t)}onIdTokenChanged(e,t,s){return this.registerStateListener(this.idTokenSubscription,e,t,s)}authStateReady(){return new Promise((e,t)=>{if(this.currentUser)e();else{const s=this.onAuthStateChanged(()=>{s(),e()},t)}})}async revokeAccessToken(e){if(this.currentUser){const t=await this.currentUser.getIdToken(),s={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:t};this.tenantId!=null&&(s.tenantId=this.tenantId),await Yu(this,s)}}toJSON(){var e;return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:(e=this._currentUser)==null?void 0:e.toJSON()}}async _setRedirectUser(e,t){const s=await this.getOrInitRedirectPersistenceManager(t);return e===null?s.removeCurrentUser():s.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){const t=e&&Ae(e)||this._popupRedirectResolver;w(t,this,"argument-error"),this.redirectPersistenceManager=await lt.create(this,[Ae(t._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){var t,s;return this._isInitialized&&await this.queue(async()=>{}),((t=this._currentUser)==null?void 0:t._redirectEventId)===e?this._currentUser:((s=this.redirectUser)==null?void 0:s._redirectEventId)===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){var t;if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);const e=((t=this.currentUser)==null?void 0:t.uid)??null;this.lastNotifiedUid!==e&&(this.lastNotifiedUid=e,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,t,s,i){if(this._deleted)return()=>{};const r=typeof t=="function"?t:t.next.bind(t);let o=!1;const a=this._isInitialized?Promise.resolve():this._initializationPromise;if(w(a,this,"internal-error"),a.then(()=>{o||r(this.currentUser)}).catch(l=>{if(!o)if(typeof t!="function"&&t.error)t.error(l);else if(s)s(l);else throw l}),typeof t=="function"){const l=e.addObserver(t,s,i);return()=>{o=!0,l()}}else{const l=e.addObserver(t);return()=>{o=!0,l()}}}async directlySetCurrentUser(e){if(this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,this.persistenceManager)try{e?await this.persistenceManager.setCurrentUser(e):await this.persistenceManager.removeCurrentUser()}catch(t){const s=(t==null?void 0:t.message)||String(t),i=ws(this,"internal-error",`An internal AuthError has occurred: ${s}`);throw i.customData={originalError:t},i}}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return w(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=qa(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){var i;const e={"X-Client-Version":this.clientVersion};this.app.options.appId&&(e["X-Firebase-gmpid"]=this.app.options.appId);const t=await((i=this.heartbeatServiceProvider.getImmediate({optional:!0}))==null?void 0:i.getHeartbeatsHeader());t&&(e["X-Firebase-Client"]=t);const s=await this._getAppCheckToken();return s&&(e["X-Firebase-AppCheck"]=s),e}async _getAppCheckToken(){var t;if(ie(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const e=await((t=this.appCheckServiceProvider.getImmediate({optional:!0}))==null?void 0:t.getToken());return e!=null&&e.error&&qn(`Error while retrieving App Check token: ${e.error}`),e==null?void 0:e.token}}function Ze(n){return Ee(n)}class so{constructor(e){this.auth=e,this.observer=null,this.addObserver=pd(t=>this.observer=t)}get next(){return w(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Cs={async loadJS(){throw new Error("Unable to load external scripts")},recaptchaV2Script:"",recaptchaEnterpriseScript:"",gapiScript:""};function sh(n){Cs=n}function Ka(n){return Cs.loadJS(n)}function ih(){return Cs.recaptchaEnterpriseScript}function rh(){return Cs.gapiScript}function oh(n){return`__${n}${Math.floor(Math.random()*1e6)}`}class ah{constructor(){this.enterprise=new lh}ready(e){e()}execute(e,t){return Promise.resolve("token")}render(e,t){return""}}class lh{ready(e){e()}execute(e,t){return Promise.resolve("token")}render(e,t){return""}}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ch="recaptcha-enterprise",Ya="NO_RECAPTCHA",io="onFirebaseAuthREInstanceReady";class He{constructor(e){this.type=ch,this.auth=Ze(e)}async verify(e="verify",t=!1){async function s(r){if(!t){if(r.tenantId==null&&r._agentRecaptchaConfig!=null)return r._agentRecaptchaConfig.siteKey;if(r.tenantId!=null&&r._tenantRecaptchaConfigs[r.tenantId]!==void 0)return r._tenantRecaptchaConfigs[r.tenantId].siteKey}return new Promise(async(o,a)=>{Vu(r,{clientType:"CLIENT_TYPE_WEB",version:"RECAPTCHA_ENTERPRISE"}).then(l=>{if(l.recaptchaKey===void 0)a(new Error("recaptcha Enterprise site key undefined"));else{const c=new Hu(l);return r.tenantId==null?r._agentRecaptchaConfig=c:r._tenantRecaptchaConfigs[r.tenantId]=c,o(c.siteKey)}}).catch(l=>{a(l)})})}function i(r,o,a){const l=window.grecaptcha;Xr(l)?l.enterprise.ready(()=>{l.enterprise.execute(r,{action:e}).then(c=>{o(c)}).catch(()=>{o(Ya)})}):a(Error("No reCAPTCHA enterprise script loaded."))}return this.auth.settings.appVerificationDisabledForTesting?new ah().execute("siteKey",{action:"verify"}):new Promise((r,o)=>{s(this.auth).then(async a=>{if(!t&&Xr(window.grecaptcha)&&He.scriptInjectionDeferred)await He.scriptInjectionDeferred.promise,i(a,r,o);else{if(typeof window>"u"){o(new Error("RecaptchaVerifier is only supported in browser"));return}let l=ih();l.length!==0&&(l+=a+`&onload=${io}`),He.scriptInjectionDeferred=new Ca,window[io]=()=>{var c;(c=He.scriptInjectionDeferred)==null||c.resolve()},Ka(l).then(()=>{var c;return(c=He.scriptInjectionDeferred)==null?void 0:c.promise}).then(()=>{i(a,r,o)}).catch(c=>{o(c)})}}).catch(a=>{o(a)})})}}He.scriptInjectionDeferred=null;async function ro(n,e,t,s=!1,i=!1){const r=new He(n);let o;if(i)o=Ya;else try{o=await r.verify(t)}catch{o=await r.verify(t,!0)}const a={...e};if(t==="mfaSmsEnrollment"||t==="mfaSmsSignIn"){if("phoneEnrollmentInfo"in a){const l=a.phoneEnrollmentInfo.phoneNumber,c=a.phoneEnrollmentInfo.recaptchaToken;Object.assign(a,{phoneEnrollmentInfo:{phoneNumber:l,recaptchaToken:c,captchaResponse:o,clientType:"CLIENT_TYPE_WEB",recaptchaVersion:"RECAPTCHA_ENTERPRISE"}})}else if("phoneSignInInfo"in a){const l=a.phoneSignInInfo.recaptchaToken;Object.assign(a,{phoneSignInInfo:{recaptchaToken:l,captchaResponse:o,clientType:"CLIENT_TYPE_WEB",recaptchaVersion:"RECAPTCHA_ENTERPRISE"}})}return a}return s?Object.assign(a,{captchaResp:o}):Object.assign(a,{captchaResponse:o}),Object.assign(a,{clientType:"CLIENT_TYPE_WEB"}),Object.assign(a,{recaptchaVersion:"RECAPTCHA_ENTERPRISE"}),a}async function oo(n,e,t,s,i){var r;if((r=n._getRecaptchaConfig())!=null&&r.isProviderEnabled("EMAIL_PASSWORD_PROVIDER")){const o=await ro(n,e,t,t==="getOobCode");return s(n,o)}else return s(n,e).catch(async o=>{if(o.code==="auth/missing-recaptcha-token"){console.log(`${t} is protected by reCAPTCHA Enterprise for this project. Automatically triggering the reCAPTCHA flow and restarting the flow.`);const a=await ro(n,e,t,t==="getOobCode");return s(n,a)}else return Promise.reject(o)})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function dh(n,e){const t=Li(n,"auth");if(t.isInitialized()){const i=t.getImmediate(),r=t.getOptions();if(xt(r,e??{}))return i;ae(i,"already-initialized")}return t.initialize({options:e})}function uh(n,e){const t=(e==null?void 0:e.persistence)||[],s=(Array.isArray(t)?t:[t]).map(Ae);e!=null&&e.errorMap&&n._updateErrorMap(e.errorMap),n._initializeWithPersistence(s,e==null?void 0:e.popupRedirectResolver)}function hh(n,e,t){const s=Ze(n);w(/^https?:\/\//.test(e),s,"invalid-emulator-scheme");const i=!1,r=Ja(e),{host:o,port:a}=fh(e),l=a===null?"":`:${a}`,c={url:`${r}//${o}${l}/`},u=Object.freeze({host:o,port:a,protocol:r.replace(":",""),options:Object.freeze({disableWarnings:i})});if(!s._canInitEmulator){w(s.config.emulator&&s.emulatorConfig,s,"emulator-config-failed"),w(xt(c,s.config.emulator)&&xt(u,s.emulatorConfig),s,"emulator-config-failed");return}s.config.emulator=c,s.emulatorConfig=u,s.settings.appVerificationDisabledForTesting=!0,Ni(o)?_d(`${r}//${o}${l}`):ph()}function Ja(n){const e=n.indexOf(":");return e<0?"":n.substr(0,e+1)}function fh(n){const e=Ja(n),t=/(\/\/)?([^?#/]+)/.exec(n.substr(e.length));if(!t)return{host:"",port:null};const s=t[2].split("@").pop()||"",i=/^(\[[^\]]+\])(:|$)/.exec(s);if(i){const r=i[1];return{host:r,port:ao(s.substr(r.length+1))}}else{const[r,o]=s.split(":");return{host:r,port:ao(o)}}}function ao(n){if(!n)return null;const e=Number(n);return isNaN(e)?null:e}function ph(){function n(){const e=document.createElement("p"),t=e.style;e.innerText="Running in emulator mode. Do not use with production credentials.",t.position="fixed",t.width="100%",t.backgroundColor="#ffffff",t.border=".1em solid #000000",t.color="#b50000",t.bottom="0px",t.left="0px",t.margin="0px",t.zIndex="10000",t.textAlign="center",e.classList.add("firebase-emulator-warning"),document.body.appendChild(e)}typeof console<"u"&&typeof console.info=="function"&&console.info("WARNING: You are using the Auth Emulator, which is intended for local testing only.  Do not use with production credentials."),typeof window<"u"&&typeof document<"u"&&(document.readyState==="loading"?window.addEventListener("DOMContentLoaded",n):n())}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class $i{constructor(e,t){this.providerId=e,this.signInMethod=t}toJSON(){return ke("not implemented")}_getIdTokenResponse(e){return ke("not implemented")}_linkToIdToken(e,t){return ke("not implemented")}_getReauthenticationResolver(e){return ke("not implemented")}}async function mh(n,e){return Xe(n,"POST","/v1/accounts:signUp",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function gh(n,e){return Es(n,"POST","/v1/accounts:signInWithPassword",mt(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function _h(n,e){return Es(n,"POST","/v1/accounts:signInWithEmailLink",mt(n,e))}async function vh(n,e){return Es(n,"POST","/v1/accounts:signInWithEmailLink",mt(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class mn extends $i{constructor(e,t,s,i=null){super("password",s),this._email=e,this._password=t,this._tenantId=i}static _fromEmailAndPassword(e,t){return new mn(e,t,"password")}static _fromEmailAndCode(e,t,s=null){return new mn(e,t,"emailLink",s)}toJSON(){return{email:this._email,password:this._password,signInMethod:this.signInMethod,tenantId:this._tenantId}}static fromJSON(e){const t=typeof e=="string"?JSON.parse(e):e;if(t!=null&&t.email&&(t!=null&&t.password)){if(t.signInMethod==="password")return this._fromEmailAndPassword(t.email,t.password);if(t.signInMethod==="emailLink")return this._fromEmailAndCode(t.email,t.password,t.tenantId)}return null}async _getIdTokenResponse(e){switch(this.signInMethod){case"password":const t={returnSecureToken:!0,email:this._email,password:this._password,clientType:"CLIENT_TYPE_WEB"};return oo(e,t,"signInWithPassword",gh);case"emailLink":return _h(e,{email:this._email,oobCode:this._password});default:ae(e,"internal-error")}}async _linkToIdToken(e,t){switch(this.signInMethod){case"password":const s={idToken:t,returnSecureToken:!0,email:this._email,password:this._password,clientType:"CLIENT_TYPE_WEB"};return oo(e,s,"signUpPassword",mh);case"emailLink":return vh(e,{idToken:t,email:this._email,oobCode:this._password});default:ae(e,"internal-error")}}_getReauthenticationResolver(e){return this._getIdTokenResponse(e)}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function At(n,e){return Es(n,"POST","/v1/accounts:signInWithIdp",mt(n,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const yh="http://localhost";class dt extends $i{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(e){const t=new dt(e.providerId,e.signInMethod);return e.idToken||e.accessToken?(e.idToken&&(t.idToken=e.idToken),e.accessToken&&(t.accessToken=e.accessToken),e.nonce&&!e.pendingToken&&(t.nonce=e.nonce),e.pendingToken&&(t.pendingToken=e.pendingToken)):e.oauthToken&&e.oauthTokenSecret?(t.accessToken=e.oauthToken,t.secret=e.oauthTokenSecret):ae("argument-error"),t}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(e){const t=typeof e=="string"?JSON.parse(e):e,{providerId:s,signInMethod:i,...r}=t;if(!s||!i)return null;const o=new dt(s,i);return o.idToken=r.idToken||void 0,o.accessToken=r.accessToken||void 0,o.secret=r.secret,o.nonce=r.nonce,o.pendingToken=r.pendingToken||null,o}_getIdTokenResponse(e){const t=this.buildRequest();return At(e,t)}_linkToIdToken(e,t){const s=this.buildRequest();return s.idToken=t,At(e,s)}_getReauthenticationResolver(e){const t=this.buildRequest();return t.autoCreate=!1,At(e,t)}buildRequest(){const e={requestUri:yh,returnSecureToken:!0};if(this.pendingToken)e.pendingToken=this.pendingToken;else{const t={};this.idToken&&(t.id_token=this.idToken),this.accessToken&&(t.access_token=this.accessToken),this.secret&&(t.oauth_token_secret=this.secret),t.providerId=this.providerId,this.nonce&&!this.pendingToken&&(t.nonce=this.nonce),e.postBody=Rn(t)}return e}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function bh(n){switch(n){case"recoverEmail":return"RECOVER_EMAIL";case"resetPassword":return"PASSWORD_RESET";case"signIn":return"EMAIL_SIGNIN";case"verifyEmail":return"VERIFY_EMAIL";case"verifyAndChangeEmail":return"VERIFY_AND_CHANGE_EMAIL";case"revertSecondFactorAddition":return"REVERT_SECOND_FACTOR_ADDITION";default:return null}}function wh(n){const e=Zt(en(n)).link,t=e?Zt(en(e)).deep_link_id:null,s=Zt(en(n)).deep_link_id;return(s?Zt(en(s)).link:null)||s||t||e||n}class Hi{constructor(e){const t=Zt(en(e)),s=t.apiKey??null,i=t.oobCode??null,r=bh(t.mode??null);w(s&&i&&r,"argument-error"),this.apiKey=s,this.operation=r,this.code=i,this.continueUrl=t.continueUrl??null,this.languageCode=t.lang??null,this.tenantId=t.tenantId??null}static parseLink(e){const t=wh(e);try{return new Hi(t)}catch{return null}}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Vt{constructor(){this.providerId=Vt.PROVIDER_ID}static credential(e,t){return mn._fromEmailAndPassword(e,t)}static credentialWithLink(e,t){const s=Hi.parseLink(t);return w(s,"argument-error"),mn._fromEmailAndCode(e,s.code,s.tenantId)}}Vt.PROVIDER_ID="password";Vt.EMAIL_PASSWORD_SIGN_IN_METHOD="password";Vt.EMAIL_LINK_SIGN_IN_METHOD="emailLink";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Vi{constructor(e){this.providerId=e,this.defaultLanguageCode=null,this.customParameters={}}setDefaultLanguage(e){this.defaultLanguageCode=e}setCustomParameters(e){return this.customParameters=e,this}getCustomParameters(){return this.customParameters}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Nn extends Vi{constructor(){super(...arguments),this.scopes=[]}addScope(e){return this.scopes.includes(e)||this.scopes.push(e),this}getScopes(){return[...this.scopes]}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ve extends Nn{constructor(){super("facebook.com")}static credential(e){return dt._fromParams({providerId:Ve.PROVIDER_ID,signInMethod:Ve.FACEBOOK_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return Ve.credentialFromTaggedObject(e)}static credentialFromError(e){return Ve.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return Ve.credential(e.oauthAccessToken)}catch{return null}}}Ve.FACEBOOK_SIGN_IN_METHOD="facebook.com";Ve.PROVIDER_ID="facebook.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ie extends Nn{constructor(){super("google.com"),this.addScope("profile")}static credential(e,t){return dt._fromParams({providerId:Ie.PROVIDER_ID,signInMethod:Ie.GOOGLE_SIGN_IN_METHOD,idToken:e,accessToken:t})}static credentialFromResult(e){return Ie.credentialFromTaggedObject(e)}static credentialFromError(e){return Ie.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthIdToken:t,oauthAccessToken:s}=e;if(!t&&!s)return null;try{return Ie.credential(t,s)}catch{return null}}}Ie.GOOGLE_SIGN_IN_METHOD="google.com";Ie.PROVIDER_ID="google.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class We extends Nn{constructor(){super("github.com")}static credential(e){return dt._fromParams({providerId:We.PROVIDER_ID,signInMethod:We.GITHUB_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return We.credentialFromTaggedObject(e)}static credentialFromError(e){return We.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return We.credential(e.oauthAccessToken)}catch{return null}}}We.GITHUB_SIGN_IN_METHOD="github.com";We.PROVIDER_ID="github.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ze extends Nn{constructor(){super("twitter.com")}static credential(e,t){return dt._fromParams({providerId:ze.PROVIDER_ID,signInMethod:ze.TWITTER_SIGN_IN_METHOD,oauthToken:e,oauthTokenSecret:t})}static credentialFromResult(e){return ze.credentialFromTaggedObject(e)}static credentialFromError(e){return ze.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthAccessToken:t,oauthTokenSecret:s}=e;if(!t||!s)return null;try{return ze.credential(t,s)}catch{return null}}}ze.TWITTER_SIGN_IN_METHOD="twitter.com";ze.PROVIDER_ID="twitter.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Dt{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,t,s,i=!1){const r=await ue._fromIdTokenResponse(e,s,i),o=lo(s);return new Dt({user:r,providerId:o,_tokenResponse:s,operationType:t})}static async _forOperation(e,t,s){await e._updateTokensIfNecessary(s,!0);const i=lo(s);return new Dt({user:e,providerId:i,_tokenResponse:s,operationType:t})}}function lo(n){return n.providerId?n.providerId:"phoneNumber"in n?"phone":null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ss extends Qe{constructor(e,t,s,i){super(t.code,t.message),this.operationType=s,this.user=i,Object.setPrototypeOf(this,ss.prototype),this.customData={appName:e.name,tenantId:e.tenantId??void 0,_serverResponse:t.customData._serverResponse,operationType:s}}static _fromErrorAndOperation(e,t,s,i){return new ss(e,t,s,i)}}function Qa(n,e,t,s){return(e==="reauthenticate"?t._getReauthenticationResolver(n):t._getIdTokenResponse(n)).catch(r=>{throw r.code==="auth/multi-factor-auth-required"?ss._fromErrorAndOperation(n,r,e,s):r})}async function Eh(n,e,t=!1){const s=await pn(n,e._linkToIdToken(n.auth,await n.getIdToken()),t);return Dt._forOperation(n,"link",s)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ch(n,e,t=!1){const{auth:s}=n;if(ie(s.app))return Promise.reject(Pe(s));const i="reauthenticate";try{const r=await pn(n,Qa(s,i,e,n),t);w(r.idToken,s,"internal-error");const o=Fi(r.idToken);w(o,s,"internal-error");const{sub:a}=o;return w(n.uid===a,s,"user-mismatch"),Dt._forOperation(n,i,r)}catch(r){throw(r==null?void 0:r.code)==="auth/user-not-found"&&ae(s,"user-mismatch"),r}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Xa(n,e,t=!1){if(ie(n.app))return Promise.reject(Pe(n));const s="signIn",i=await Qa(n,s,e),r=await Dt._fromIdTokenResponse(n,s,i);return t||await n._updateCurrentUser(r.user),r}async function Sh(n,e){return Xa(Ze(n),e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ih(n){const e=Ze(n);e._getPasswordPolicyInternal()&&await e._updatePasswordPolicy()}function Th(n,e,t){return ie(n.app)?Promise.reject(Pe(n)):Sh(Ee(n),Vt.credential(e,t)).catch(async s=>{throw s.code==="auth/password-does-not-meet-requirements"&&Ih(n),s})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function kh(n,e){return Ee(n).setPersistence(e)}function Ah(n,e,t,s){return Ee(n).onIdTokenChanged(e,t,s)}function Rh(n,e,t){return Ee(n).beforeAuthStateChanged(e,t)}function Ph(n,e,t,s){return Ee(n).onAuthStateChanged(e,t,s)}function Nh(n){return Ee(n).signOut()}const is="__sak";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Za{constructor(e,t){this.storageRetriever=e,this.type=t}_isAvailable(){try{return this.storage?(this.storage.setItem(is,"1"),this.storage.removeItem(is),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(e,t){return this.storage.setItem(e,JSON.stringify(t)),Promise.resolve()}_get(e){const t=this.storage.getItem(e);return Promise.resolve(t?JSON.parse(t):null)}_remove(e){return this.storage.removeItem(e),Promise.resolve()}get storage(){return this.storageRetriever()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const xh=1e3,Oh=10;class el extends Za{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,t)=>this.onStorageEvent(e,t),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=Ga(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(const t of Object.keys(this.listeners)){const s=this.storage.getItem(t),i=this.localCache[t];s!==i&&e(t,i,s)}}onStorageEvent(e,t=!1){if(!e.key){this.forAllChangedKeys((o,a,l)=>{this.notifyListeners(o,l)});return}const s=e.key;t?this.detachListener():this.stopPolling();const i=()=>{const o=this.storage.getItem(s);!t&&this.localCache[s]===o||this.notifyListeners(s,o)},r=this.storage.getItem(s);Qu()&&r!==e.newValue&&e.newValue!==e.oldValue?setTimeout(i,Oh):i()}notifyListeners(e,t){this.localCache[e]=t;const s=this.listeners[e];if(s)for(const i of Array.from(s))i(t&&JSON.parse(t))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,t,s)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:t,newValue:s}),!0)})},xh)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,t){await super._set(e,t),this.localCache[e]=JSON.stringify(t)}async _get(e){const t=await super._get(e);return this.localCache[e]=JSON.stringify(t),t}async _remove(e){await super._remove(e),delete this.localCache[e]}}el.type="LOCAL";const tl=el;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class nl extends Za{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,t){}_removeListener(e,t){}}nl.type="SESSION";const sl=nl;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Lh(n){return Promise.all(n.map(async e=>{try{return{fulfilled:!0,value:await e}}catch(t){return{fulfilled:!1,reason:t}}}))}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ss{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){const t=this.receivers.find(i=>i.isListeningto(e));if(t)return t;const s=new Ss(e);return this.receivers.push(s),s}isListeningto(e){return this.eventTarget===e}async handleEvent(e){const t=e,{eventId:s,eventType:i,data:r}=t.data,o=this.handlersMap[i];if(!(o!=null&&o.size))return;t.ports[0].postMessage({status:"ack",eventId:s,eventType:i});const a=Array.from(o).map(async c=>c(t.origin,r)),l=await Lh(a);t.ports[0].postMessage({status:"done",eventId:s,eventType:i,response:l})}_subscribe(e,t){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(t)}_unsubscribe(e,t){this.handlersMap[e]&&t&&this.handlersMap[e].delete(t),(!t||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}}Ss.receivers=[];/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Wi(n="",e=10){let t="";for(let s=0;s<e;s++)t+=Math.floor(Math.random()*10);return n+t}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Dh{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,t,s=50){const i=typeof MessageChannel<"u"?new MessageChannel:null;if(!i)throw new Error("connection_unavailable");let r,o;return new Promise((a,l)=>{const c=Wi("",20);i.port1.start();const u=setTimeout(()=>{l(new Error("unsupported_event"))},s);o={messageChannel:i,onMessage(d){const h=d;if(h.data.eventId===c)switch(h.data.status){case"ack":clearTimeout(u),r=setTimeout(()=>{l(new Error("timeout"))},3e3);break;case"done":clearTimeout(r),a(h.data.response);break;default:clearTimeout(u),clearTimeout(r),l(new Error("invalid_response"));break}}},this.handlers.add(o),i.port1.addEventListener("message",o.onMessage),this.target.postMessage({eventType:e,eventId:c,data:t},[i.port2])}).finally(()=>{o&&this.removeMessageHandler(o)})}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ye(){return window}function Mh(n){ye().location.href=n}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function il(){return typeof ye().WorkerGlobalScope<"u"&&typeof ye().importScripts=="function"}async function Uh(){if(!(navigator!=null&&navigator.serviceWorker))return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function Fh(){var n;return((n=navigator==null?void 0:navigator.serviceWorker)==null?void 0:n.controller)||null}function Bh(){return il()?self:null}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const rl="firebaseLocalStorageDb",$h=1,rs="firebaseLocalStorage",ol="fbase_key",Hh=800,Vh=3,co=800,Is=2500,sn="DB_TIMEOUT";class xn{constructor(e){this.request=e}toPromise(e=Is){return new Promise((t,s)=>{let i=!1;const r=setTimeout(()=>{var o;if(!i){i=!0;try{(o=this.request.transaction)==null||o.abort()}catch{}s(new Error(sn))}},e);this.request.addEventListener("success",()=>{i||(i=!0,clearTimeout(r),t(this.request.result))}),this.request.addEventListener("error",()=>{i||(i=!0,clearTimeout(r),s(this.request.error))})})}}function Ts(n,e){return n.transaction([rs],e?"readwrite":"readonly").objectStore(rs)}function Wh(){const n=indexedDB.deleteDatabase(rl);return new xn(n).toPromise()}function al(){const n=indexedDB.open(rl,$h);return new Promise((e,t)=>{let s=!1;const i=setTimeout(()=>{s||(s=!0,t(new Error(sn)))},Is);n.addEventListener("error",()=>{s||(s=!0,clearTimeout(i),t(n.error))}),n.addEventListener("upgradeneeded",()=>{const r=n.result;try{r.createObjectStore(rs,{keyPath:ol})}catch(o){s||(s=!0,clearTimeout(i),t(o))}}),n.addEventListener("success",async()=>{const r=n.result;if(s){r.close();return}if(clearTimeout(i),r.objectStoreNames.contains(rs))s=!0,e(r);else{r.close();try{await Wh();const o=await al();s=!0,e(o)}catch(o){s||(s=!0,t(o))}}})})}async function uo(n,e,t,s=Is){const i=Ts(n,!0).put({[ol]:e,value:t});return new xn(i).toPromise(s)}async function zh(n,e){const t=Ts(n,!1).get(e),s=await new xn(t).toPromise();return s===void 0?null:s.value}function ho(n,e,t=Is){const s=Ts(n,!0).delete(e);return new xn(s).toPromise(t)}class ll{registerLifecycleListeners(){typeof window<"u"&&typeof window.addEventListener=="function"&&(window.addEventListener("pagehide",this.onPageHide),window.addEventListener("pageshow",this.onPageShow))}unregisterLifecycleListeners(){typeof window<"u"&&typeof window.removeEventListener=="function"&&(window.removeEventListener("pagehide",this.onPageHide),window.removeEventListener("pageshow",this.onPageShow))}constructor(){this.type="LOCAL",this.dbPromise=null,this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.isClosing=!1,this.pendingWrites=0,this._lastProbeTimedOut=!1,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this.onPageHide=()=>{this.isClosing=!0,this.stopPolling(),this.dbPromise&&(this.dbPromise.then(e=>e.close()).catch(()=>{}),this.dbPromise=null)},this.onPageShow=()=>{this.isClosing&&(this.isClosing=!1,Object.keys(this.listeners).length>0&&this.startPolling())},this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){if(this.dbPromise)return this.dbPromise;const e=al();return this.dbPromise=e,e.catch(()=>{this.dbPromise===e&&(this.dbPromise=null)}),e}async _withRetries(e){let t=0;for(;;){let s,i=null;try{const r=this._openDb();return i=this.dbPromise,s=await r,await e(s)}catch(r){if(s)s.close(),i&&this.dbPromise===i&&(this.dbPromise=null);else if(this.dbPromise&&this.dbPromise===i){const a=this.dbPromise;this.dbPromise=null;try{(await a).close()}catch{}}if(r instanceof Error&&r.message===sn||t++>Vh)throw r}}}async initializeServiceWorkerMessaging(){return il()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=Ss._getInstance(Bh()),this.receiver._subscribe("keyChanged",async(e,t)=>({keyProcessed:(await this._poll()).includes(t.key)})),this.receiver._subscribe("ping",async(e,t)=>["keyChanged"])}async initializeSender(){var t,s;if(this.activeServiceWorker=await Uh(),!this.activeServiceWorker)return;this.sender=new Dh(this.activeServiceWorker);const e=await this.sender._send("ping",{},800);e&&(t=e[0])!=null&&t.fulfilled&&(s=e[0])!=null&&s.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||Fh()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){this._lastProbeTimedOut=!1;try{return indexedDB?(await this._withRetries(async e=>{await uo(e,is,"1",co),await ho(e,is,co)}),!0):!1}catch(e){this._lastProbeTimedOut=e instanceof Error&&e.message===sn}return!1}async _withPendingWrite(e){this.pendingWrites++;try{await e()}finally{this.pendingWrites--}}async _set(e,t){return this._withPendingWrite(async()=>(await this._withRetries(s=>uo(s,e,t)),this.localCache[e]=t,this.notifyServiceWorker(e)))}async _get(e){try{const t=await this._withRetries(s=>zh(s,e));return this.localCache[e]=t,t}catch(t){if(t instanceof Error&&t.message===sn&&this.localCache[e]!=null)return this.localCache[e];throw t}}async _remove(e){return this._withPendingWrite(async()=>(await this._withRetries(t=>ho(t,e)),delete this.localCache[e],this.notifyServiceWorker(e)))}async _poll(){if(this.isClosing)return[];try{const e=await this._withRetries(i=>{const r=Ts(i,!1).getAll();return new xn(r).toPromise()});if(this.isClosing)return[];if(!e)return[];if(this.pendingWrites!==0)return[];const t=[],s=new Set;if(e.length!==0)for(const{fbase_key:i,value:r}of e)s.add(i),JSON.stringify(this.localCache[i])!==JSON.stringify(r)&&(this.notifyListeners(i,r),t.push(i));for(const i of Object.keys(this.localCache))this.localCache[i]&&!s.has(i)&&(this.notifyListeners(i,null),t.push(i));return t}catch(e){return this.isClosing||qn(`Firebase Auth cross-tab polling failed with error: ${e}`),[]}}notifyListeners(e,t){this.localCache[e]=t;const s=this.listeners[e];if(s)for(const i of Array.from(s))i(t)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),Hh)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.startPolling(),this.registerLifecycleListeners()),this.listeners[e]||(this.listeners[e]=new Set,e in this.localCache||this._get(e).catch(()=>{})),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.stopPolling(),this.unregisterLifecycleListeners())}}ll.type="LOCAL";const jh=ll;new Pn(3e4,6e4);/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function cl(n,e){return e?Ae(e):(w(n._popupRedirectResolver,n,"argument-error"),n._popupRedirectResolver)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class zi extends $i{constructor(e){super("custom","custom"),this.params=e}_getIdTokenResponse(e){return At(e,this._buildIdpRequest())}_linkToIdToken(e,t){return At(e,this._buildIdpRequest(t))}_getReauthenticationResolver(e){return At(e,this._buildIdpRequest())}_buildIdpRequest(e){const t={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return e&&(t.idToken=e),t}}function Gh(n){return Xa(n.auth,new zi(n),n.bypassAuthState)}function qh(n){const{auth:e,user:t}=n;return w(t,e,"internal-error"),Ch(t,new zi(n),n.bypassAuthState)}async function Kh(n){const{auth:e,user:t}=n;return w(t,e,"internal-error"),Eh(t,new zi(n),n.bypassAuthState)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class dl{constructor(e,t,s,i,r=!1){this.auth=e,this.resolver=s,this.user=i,this.bypassAuthState=r,this.pendingPromise=null,this.eventManager=null,this.filter=Array.isArray(t)?t:[t]}execute(){return new Promise(async(e,t)=>{this.pendingPromise={resolve:e,reject:t};try{if(this.eventManager=await this.resolver._initialize(this.auth),!this.pendingPromise||(await this.onExecution(),!this.pendingPromise))return;this.eventManager.registerConsumer(this)}catch(s){this.pendingPromise&&this.reject(s)}})}async onAuthEvent(e){if(!this.pendingPromise)return;const{urlResponse:t,sessionId:s,postBody:i,tenantId:r,error:o,type:a}=e;if(o){this.reject(o);return}const l={auth:this.auth,requestUri:t,sessionId:s,tenantId:r||void 0,postBody:i||void 0,user:this.user,bypassAuthState:this.bypassAuthState};try{this.resolve(await this.getIdpTask(a)(l))}catch(c){this.reject(c)}}onError(e){this.reject(e)}getIdpTask(e){switch(e){case"signInViaPopup":case"signInViaRedirect":return Gh;case"linkViaPopup":case"linkViaRedirect":return Kh;case"reauthViaPopup":case"reauthViaRedirect":return qh;default:ae(this.auth,"internal-error")}}resolve(e){xe(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.resolve(e),this.unregisterAndCleanUp()}reject(e){xe(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.reject(e),this.unregisterAndCleanUp()}unregisterAndCleanUp(){this.eventManager&&this.eventManager.unregisterConsumer(this),this.pendingPromise=null,this.cleanUp()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Yh=new Pn(2e3,1e4);class St extends dl{constructor(e,t,s,i,r){super(e,t,i,r),this.provider=s,this.authWindow=null,this.pollId=null,St.currentPopupAction&&St.currentPopupAction.cancel(),St.currentPopupAction=this}async executeNotNull(){const e=await this.execute();return w(e,this.auth,"internal-error"),e}async onExecution(){xe(this.filter.length===1,"Popup operations only handle one event");const e=Wi();this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],e),this.authWindow.associatedEvent=e,this.resolver._originValidation(this.auth).catch(t=>{this.reject(t)}),this.resolver._isIframeWebStorageSupported(this.auth,t=>{t||this.reject(ve(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}get eventId(){var e;return((e=this.authWindow)==null?void 0:e.associatedEvent)||null}cancel(){this.reject(ve(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.pollId&&window.clearTimeout(this.pollId),this.authWindow=null,this.pollId=null,St.currentPopupAction=null}pollUserCancellation(){const e=()=>{var t,s;if((s=(t=this.authWindow)==null?void 0:t.window)!=null&&s.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,this.reject(ve(this.auth,"popup-closed-by-user"))},8e3);return}this.pollId=window.setTimeout(e,Yh.get())};e()}}St.currentPopupAction=null;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Jh="pendingRedirect",Jn=new Map;class Qh extends dl{constructor(e,t,s=!1){super(e,["signInViaRedirect","linkViaRedirect","reauthViaRedirect","unknown"],t,void 0,s),this.eventId=null}async execute(){let e=Jn.get(this.auth._key());if(!e){try{const s=await Xh(this.resolver,this.auth)?await super.execute():null;e=()=>Promise.resolve(s)}catch(t){e=()=>Promise.reject(t)}Jn.set(this.auth._key(),e)}return this.bypassAuthState||Jn.set(this.auth._key(),()=>Promise.resolve(null)),e()}async onAuthEvent(e){if(e.type==="signInViaRedirect")return super.onAuthEvent(e);if(e.type==="unknown"){this.resolve(null);return}if(e.eventId){const t=await this.auth._redirectUserForId(e.eventId);if(t)return this.user=t,super.onAuthEvent(e);this.resolve(null)}}async onExecution(){}cleanUp(){}}async function Xh(n,e){const t=hl(e),s=ul(n);if(!await s._isAvailable())return!1;const i=await s._get(t)==="true";return await s._remove(t),i}async function Zh(n,e){return ul(n)._set(hl(e),"true")}function ef(n,e){Jn.set(n._key(),e)}function ul(n){return Ae(n._redirectPersistence)}function hl(n){return Yn(Jh,n.config.apiKey,n.name)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function tf(n,e,t){return nf(n,e,t)}async function nf(n,e,t){if(ie(n.app))return Promise.reject(Pe(n));const s=Ze(n);xu(n,e,Vi),await s._initializationPromise;const i=cl(s,t);return await Zh(i,s),i._openRedirect(s,e,"signInViaRedirect")}async function sf(n,e){return await Ze(n)._initializationPromise,fl(n,e,!1)}async function fl(n,e,t=!1){if(ie(n.app))return Promise.reject(Pe(n));const s=Ze(n),i=cl(s,e),o=await new Qh(s,i,t).execute();return o&&!t&&(delete o.user._redirectEventId,await s._persistUserIfCurrent(o.user),await s._setRedirectUser(null,e)),o}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const rf=10*60*1e3;class of{constructor(e){this.auth=e,this.cachedEventUids=new Set,this.consumers=new Set,this.queuedRedirectEvent=null,this.hasHandledPotentialRedirect=!1,this.lastProcessedEventTime=Date.now()}registerConsumer(e){this.consumers.add(e),this.queuedRedirectEvent&&this.isEventForConsumer(this.queuedRedirectEvent,e)&&(this.sendToConsumer(this.queuedRedirectEvent,e),this.saveEventToCache(this.queuedRedirectEvent),this.queuedRedirectEvent=null)}unregisterConsumer(e){this.consumers.delete(e)}onEvent(e){if(this.hasEventBeenHandled(e))return!1;let t=!1;return this.consumers.forEach(s=>{this.isEventForConsumer(e,s)&&(t=!0,this.sendToConsumer(e,s),this.saveEventToCache(e))}),this.hasHandledPotentialRedirect||!af(e)||(this.hasHandledPotentialRedirect=!0,t||(this.queuedRedirectEvent=e,t=!0)),t}sendToConsumer(e,t){var s;if(e.error&&!pl(e)){const i=((s=e.error.code)==null?void 0:s.split("auth/")[1])||"internal-error";t.onError(ve(this.auth,i))}else t.onAuthEvent(e)}isEventForConsumer(e,t){const s=t.eventId===null||!!e.eventId&&e.eventId===t.eventId;return t.filter.includes(e.type)&&s}hasEventBeenHandled(e){return Date.now()-this.lastProcessedEventTime>=rf&&this.cachedEventUids.clear(),this.cachedEventUids.has(fo(e))}saveEventToCache(e){this.cachedEventUids.add(fo(e)),this.lastProcessedEventTime=Date.now()}}function fo(n){return[n.type,n.eventId,n.sessionId,n.tenantId].filter(e=>e).join("-")}function pl({type:n,error:e}){return n==="unknown"&&(e==null?void 0:e.code)==="auth/no-auth-event"}function af(n){switch(n.type){case"signInViaRedirect":case"linkViaRedirect":case"reauthViaRedirect":return!0;case"unknown":return pl(n);default:return!1}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function lf(n,e={}){return Xe(n,"GET","/v1/projects",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const cf=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,df=/^https?/;async function uf(n){if(n.config.emulator)return;const{authorizedDomains:e}=await lf(n);for(const t of e)try{if(hf(t))return}catch{}ae(n,"unauthorized-domain")}function hf(n){const e=hi(),{protocol:t,hostname:s}=new URL(e);if(n.startsWith("chrome-extension://")){const o=new URL(n);return o.hostname===""&&s===""?t==="chrome-extension:"&&n.replace("chrome-extension://","")===e.replace("chrome-extension://",""):t==="chrome-extension:"&&o.hostname===s}if(!df.test(t))return!1;if(cf.test(n))return s===n;const i=n.replace(/\./g,"\\.");return new RegExp("^(.+\\."+i+"|"+i+")$","i").test(s)}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const ff=new Pn(3e4,6e4);function po(){const n=ye().___jsl;if(n!=null&&n.H){for(const e of Object.keys(n.H))if(n.H[e].r=n.H[e].r||[],n.H[e].L=n.H[e].L||[],n.H[e].r=[...n.H[e].L],n.CP)for(let t=0;t<n.CP.length;t++)n.CP[t]=null}}function pf(n){return new Promise((e,t)=>{var i,r,o;function s(){po(),gapi.load("gapi.iframes",{callback:()=>{e(gapi.iframes.getContext())},ontimeout:()=>{po(),t(ve(n,"network-request-failed"))},timeout:ff.get()})}if((r=(i=ye().gapi)==null?void 0:i.iframes)!=null&&r.Iframe)e(gapi.iframes.getContext());else if((o=ye().gapi)!=null&&o.load)s();else{const a=oh("iframefcb");return ye()[a]=()=>{gapi.load?s():t(ve(n,"network-request-failed"))},Ka(`${rh()}?onload=${a}`).catch(l=>t(l))}}).catch(e=>{throw Qn=null,e})}let Qn=null;function mf(n){return Qn=Qn||pf(n),Qn}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const gf=new Pn(5e3,15e3),_f="__/auth/iframe",vf="emulator/auth/iframe",yf={style:{position:"absolute",top:"-100px",width:"1px",height:"1px"},"aria-hidden":"true",tabindex:"-1"},bf=new Map([["identitytoolkit.googleapis.com","p"],["staging-identitytoolkit.sandbox.googleapis.com","s"],["test-identitytoolkit.sandbox.googleapis.com","t"]]);function wf(n){const e=n.config;w(e.authDomain,n,"auth-domain-config-required");const t=e.emulator?Ui(e,vf):`https://${n.config.authDomain}/${_f}`,s={apiKey:e.apiKey,appName:n.name,v:Ht},i=bf.get(n.config.apiHost);i&&(s.eid=i);const r=n._getFrameworks();return r.length&&(s.fw=r.join(",")),`${t}?${Rn(s).slice(1)}`}async function Ef(n){const e=await mf(n),t=ye().gapi;return w(t,n,"internal-error"),e.open({where:document.body,url:wf(n),messageHandlersFilter:t.iframes.CROSS_ORIGIN_IFRAMES_FILTER,attributes:yf,dontclear:!0},s=>new Promise(async(i,r)=>{await s.restyle({setHideOnLeave:!1});const o=ve(n,"network-request-failed"),a=ye().setTimeout(()=>{r(o)},gf.get());function l(){ye().clearTimeout(a),i(s)}s.ping(l).then(l,()=>{r(o)})}))}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Cf={location:"yes",resizable:"yes",statusbar:"yes",toolbar:"no"},Sf=500,If=600,Tf="_blank",kf="http://localhost";class mo{constructor(e){this.window=e,this.associatedEvent=null}close(){if(this.window)try{this.window.close()}catch{}}}function Af(n,e,t,s=Sf,i=If){const r=Math.max((window.screen.availHeight-i)/2,0).toString(),o=Math.max((window.screen.availWidth-s)/2,0).toString();let a="";const l={...Cf,width:s.toString(),height:i.toString(),top:r,left:o},c=Q().toLowerCase();t&&(a=Ha(c)?Tf:t),Ba(c)&&(e=e||kf,l.scrollbars="yes");const u=Object.entries(l).reduce((h,[f,m])=>`${h}${f}=${m},`,"");if(Ju(c)&&a!=="_self")return Rf(e||"",a),new mo(null);const d=window.open(e||"",a,u);w(d,n,"popup-blocked");try{d.focus()}catch{}return new mo(d)}function Rf(n,e){const t=document.createElement("a");t.href=n,t.target=e;const s=document.createEvent("MouseEvent");s.initMouseEvent("click",!0,!0,window,1,0,0,0,0,!1,!1,!1,!1,1,null),t.dispatchEvent(s)}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Pf="__/auth/handler",Nf="emulator/auth/handler",xf=encodeURIComponent("fac");async function go(n,e,t,s,i,r){w(n.config.authDomain,n,"auth-domain-config-required"),w(n.config.apiKey,n,"invalid-api-key");const o={apiKey:n.config.apiKey,appName:n.name,authType:t,redirectUrl:s,v:Ht,eventId:i};if(e instanceof Vi){e.setDefaultLanguage(n.languageCode),o.providerId=e.providerId||"",fd(e.getCustomParameters())||(o.customParameters=JSON.stringify(e.getCustomParameters()));for(const[u,d]of Object.entries({}))o[u]=d}if(e instanceof Nn){const u=e.getScopes().filter(d=>d!=="");u.length>0&&(o.scopes=u.join(","))}n.tenantId&&(o.tid=n.tenantId);const a=o;for(const u of Object.keys(a))a[u]===void 0&&delete a[u];const l=await n._getAppCheckToken(),c=l?`#${xf}=${encodeURIComponent(l)}`:"";return`${Of(n)}?${Rn(a).slice(1)}${c}`}function Of({config:n}){return n.emulator?Ui(n,Nf):`https://${n.authDomain}/${Pf}`}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Gs="webStorageSupport";class Lf{constructor(){this.eventManagers={},this.iframes={},this.originValidationPromises={},this._redirectPersistence=sl,this._completeRedirectFn=fl,this._overrideRedirectResult=ef}async _openPopup(e,t,s,i){var o;xe((o=this.eventManagers[e._key()])==null?void 0:o.manager,"_initialize() not called before _openPopup()");const r=await go(e,t,s,hi(),i);return Af(e,r,Wi())}async _openRedirect(e,t,s,i){await this._originValidation(e);const r=await go(e,t,s,hi(),i);return Mh(r),new Promise(()=>{})}_initialize(e){const t=e._key();if(this.eventManagers[t]){const{manager:i,promise:r}=this.eventManagers[t];return i?Promise.resolve(i):(xe(r,"If manager is not set, promise should be"),r)}const s=this.initAndGetManager(e);return this.eventManagers[t]={promise:s},s.catch(()=>{delete this.eventManagers[t]}),s}async initAndGetManager(e){const t=await Ef(e),s=new of(e);return t.register("authEvent",i=>(w(i==null?void 0:i.authEvent,e,"invalid-auth-event"),{status:s.onEvent(i.authEvent)?"ACK":"ERROR"}),gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER),this.eventManagers[e._key()]={manager:s},this.iframes[e._key()]=t,s}_isIframeWebStorageSupported(e,t){this.iframes[e._key()].send(Gs,{type:Gs},i=>{var o;const r=(o=i==null?void 0:i[0])==null?void 0:o[Gs];r!==void 0&&t(!!r),ae(e,"internal-error")},gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER)}_originValidation(e){const t=e._key();return this.originValidationPromises[t]||(this.originValidationPromises[t]=uf(e)),this.originValidationPromises[t]}get _shouldInitProactively(){return Ga()||$a()||Bi()}}const Df=Lf;var _o="@firebase/auth",vo="1.13.11";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Mf{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){var e;return this.assertAuthConfigured(),((e=this.auth.currentUser)==null?void 0:e.uid)||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;const t=this.auth.onIdTokenChanged(s=>{e((s==null?void 0:s.stsTokenManager.accessToken)||null)});this.internalListeners.set(e,t),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();const t=this.internalListeners.get(e);t&&(this.internalListeners.delete(e),t(),this.updateProactiveRefresh())}assertAuthConfigured(){w(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Uf(n){switch(n){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function Ff(n){Lt(new Ot("auth",(e,{options:t})=>{const s=e.getProvider("app").getImmediate(),i=e.getProvider("heartbeat"),r=e.getProvider("app-check-internal"),{apiKey:o,authDomain:a}=s.options;w(o&&!o.includes(":"),"invalid-api-key",{appName:s.name});const l={apiKey:o,authDomain:a,clientPlatform:n,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:qa(n)},c=new nh(s,i,r,l);return uh(c,t),c},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,t,s)=>{e.getProvider("auth-internal").initialize()})),Lt(new Ot("auth-internal",e=>{const t=Ze(e.getProvider("auth").getImmediate());return(s=>new Mf(s))(t)},"PRIVATE").setInstantiationMode("EXPLICIT")),at(_o,vo,Uf(n)),at(_o,vo,"esm2020")}/**
 * @license
 * Copyright 2026 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Bf(){var n;return((n=document.getElementsByTagName("head"))==null?void 0:n[0])??document}function $f(n){return new Promise((e,t)=>{const s=document.createElement("script");try{Pu(s,n)}catch(i){t(i);return}s.onload=e,s.onerror=i=>{const r=ve("internal-error");r.customData=i,t(r)},s.type="text/javascript",s.charset="UTF-8",Bf().appendChild(s)})}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Hf=5*60,Vf=Ea("authIdTokenMaxAge")||Hf;let yo=null;const Wf=n=>async e=>{const t=e&&await e.getIdTokenResult(),s=t&&(new Date().getTime()-Date.parse(t.issuedAtTime))/1e3;if(s&&s>Vf)return;const i=t==null?void 0:t.token;yo!==i&&(yo=i,await fetch(n,{method:i?"POST":"DELETE",headers:i?{Authorization:`Bearer ${i}`}:{}}))};function zf(n=Di()){const e=Li(n,"auth");if(e.isInitialized())return e.getImmediate();const t=dh(n,{popupRedirectResolver:Df,persistence:[jh,tl,sl]}),s=Ea("authTokenSyncURL");if(s&&typeof isSecureContext=="boolean"&&isSecureContext){const r=new URL(s,location.origin);if(location.origin===r.origin){const o=Wf(r.toString());Rh(t,o,()=>o(t.currentUser)),Ah(t,a=>o(a))}}const i=sd("auth");return i&&hh(t,`http://${i}`),t}sh({loadJS:$f,gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});Ff("Browser");const ml={apiKey:void 0,authDomain:void 0,projectId:void 0,appId:void 0},gl=Object.values(ml).every(n=>typeof n=="string"&&n.trim()),os=gl?_u().length?Di():Ta(ml):null,me=os?zf(os):null;let bo;function Kt(){if(!me)throw new Error("Firebase is not configured. Set the VITE_FIREBASE_* values for the updater portal, then rebuild it.");return bo||(bo=kh(me,tl)),bo.then(()=>me)}function qs(n){return n?{uid:n.uid,email:n.email||"",displayName:n.displayName||"",photoURL:n.photoURL||""}:null}function Ks(n){const e={"auth/invalid-credential":"The email or password is incorrect.","auth/user-not-found":"No Firebase account exists for this email.","auth/wrong-password":"The email or password is incorrect.","auth/too-many-requests":"Firebase temporarily blocked sign-in attempts. Try again later.","auth/popup-closed-by-user":"Google sign-in was canceled."};return new Error(e[n==null?void 0:n.code]||(n==null?void 0:n.message)||"Firebase sign-in failed.")}const Se={isConfigured:gl,onAuthStateChanged(n){return me?Ph(me,e=>n(qs(e))):(queueMicrotask(()=>n(null)),()=>{})},async signIn(n,e){const t=await Kt();try{const s=await Th(t,n.trim(),e);return qs(s.user)}catch(s){throw Ks(s)}},async signInWithGoogle(){const n=await Kt(),e=new Ie;e.setCustomParameters({prompt:"select_account"});try{await tf(n,e)}catch(t){throw Ks(t)}},async completeRedirectSignIn(){if(!me)return null;const n=await Kt();try{const e=await sf(n);return qs(e==null?void 0:e.user)}catch(e){throw Ks(e)}},async getIdToken(){const n=await Kt();if(!n.currentUser)throw new Error("Sign in to continue.");return n.currentUser.getIdToken()},async getCurrentUserId(){const n=await Kt();if(!n.currentUser)throw new Error("Sign in to continue.");return n.currentUser.uid},async signOut(){me!=null&&me.currentUser&&await Nh(me)}},jf=()=>{};var wo={};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const _l={NODE_ADMIN:!1,SDK_VERSION:"${JSCORE_VERSION}"};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const g=function(n,e){if(!n)throw Wt(e)},Wt=function(n){return new Error("Firebase Database ("+_l.SDK_VERSION+") INTERNAL ASSERT FAILED: "+n)};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const vl=function(n){const e=[];let t=0;for(let s=0;s<n.length;s++){let i=n.charCodeAt(s);i<128?e[t++]=i:i<2048?(e[t++]=i>>6|192,e[t++]=i&63|128):(i&64512)===55296&&s+1<n.length&&(n.charCodeAt(s+1)&64512)===56320?(i=65536+((i&1023)<<10)+(n.charCodeAt(++s)&1023),e[t++]=i>>18|240,e[t++]=i>>12&63|128,e[t++]=i>>6&63|128,e[t++]=i&63|128):(e[t++]=i>>12|224,e[t++]=i>>6&63|128,e[t++]=i&63|128)}return e},Gf=function(n){const e=[];let t=0,s=0;for(;t<n.length;){const i=n[t++];if(i<128)e[s++]=String.fromCharCode(i);else if(i>191&&i<224){const r=n[t++];e[s++]=String.fromCharCode((i&31)<<6|r&63)}else if(i>239&&i<365){const r=n[t++],o=n[t++],a=n[t++],l=((i&7)<<18|(r&63)<<12|(o&63)<<6|a&63)-65536;e[s++]=String.fromCharCode(55296+(l>>10)),e[s++]=String.fromCharCode(56320+(l&1023))}else{const r=n[t++],o=n[t++];e[s++]=String.fromCharCode((i&15)<<12|(r&63)<<6|o&63)}}return e.join("")},ji={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(n,e){if(!Array.isArray(n))throw Error("encodeByteArray takes an array as a parameter");this.init_();const t=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,s=[];for(let i=0;i<n.length;i+=3){const r=n[i],o=i+1<n.length,a=o?n[i+1]:0,l=i+2<n.length,c=l?n[i+2]:0,u=r>>2,d=(r&3)<<4|a>>4;let h=(a&15)<<2|c>>6,f=c&63;l||(f=64,o||(h=64)),s.push(t[u],t[d],t[h],t[f])}return s.join("")},encodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(n):this.encodeByteArray(vl(n),e)},decodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(n):Gf(this.decodeStringToByteArray(n,e))},decodeStringToByteArray(n,e){this.init_();const t=e?this.charToByteMapWebSafe_:this.charToByteMap_,s=[];for(let i=0;i<n.length;){const r=t[n.charAt(i++)],a=i<n.length?t[n.charAt(i)]:0;++i;const c=i<n.length?t[n.charAt(i)]:64;++i;const d=i<n.length?t[n.charAt(i)]:64;if(++i,r==null||a==null||c==null||d==null)throw new qf;const h=r<<2|a>>4;if(s.push(h),c!==64){const f=a<<4&240|c>>2;if(s.push(f),d!==64){const m=c<<6&192|d;s.push(m)}}}return s},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let n=0;n<this.ENCODED_VALS.length;n++)this.byteToCharMap_[n]=this.ENCODED_VALS.charAt(n),this.charToByteMap_[this.byteToCharMap_[n]]=n,this.byteToCharMapWebSafe_[n]=this.ENCODED_VALS_WEBSAFE.charAt(n),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[n]]=n,n>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(n)]=n,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(n)]=n)}}};class qf extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const yl=function(n){const e=vl(n);return ji.encodeByteArray(e,!0)},Eo=function(n){return yl(n).replace(/\./g,"")},pi=function(n){try{return ji.decodeString(n,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Kf(n){return bl(void 0,n)}function bl(n,e){if(!(e instanceof Object))return e;switch(e.constructor){case Date:const t=e;return new Date(t.getTime());case Object:n===void 0&&(n={});break;case Array:n=[];break;default:return e}for(const t in e)!e.hasOwnProperty(t)||!Yf(t)||(n[t]=bl(n[t],e[t]));return n}function Yf(n){return n!=="__proto__"}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Jf(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Qf=()=>Jf().__FIREBASE_DEFAULTS__,Xf=()=>{if(typeof process>"u"||typeof wo>"u")return;const n=wo.__FIREBASE_DEFAULTS__;if(n)return JSON.parse(n)},Zf=/^(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)*localhost|127\.0\.0\.1|\[::1\]|::1)$/i,ep=/^(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)*localhost|127\.0\.0\.1|\[::1\]):(\d{1,5})$/i,Co=new Set;function Ys(n){Co.has(n)||(Co.add(n),console.warn(`[@firebase/util] ${n}`))}function tp(n){if(typeof n!="string")return!1;const e=ep.exec(n);if(!e)return!1;const t=Number(e[1]);return t>=1&&t<=65535}function np(n){var t;if(!n||typeof n!="object"||Array.isArray(n))return;const e=n;if("forceEnvironment"in e&&(Ys("Ignoring `forceEnvironment` in the __FIREBASE_DEFAULTS__ cookie."),delete e.forceEnvironment),"emulatorHosts"in e){const s=typeof location<"u"&&location?location.hostname:(t=document.location)==null?void 0:t.hostname;if(!s||!Zf.test(s))Ys(`Ignoring \`emulatorHosts\` in the __FIREBASE_DEFAULTS__ cookie because '${s||"unknown"}' is not a loopback address, so the SDK will connect to production services. Call connect*Emulator() to use the emulators here.`),delete e.emulatorHosts;else if(!e.emulatorHosts||typeof e.emulatorHosts!="object"||Array.isArray(e.emulatorHosts))delete e.emulatorHosts;else{for(const i of Object.keys(e.emulatorHosts)){const r=e.emulatorHosts[i];tp(r)||(Ys(`Ignoring \`emulatorHosts.${i}\` in the __FIREBASE_DEFAULTS__ cookie because '${String(r)}' is not a loopback host, so '${i}' will connect to production. Call connect*Emulator() to use an emulator on another host.`),delete e.emulatorHosts[i])}Object.keys(e.emulatorHosts).length===0&&delete e.emulatorHosts}}return Object.keys(e).length>0?e:void 0}const sp=()=>{if(typeof document>"u")return;let n;try{n=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=n&&pi(n[1]);return e?np(JSON.parse(e)):void 0},ip=()=>{try{return jf()||Qf()||Xf()||sp()}catch(n){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${n}`);return}},rp=n=>{var e,t;return(t=(e=ip())==null?void 0:e.emulatorHosts)==null?void 0:t[n]},op=n=>{const e=rp(n);if(!e)return;const t=e.lastIndexOf(":");if(t<=0||t+1===e.length)throw new Error(`Invalid host ${e} with no separate hostname and port!`);const s=parseInt(e.substring(t+1),10);return e[0]==="["?[e.substring(1,t-1),s]:[e.substring(0,t),s]};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Gi{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,t)=>{this.resolve=e,this.reject=t})}wrapCallback(e){return(t,s)=>{t?this.reject(t):this.resolve(s),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(t):e(t,s))}}}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ap(n,e){if(n.uid)throw new Error('The "uid" field is no longer supported by mockUserToken. Please use "sub" instead for Firebase Auth User ID.');const t={alg:"none",type:"JWT"},s=e||"demo-project",i=n.iat||0,r=n.sub||n.user_id;if(!r)throw new Error("mockUserToken must contain 'sub' or 'user_id' field!");const o={iss:`https://securetoken.google.com/${s}`,aud:s,iat:i,exp:i+3600,auth_time:i,sub:r,user_id:r,firebase:{sign_in_provider:"custom",identities:{}},...n};return[Eo(JSON.stringify(t)),Eo(JSON.stringify(o)),""].join(".")}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function lp(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function wl(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(lp())}function cp(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function dp(){return _l.NODE_ADMIN===!0}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function gn(n){return JSON.parse(n)}function V(n){return JSON.stringify(n)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const El=function(n){let e={},t={},s={},i="";try{const r=n.split(".");e=gn(pi(r[0])||""),t=gn(pi(r[1])||""),i=r[2],s=t.d||{},delete t.d}catch{}return{header:e,claims:t,data:s,signature:i}},up=function(n){const e=El(n),t=e.claims;return!!t&&typeof t=="object"&&t.hasOwnProperty("iat")},hp=function(n){const e=El(n).claims;return typeof e=="object"&&e.admin===!0};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ce(n,e){return Object.prototype.hasOwnProperty.call(n,e)}function Mt(n,e){if(Object.prototype.hasOwnProperty.call(n,e))return n[e]}function So(n){for(const e in n)if(Object.prototype.hasOwnProperty.call(n,e))return!1;return!0}function as(n,e,t){const s={};for(const i in n)Object.prototype.hasOwnProperty.call(n,i)&&(s[i]=e.call(t,n[i],i,n));return s}function Cl(n,e){if(n===e)return!0;const t=Object.keys(n),s=Object.keys(e);for(const i of t){if(!s.includes(i))return!1;const r=n[i],o=e[i];if(Io(r)&&Io(o)){if(!Cl(r,o))return!1}else if(r!==o)return!1}for(const i of s)if(!t.includes(i))return!1;return!0}function Io(n){return n!==null&&typeof n=="object"}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function fp(n){const e=[];for(const[t,s]of Object.entries(n))Array.isArray(s)?s.forEach(i=>{e.push(encodeURIComponent(t)+"="+encodeURIComponent(i))}):e.push(encodeURIComponent(t)+"="+encodeURIComponent(s));return e.length?"&"+e.join("&"):""}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class pp{constructor(){this.chain_=[],this.buf_=[],this.W_=[],this.pad_=[],this.inbuf_=0,this.total_=0,this.blockSize=512/8,this.pad_[0]=128;for(let e=1;e<this.blockSize;++e)this.pad_[e]=0;this.reset()}reset(){this.chain_[0]=1732584193,this.chain_[1]=4023233417,this.chain_[2]=2562383102,this.chain_[3]=271733878,this.chain_[4]=3285377520,this.inbuf_=0,this.total_=0}compress_(e,t){t||(t=0);const s=this.W_;if(typeof e=="string")for(let d=0;d<16;d++)s[d]=e.charCodeAt(t)<<24|e.charCodeAt(t+1)<<16|e.charCodeAt(t+2)<<8|e.charCodeAt(t+3),t+=4;else for(let d=0;d<16;d++)s[d]=e[t]<<24|e[t+1]<<16|e[t+2]<<8|e[t+3],t+=4;for(let d=16;d<80;d++){const h=s[d-3]^s[d-8]^s[d-14]^s[d-16];s[d]=(h<<1|h>>>31)&4294967295}let i=this.chain_[0],r=this.chain_[1],o=this.chain_[2],a=this.chain_[3],l=this.chain_[4],c,u;for(let d=0;d<80;d++){d<40?d<20?(c=a^r&(o^a),u=1518500249):(c=r^o^a,u=1859775393):d<60?(c=r&o|a&(r|o),u=2400959708):(c=r^o^a,u=3395469782);const h=(i<<5|i>>>27)+c+l+u+s[d]&4294967295;l=a,a=o,o=(r<<30|r>>>2)&4294967295,r=i,i=h}this.chain_[0]=this.chain_[0]+i&4294967295,this.chain_[1]=this.chain_[1]+r&4294967295,this.chain_[2]=this.chain_[2]+o&4294967295,this.chain_[3]=this.chain_[3]+a&4294967295,this.chain_[4]=this.chain_[4]+l&4294967295}update(e,t){if(e==null)return;t===void 0&&(t=e.length);const s=t-this.blockSize;let i=0;const r=this.buf_;let o=this.inbuf_;for(;i<t;){if(o===0)for(;i<=s;)this.compress_(e,i),i+=this.blockSize;if(typeof e=="string"){for(;i<t;)if(r[o]=e.charCodeAt(i),++o,++i,o===this.blockSize){this.compress_(r),o=0;break}}else for(;i<t;)if(r[o]=e[i],++o,++i,o===this.blockSize){this.compress_(r),o=0;break}}this.inbuf_=o,this.total_+=t}digest(){const e=[];let t=this.total_*8;this.inbuf_<56?this.update(this.pad_,56-this.inbuf_):this.update(this.pad_,this.blockSize-(this.inbuf_-56));for(let i=this.blockSize-1;i>=56;i--)this.buf_[i]=t&255,t/=256;this.compress_(this.buf_);let s=0;for(let i=0;i<5;i++)for(let r=24;r>=0;r-=8)e[s]=this.chain_[i]>>r&255,++s;return e}}function qi(n,e){return`${n} failed: ${e} argument `}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const mp=function(n){const e=[];let t=0;for(let s=0;s<n.length;s++){let i=n.charCodeAt(s);if(i>=55296&&i<=56319){const r=i-55296;s++,g(s<n.length,"Surrogate pair missing trail surrogate.");const o=n.charCodeAt(s)-56320;i=65536+(r<<10)+o}i<128?e[t++]=i:i<2048?(e[t++]=i>>6|192,e[t++]=i&63|128):i<65536?(e[t++]=i>>12|224,e[t++]=i>>6&63|128,e[t++]=i&63|128):(e[t++]=i>>18|240,e[t++]=i>>12&63|128,e[t++]=i>>6&63|128,e[t++]=i&63|128)}return e},ks=function(n){let e=0;for(let t=0;t<n.length;t++){const s=n.charCodeAt(t);s<128?e++:s<2048?e+=2:s>=55296&&s<=56319?(e+=4,t++):e+=3}return e};/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function On(n){return n&&n._delegate?n._delegate:n}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Sl(n){try{return(n.startsWith("http://")||n.startsWith("https://")?new URL(n).hostname:n).endsWith(".cloudworkstations.dev")}catch{return!1}}async function gp(n){return(await fetch(n,{credentials:"include"})).ok}class _p{constructor(e,t,s){this.name=e,this.instanceFactory=t,this.type=s,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var To;(function(n){n.LAZY="LAZY",n.EAGER="EAGER",n.EXPLICIT="EXPLICIT"})(To||(To={}));var ko;(function(n){n.PUBLIC="PUBLIC",n.PRIVATE="PRIVATE",n.VERSION="VERSION"})(ko||(ko={}));var Ao={};const Ro="@firebase/database",Po="1.1.8";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Il="";function vp(n){Il=n}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class yp{constructor(e){this.domStorage_=e,this.prefix_="firebase:"}set(e,t){t==null?this.domStorage_.removeItem(this.prefixedName_(e)):this.domStorage_.setItem(this.prefixedName_(e),V(t))}get(e){const t=this.domStorage_.getItem(this.prefixedName_(e));return t==null?null:gn(t)}remove(e){this.domStorage_.removeItem(this.prefixedName_(e))}prefixedName_(e){return this.prefix_+e}toString(){return this.domStorage_.toString()}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class bp{constructor(){this.cache_={},this.isInMemoryStorage=!0}set(e,t){t==null?delete this.cache_[e]:this.cache_[e]=t}get(e){return Ce(this.cache_,e)?this.cache_[e]:null}remove(e){delete this.cache_[e]}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Tl=function(n){try{if(typeof window<"u"&&typeof window[n]<"u"){const e=window[n];return e.setItem("firebase:sentinel","cache"),e.removeItem("firebase:sentinel"),new yp(e)}}catch{}return new bp},rt=Tl("localStorage"),wp=Tl("sessionStorage");/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Rt=new xi("@firebase/database"),Ep=function(){let n=1;return function(){return n++}}(),kl=function(n){const e=mp(n),t=new pp;t.update(e);const s=t.digest();return ji.encodeByteArray(s)},Ln=function(...n){let e="";for(let t=0;t<n.length;t++){const s=n[t];Array.isArray(s)||s&&typeof s=="object"&&typeof s.length=="number"?e+=Ln.apply(null,s):typeof s=="object"?e+=V(s):e+=s,e+=" "}return e};let rn=null,No=!0;const Cp=function(n,e){g(!0,"Can't turn on custom loggers persistently."),Rt.logLevel=x.VERBOSE,rn=Rt.log.bind(Rt)},G=function(...n){if(No===!0&&(No=!1,rn===null&&wp.get("logging_enabled")===!0&&Cp()),rn){const e=Ln.apply(null,n);rn(e)}},Dn=function(n){return function(...e){G(n,...e)}},mi=function(...n){const e="FIREBASE INTERNAL ERROR: "+Ln(...n);Rt.error(e)},Oe=function(...n){const e=`FIREBASE FATAL ERROR: ${Ln(...n)}`;throw Rt.error(e),new Error(e)},Z=function(...n){const e="FIREBASE WARNING: "+Ln(...n);Rt.warn(e)},Sp=function(){typeof window<"u"&&window.location&&window.location.protocol&&window.location.protocol.indexOf("https:")!==-1&&Z("Insecure Firebase access from a secure page. Please use https in calls to new Firebase().")},Ki=function(n){return typeof n=="number"&&(n!==n||n===Number.POSITIVE_INFINITY||n===Number.NEGATIVE_INFINITY)},Ip=function(n){if(document.readyState==="complete")n();else{let e=!1;const t=function(){if(!document.body){setTimeout(t,Math.floor(10));return}e||(e=!0,n())};document.addEventListener?(document.addEventListener("DOMContentLoaded",t,!1),window.addEventListener("load",t,!1)):document.attachEvent&&(document.attachEvent("onreadystatechange",()=>{document.readyState==="complete"&&t()}),window.attachEvent("onload",t))}},Ut="[MIN_NAME]",ut="[MAX_NAME]",gt=function(n,e){if(n===e)return 0;if(n===Ut||e===ut)return-1;if(e===Ut||n===ut)return 1;{const t=xo(n),s=xo(e);return t!==null?s!==null?t-s===0?n.length-e.length:t-s:-1:s!==null?1:n<e?-1:1}},Tp=function(n,e){return n===e?0:n<e?-1:1},Yt=function(n,e){if(e&&n in e)return e[n];throw new Error("Missing required key ("+n+") in object: "+V(e))},Yi=function(n){if(typeof n!="object"||n===null)return V(n);const e=[];for(const s in n)e.push(s);e.sort();let t="{";for(let s=0;s<e.length;s++)s!==0&&(t+=","),t+=V(e[s]),t+=":",t+=Yi(n[e[s]]);return t+="}",t},Al=function(n,e){const t=n.length;if(t<=e)return[n];const s=[];for(let i=0;i<t;i+=e)i+e>t?s.push(n.substring(i,t)):s.push(n.substring(i,i+e));return s};function q(n,e){for(const t in n)n.hasOwnProperty(t)&&e(t,n[t])}const Rl=function(n){g(!Ki(n),"Invalid JSON number");const e=11,t=52,s=(1<<e-1)-1;let i,r,o,a,l;n===0?(r=0,o=0,i=1/n===-1/0?1:0):(i=n<0,n=Math.abs(n),n>=Math.pow(2,1-s)?(a=Math.min(Math.floor(Math.log(n)/Math.LN2),s),r=a+s,o=Math.round(n*Math.pow(2,t-a)-Math.pow(2,t))):(r=0,o=Math.round(n/Math.pow(2,1-s-t))));const c=[];for(l=t;l;l-=1)c.push(o%2?1:0),o=Math.floor(o/2);for(l=e;l;l-=1)c.push(r%2?1:0),r=Math.floor(r/2);c.push(i?1:0),c.reverse();const u=c.join("");let d="";for(l=0;l<64;l+=8){let h=parseInt(u.substr(l,8),2).toString(16);h.length===1&&(h="0"+h),d=d+h}return d.toLowerCase()},kp=function(){return!!(typeof window=="object"&&window.chrome&&window.chrome.extension&&!/^chrome/.test(window.location.href))},Ap=function(){return typeof Windows=="object"&&typeof Windows.UI=="object"},Rp=new RegExp("^-?(0*)\\d{1,10}$"),Pp=-2147483648,Np=2147483647,xo=function(n){if(Rp.test(n)){const e=Number(n);if(e>=Pp&&e<=Np)return e}return null},zt=function(n){try{n()}catch(e){setTimeout(()=>{const t=e.stack||"";throw Z("Exception was thrown by user callback.",t),e},Math.floor(0))}},xp=function(){return(typeof window=="object"&&window.navigator&&window.navigator.userAgent||"").search(/googlebot|google webmaster tools|bingbot|yahoo! slurp|baiduspider|yandexbot|duckduckbot/i)>=0},on=function(n,e){const t=setTimeout(n,e);return typeof t=="number"&&typeof Deno<"u"&&Deno.unrefTimer?Deno.unrefTimer(t):typeof t=="object"&&t.unref&&t.unref(),t};/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Op{constructor(e,t){this.appCheckProvider=t,this.appName=e.name,ie(e)&&e.settings.appCheckToken&&(this.serverAppAppCheckToken=e.settings.appCheckToken),this.appCheck=t==null?void 0:t.getImmediate({optional:!0}),this.appCheck||t==null||t.get().then(s=>this.appCheck=s)}getToken(e){if(this.serverAppAppCheckToken){if(e)throw new Error("Attempted reuse of `FirebaseServerApp.appCheckToken` after previous usage failed.");return Promise.resolve({token:this.serverAppAppCheckToken})}return this.appCheck?this.appCheck.getToken(e):new Promise((t,s)=>{setTimeout(()=>{this.appCheck?this.getToken(e).then(t,s):t(null)},0)})}addTokenChangeListener(e){var t;(t=this.appCheckProvider)==null||t.get().then(s=>s.addTokenListener(e))}notifyForInvalidToken(){Z(`Provided AppCheck credentials for the app named "${this.appName}" are invalid. This usually indicates your app was not initialized correctly.`)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Lp{constructor(e,t,s){this.appName_=e,this.firebaseOptions_=t,this.authProvider_=s,this.auth_=null,this.auth_=s.getImmediate({optional:!0}),this.auth_||s.onInit(i=>this.auth_=i)}getToken(e){return this.auth_?this.auth_.getToken(e).catch(t=>t&&t.code==="auth/token-not-initialized"?(G("Got auth/token-not-initialized error.  Treating as null token."),null):Promise.reject(t)):new Promise((t,s)=>{setTimeout(()=>{this.auth_?this.getToken(e).then(t,s):t(null)},0)})}addTokenChangeListener(e){this.auth_?this.auth_.addAuthTokenListener(e):this.authProvider_.get().then(t=>t.addAuthTokenListener(e))}removeTokenChangeListener(e){this.authProvider_.get().then(t=>t.removeAuthTokenListener(e))}notifyForInvalidToken(){let e='Provided authentication credentials for the app named "'+this.appName_+'" are invalid. This usually indicates your app was not initialized correctly. ';"credential"in this.firebaseOptions_?e+='Make sure the "credential" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':"serviceAccount"in this.firebaseOptions_?e+='Make sure the "serviceAccount" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':e+='Make sure the "apiKey" and "databaseURL" properties provided to initializeApp() match the values provided for your app at https://console.firebase.google.com/.',Z(e)}}class Xn{constructor(e){this.accessToken=e}getToken(e){return Promise.resolve({accessToken:this.accessToken})}addTokenChangeListener(e){e(this.accessToken)}removeTokenChangeListener(e){}notifyForInvalidToken(){}}Xn.OWNER="owner";/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Ji="5",Pl="v",Nl="s",xl="r",Ol="f",Ll=/(console\.firebase|firebase-console-\w+\.corp|firebase\.corp)\.google\.com/,Dl="ls",Ml="p",gi="ac",Ul="websocket",Fl="long_polling";/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Bl{constructor(e,t,s,i,r=!1,o="",a=!1,l=!1,c=null){this.secure=t,this.namespace=s,this.webSocketOnly=i,this.nodeAdmin=r,this.persistenceKey=o,this.includeNamespaceInQueryParams=a,this.isUsingEmulator=l,this.emulatorOptions=c,this._host=e.toLowerCase(),this._domain=this._host.substr(this._host.indexOf(".")+1),this.internalHost=rt.get("host:"+e)||this._host}isCacheableHost(){return this.internalHost.substr(0,2)==="s-"}isCustomHost(){return this._domain!=="firebaseio.com"&&this._domain!=="firebaseio-demo.com"}get host(){return this._host}set host(e){e!==this.internalHost&&(this.internalHost=e,this.isCacheableHost()&&rt.set("host:"+this._host,this.internalHost))}toString(){let e=this.toURLString();return this.persistenceKey&&(e+="<"+this.persistenceKey+">"),e}toURLString(){const e=this.secure?"https://":"http://",t=this.includeNamespaceInQueryParams?`?ns=${this.namespace}`:"";return`${e}${this.host}/${t}`}}function Dp(n){return n.host!==n.internalHost||n.isCustomHost()||n.includeNamespaceInQueryParams}function $l(n,e,t){g(typeof e=="string","typeof type must == string"),g(typeof t=="object","typeof params must == object");let s;if(e===Ul)s=(n.secure?"wss://":"ws://")+n.internalHost+"/.ws?";else if(e===Fl)s=(n.secure?"https://":"http://")+n.internalHost+"/.lp?";else throw new Error("Unknown connection type: "+e);Dp(n)&&(t.ns=n.namespace);const i=[];return q(t,(r,o)=>{i.push(r+"="+o)}),s+i.join("&")}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Mp{constructor(){this.counters_={}}incrementCounter(e,t=1){Ce(this.counters_,e)||(this.counters_[e]=0),this.counters_[e]+=t}get(){return Kf(this.counters_)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Js={},Qs={};function Qi(n){const e=n.toString();return Js[e]||(Js[e]=new Mp),Js[e]}function Up(n,e){const t=n.toString();return Qs[t]||(Qs[t]=e()),Qs[t]}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Fp{constructor(e){this.onMessage_=e,this.pendingResponses=[],this.currentResponseNum=0,this.closeAfterResponse=-1,this.onClose=null}closeAfter(e,t){this.closeAfterResponse=e,this.onClose=t,this.closeAfterResponse<this.currentResponseNum&&(this.onClose(),this.onClose=null)}handleResponse(e,t){for(this.pendingResponses[e]=t;this.pendingResponses[this.currentResponseNum];){const s=this.pendingResponses[this.currentResponseNum];delete this.pendingResponses[this.currentResponseNum];for(let i=0;i<s.length;++i)s[i]&&zt(()=>{this.onMessage_(s[i])});if(this.currentResponseNum===this.closeAfterResponse){this.onClose&&(this.onClose(),this.onClose=null);break}this.currentResponseNum++}}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Oo="start",Bp="close",$p="pLPCommand",Hp="pRTLPCB",Hl="id",Vl="pw",Wl="ser",Vp="cb",Wp="seg",zp="ts",jp="d",Gp="dframe",zl=1870,jl=30,qp=zl-jl,Kp=25e3,Yp=3e4;class It{constructor(e,t,s,i,r,o,a){this.connId=e,this.repoInfo=t,this.applicationId=s,this.appCheckToken=i,this.authToken=r,this.transportSessionId=o,this.lastSessionId=a,this.bytesSent=0,this.bytesReceived=0,this.everConnected_=!1,this.log_=Dn(e),this.stats_=Qi(t),this.urlFn=l=>(this.appCheckToken&&(l[gi]=this.appCheckToken),$l(t,Fl,l))}open(e,t){this.curSegmentNum=0,this.onDisconnect_=t,this.myPacketOrderer=new Fp(e),this.isClosed_=!1,this.connectTimeoutTimer_=setTimeout(()=>{this.log_("Timed out trying to connect."),this.onClosed_(),this.connectTimeoutTimer_=null},Math.floor(Yp)),Ip(()=>{if(this.isClosed_)return;this.scriptTagHolder=new Xi((...r)=>{const[o,a,l,c,u]=r;if(this.incrementIncomingBytes_(r),!!this.scriptTagHolder)if(this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null),this.everConnected_=!0,o===Oo)this.id=a,this.password=l;else if(o===Bp)a?(this.scriptTagHolder.sendNewPolls=!1,this.myPacketOrderer.closeAfter(a,()=>{this.onClosed_()})):this.onClosed_();else throw new Error("Unrecognized command received: "+o)},(...r)=>{const[o,a]=r;this.incrementIncomingBytes_(r),this.myPacketOrderer.handleResponse(o,a)},()=>{this.onClosed_()},this.urlFn);const s={};s[Oo]="t",s[Wl]=Math.floor(Math.random()*1e8),this.scriptTagHolder.uniqueCallbackIdentifier&&(s[Vp]=this.scriptTagHolder.uniqueCallbackIdentifier),s[Pl]=Ji,this.transportSessionId&&(s[Nl]=this.transportSessionId),this.lastSessionId&&(s[Dl]=this.lastSessionId),this.applicationId&&(s[Ml]=this.applicationId),this.appCheckToken&&(s[gi]=this.appCheckToken),typeof location<"u"&&location.hostname&&Ll.test(location.hostname)&&(s[xl]=Ol);const i=this.urlFn(s);this.log_("Connecting via long-poll to "+i),this.scriptTagHolder.addTag(i,()=>{})})}start(){this.scriptTagHolder.startLongPoll(this.id,this.password),this.addDisconnectPingFrame(this.id,this.password)}static forceAllow(){It.forceAllow_=!0}static forceDisallow(){It.forceDisallow_=!0}static isAvailable(){return It.forceAllow_?!0:!It.forceDisallow_&&typeof document<"u"&&document.createElement!=null&&!kp()&&!Ap()}markConnectionHealthy(){}shutdown_(){this.isClosed_=!0,this.scriptTagHolder&&(this.scriptTagHolder.close(),this.scriptTagHolder=null),this.myDisconnFrame&&(document.body.removeChild(this.myDisconnFrame),this.myDisconnFrame=null),this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null)}onClosed_(){this.isClosed_||(this.log_("Longpoll is closing itself"),this.shutdown_(),this.onDisconnect_&&(this.onDisconnect_(this.everConnected_),this.onDisconnect_=null))}close(){this.isClosed_||(this.log_("Longpoll is being closed."),this.shutdown_())}send(e){const t=V(e);this.bytesSent+=t.length,this.stats_.incrementCounter("bytes_sent",t.length);const s=yl(t),i=Al(s,qp);for(let r=0;r<i.length;r++)this.scriptTagHolder.enqueueSegment(this.curSegmentNum,i.length,i[r]),this.curSegmentNum++}addDisconnectPingFrame(e,t){this.myDisconnFrame=document.createElement("iframe");const s={};s[Gp]="t",s[Hl]=e,s[Vl]=t,this.myDisconnFrame.src=this.urlFn(s),this.myDisconnFrame.style.display="none",document.body.appendChild(this.myDisconnFrame)}incrementIncomingBytes_(e){const t=V(e).length;this.bytesReceived+=t,this.stats_.incrementCounter("bytes_received",t)}}class Xi{constructor(e,t,s,i){this.onDisconnect=s,this.urlFn=i,this.outstandingRequests=new Set,this.pendingSegs=[],this.currentSerial=Math.floor(Math.random()*1e8),this.sendNewPolls=!0;{this.uniqueCallbackIdentifier=Ep(),window[$p+this.uniqueCallbackIdentifier]=e,window[Hp+this.uniqueCallbackIdentifier]=t,this.myIFrame=Xi.createIFrame_();let r="";this.myIFrame.src&&this.myIFrame.src.substr(0,11)==="javascript:"&&(r='<script>document.domain="'+document.domain+'";<\/script>');const o="<html><body>"+r+"</body></html>";try{this.myIFrame.doc.open(),this.myIFrame.doc.write(o),this.myIFrame.doc.close()}catch(a){G("frame writing exception"),a.stack&&G(a.stack),G(a)}}}static createIFrame_(){const e=document.createElement("iframe");if(e.style.display="none",document.body){document.body.appendChild(e);try{e.contentWindow.document||G("No IE domain setting required")}catch{const s=document.domain;e.src="javascript:void((function(){document.open();document.domain='"+s+"';document.close();})())"}}else throw"Document body has not initialized. Wait to initialize Firebase until after the document is ready.";return e.contentDocument?e.doc=e.contentDocument:e.contentWindow?e.doc=e.contentWindow.document:e.document&&(e.doc=e.document),e}close(){this.alive=!1,this.myIFrame&&(this.myIFrame.doc.body.textContent="",setTimeout(()=>{this.myIFrame!==null&&(document.body.removeChild(this.myIFrame),this.myIFrame=null)},Math.floor(0)));const e=this.onDisconnect;e&&(this.onDisconnect=null,e())}startLongPoll(e,t){for(this.myID=e,this.myPW=t,this.alive=!0;this.newRequest_(););}newRequest_(){if(this.alive&&this.sendNewPolls&&this.outstandingRequests.size<(this.pendingSegs.length>0?2:1)){this.currentSerial++;const e={};e[Hl]=this.myID,e[Vl]=this.myPW,e[Wl]=this.currentSerial;let t=this.urlFn(e),s="",i=0;for(;this.pendingSegs.length>0&&this.pendingSegs[0].d.length+jl+s.length<=zl;){const o=this.pendingSegs.shift();s=s+"&"+Wp+i+"="+o.seg+"&"+zp+i+"="+o.ts+"&"+jp+i+"="+o.d,i++}return t=t+s,this.addLongPollTag_(t,this.currentSerial),!0}else return!1}enqueueSegment(e,t,s){this.pendingSegs.push({seg:e,ts:t,d:s}),this.alive&&this.newRequest_()}addLongPollTag_(e,t){this.outstandingRequests.add(t);const s=()=>{this.outstandingRequests.delete(t),this.newRequest_()},i=setTimeout(s,Math.floor(Kp)),r=()=>{clearTimeout(i),s()};this.addTag(e,r)}addTag(e,t){setTimeout(()=>{try{if(!this.sendNewPolls)return;const s=this.myIFrame.doc.createElement("script");s.type="text/javascript",s.async=!0,s.src=e,s.onload=s.onreadystatechange=function(){const i=s.readyState;(!i||i==="loaded"||i==="complete")&&(s.onload=s.onreadystatechange=null,s.parentNode&&s.parentNode.removeChild(s),t())},s.onerror=()=>{G("Long-poll script failed to load: "+e),this.sendNewPolls=!1,this.close()},this.myIFrame.doc.body.appendChild(s)}catch{}},Math.floor(1))}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Jp=16384,Qp=45e3;let ls=null;typeof MozWebSocket<"u"?ls=MozWebSocket:typeof WebSocket<"u"&&(ls=WebSocket);class de{constructor(e,t,s,i,r,o,a){this.connId=e,this.applicationId=s,this.appCheckToken=i,this.authToken=r,this.keepaliveTimer=null,this.frames=null,this.totalFrames=0,this.bytesSent=0,this.bytesReceived=0,this.log_=Dn(this.connId),this.stats_=Qi(t),this.connURL=de.connectionURL_(t,o,a,i,s),this.nodeAdmin=t.nodeAdmin}static connectionURL_(e,t,s,i,r){const o={};return o[Pl]=Ji,typeof location<"u"&&location.hostname&&Ll.test(location.hostname)&&(o[xl]=Ol),t&&(o[Nl]=t),s&&(o[Dl]=s),i&&(o[gi]=i),r&&(o[Ml]=r),$l(e,Ul,o)}open(e,t){this.onDisconnect=t,this.onMessage=e,this.log_("Websocket connecting to "+this.connURL),this.everConnected_=!1,rt.set("previous_websocket_failure",!0);try{let s;dp(),this.mySock=new ls(this.connURL,[],s)}catch(s){this.log_("Error instantiating WebSocket.");const i=s.message||s.data;i&&this.log_(i),this.onClosed_();return}this.mySock.onopen=()=>{this.log_("Websocket connected."),this.everConnected_=!0},this.mySock.onclose=()=>{this.log_("Websocket connection was disconnected."),this.mySock=null,this.onClosed_()},this.mySock.onmessage=s=>{this.handleIncomingFrame(s)},this.mySock.onerror=s=>{this.log_("WebSocket error.  Closing connection.");const i=s.message||s.data;i&&this.log_(i),this.onClosed_()}}start(){}static forceDisallow(){de.forceDisallow_=!0}static isAvailable(){let e=!1;if(typeof navigator<"u"&&navigator.userAgent){const t=/Android ([0-9]{0,}\.[0-9]{0,})/,s=navigator.userAgent.match(t);s&&s.length>1&&parseFloat(s[1])<4.4&&(e=!0)}return!e&&ls!==null&&!de.forceDisallow_}static previouslyFailed(){return rt.isInMemoryStorage||rt.get("previous_websocket_failure")===!0}markConnectionHealthy(){rt.remove("previous_websocket_failure")}appendFrame_(e){if(this.frames.push(e),this.frames.length===this.totalFrames){const t=this.frames.join("");this.frames=null;const s=gn(t);this.onMessage(s)}}handleNewFrameCount_(e){this.totalFrames=e,this.frames=[]}extractFrameCount_(e){if(g(this.frames===null,"We already have a frame buffer"),e.length<=6){const t=Number(e);if(!isNaN(t))return this.handleNewFrameCount_(t),null}return this.handleNewFrameCount_(1),e}handleIncomingFrame(e){if(this.mySock===null)return;const t=e.data;if(this.bytesReceived+=t.length,this.stats_.incrementCounter("bytes_received",t.length),this.resetKeepAlive(),this.frames!==null)this.appendFrame_(t);else{const s=this.extractFrameCount_(t);s!==null&&this.appendFrame_(s)}}send(e){this.resetKeepAlive();const t=V(e);this.bytesSent+=t.length,this.stats_.incrementCounter("bytes_sent",t.length);const s=Al(t,Jp);s.length>1&&this.sendString_(String(s.length));for(let i=0;i<s.length;i++)this.sendString_(s[i])}shutdown_(){this.isClosed_=!0,this.keepaliveTimer&&(clearInterval(this.keepaliveTimer),this.keepaliveTimer=null),this.mySock&&(this.mySock.close(),this.mySock=null)}onClosed_(){this.isClosed_||(this.log_("WebSocket is closing itself"),this.shutdown_(),this.onDisconnect&&(this.onDisconnect(this.everConnected_),this.onDisconnect=null))}close(){this.isClosed_||(this.log_("WebSocket is being closed"),this.shutdown_())}resetKeepAlive(){clearInterval(this.keepaliveTimer),this.keepaliveTimer=setInterval(()=>{this.mySock&&this.sendString_("0"),this.resetKeepAlive()},Math.floor(Qp))}sendString_(e){try{this.mySock.send(e)}catch(t){this.log_("Exception thrown from WebSocket.send():",t.message||t.data,"Closing connection."),setTimeout(this.onClosed_.bind(this),0)}}}de.responsesRequiredToBeHealthy=2;de.healthyTimeout=3e4;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class _n{static get ALL_TRANSPORTS(){return[It,de]}static get IS_TRANSPORT_INITIALIZED(){return this.globalTransportInitialized_}constructor(e){this.initTransports_(e)}initTransports_(e){const t=de&&de.isAvailable();let s=t&&!de.previouslyFailed();if(e.webSocketOnly&&(t||Z("wss:// URL used, but browser isn't known to support websockets.  Trying anyway."),s=!0),s)this.transports_=[de];else{const i=this.transports_=[];for(const r of _n.ALL_TRANSPORTS)r&&r.isAvailable()&&i.push(r);_n.globalTransportInitialized_=!0}}initialTransport(){if(this.transports_.length>0)return this.transports_[0];throw new Error("No transports available")}upgradeTransport(){return this.transports_.length>1?this.transports_[1]:null}}_n.globalTransportInitialized_=!1;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Xp=6e4,Zp=5e3,em=10*1024,tm=100*1024,Xs="t",Lo="d",nm="s",Do="r",sm="e",Mo="o",Uo="a",Fo="n",Bo="p",im="h";class rm{constructor(e,t,s,i,r,o,a,l,c,u){this.id=e,this.repoInfo_=t,this.applicationId_=s,this.appCheckToken_=i,this.authToken_=r,this.onMessage_=o,this.onReady_=a,this.onDisconnect_=l,this.onKill_=c,this.lastSessionId=u,this.connectionCount=0,this.pendingDataMessages=[],this.state_=0,this.log_=Dn("c:"+this.id+":"),this.transportManager_=new _n(t),this.log_("Connection created"),this.start_()}start_(){const e=this.transportManager_.initialTransport();this.conn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,null,this.lastSessionId),this.primaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;const t=this.connReceiver_(this.conn_),s=this.disconnReceiver_(this.conn_);this.tx_=this.conn_,this.rx_=this.conn_,this.secondaryConn_=null,this.isHealthy_=!1,setTimeout(()=>{this.conn_&&this.conn_.open(t,s)},Math.floor(0));const i=e.healthyTimeout||0;i>0&&(this.healthyTimeout_=on(()=>{this.healthyTimeout_=null,this.isHealthy_||(this.conn_&&this.conn_.bytesReceived>tm?(this.log_("Connection exceeded healthy timeout but has received "+this.conn_.bytesReceived+" bytes.  Marking connection healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()):this.conn_&&this.conn_.bytesSent>em?this.log_("Connection exceeded healthy timeout but has sent "+this.conn_.bytesSent+" bytes.  Leaving connection alive."):(this.log_("Closing unhealthy connection after timeout."),this.close()))},Math.floor(i)))}nextTransportId_(){return"c:"+this.id+":"+this.connectionCount++}disconnReceiver_(e){return t=>{e===this.conn_?this.onConnectionLost_(t):e===this.secondaryConn_?(this.log_("Secondary connection lost."),this.onSecondaryConnectionLost_()):this.log_("closing an old connection")}}connReceiver_(e){return t=>{this.state_!==2&&(e===this.rx_?this.onPrimaryMessageReceived_(t):e===this.secondaryConn_?this.onSecondaryMessageReceived_(t):this.log_("message on old connection"))}}sendRequest(e){const t={t:"d",d:e};this.sendData_(t)}tryCleanupConnection(){this.tx_===this.secondaryConn_&&this.rx_===this.secondaryConn_&&(this.log_("cleaning up and promoting a connection: "+this.secondaryConn_.connId),this.conn_=this.secondaryConn_,this.secondaryConn_=null)}onSecondaryControl_(e){if(Xs in e){const t=e[Xs];t===Uo?this.upgradeIfSecondaryHealthy_():t===Do?(this.log_("Got a reset on secondary, closing it"),this.secondaryConn_.close(),(this.tx_===this.secondaryConn_||this.rx_===this.secondaryConn_)&&this.close()):t===Mo&&(this.log_("got pong on secondary."),this.secondaryResponsesRequired_--,this.upgradeIfSecondaryHealthy_())}}onSecondaryMessageReceived_(e){const t=Yt("t",e),s=Yt("d",e);if(t==="c")this.onSecondaryControl_(s);else if(t==="d")this.pendingDataMessages.push(s);else throw new Error("Unknown protocol layer: "+t)}upgradeIfSecondaryHealthy_(){this.secondaryResponsesRequired_<=0?(this.log_("Secondary connection is healthy."),this.isHealthy_=!0,this.secondaryConn_.markConnectionHealthy(),this.proceedWithUpgrade_()):(this.log_("sending ping on secondary."),this.secondaryConn_.send({t:"c",d:{t:Bo,d:{}}}))}proceedWithUpgrade_(){this.secondaryConn_.start(),this.log_("sending client ack on secondary"),this.secondaryConn_.send({t:"c",d:{t:Uo,d:{}}}),this.log_("Ending transmission on primary"),this.conn_.send({t:"c",d:{t:Fo,d:{}}}),this.tx_=this.secondaryConn_,this.tryCleanupConnection()}onPrimaryMessageReceived_(e){const t=Yt("t",e),s=Yt("d",e);t==="c"?this.onControl_(s):t==="d"&&this.onDataMessage_(s)}onDataMessage_(e){this.onPrimaryResponse_(),this.onMessage_(e)}onPrimaryResponse_(){this.isHealthy_||(this.primaryResponsesRequired_--,this.primaryResponsesRequired_<=0&&(this.log_("Primary connection is healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()))}onControl_(e){const t=Yt(Xs,e);if(Lo in e){const s=e[Lo];if(t===im){const i={...s};this.repoInfo_.isUsingEmulator&&(i.h=this.repoInfo_.host),this.onHandshake_(i)}else if(t===Fo){this.log_("recvd end transmission on primary"),this.rx_=this.secondaryConn_;for(let i=0;i<this.pendingDataMessages.length;++i)this.onDataMessage_(this.pendingDataMessages[i]);this.pendingDataMessages=[],this.tryCleanupConnection()}else t===nm?this.onConnectionShutdown_(s):t===Do?this.onReset_(s):t===sm?mi("Server Error: "+s):t===Mo?(this.log_("got pong on primary."),this.onPrimaryResponse_(),this.sendPingOnPrimaryIfNecessary_()):mi("Unknown control packet command: "+t)}}onHandshake_(e){const t=e.ts,s=e.v,i=e.h;this.sessionId=e.s,this.repoInfo_.host=i,this.state_===0&&(this.conn_.start(),this.onConnectionEstablished_(this.conn_,t),Ji!==s&&Z("Protocol version mismatch detected"),this.tryStartUpgrade_())}tryStartUpgrade_(){const e=this.transportManager_.upgradeTransport();e&&this.startUpgrade_(e)}startUpgrade_(e){this.secondaryConn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,this.sessionId),this.secondaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;const t=this.connReceiver_(this.secondaryConn_),s=this.disconnReceiver_(this.secondaryConn_);this.secondaryConn_.open(t,s),on(()=>{this.secondaryConn_&&(this.log_("Timed out trying to upgrade."),this.secondaryConn_.close())},Math.floor(Xp))}onReset_(e){this.log_("Reset packet received.  New host: "+e),this.repoInfo_.host=e,this.state_===1?this.close():(this.closeConnections_(),this.start_())}onConnectionEstablished_(e,t){this.log_("Realtime connection established."),this.conn_=e,this.state_=1,this.onReady_&&(this.onReady_(t,this.sessionId),this.onReady_=null),this.primaryResponsesRequired_===0?(this.log_("Primary connection is healthy."),this.isHealthy_=!0):on(()=>{this.sendPingOnPrimaryIfNecessary_()},Math.floor(Zp))}sendPingOnPrimaryIfNecessary_(){!this.isHealthy_&&this.state_===1&&(this.log_("sending ping on primary."),this.sendData_({t:"c",d:{t:Bo,d:{}}}))}onSecondaryConnectionLost_(){const e=this.secondaryConn_;this.secondaryConn_=null,(this.tx_===e||this.rx_===e)&&this.close()}onConnectionLost_(e){this.conn_=null,!e&&this.state_===0?(this.log_("Realtime connection failed."),this.repoInfo_.isCacheableHost()&&(rt.remove("host:"+this.repoInfo_.host),this.repoInfo_.internalHost=this.repoInfo_.host)):this.state_===1&&this.log_("Realtime connection lost."),this.close()}onConnectionShutdown_(e){this.log_("Connection shutdown command received. Shutting down..."),this.onKill_&&(this.onKill_(e),this.onKill_=null),this.onDisconnect_=null,this.close()}sendData_(e){if(this.state_!==1)throw"Connection is not connected";this.tx_.send(e)}close(){this.state_!==2&&(this.log_("Closing realtime connection."),this.state_=2,this.closeConnections_(),this.onDisconnect_&&(this.onDisconnect_(),this.onDisconnect_=null))}closeConnections_(){this.log_("Shutting down all connections"),this.conn_&&(this.conn_.close(),this.conn_=null),this.secondaryConn_&&(this.secondaryConn_.close(),this.secondaryConn_=null),this.healthyTimeout_&&(clearTimeout(this.healthyTimeout_),this.healthyTimeout_=null)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Gl{put(e,t,s,i){}merge(e,t,s,i){}refreshAuthToken(e){}refreshAppCheckToken(e){}onDisconnectPut(e,t,s){}onDisconnectMerge(e,t,s){}onDisconnectCancel(e,t){}reportStats(e){}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ql{constructor(e){this.allowedEvents_=e,this.listeners_={},g(Array.isArray(e)&&e.length>0,"Requires a non-empty array")}trigger(e,...t){if(Array.isArray(this.listeners_[e])){const s=[...this.listeners_[e]];for(let i=0;i<s.length;i++)s[i].callback.apply(s[i].context,t)}}on(e,t,s){this.validateEventType_(e),this.listeners_[e]=this.listeners_[e]||[],this.listeners_[e].push({callback:t,context:s});const i=this.getInitialEvent(e);i&&t.apply(s,i)}off(e,t,s){this.validateEventType_(e);const i=this.listeners_[e]||[];for(let r=0;r<i.length;r++)if(i[r].callback===t&&(!s||s===i[r].context)){i.splice(r,1);return}}validateEventType_(e){g(this.allowedEvents_.find(t=>t===e),"Unknown event: "+e)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class cs extends ql{static getInstance(){return new cs}constructor(){super(["online"]),this.online_=!0,typeof window<"u"&&typeof window.addEventListener<"u"&&!wl()&&(window.addEventListener("online",()=>{this.online_||(this.online_=!0,this.trigger("online",!0))},!1),window.addEventListener("offline",()=>{this.online_&&(this.online_=!1,this.trigger("online",!1))},!1))}getInitialEvent(e){return g(e==="online","Unknown event type: "+e),[this.online_]}currentlyOnline(){return this.online_}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const $o=32,Ho=768;class O{constructor(e,t){if(t===void 0){this.pieces_=e.split("/");let s=0;for(let i=0;i<this.pieces_.length;i++)this.pieces_[i].length>0&&(this.pieces_[s]=this.pieces_[i],s++);this.pieces_.length=s,this.pieceNum_=0}else this.pieces_=e,this.pieceNum_=t}toString(){let e="";for(let t=this.pieceNum_;t<this.pieces_.length;t++)this.pieces_[t]!==""&&(e+="/"+this.pieces_[t]);return e||"/"}}function P(){return new O("")}function T(n){return n.pieceNum_>=n.pieces_.length?null:n.pieces_[n.pieceNum_]}function Ke(n){return n.pieces_.length-n.pieceNum_}function D(n){let e=n.pieceNum_;return e<n.pieces_.length&&e++,new O(n.pieces_,e)}function Zi(n){return n.pieceNum_<n.pieces_.length?n.pieces_[n.pieces_.length-1]:null}function om(n){let e="";for(let t=n.pieceNum_;t<n.pieces_.length;t++)n.pieces_[t]!==""&&(e+="/"+encodeURIComponent(String(n.pieces_[t])));return e||"/"}function vn(n,e=0){return n.pieces_.slice(n.pieceNum_+e)}function Kl(n){if(n.pieceNum_>=n.pieces_.length)return null;const e=[];for(let t=n.pieceNum_;t<n.pieces_.length-1;t++)e.push(n.pieces_[t]);return new O(e,0)}function $(n,e){const t=[];for(let s=n.pieceNum_;s<n.pieces_.length;s++)t.push(n.pieces_[s]);if(e instanceof O)for(let s=e.pieceNum_;s<e.pieces_.length;s++)t.push(e.pieces_[s]);else{const s=e.split("/");for(let i=0;i<s.length;i++)s[i].length>0&&t.push(s[i])}return new O(t,0)}function I(n){return n.pieceNum_>=n.pieces_.length}function J(n,e){const t=T(n),s=T(e);if(t===null)return e;if(t===s)return J(D(n),D(e));throw new Error("INTERNAL ERROR: innerPath ("+e+") is not within outerPath ("+n+")")}function am(n,e){const t=vn(n,0),s=vn(e,0);for(let i=0;i<t.length&&i<s.length;i++){const r=gt(t[i],s[i]);if(r!==0)return r}return t.length===s.length?0:t.length<s.length?-1:1}function Yl(n,e){if(Ke(n)!==Ke(e))return!1;for(let t=n.pieceNum_,s=e.pieceNum_;t<=n.pieces_.length;t++,s++)if(n.pieces_[t]!==e.pieces_[s])return!1;return!0}function oe(n,e){let t=n.pieceNum_,s=e.pieceNum_;if(Ke(n)>Ke(e))return!1;for(;t<n.pieces_.length;){if(n.pieces_[t]!==e.pieces_[s])return!1;++t,++s}return!0}class lm{constructor(e,t){this.errorPrefix_=t,this.parts_=vn(e,0),this.byteLength_=Math.max(1,this.parts_.length);for(let s=0;s<this.parts_.length;s++)this.byteLength_+=ks(this.parts_[s]);Jl(this)}}function cm(n,e){n.parts_.length>0&&(n.byteLength_+=1),n.parts_.push(e),n.byteLength_+=ks(e),Jl(n)}function dm(n){const e=n.parts_.pop();n.byteLength_-=ks(e),n.parts_.length>0&&(n.byteLength_-=1)}function Jl(n){if(n.byteLength_>Ho)throw new Error(n.errorPrefix_+"has a key path longer than "+Ho+" bytes ("+n.byteLength_+").");if(n.parts_.length>$o)throw new Error(n.errorPrefix_+"path specified exceeds the maximum depth that can be written ("+$o+") or object contains a cycle "+it(n))}function it(n){return n.parts_.length===0?"":"in property '"+n.parts_.join(".")+"'"}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class er extends ql{static getInstance(){return new er}constructor(){super(["visible"]);let e,t;typeof document<"u"&&typeof document.addEventListener<"u"&&(typeof document.hidden<"u"?(t="visibilitychange",e="hidden"):typeof document.mozHidden<"u"?(t="mozvisibilitychange",e="mozHidden"):typeof document.msHidden<"u"?(t="msvisibilitychange",e="msHidden"):typeof document.webkitHidden<"u"&&(t="webkitvisibilitychange",e="webkitHidden")),this.visible_=!0,t&&document.addEventListener(t,()=>{const s=!document[e];s!==this.visible_&&(this.visible_=s,this.trigger("visible",s))},!1)}getInitialEvent(e){return g(e==="visible","Unknown event type: "+e),[this.visible_]}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Jt=1e3,um=60*5*1e3,Vo=30*1e3,hm=1.3,fm=3e4,pm="server_kill",Wo=3;class Ne extends Gl{constructor(e,t,s,i,r,o,a,l){if(super(),this.repoInfo_=e,this.applicationId_=t,this.onDataUpdate_=s,this.onConnectStatus_=i,this.onServerInfoUpdate_=r,this.authTokenProvider_=o,this.appCheckTokenProvider_=a,this.authOverride_=l,this.id=Ne.nextPersistentConnectionId_++,this.log_=Dn("p:"+this.id+":"),this.interruptReasons_={},this.listens=new Map,this.outstandingPuts_=[],this.outstandingGets_=[],this.outstandingPutCount_=0,this.outstandingGetCount_=0,this.onDisconnectRequestQueue_=[],this.connected_=!1,this.reconnectDelay_=Jt,this.maxReconnectDelay_=um,this.securityDebugCallback_=null,this.lastSessionId=null,this.establishConnectionTimer_=null,this.visible_=!1,this.requestCBHash_={},this.requestNumber_=0,this.realtime_=null,this.authToken_=null,this.appCheckToken_=null,this.forceTokenRefresh_=!1,this.invalidAuthTokenCount_=0,this.invalidAppCheckTokenCount_=0,this.firstConnection_=!0,this.lastConnectionAttemptTime_=null,this.lastConnectionEstablishedTime_=null,l)throw new Error("Auth override specified in options, but not supported on non Node.js platforms");er.getInstance().on("visible",this.onVisible_,this),e.host.indexOf("fblocal")===-1&&cs.getInstance().on("online",this.onOnline_,this)}sendRequest(e,t,s){const i=++this.requestNumber_,r={r:i,a:e,b:t};this.log_(V(r)),g(this.connected_,"sendRequest call when we're not connected not allowed."),this.realtime_.sendRequest(r),s&&(this.requestCBHash_[i]=s)}get(e){this.initConnection_();const t=new Gi,i={action:"g",request:{p:e._path.toString(),q:e._queryObject},onComplete:o=>{const a=o.d;o.s==="ok"?t.resolve(a):t.reject(a)}};this.outstandingGets_.push(i),this.outstandingGetCount_++;const r=this.outstandingGets_.length-1;return this.connected_&&this.sendGet_(r),t.promise}listen(e,t,s,i){this.initConnection_();const r=e._queryIdentifier,o=e._path.toString();this.log_("Listen called for "+o+" "+r),this.listens.has(o)||this.listens.set(o,new Map),g(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"listen() called for non-default but complete query"),g(!this.listens.get(o).has(r),"listen() called twice for same path/queryId.");const a={onComplete:i,hashFn:t,query:e,tag:s};this.listens.get(o).set(r,a),this.connected_&&this.sendListen_(a)}sendGet_(e){const t=this.outstandingGets_[e];this.sendRequest("g",t.request,s=>{delete this.outstandingGets_[e],this.outstandingGetCount_--,this.outstandingGetCount_===0&&(this.outstandingGets_=[]),t.onComplete&&t.onComplete(s)})}sendListen_(e){const t=e.query,s=t._path.toString(),i=t._queryIdentifier;this.log_("Listen on "+s+" for "+i);const r={p:s},o="q";e.tag&&(r.q=t._queryObject,r.t=e.tag),r.h=e.hashFn(),this.sendRequest(o,r,a=>{const l=a.d,c=a.s;Ne.warnOnListenWarnings_(l,t),(this.listens.get(s)&&this.listens.get(s).get(i))===e&&(this.log_("listen response",a),c!=="ok"&&this.removeListen_(s,i),e.onComplete&&e.onComplete(c,l))})}static warnOnListenWarnings_(e,t){if(e&&typeof e=="object"&&Ce(e,"w")){const s=Mt(e,"w");if(Array.isArray(s)&&~s.indexOf("no_index")){const i='".indexOn": "'+t._queryParams.getIndex().toString()+'"',r=t._path.toString();Z(`Using an unspecified index. Your data will be downloaded and filtered on the client. Consider adding ${i} at ${r} to your security rules for better performance.`)}}}refreshAuthToken(e){this.authToken_=e,this.log_("Auth token refreshed"),this.authToken_?this.tryAuth():this.connected_&&this.sendRequest("unauth",{},()=>{}),this.reduceReconnectDelayIfAdminCredential_(e)}reduceReconnectDelayIfAdminCredential_(e){(e&&e.length===40||hp(e))&&(this.log_("Admin auth credential detected.  Reducing max reconnect time."),this.maxReconnectDelay_=Vo)}refreshAppCheckToken(e){this.appCheckToken_=e,this.log_("App check token refreshed"),this.appCheckToken_?this.tryAppCheck():this.connected_&&this.sendRequest("unappeck",{},()=>{})}tryAuth(){if(this.connected_&&this.authToken_){const e=this.authToken_,t=up(e)?"auth":"gauth",s={cred:e};this.authOverride_===null?s.noauth=!0:typeof this.authOverride_=="object"&&(s.authvar=this.authOverride_),this.sendRequest(t,s,i=>{const r=i.s,o=i.d||"error";this.authToken_===e&&(r==="ok"?this.invalidAuthTokenCount_=0:this.onAuthRevoked_(r,o))})}}tryAppCheck(){this.connected_&&this.appCheckToken_&&this.sendRequest("appcheck",{token:this.appCheckToken_},e=>{const t=e.s,s=e.d||"error";t==="ok"?this.invalidAppCheckTokenCount_=0:this.onAppCheckRevoked_(t,s)})}unlisten(e,t){const s=e._path.toString(),i=e._queryIdentifier;this.log_("Unlisten called for "+s+" "+i),g(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"unlisten() called for non-default but complete query"),this.removeListen_(s,i)&&this.connected_&&this.sendUnlisten_(s,i,e._queryObject,t)}sendUnlisten_(e,t,s,i){this.log_("Unlisten on "+e+" for "+t);const r={p:e},o="n";i&&(r.q=s,r.t=i),this.sendRequest(o,r)}onDisconnectPut(e,t,s){this.initConnection_(),this.connected_?this.sendOnDisconnect_("o",e,t,s):this.onDisconnectRequestQueue_.push({pathString:e,action:"o",data:t,onComplete:s})}onDisconnectMerge(e,t,s){this.initConnection_(),this.connected_?this.sendOnDisconnect_("om",e,t,s):this.onDisconnectRequestQueue_.push({pathString:e,action:"om",data:t,onComplete:s})}onDisconnectCancel(e,t){this.initConnection_(),this.connected_?this.sendOnDisconnect_("oc",e,null,t):this.onDisconnectRequestQueue_.push({pathString:e,action:"oc",data:null,onComplete:t})}sendOnDisconnect_(e,t,s,i){const r={p:t,d:s};this.log_("onDisconnect "+e,r),this.sendRequest(e,r,o=>{i&&setTimeout(()=>{i(o.s,o.d)},Math.floor(0))})}put(e,t,s,i){this.putInternal("p",e,t,s,i)}merge(e,t,s,i){this.putInternal("m",e,t,s,i)}putInternal(e,t,s,i,r){this.initConnection_();const o={p:t,d:s};r!==void 0&&(o.h=r),this.outstandingPuts_.push({action:e,request:o,onComplete:i}),this.outstandingPutCount_++;const a=this.outstandingPuts_.length-1;this.connected_?this.sendPut_(a):this.log_("Buffering put: "+t)}sendPut_(e){const t=this.outstandingPuts_[e].action,s=this.outstandingPuts_[e].request,i=this.outstandingPuts_[e].onComplete;this.outstandingPuts_[e].queued=this.connected_,this.sendRequest(t,s,r=>{this.log_(t+" response",r),delete this.outstandingPuts_[e],this.outstandingPutCount_--,this.outstandingPutCount_===0&&(this.outstandingPuts_=[]),i&&i(r.s,r.d)})}reportStats(e){if(this.connected_){const t={c:e};this.log_("reportStats",t),this.sendRequest("s",t,s=>{if(s.s!=="ok"){const r=s.d;this.log_("reportStats","Error sending stats: "+r)}})}}onDataMessage_(e){if("r"in e){this.log_("from server: "+V(e));const t=e.r,s=this.requestCBHash_[t];s&&(delete this.requestCBHash_[t],s(e.b))}else{if("error"in e)throw"A server-side error has occurred: "+e.error;"a"in e&&this.onDataPush_(e.a,e.b)}}onDataPush_(e,t){this.log_("handleServerMessage",e,t),e==="d"?this.onDataUpdate_(t.p,t.d,!1,t.t):e==="m"?this.onDataUpdate_(t.p,t.d,!0,t.t):e==="c"?this.onListenRevoked_(t.p,t.q):e==="ac"?this.onAuthRevoked_(t.s,t.d):e==="apc"?this.onAppCheckRevoked_(t.s,t.d):e==="sd"?this.onSecurityDebugPacket_(t):mi("Unrecognized action received from server: "+V(e)+`
Are you using the latest client?`)}onReady_(e,t){this.log_("connection ready"),this.connected_=!0,this.lastConnectionEstablishedTime_=new Date().getTime(),this.handleTimestamp_(e),this.lastSessionId=t,this.firstConnection_&&this.sendConnectStats_(),this.restoreState_(),this.firstConnection_=!1,this.onConnectStatus_(!0)}scheduleConnect_(e){g(!this.realtime_,"Scheduling a connect when we're already connected/ing?"),this.establishConnectionTimer_&&clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=setTimeout(()=>{this.establishConnectionTimer_=null,this.establishConnection_()},Math.floor(e))}initConnection_(){!this.realtime_&&this.firstConnection_&&this.scheduleConnect_(0)}onVisible_(e){e&&!this.visible_&&this.reconnectDelay_===this.maxReconnectDelay_&&(this.log_("Window became visible.  Reducing delay."),this.reconnectDelay_=Jt,this.realtime_||this.scheduleConnect_(0)),this.visible_=e}onOnline_(e){e?(this.log_("Browser went online."),this.reconnectDelay_=Jt,this.realtime_||this.scheduleConnect_(0)):(this.log_("Browser went offline.  Killing connection."),this.realtime_&&this.realtime_.close())}onRealtimeDisconnect_(){if(this.log_("data client disconnected"),this.connected_=!1,this.realtime_=null,this.cancelSentTransactions_(),this.requestCBHash_={},this.shouldReconnect_()){this.visible_?this.lastConnectionEstablishedTime_&&(new Date().getTime()-this.lastConnectionEstablishedTime_>fm&&(this.reconnectDelay_=Jt),this.lastConnectionEstablishedTime_=null):(this.log_("Window isn't visible.  Delaying reconnect."),this.reconnectDelay_=this.maxReconnectDelay_,this.lastConnectionAttemptTime_=new Date().getTime());const e=Math.max(0,new Date().getTime()-this.lastConnectionAttemptTime_);let t=Math.max(0,this.reconnectDelay_-e);t=Math.random()*t,this.log_("Trying to reconnect in "+t+"ms"),this.scheduleConnect_(t),this.reconnectDelay_=Math.min(this.maxReconnectDelay_,this.reconnectDelay_*hm)}this.onConnectStatus_(!1)}async establishConnection_(){if(this.shouldReconnect_()){this.log_("Making a connection attempt"),this.lastConnectionAttemptTime_=new Date().getTime(),this.lastConnectionEstablishedTime_=null;const e=this.onDataMessage_.bind(this),t=this.onReady_.bind(this),s=this.onRealtimeDisconnect_.bind(this),i=this.id+":"+Ne.nextConnectionId_++,r=this.lastSessionId;let o=!1,a=null;const l=function(){a?a.close():(o=!0,s())},c=function(d){g(a,"sendRequest call when we're not connected not allowed."),a.sendRequest(d)};this.realtime_={close:l,sendRequest:c};const u=this.forceTokenRefresh_;this.forceTokenRefresh_=!1;try{const[d,h]=await Promise.all([this.authTokenProvider_.getToken(u),this.appCheckTokenProvider_.getToken(u)]);o?G("getToken() completed but was canceled"):(G("getToken() completed. Creating connection."),this.authToken_=d&&d.accessToken,this.appCheckToken_=h&&h.token,a=new rm(i,this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,e,t,s,f=>{Z(f+" ("+this.repoInfo_.toString()+")"),this.interrupt(pm)},r))}catch(d){this.log_("Failed to get token: "+d),o||(this.repoInfo_.nodeAdmin&&Z(d),l())}}}interrupt(e){G("Interrupting connection for reason: "+e),this.interruptReasons_[e]=!0,this.realtime_?this.realtime_.close():(this.establishConnectionTimer_&&(clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=null),this.connected_&&this.onRealtimeDisconnect_())}resume(e){G("Resuming connection for reason: "+e),delete this.interruptReasons_[e],So(this.interruptReasons_)&&(this.reconnectDelay_=Jt,this.realtime_||this.scheduleConnect_(0))}handleTimestamp_(e){const t=e-new Date().getTime();this.onServerInfoUpdate_({serverTimeOffset:t})}cancelSentTransactions_(){for(let e=0;e<this.outstandingPuts_.length;e++){const t=this.outstandingPuts_[e];t&&"h"in t.request&&t.queued&&(t.onComplete&&t.onComplete("disconnect"),delete this.outstandingPuts_[e],this.outstandingPutCount_--)}this.outstandingPutCount_===0&&(this.outstandingPuts_=[])}onListenRevoked_(e,t){let s;t?s=t.map(r=>Yi(r)).join("$"):s="default";const i=this.removeListen_(e,s);i&&i.onComplete&&i.onComplete("permission_denied")}removeListen_(e,t){const s=new O(e).toString();let i;if(this.listens.has(s)){const r=this.listens.get(s);i=r.get(t),r.delete(t),r.size===0&&this.listens.delete(s)}else i=void 0;return i}onAuthRevoked_(e,t){G("Auth token revoked: "+e+"/"+t),this.authToken_=null,this.forceTokenRefresh_=!0,this.realtime_.close(),(e==="invalid_token"||e==="permission_denied")&&(this.invalidAuthTokenCount_++,this.invalidAuthTokenCount_>=Wo&&(this.reconnectDelay_=Vo,this.authTokenProvider_.notifyForInvalidToken()))}onAppCheckRevoked_(e,t){G("App check token revoked: "+e+"/"+t),this.appCheckToken_=null,this.forceTokenRefresh_=!0,(e==="invalid_token"||e==="permission_denied")&&(this.invalidAppCheckTokenCount_++,this.invalidAppCheckTokenCount_>=Wo&&this.appCheckTokenProvider_.notifyForInvalidToken())}onSecurityDebugPacket_(e){this.securityDebugCallback_?this.securityDebugCallback_(e):"msg"in e&&console.log("FIREBASE: "+e.msg.replace(`
`,`
FIREBASE: `))}restoreState_(){this.tryAuth(),this.tryAppCheck();for(const e of this.listens.values())for(const t of e.values())this.sendListen_(t);for(let e=0;e<this.outstandingPuts_.length;e++)this.outstandingPuts_[e]&&this.sendPut_(e);for(;this.onDisconnectRequestQueue_.length;){const e=this.onDisconnectRequestQueue_.shift();this.sendOnDisconnect_(e.action,e.pathString,e.data,e.onComplete)}for(let e=0;e<this.outstandingGets_.length;e++)this.outstandingGets_[e]&&this.sendGet_(e)}sendConnectStats_(){const e={};let t="js";e["sdk."+t+"."+Il.replace(/\./g,"-")]=1,wl()?e["framework.cordova"]=1:cp()&&(e["framework.reactnative"]=1),this.reportStats(e)}shouldReconnect_(){const e=cs.getInstance().currentlyOnline();return So(this.interruptReasons_)&&e}}Ne.nextPersistentConnectionId_=0;Ne.nextConnectionId_=0;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class S{constructor(e,t){this.name=e,this.node=t}static Wrap(e,t){return new S(e,t)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class As{getCompare(){return this.compare.bind(this)}indexedValueChanged(e,t){const s=new S(Ut,e),i=new S(Ut,t);return this.compare(s,i)!==0}minPost(){return S.MIN}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Wn;class Ql extends As{static get __EMPTY_NODE(){return Wn}static set __EMPTY_NODE(e){Wn=e}compare(e,t){return gt(e.name,t.name)}isDefinedOn(e){throw Wt("KeyIndex.isDefinedOn not expected to be called.")}indexedValueChanged(e,t){return!1}minPost(){return S.MIN}maxPost(){return new S(ut,Wn)}makePost(e,t){return g(typeof e=="string","KeyIndex indexValue must always be a string."),new S(e,Wn)}toString(){return".key"}}const Pt=new Ql;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class zn{constructor(e,t,s,i,r=null){this.isReverse_=i,this.resultGenerator_=r,this.nodeStack_=[];let o=1;for(;!e.isEmpty();)if(e=e,o=t?s(e.key,t):1,i&&(o*=-1),o<0)this.isReverse_?e=e.left:e=e.right;else if(o===0){this.nodeStack_.push(e);break}else this.nodeStack_.push(e),this.isReverse_?e=e.right:e=e.left}getNext(){if(this.nodeStack_.length===0)return null;let e=this.nodeStack_.pop(),t;if(this.resultGenerator_?t=this.resultGenerator_(e.key,e.value):t={key:e.key,value:e.value},this.isReverse_)for(e=e.left;!e.isEmpty();)this.nodeStack_.push(e),e=e.right;else for(e=e.right;!e.isEmpty();)this.nodeStack_.push(e),e=e.left;return t}hasNext(){return this.nodeStack_.length>0}peek(){if(this.nodeStack_.length===0)return null;const e=this.nodeStack_[this.nodeStack_.length-1];return this.resultGenerator_?this.resultGenerator_(e.key,e.value):{key:e.key,value:e.value}}}class z{constructor(e,t,s,i,r){this.key=e,this.value=t,this.color=s??z.RED,this.left=i??X.EMPTY_NODE,this.right=r??X.EMPTY_NODE}copy(e,t,s,i,r){return new z(e??this.key,t??this.value,s??this.color,i??this.left,r??this.right)}count(){return this.left.count()+1+this.right.count()}isEmpty(){return!1}inorderTraversal(e){return this.left.inorderTraversal(e)||!!e(this.key,this.value)||this.right.inorderTraversal(e)}reverseTraversal(e){return this.right.reverseTraversal(e)||e(this.key,this.value)||this.left.reverseTraversal(e)}min_(){return this.left.isEmpty()?this:this.left.min_()}minKey(){return this.min_().key}maxKey(){return this.right.isEmpty()?this.key:this.right.maxKey()}insert(e,t,s){let i=this;const r=s(e,i.key);return r<0?i=i.copy(null,null,null,i.left.insert(e,t,s),null):r===0?i=i.copy(null,t,null,null,null):i=i.copy(null,null,null,null,i.right.insert(e,t,s)),i.fixUp_()}removeMin_(){if(this.left.isEmpty())return X.EMPTY_NODE;let e=this;return!e.left.isRed_()&&!e.left.left.isRed_()&&(e=e.moveRedLeft_()),e=e.copy(null,null,null,e.left.removeMin_(),null),e.fixUp_()}remove(e,t){let s,i;if(s=this,t(e,s.key)<0)!s.left.isEmpty()&&!s.left.isRed_()&&!s.left.left.isRed_()&&(s=s.moveRedLeft_()),s=s.copy(null,null,null,s.left.remove(e,t),null);else{if(s.left.isRed_()&&(s=s.rotateRight_()),!s.right.isEmpty()&&!s.right.isRed_()&&!s.right.left.isRed_()&&(s=s.moveRedRight_()),t(e,s.key)===0){if(s.right.isEmpty())return X.EMPTY_NODE;i=s.right.min_(),s=s.copy(i.key,i.value,null,null,s.right.removeMin_())}s=s.copy(null,null,null,null,s.right.remove(e,t))}return s.fixUp_()}isRed_(){return this.color}fixUp_(){let e=this;return e.right.isRed_()&&!e.left.isRed_()&&(e=e.rotateLeft_()),e.left.isRed_()&&e.left.left.isRed_()&&(e=e.rotateRight_()),e.left.isRed_()&&e.right.isRed_()&&(e=e.colorFlip_()),e}moveRedLeft_(){let e=this.colorFlip_();return e.right.left.isRed_()&&(e=e.copy(null,null,null,null,e.right.rotateRight_()),e=e.rotateLeft_(),e=e.colorFlip_()),e}moveRedRight_(){let e=this.colorFlip_();return e.left.left.isRed_()&&(e=e.rotateRight_(),e=e.colorFlip_()),e}rotateLeft_(){const e=this.copy(null,null,z.RED,null,this.right.left);return this.right.copy(null,null,this.color,e,null)}rotateRight_(){const e=this.copy(null,null,z.RED,this.left.right,null);return this.left.copy(null,null,this.color,null,e)}colorFlip_(){const e=this.left.copy(null,null,!this.left.color,null,null),t=this.right.copy(null,null,!this.right.color,null,null);return this.copy(null,null,!this.color,e,t)}checkMaxDepth_(){const e=this.check_();return Math.pow(2,e)<=this.count()+1}check_(){if(this.isRed_()&&this.left.isRed_())throw new Error("Red node has red child("+this.key+","+this.value+")");if(this.right.isRed_())throw new Error("Right child of ("+this.key+","+this.value+") is red");const e=this.left.check_();if(e!==this.right.check_())throw new Error("Black depths differ");return e+(this.isRed_()?0:1)}}z.RED=!0;z.BLACK=!1;class mm{copy(e,t,s,i,r){return this}insert(e,t,s){return new z(e,t,null)}remove(e,t){return this}count(){return 0}isEmpty(){return!0}inorderTraversal(e){return!1}reverseTraversal(e){return!1}minKey(){return null}maxKey(){return null}check_(){return 0}isRed_(){return!1}}class X{constructor(e,t=X.EMPTY_NODE){this.comparator_=e,this.root_=t}insert(e,t){return new X(this.comparator_,this.root_.insert(e,t,this.comparator_).copy(null,null,z.BLACK,null,null))}remove(e){return new X(this.comparator_,this.root_.remove(e,this.comparator_).copy(null,null,z.BLACK,null,null))}get(e){let t,s=this.root_;for(;!s.isEmpty();){if(t=this.comparator_(e,s.key),t===0)return s.value;t<0?s=s.left:t>0&&(s=s.right)}return null}getPredecessorKey(e){let t,s=this.root_,i=null;for(;!s.isEmpty();)if(t=this.comparator_(e,s.key),t===0){if(s.left.isEmpty())return i?i.key:null;for(s=s.left;!s.right.isEmpty();)s=s.right;return s.key}else t<0?s=s.left:t>0&&(i=s,s=s.right);throw new Error("Attempted to find predecessor key for a nonexistent key.  What gives?")}isEmpty(){return this.root_.isEmpty()}count(){return this.root_.count()}minKey(){return this.root_.minKey()}maxKey(){return this.root_.maxKey()}inorderTraversal(e){return this.root_.inorderTraversal(e)}reverseTraversal(e){return this.root_.reverseTraversal(e)}getIterator(e){return new zn(this.root_,null,this.comparator_,!1,e)}getIteratorFrom(e,t){return new zn(this.root_,e,this.comparator_,!1,t)}getReverseIteratorFrom(e,t){return new zn(this.root_,e,this.comparator_,!0,t)}getReverseIterator(e){return new zn(this.root_,null,this.comparator_,!0,e)}}X.EMPTY_NODE=new mm;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function gm(n,e){return gt(n.name,e.name)}function tr(n,e){return gt(n,e)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let _i;function _m(n){_i=n}const Xl=function(n){return typeof n=="number"?"number:"+Rl(n):"string:"+n},Zl=function(n){if(n.isLeafNode()){const e=n.val();g(typeof e=="string"||typeof e=="number"||typeof e=="object"&&Ce(e,".sv"),"Priority must be a string or number.")}else g(n===_i||n.isEmpty(),"priority of unexpected type.");g(n===_i||n.getPriority().isEmpty(),"Priority nodes can't have a priority of their own.")};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let zo;class W{static set __childrenNodeConstructor(e){zo=e}static get __childrenNodeConstructor(){return zo}constructor(e,t=W.__childrenNodeConstructor.EMPTY_NODE){this.value_=e,this.priorityNode_=t,this.lazyHash_=null,g(this.value_!==void 0&&this.value_!==null,"LeafNode shouldn't be created with null/undefined value."),Zl(this.priorityNode_)}isLeafNode(){return!0}getPriority(){return this.priorityNode_}updatePriority(e){return new W(this.value_,e)}getImmediateChild(e){return e===".priority"?this.priorityNode_:W.__childrenNodeConstructor.EMPTY_NODE}getChild(e){return I(e)?this:T(e)===".priority"?this.priorityNode_:W.__childrenNodeConstructor.EMPTY_NODE}hasChild(){return!1}getPredecessorChildName(e,t){return null}updateImmediateChild(e,t){return e===".priority"?this.updatePriority(t):t.isEmpty()&&e!==".priority"?this:W.__childrenNodeConstructor.EMPTY_NODE.updateImmediateChild(e,t).updatePriority(this.priorityNode_)}updateChild(e,t){const s=T(e);return s===null?t:t.isEmpty()&&s!==".priority"?this:(g(s!==".priority"||Ke(e)===1,".priority must be the last token in a path"),this.updateImmediateChild(s,W.__childrenNodeConstructor.EMPTY_NODE.updateChild(D(e),t)))}isEmpty(){return!1}numChildren(){return 0}forEachChild(e,t){return!1}val(e){return e&&!this.getPriority().isEmpty()?{".value":this.getValue(),".priority":this.getPriority().val()}:this.getValue()}hash(){if(this.lazyHash_===null){let e="";this.priorityNode_.isEmpty()||(e+="priority:"+Xl(this.priorityNode_.val())+":");const t=typeof this.value_;e+=t+":",t==="number"?e+=Rl(this.value_):e+=this.value_,this.lazyHash_=kl(e)}return this.lazyHash_}getValue(){return this.value_}compareTo(e){return e===W.__childrenNodeConstructor.EMPTY_NODE?1:e instanceof W.__childrenNodeConstructor?-1:(g(e.isLeafNode(),"Unknown node type"),this.compareToLeafNode_(e))}compareToLeafNode_(e){const t=typeof e.value_,s=typeof this.value_,i=W.VALUE_TYPE_ORDER.indexOf(t),r=W.VALUE_TYPE_ORDER.indexOf(s);return g(i>=0,"Unknown leaf type: "+t),g(r>=0,"Unknown leaf type: "+s),i===r?s==="object"?0:this.value_<e.value_?-1:this.value_===e.value_?0:1:r-i}withIndex(){return this}isIndexed(){return!0}equals(e){if(e===this)return!0;if(e.isLeafNode()){const t=e;return this.value_===t.value_&&this.priorityNode_.equals(t.priorityNode_)}else return!1}}W.VALUE_TYPE_ORDER=["object","boolean","number","string"];/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let ec,tc;function vm(n){ec=n}function ym(n){tc=n}class bm extends As{compare(e,t){const s=e.node.getPriority(),i=t.node.getPriority(),r=s.compareTo(i);return r===0?gt(e.name,t.name):r}isDefinedOn(e){return!e.getPriority().isEmpty()}indexedValueChanged(e,t){return!e.getPriority().equals(t.getPriority())}minPost(){return S.MIN}maxPost(){return new S(ut,new W("[PRIORITY-POST]",tc))}makePost(e,t){const s=ec(e);return new S(t,new W("[PRIORITY-POST]",s))}toString(){return".priority"}}const H=new bm;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const wm=Math.log(2);class Em{constructor(e){const t=r=>parseInt(Math.log(r)/wm,10),s=r=>parseInt(Array(r+1).join("1"),2);this.count=t(e+1),this.current_=this.count-1;const i=s(this.count);this.bits_=e+1&i}nextBitIsOne(){const e=!(this.bits_&1<<this.current_);return this.current_--,e}}const ds=function(n,e,t,s){n.sort(e);const i=function(l,c){const u=c-l;let d,h;if(u===0)return null;if(u===1)return d=n[l],h=t?t(d):d,new z(h,d.node,z.BLACK,null,null);{const f=parseInt(u/2,10)+l,m=i(l,f),_=i(f+1,c);return d=n[f],h=t?t(d):d,new z(h,d.node,z.BLACK,m,_)}},r=function(l){let c=null,u=null,d=n.length;const h=function(m,_){const v=d-m,k=d;d-=m;const F=i(v+1,k),U=n[v],K=t?t(U):U;f(new z(K,U.node,_,null,F))},f=function(m){c?(c.left=m,c=m):(u=m,c=m)};for(let m=0;m<l.count;++m){const _=l.nextBitIsOne(),v=Math.pow(2,l.count-(m+1));_?h(v,z.BLACK):(h(v,z.BLACK),h(v,z.RED))}return u},o=new Em(n.length),a=r(o);return new X(s||e,a)};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Zs;const wt={};class Re{static get Default(){return g(wt&&H,"ChildrenNode.ts has not been loaded"),Zs=Zs||new Re({".priority":wt},{".priority":H}),Zs}constructor(e,t){this.indexes_=e,this.indexSet_=t}get(e){const t=Mt(this.indexes_,e);if(!t)throw new Error("No index defined for "+e);return t instanceof X?t:null}hasIndex(e){return Ce(this.indexSet_,e.toString())}addIndex(e,t){g(e!==Pt,"KeyIndex always exists and isn't meant to be added to the IndexMap.");const s=[];let i=!1;const r=t.getIterator(S.Wrap);let o=r.getNext();for(;o;)i=i||e.isDefinedOn(o.node),s.push(o),o=r.getNext();let a;i?a=ds(s,e.getCompare()):a=wt;const l=e.toString(),c={...this.indexSet_};c[l]=e;const u={...this.indexes_};return u[l]=a,new Re(u,c)}addToIndexes(e,t){const s=as(this.indexes_,(i,r)=>{const o=Mt(this.indexSet_,r);if(g(o,"Missing index implementation for "+r),i===wt)if(o.isDefinedOn(e.node)){const a=[],l=t.getIterator(S.Wrap);let c=l.getNext();for(;c;)c.name!==e.name&&a.push(c),c=l.getNext();return a.push(e),ds(a,o.getCompare())}else return wt;else{const a=t.get(e.name);let l=i;return a&&(l=l.remove(new S(e.name,a))),l.insert(e,e.node)}});return new Re(s,this.indexSet_)}removeFromIndexes(e,t){const s=as(this.indexes_,i=>{if(i===wt)return i;{const r=t.get(e.name);return r?i.remove(new S(e.name,r)):i}});return new Re(s,this.indexSet_)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let Qt;class E{static get EMPTY_NODE(){return Qt||(Qt=new E(new X(tr),null,Re.Default))}constructor(e,t,s){this.children_=e,this.priorityNode_=t,this.indexMap_=s,this.lazyHash_=null,this.priorityNode_&&Zl(this.priorityNode_),this.children_.isEmpty()&&g(!this.priorityNode_||this.priorityNode_.isEmpty(),"An empty node cannot have a priority")}isLeafNode(){return!1}getPriority(){return this.priorityNode_||Qt}updatePriority(e){return this.children_.isEmpty()?this:new E(this.children_,e,this.indexMap_)}getImmediateChild(e){if(e===".priority")return this.getPriority();{const t=this.children_.get(e);return t===null?Qt:t}}getChild(e){const t=T(e);return t===null?this:this.getImmediateChild(t).getChild(D(e))}hasChild(e){return this.children_.get(e)!==null}updateImmediateChild(e,t){if(g(t,"We should always be passing snapshot nodes"),e===".priority")return this.updatePriority(t);{const s=new S(e,t);let i,r;t.isEmpty()?(i=this.children_.remove(e),r=this.indexMap_.removeFromIndexes(s,this.children_)):(i=this.children_.insert(e,t),r=this.indexMap_.addToIndexes(s,this.children_));const o=i.isEmpty()?Qt:this.priorityNode_;return new E(i,o,r)}}updateChild(e,t){const s=T(e);if(s===null)return t;{g(T(e)!==".priority"||Ke(e)===1,".priority must be the last token in a path");const i=this.getImmediateChild(s).updateChild(D(e),t);return this.updateImmediateChild(s,i)}}isEmpty(){return this.children_.isEmpty()}numChildren(){return this.children_.count()}val(e){if(this.isEmpty())return null;const t={};let s=0,i=0,r=!0;if(this.forEachChild(H,(o,a)=>{t[o]=a.val(e),s++,r&&E.INTEGER_REGEXP_.test(o)?i=Math.max(i,Number(o)):r=!1}),!e&&r&&i<2*s){const o=[];for(const a in t)o[a]=t[a];return o}else return e&&!this.getPriority().isEmpty()&&(t[".priority"]=this.getPriority().val()),t}hash(){if(this.lazyHash_===null){let e="";this.getPriority().isEmpty()||(e+="priority:"+Xl(this.getPriority().val())+":"),this.forEachChild(H,(t,s)=>{const i=s.hash();i!==""&&(e+=":"+t+":"+i)}),this.lazyHash_=e===""?"":kl(e)}return this.lazyHash_}getPredecessorChildName(e,t,s){const i=this.resolveIndex_(s);if(i){const r=i.getPredecessorKey(new S(e,t));return r?r.name:null}else return this.children_.getPredecessorKey(e)}getFirstChildName(e){const t=this.resolveIndex_(e);if(t){const s=t.minKey();return s&&s.name}else return this.children_.minKey()}getFirstChild(e){const t=this.getFirstChildName(e);return t?new S(t,this.children_.get(t)):null}getLastChildName(e){const t=this.resolveIndex_(e);if(t){const s=t.maxKey();return s&&s.name}else return this.children_.maxKey()}getLastChild(e){const t=this.getLastChildName(e);return t?new S(t,this.children_.get(t)):null}forEachChild(e,t){const s=this.resolveIndex_(e);return s?s.inorderTraversal(i=>t(i.name,i.node)):this.children_.inorderTraversal(t)}getIterator(e){return this.getIteratorFrom(e.minPost(),e)}getIteratorFrom(e,t){const s=this.resolveIndex_(t);if(s)return s.getIteratorFrom(e,i=>i);{const i=this.children_.getIteratorFrom(e.name,S.Wrap);let r=i.peek();for(;r!=null&&t.compare(r,e)<0;)i.getNext(),r=i.peek();return i}}getReverseIterator(e){return this.getReverseIteratorFrom(e.maxPost(),e)}getReverseIteratorFrom(e,t){const s=this.resolveIndex_(t);if(s)return s.getReverseIteratorFrom(e,i=>i);{const i=this.children_.getReverseIteratorFrom(e.name,S.Wrap);let r=i.peek();for(;r!=null&&t.compare(r,e)>0;)i.getNext(),r=i.peek();return i}}compareTo(e){return this.isEmpty()?e.isEmpty()?0:-1:e.isLeafNode()||e.isEmpty()?1:e===Mn?-1:0}withIndex(e){if(e===Pt||this.indexMap_.hasIndex(e))return this;{const t=this.indexMap_.addIndex(e,this.children_);return new E(this.children_,this.priorityNode_,t)}}isIndexed(e){return e===Pt||this.indexMap_.hasIndex(e)}equals(e){if(e===this)return!0;if(e.isLeafNode())return!1;{const t=e;if(this.getPriority().equals(t.getPriority()))if(this.children_.count()===t.children_.count()){const s=this.getIterator(H),i=t.getIterator(H);let r=s.getNext(),o=i.getNext();for(;r&&o;){if(r.name!==o.name||!r.node.equals(o.node))return!1;r=s.getNext(),o=i.getNext()}return r===null&&o===null}else return!1;else return!1}}resolveIndex_(e){return e===Pt?null:this.indexMap_.get(e.toString())}}E.INTEGER_REGEXP_=/^(0|[1-9]\d*)$/;class Cm extends E{constructor(){super(new X(tr),E.EMPTY_NODE,Re.Default)}compareTo(e){return e===this?0:1}equals(e){return e===this}getPriority(){return this}getImmediateChild(e){return E.EMPTY_NODE}isEmpty(){return!1}}const Mn=new Cm;Object.defineProperties(S,{MIN:{value:new S(Ut,E.EMPTY_NODE)},MAX:{value:new S(ut,Mn)}});Ql.__EMPTY_NODE=E.EMPTY_NODE;W.__childrenNodeConstructor=E;_m(Mn);ym(Mn);/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Sm=!0;function j(n,e=null){if(n===null)return E.EMPTY_NODE;if(typeof n=="object"&&".priority"in n&&(e=n[".priority"]),g(e===null||typeof e=="string"||typeof e=="number"||typeof e=="object"&&".sv"in e,"Invalid priority type found: "+typeof e),typeof n=="object"&&".value"in n&&n[".value"]!==null&&(n=n[".value"]),typeof n!="object"||".sv"in n){const t=n;return new W(t,j(e))}if(!(n instanceof Array)&&Sm){const t=[];let s=!1;if(q(n,(o,a)=>{if(o.substring(0,1)!=="."){const l=j(a);l.isEmpty()||(s=s||!l.getPriority().isEmpty(),t.push(new S(o,l)))}}),t.length===0)return E.EMPTY_NODE;const r=ds(t,gm,o=>o.name,tr);if(s){const o=ds(t,H.getCompare());return new E(r,j(e),new Re({".priority":o},{".priority":H}))}else return new E(r,j(e),Re.Default)}else{let t=E.EMPTY_NODE;return q(n,(s,i)=>{if(Ce(n,s)&&s.substring(0,1)!=="."){const r=j(i);(r.isLeafNode()||!r.isEmpty())&&(t=t.updateImmediateChild(s,r))}}),t.updatePriority(j(e))}}vm(j);/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Im extends As{constructor(e){super(),this.indexPath_=e,g(!I(e)&&T(e)!==".priority","Can't create PathIndex with empty path or .priority key")}extractChild(e){return e.getChild(this.indexPath_)}isDefinedOn(e){return!e.getChild(this.indexPath_).isEmpty()}compare(e,t){const s=this.extractChild(e.node),i=this.extractChild(t.node),r=s.compareTo(i);return r===0?gt(e.name,t.name):r}makePost(e,t){const s=j(e),i=E.EMPTY_NODE.updateChild(this.indexPath_,s);return new S(t,i)}maxPost(){const e=E.EMPTY_NODE.updateChild(this.indexPath_,Mn);return new S(ut,e)}toString(){return vn(this.indexPath_,0).join("/")}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Tm extends As{compare(e,t){const s=e.node.compareTo(t.node);return s===0?gt(e.name,t.name):s}isDefinedOn(e){return!0}indexedValueChanged(e,t){return!e.equals(t)}minPost(){return S.MIN}maxPost(){return S.MAX}makePost(e,t){const s=j(e);return new S(t,s)}toString(){return".value"}}const km=new Tm;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function nc(n){return{type:"value",snapshotNode:n}}function Ft(n,e){return{type:"child_added",snapshotNode:e,childName:n}}function yn(n,e){return{type:"child_removed",snapshotNode:e,childName:n}}function bn(n,e,t){return{type:"child_changed",snapshotNode:e,childName:n,oldSnap:t}}function Am(n,e){return{type:"child_moved",snapshotNode:e,childName:n}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class nr{constructor(e){this.index_=e}updateChild(e,t,s,i,r,o){g(e.isIndexed(this.index_),"A node must be indexed if only a child is updated");const a=e.getImmediateChild(t);return a.getChild(i).equals(s.getChild(i))&&a.isEmpty()===s.isEmpty()||(o!=null&&(s.isEmpty()?e.hasChild(t)?o.trackChildChange(yn(t,a)):g(e.isLeafNode(),"A child remove without an old child only makes sense on a leaf node"):a.isEmpty()?o.trackChildChange(Ft(t,s)):o.trackChildChange(bn(t,s,a))),e.isLeafNode()&&s.isEmpty())?e:e.updateImmediateChild(t,s).withIndex(this.index_)}updateFullNode(e,t,s){return s!=null&&(e.isLeafNode()||e.forEachChild(H,(i,r)=>{t.hasChild(i)||s.trackChildChange(yn(i,r))}),t.isLeafNode()||t.forEachChild(H,(i,r)=>{if(e.hasChild(i)){const o=e.getImmediateChild(i);o.equals(r)||s.trackChildChange(bn(i,r,o))}else s.trackChildChange(Ft(i,r))})),t.withIndex(this.index_)}updatePriority(e,t){return e.isEmpty()?E.EMPTY_NODE:e.updatePriority(t)}filtersNodes(){return!1}getIndexedFilter(){return this}getIndex(){return this.index_}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class wn{constructor(e){this.indexedFilter_=new nr(e.getIndex()),this.index_=e.getIndex(),this.startPost_=wn.getStartPost_(e),this.endPost_=wn.getEndPost_(e),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}getStartPost(){return this.startPost_}getEndPost(){return this.endPost_}matches(e){const t=this.startIsInclusive_?this.index_.compare(this.getStartPost(),e)<=0:this.index_.compare(this.getStartPost(),e)<0,s=this.endIsInclusive_?this.index_.compare(e,this.getEndPost())<=0:this.index_.compare(e,this.getEndPost())<0;return t&&s}updateChild(e,t,s,i,r,o){return this.matches(new S(t,s))||(s=E.EMPTY_NODE),this.indexedFilter_.updateChild(e,t,s,i,r,o)}updateFullNode(e,t,s){t.isLeafNode()&&(t=E.EMPTY_NODE);let i=t.withIndex(this.index_);i=i.updatePriority(E.EMPTY_NODE);const r=this;return t.forEachChild(H,(o,a)=>{r.matches(new S(o,a))||(i=i.updateImmediateChild(o,E.EMPTY_NODE))}),this.indexedFilter_.updateFullNode(e,i,s)}updatePriority(e,t){return e}filtersNodes(){return!0}getIndexedFilter(){return this.indexedFilter_}getIndex(){return this.index_}static getStartPost_(e){if(e.hasStart()){const t=e.getIndexStartName();return e.getIndex().makePost(e.getIndexStartValue(),t)}else return e.getIndex().minPost()}static getEndPost_(e){if(e.hasEnd()){const t=e.getIndexEndName();return e.getIndex().makePost(e.getIndexEndValue(),t)}else return e.getIndex().maxPost()}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Rm{constructor(e){this.withinDirectionalStart=t=>this.reverse_?this.withinEndPost(t):this.withinStartPost(t),this.withinDirectionalEnd=t=>this.reverse_?this.withinStartPost(t):this.withinEndPost(t),this.withinStartPost=t=>{const s=this.index_.compare(this.rangedFilter_.getStartPost(),t);return this.startIsInclusive_?s<=0:s<0},this.withinEndPost=t=>{const s=this.index_.compare(t,this.rangedFilter_.getEndPost());return this.endIsInclusive_?s<=0:s<0},this.rangedFilter_=new wn(e),this.index_=e.getIndex(),this.limit_=e.getLimit(),this.reverse_=!e.isViewFromLeft(),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}updateChild(e,t,s,i,r,o){return this.rangedFilter_.matches(new S(t,s))||(s=E.EMPTY_NODE),e.getImmediateChild(t).equals(s)?e:e.numChildren()<this.limit_?this.rangedFilter_.getIndexedFilter().updateChild(e,t,s,i,r,o):this.fullLimitUpdateChild_(e,t,s,r,o)}updateFullNode(e,t,s){let i;if(t.isLeafNode()||t.isEmpty())i=E.EMPTY_NODE.withIndex(this.index_);else if(this.limit_*2<t.numChildren()&&t.isIndexed(this.index_)){i=E.EMPTY_NODE.withIndex(this.index_);let r;this.reverse_?r=t.getReverseIteratorFrom(this.rangedFilter_.getEndPost(),this.index_):r=t.getIteratorFrom(this.rangedFilter_.getStartPost(),this.index_);let o=0;for(;r.hasNext()&&o<this.limit_;){const a=r.getNext();if(this.withinDirectionalStart(a))if(this.withinDirectionalEnd(a))i=i.updateImmediateChild(a.name,a.node),o++;else break;else continue}}else{i=t.withIndex(this.index_),i=i.updatePriority(E.EMPTY_NODE);let r;this.reverse_?r=i.getReverseIterator(this.index_):r=i.getIterator(this.index_);let o=0;for(;r.hasNext();){const a=r.getNext();o<this.limit_&&this.withinDirectionalStart(a)&&this.withinDirectionalEnd(a)?o++:i=i.updateImmediateChild(a.name,E.EMPTY_NODE)}}return this.rangedFilter_.getIndexedFilter().updateFullNode(e,i,s)}updatePriority(e,t){return e}filtersNodes(){return!0}getIndexedFilter(){return this.rangedFilter_.getIndexedFilter()}getIndex(){return this.index_}fullLimitUpdateChild_(e,t,s,i,r){let o;if(this.reverse_){const d=this.index_.getCompare();o=(h,f)=>d(f,h)}else o=this.index_.getCompare();const a=e;g(a.numChildren()===this.limit_,"");const l=new S(t,s),c=this.reverse_?a.getFirstChild(this.index_):a.getLastChild(this.index_),u=this.rangedFilter_.matches(l);if(a.hasChild(t)){const d=a.getImmediateChild(t);let h=i.getChildAfterChild(this.index_,c,this.reverse_);for(;h!=null&&(h.name===t||a.hasChild(h.name));)h=i.getChildAfterChild(this.index_,h,this.reverse_);const f=h==null?1:o(h,l);if(u&&!s.isEmpty()&&f>=0)return r!=null&&r.trackChildChange(bn(t,s,d)),a.updateImmediateChild(t,s);{r!=null&&r.trackChildChange(yn(t,d));const _=a.updateImmediateChild(t,E.EMPTY_NODE);return h!=null&&this.rangedFilter_.matches(h)?(r!=null&&r.trackChildChange(Ft(h.name,h.node)),_.updateImmediateChild(h.name,h.node)):_}}else return s.isEmpty()?e:u&&o(c,l)>=0?(r!=null&&(r.trackChildChange(yn(c.name,c.node)),r.trackChildChange(Ft(t,s))),a.updateImmediateChild(t,s).updateImmediateChild(c.name,E.EMPTY_NODE)):e}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class sr{constructor(){this.limitSet_=!1,this.startSet_=!1,this.startNameSet_=!1,this.startAfterSet_=!1,this.endSet_=!1,this.endNameSet_=!1,this.endBeforeSet_=!1,this.limit_=0,this.viewFrom_="",this.indexStartValue_=null,this.indexStartName_="",this.indexEndValue_=null,this.indexEndName_="",this.index_=H}hasStart(){return this.startSet_}isViewFromLeft(){return this.viewFrom_===""?this.startSet_:this.viewFrom_==="l"}getIndexStartValue(){return g(this.startSet_,"Only valid if start has been set"),this.indexStartValue_}getIndexStartName(){return g(this.startSet_,"Only valid if start has been set"),this.startNameSet_?this.indexStartName_:Ut}hasEnd(){return this.endSet_}getIndexEndValue(){return g(this.endSet_,"Only valid if end has been set"),this.indexEndValue_}getIndexEndName(){return g(this.endSet_,"Only valid if end has been set"),this.endNameSet_?this.indexEndName_:ut}hasLimit(){return this.limitSet_}hasAnchoredLimit(){return this.limitSet_&&this.viewFrom_!==""}getLimit(){return g(this.limitSet_,"Only valid if limit has been set"),this.limit_}getIndex(){return this.index_}loadsAllData(){return!(this.startSet_||this.endSet_||this.limitSet_)}isDefault(){return this.loadsAllData()&&this.index_===H}copy(){const e=new sr;return e.limitSet_=this.limitSet_,e.limit_=this.limit_,e.startSet_=this.startSet_,e.startAfterSet_=this.startAfterSet_,e.indexStartValue_=this.indexStartValue_,e.startNameSet_=this.startNameSet_,e.indexStartName_=this.indexStartName_,e.endSet_=this.endSet_,e.endBeforeSet_=this.endBeforeSet_,e.indexEndValue_=this.indexEndValue_,e.endNameSet_=this.endNameSet_,e.indexEndName_=this.indexEndName_,e.index_=this.index_,e.viewFrom_=this.viewFrom_,e}}function Pm(n){return n.loadsAllData()?new nr(n.getIndex()):n.hasLimit()?new Rm(n):new wn(n)}function jo(n){const e={};if(n.isDefault())return e;let t;if(n.index_===H?t="$priority":n.index_===km?t="$value":n.index_===Pt?t="$key":(g(n.index_ instanceof Im,"Unrecognized index type!"),t=n.index_.toString()),e.orderBy=V(t),n.startSet_){const s=n.startAfterSet_?"startAfter":"startAt";e[s]=V(n.indexStartValue_),n.startNameSet_&&(e[s]+=","+V(n.indexStartName_))}if(n.endSet_){const s=n.endBeforeSet_?"endBefore":"endAt";e[s]=V(n.indexEndValue_),n.endNameSet_&&(e[s]+=","+V(n.indexEndName_))}return n.limitSet_&&(n.isViewFromLeft()?e.limitToFirst=n.limit_:e.limitToLast=n.limit_),e}function Go(n){const e={};if(n.startSet_&&(e.sp=n.indexStartValue_,n.startNameSet_&&(e.sn=n.indexStartName_),e.sin=!n.startAfterSet_),n.endSet_&&(e.ep=n.indexEndValue_,n.endNameSet_&&(e.en=n.indexEndName_),e.ein=!n.endBeforeSet_),n.limitSet_){e.l=n.limit_;let t=n.viewFrom_;t===""&&(n.isViewFromLeft()?t="l":t="r"),e.vf=t}return n.index_!==H&&(e.i=n.index_.toString()),e}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class us extends Gl{reportStats(e){throw new Error("Method not implemented.")}static getListenId_(e,t){return t!==void 0?"tag$"+t:(g(e._queryParams.isDefault(),"should have a tag if it's not a default query."),e._path.toString())}constructor(e,t,s,i){super(),this.repoInfo_=e,this.onDataUpdate_=t,this.authTokenProvider_=s,this.appCheckTokenProvider_=i,this.log_=Dn("p:rest:"),this.listens_={}}listen(e,t,s,i){const r=e._path.toString();this.log_("Listen called for "+r+" "+e._queryIdentifier);const o=us.getListenId_(e,s),a={};this.listens_[o]=a;const l=jo(e._queryParams);this.restRequest_(r+".json",l,(c,u)=>{let d=u;if(c===404&&(d=null,c=null),c===null&&this.onDataUpdate_(r,d,!1,s),Mt(this.listens_,o)===a){let h;c?c===401?h="permission_denied":h="rest_error:"+c:h="ok",i(h,null)}})}unlisten(e,t){const s=us.getListenId_(e,t);delete this.listens_[s]}get(e){const t=jo(e._queryParams),s=e._path.toString(),i=new Gi;return this.restRequest_(s+".json",t,(r,o)=>{let a=o;r===404&&(a=null,r=null),r===null?(this.onDataUpdate_(s,a,!1,null),i.resolve(a)):i.reject(new Error(a))}),i.promise}refreshAuthToken(e){}restRequest_(e,t={},s){return t.format="export",Promise.all([this.authTokenProvider_.getToken(!1),this.appCheckTokenProvider_.getToken(!1)]).then(([i,r])=>{i&&i.accessToken&&(t.auth=i.accessToken),r&&r.token&&(t.ac=r.token);const o=(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host+e+"?ns="+this.repoInfo_.namespace+fp(t);this.log_("Sending REST request for "+o);const a=new XMLHttpRequest;a.onreadystatechange=()=>{if(s&&a.readyState===4){this.log_("REST Response for "+o+" received. status:",a.status,"response:",a.responseText);let l=null;if(a.status>=200&&a.status<300){try{l=gn(a.responseText)}catch{Z("Failed to parse JSON response for "+o+": "+a.responseText)}s(null,l)}else a.status!==401&&a.status!==404&&Z("Got unsuccessful REST response for "+o+" Status: "+a.status),s(a.status);s=null}},a.open("GET",o,!0),a.send()})}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Nm{constructor(){this.rootNode_=E.EMPTY_NODE}getNode(e){return this.rootNode_.getChild(e)}updateSnapshot(e,t){this.rootNode_=this.rootNode_.updateChild(e,t)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function hs(){return{value:null,children:new Map}}function sc(n,e,t){if(I(e))n.value=t,n.children.clear();else if(n.value!==null)n.value=n.value.updateChild(e,t);else{const s=T(e);n.children.has(s)||n.children.set(s,hs());const i=n.children.get(s);e=D(e),sc(i,e,t)}}function vi(n,e,t){n.value!==null?t(e,n.value):xm(n,(s,i)=>{const r=new O(e.toString()+"/"+s);vi(i,r,t)})}function xm(n,e){n.children.forEach((t,s)=>{e(s,t)})}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Om{constructor(e){this.collection_=e,this.last_=null}get(){const e=this.collection_.get(),t={...e};return this.last_&&q(this.last_,(s,i)=>{t[s]=t[s]-i}),this.last_=e,t}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const qo=10*1e3,Lm=30*1e3,Dm=5*60*1e3;class Mm{constructor(e,t){this.server_=t,this.statsToReport_={},this.statsListener_=new Om(e);const s=qo+(Lm-qo)*Math.random();on(this.reportStats_.bind(this),Math.floor(s))}reportStats_(){const e=this.statsListener_.get(),t={};let s=!1;q(e,(i,r)=>{r>0&&Ce(this.statsToReport_,i)&&(t[i]=r,s=!0)}),s&&this.server_.reportStats(t),on(this.reportStats_.bind(this),Math.floor(Math.random()*2*Dm))}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var he;(function(n){n[n.OVERWRITE=0]="OVERWRITE",n[n.MERGE=1]="MERGE",n[n.ACK_USER_WRITE=2]="ACK_USER_WRITE",n[n.LISTEN_COMPLETE=3]="LISTEN_COMPLETE"})(he||(he={}));function ir(){return{fromUser:!0,fromServer:!1,queryId:null,tagged:!1}}function rr(){return{fromUser:!1,fromServer:!0,queryId:null,tagged:!1}}function or(n){return{fromUser:!1,fromServer:!0,queryId:n,tagged:!0}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class fs{constructor(e,t,s){this.path=e,this.affectedTree=t,this.revert=s,this.type=he.ACK_USER_WRITE,this.source=ir()}operationForChild(e){if(I(this.path)){if(this.affectedTree.value!=null)return g(this.affectedTree.children.isEmpty(),"affectedTree should not have overlapping affected paths."),this;{const t=this.affectedTree.subtree(new O(e));return new fs(P(),t,this.revert)}}else return g(T(this.path)===e,"operationForChild called for unrelated child."),new fs(D(this.path),this.affectedTree,this.revert)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class En{constructor(e,t){this.source=e,this.path=t,this.type=he.LISTEN_COMPLETE}operationForChild(e){return I(this.path)?new En(this.source,P()):new En(this.source,D(this.path))}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ht{constructor(e,t,s){this.source=e,this.path=t,this.snap=s,this.type=he.OVERWRITE}operationForChild(e){return I(this.path)?new ht(this.source,P(),this.snap.getImmediateChild(e)):new ht(this.source,D(this.path),this.snap)}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Bt{constructor(e,t,s){this.source=e,this.path=t,this.children=s,this.type=he.MERGE}operationForChild(e){if(I(this.path)){const t=this.children.subtree(new O(e));return t.isEmpty()?null:t.value?new ht(this.source,P(),t.value):new Bt(this.source,P(),t)}else return g(T(this.path)===e,"Can't get a merge for a child not on the path of the operation"),new Bt(this.source,D(this.path),this.children)}toString(){return"Operation("+this.path+": "+this.source.toString()+" merge: "+this.children.toString()+")"}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Ye{constructor(e,t,s){this.node_=e,this.fullyInitialized_=t,this.filtered_=s}isFullyInitialized(){return this.fullyInitialized_}isFiltered(){return this.filtered_}isCompleteForPath(e){if(I(e))return this.isFullyInitialized()&&!this.filtered_;const t=T(e);return this.isCompleteForChild(t)}isCompleteForChild(e){return this.isFullyInitialized()&&!this.filtered_||this.node_.hasChild(e)}getNode(){return this.node_}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Um{constructor(e){this.query_=e,this.index_=this.query_._queryParams.getIndex()}}function Fm(n,e,t,s){const i=[],r=[];return e.forEach(o=>{o.type==="child_changed"&&n.index_.indexedValueChanged(o.oldSnap,o.snapshotNode)&&r.push(Am(o.childName,o.snapshotNode))}),Xt(n,i,"child_removed",e,s,t),Xt(n,i,"child_added",e,s,t),Xt(n,i,"child_moved",r,s,t),Xt(n,i,"child_changed",e,s,t),Xt(n,i,"value",e,s,t),i}function Xt(n,e,t,s,i,r){const o=s.filter(a=>a.type===t);o.sort((a,l)=>$m(n,a,l)),o.forEach(a=>{const l=Bm(n,a,r);i.forEach(c=>{c.respondsTo(a.type)&&e.push(c.createEvent(l,n.query_))})})}function Bm(n,e,t){return e.type==="value"||e.type==="child_removed"||(e.prevName=t.getPredecessorChildName(e.childName,e.snapshotNode,n.index_)),e}function $m(n,e,t){if(e.childName==null||t.childName==null)throw Wt("Should only compare child_ events.");const s=new S(e.childName,e.snapshotNode),i=new S(t.childName,t.snapshotNode);return n.index_.compare(s,i)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Rs(n,e){return{eventCache:n,serverCache:e}}function an(n,e,t,s){return Rs(new Ye(e,t,s),n.serverCache)}function ic(n,e,t,s){return Rs(n.eventCache,new Ye(e,t,s))}function ps(n){return n.eventCache.isFullyInitialized()?n.eventCache.getNode():null}function ft(n){return n.serverCache.isFullyInitialized()?n.serverCache.getNode():null}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let ei;const Hm=()=>(ei||(ei=new X(Tp)),ei);class L{static fromObject(e){let t=new L(null);return q(e,(s,i)=>{t=t.set(new O(s),i)}),t}constructor(e,t=Hm()){this.value=e,this.children=t}isEmpty(){return this.value===null&&this.children.isEmpty()}findRootMostMatchingPathAndValue(e,t){if(this.value!=null&&t(this.value))return{path:P(),value:this.value};if(I(e))return null;{const s=T(e),i=this.children.get(s);if(i!==null){const r=i.findRootMostMatchingPathAndValue(D(e),t);return r!=null?{path:$(new O(s),r.path),value:r.value}:null}else return null}}findRootMostValueAndPath(e){return this.findRootMostMatchingPathAndValue(e,()=>!0)}subtree(e){if(I(e))return this;{const t=T(e),s=this.children.get(t);return s!==null?s.subtree(D(e)):new L(null)}}set(e,t){if(I(e))return new L(t,this.children);{const s=T(e),r=(this.children.get(s)||new L(null)).set(D(e),t),o=this.children.insert(s,r);return new L(this.value,o)}}remove(e){if(I(e))return this.children.isEmpty()?new L(null):new L(null,this.children);{const t=T(e),s=this.children.get(t);if(s){const i=s.remove(D(e));let r;return i.isEmpty()?r=this.children.remove(t):r=this.children.insert(t,i),this.value===null&&r.isEmpty()?new L(null):new L(this.value,r)}else return this}}get(e){if(I(e))return this.value;{const t=T(e),s=this.children.get(t);return s?s.get(D(e)):null}}setTree(e,t){if(I(e))return t;{const s=T(e),r=(this.children.get(s)||new L(null)).setTree(D(e),t);let o;return r.isEmpty()?o=this.children.remove(s):o=this.children.insert(s,r),new L(this.value,o)}}fold(e){return this.fold_(P(),e)}fold_(e,t){const s={};return this.children.inorderTraversal((i,r)=>{s[i]=r.fold_($(e,i),t)}),t(e,this.value,s)}findOnPath(e,t){return this.findOnPath_(e,P(),t)}findOnPath_(e,t,s){const i=this.value?s(t,this.value):!1;if(i)return i;if(I(e))return null;{const r=T(e),o=this.children.get(r);return o?o.findOnPath_(D(e),$(t,r),s):null}}foreachOnPath(e,t){return this.foreachOnPath_(e,P(),t)}foreachOnPath_(e,t,s){if(I(e))return this;{this.value&&s(t,this.value);const i=T(e),r=this.children.get(i);return r?r.foreachOnPath_(D(e),$(t,i),s):new L(null)}}foreach(e){this.foreach_(P(),e)}foreach_(e,t){this.children.inorderTraversal((s,i)=>{i.foreach_($(e,s),t)}),this.value&&t(e,this.value)}foreachChild(e){this.children.inorderTraversal((t,s)=>{s.value&&e(t,s.value)})}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class fe{constructor(e){this.writeTree_=e}static empty(){return new fe(new L(null))}}function ln(n,e,t){if(I(e))return new fe(new L(t));{const s=n.writeTree_.findRootMostValueAndPath(e);if(s!=null){const i=s.path;let r=s.value;const o=J(i,e);return r=r.updateChild(o,t),new fe(n.writeTree_.set(i,r))}else{const i=new L(t),r=n.writeTree_.setTree(e,i);return new fe(r)}}}function yi(n,e,t){let s=n;return q(t,(i,r)=>{s=ln(s,$(e,i),r)}),s}function Ko(n,e){if(I(e))return fe.empty();{const t=n.writeTree_.setTree(e,new L(null));return new fe(t)}}function bi(n,e){return _t(n,e)!=null}function _t(n,e){const t=n.writeTree_.findRootMostValueAndPath(e);return t!=null?n.writeTree_.get(t.path).getChild(J(t.path,e)):null}function Yo(n){const e=[],t=n.writeTree_.value;return t!=null?t.isLeafNode()||t.forEachChild(H,(s,i)=>{e.push(new S(s,i))}):n.writeTree_.children.inorderTraversal((s,i)=>{i.value!=null&&e.push(new S(s,i.value))}),e}function Ge(n,e){if(I(e))return n;{const t=_t(n,e);return t!=null?new fe(new L(t)):new fe(n.writeTree_.subtree(e))}}function wi(n){return n.writeTree_.isEmpty()}function $t(n,e){return rc(P(),n.writeTree_,e)}function rc(n,e,t){if(e.value!=null)return t.updateChild(n,e.value);{let s=null;return e.children.inorderTraversal((i,r)=>{i===".priority"?(g(r.value!==null,"Priority writes must always be leaf nodes"),s=r.value):t=rc($(n,i),r,t)}),!t.getChild(n).isEmpty()&&s!==null&&(t=t.updateChild($(n,".priority"),s)),t}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ps(n,e){return cc(e,n)}function Vm(n,e,t,s,i){g(s>n.lastWriteId,"Stacking an older write on top of newer ones"),i===void 0&&(i=!0),n.allWrites.push({path:e,snap:t,writeId:s,visible:i}),i&&(n.visibleWrites=ln(n.visibleWrites,e,t)),n.lastWriteId=s}function Wm(n,e,t,s){g(s>n.lastWriteId,"Stacking an older merge on top of newer ones"),n.allWrites.push({path:e,children:t,writeId:s,visible:!0}),n.visibleWrites=yi(n.visibleWrites,e,t),n.lastWriteId=s}function zm(n,e){for(let t=0;t<n.allWrites.length;t++){const s=n.allWrites[t];if(s.writeId===e)return s}return null}function jm(n,e){const t=n.allWrites.findIndex(a=>a.writeId===e);g(t>=0,"removeWrite called with nonexistent writeId.");const s=n.allWrites[t];n.allWrites.splice(t,1);let i=s.visible,r=!1,o=n.allWrites.length-1;for(;i&&o>=0;){const a=n.allWrites[o];a.visible&&(o>=t&&Gm(a,s.path)?i=!1:oe(s.path,a.path)&&(r=!0)),o--}if(i){if(r)return qm(n),!0;if(s.snap)n.visibleWrites=Ko(n.visibleWrites,s.path);else{const a=s.children;q(a,l=>{n.visibleWrites=Ko(n.visibleWrites,$(s.path,l))})}return!0}else return!1}function Gm(n,e){if(n.snap)return oe(n.path,e);for(const t in n.children)if(n.children.hasOwnProperty(t)&&oe($(n.path,t),e))return!0;return!1}function qm(n){n.visibleWrites=oc(n.allWrites,Km,P()),n.allWrites.length>0?n.lastWriteId=n.allWrites[n.allWrites.length-1].writeId:n.lastWriteId=-1}function Km(n){return n.visible}function oc(n,e,t){let s=fe.empty();for(let i=0;i<n.length;++i){const r=n[i];if(e(r)){const o=r.path;let a;if(r.snap)oe(t,o)?(a=J(t,o),s=ln(s,a,r.snap)):oe(o,t)&&(a=J(o,t),s=ln(s,P(),r.snap.getChild(a)));else if(r.children){if(oe(t,o))a=J(t,o),s=yi(s,a,r.children);else if(oe(o,t))if(a=J(o,t),I(a))s=yi(s,P(),r.children);else{const l=Mt(r.children,T(a));if(l){const c=l.getChild(D(a));s=ln(s,P(),c)}}}else throw Wt("WriteRecord should have .snap or .children")}}return s}function ac(n,e,t,s,i){if(!s&&!i){const r=_t(n.visibleWrites,e);if(r!=null)return r;{const o=Ge(n.visibleWrites,e);if(wi(o))return t;if(t==null&&!bi(o,P()))return null;{const a=t||E.EMPTY_NODE;return $t(o,a)}}}else{const r=Ge(n.visibleWrites,e);if(!i&&wi(r))return t;if(!i&&t==null&&!bi(r,P()))return null;{const o=function(c){return(c.visible||i)&&(!s||!~s.indexOf(c.writeId))&&(oe(c.path,e)||oe(e,c.path))},a=oc(n.allWrites,o,e),l=t||E.EMPTY_NODE;return $t(a,l)}}}function Ym(n,e,t){let s=E.EMPTY_NODE;const i=_t(n.visibleWrites,e);if(i)return i.isLeafNode()||i.forEachChild(H,(r,o)=>{s=s.updateImmediateChild(r,o)}),s;if(t){const r=Ge(n.visibleWrites,e);return t.forEachChild(H,(o,a)=>{const l=$t(Ge(r,new O(o)),a);s=s.updateImmediateChild(o,l)}),Yo(r).forEach(o=>{s=s.updateImmediateChild(o.name,o.node)}),s}else{const r=Ge(n.visibleWrites,e);return Yo(r).forEach(o=>{s=s.updateImmediateChild(o.name,o.node)}),s}}function Jm(n,e,t,s,i){g(s||i,"Either existingEventSnap or existingServerSnap must exist");const r=$(e,t);if(bi(n.visibleWrites,r))return null;{const o=Ge(n.visibleWrites,r);return wi(o)?i.getChild(t):$t(o,i.getChild(t))}}function Qm(n,e,t,s){const i=$(e,t),r=_t(n.visibleWrites,i);if(r!=null)return r;if(s.isCompleteForChild(t)){const o=Ge(n.visibleWrites,i);return $t(o,s.getNode().getImmediateChild(t))}else return null}function Xm(n,e){return _t(n.visibleWrites,e)}function Zm(n,e,t,s,i,r,o){let a;const l=Ge(n.visibleWrites,e),c=_t(l,P());if(c!=null)a=c;else if(t!=null)a=$t(l,t);else return[];if(a=a.withIndex(o),!a.isEmpty()&&!a.isLeafNode()){const u=[],d=o.getCompare(),h=r?a.getReverseIteratorFrom(s,o):a.getIteratorFrom(s,o);let f=h.getNext();for(;f&&u.length<i;)d(f,s)!==0&&u.push(f),f=h.getNext();return u}else return[]}function eg(){return{visibleWrites:fe.empty(),allWrites:[],lastWriteId:-1}}function ms(n,e,t,s){return ac(n.writeTree,n.treePath,e,t,s)}function ar(n,e){return Ym(n.writeTree,n.treePath,e)}function Jo(n,e,t,s){return Jm(n.writeTree,n.treePath,e,t,s)}function gs(n,e){return Xm(n.writeTree,$(n.treePath,e))}function tg(n,e,t,s,i,r){return Zm(n.writeTree,n.treePath,e,t,s,i,r)}function lr(n,e,t){return Qm(n.writeTree,n.treePath,e,t)}function lc(n,e){return cc($(n.treePath,e),n.writeTree)}function cc(n,e){return{treePath:n,writeTree:e}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class ng{constructor(){this.changeMap=new Map}trackChildChange(e){const t=e.type,s=e.childName;g(t==="child_added"||t==="child_changed"||t==="child_removed","Only child changes supported for tracking"),g(s!==".priority","Only non-priority child changes can be tracked.");const i=this.changeMap.get(s);if(i){const r=i.type;if(t==="child_added"&&r==="child_removed")this.changeMap.set(s,bn(s,e.snapshotNode,i.snapshotNode));else if(t==="child_removed"&&r==="child_added")this.changeMap.delete(s);else if(t==="child_removed"&&r==="child_changed")this.changeMap.set(s,yn(s,i.oldSnap));else if(t==="child_changed"&&r==="child_added")this.changeMap.set(s,Ft(s,e.snapshotNode));else if(t==="child_changed"&&r==="child_changed")this.changeMap.set(s,bn(s,e.snapshotNode,i.oldSnap));else throw Wt("Illegal combination of changes: "+e+" occurred after "+i)}else this.changeMap.set(s,e)}getChanges(){return Array.from(this.changeMap.values())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class sg{getCompleteChild(e){return null}getChildAfterChild(e,t,s){return null}}const dc=new sg;class cr{constructor(e,t,s=null){this.writes_=e,this.viewCache_=t,this.optCompleteServerCache_=s}getCompleteChild(e){const t=this.viewCache_.eventCache;if(t.isCompleteForChild(e))return t.getNode().getImmediateChild(e);{const s=this.optCompleteServerCache_!=null?new Ye(this.optCompleteServerCache_,!0,!1):this.viewCache_.serverCache;return lr(this.writes_,e,s)}}getChildAfterChild(e,t,s){const i=this.optCompleteServerCache_!=null?this.optCompleteServerCache_:ft(this.viewCache_),r=tg(this.writes_,i,t,1,s,e);return r.length===0?null:r[0]}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ig(n){return{filter:n}}function rg(n,e){g(e.eventCache.getNode().isIndexed(n.filter.getIndex()),"Event snap not indexed"),g(e.serverCache.getNode().isIndexed(n.filter.getIndex()),"Server snap not indexed")}function og(n,e,t,s,i){const r=new ng;let o,a;if(t.type===he.OVERWRITE){const c=t;c.source.fromUser?o=Ei(n,e,c.path,c.snap,s,i,r):(g(c.source.fromServer,"Unknown source."),a=c.source.tagged||e.serverCache.isFiltered()&&!I(c.path),o=_s(n,e,c.path,c.snap,s,i,a,r))}else if(t.type===he.MERGE){const c=t;c.source.fromUser?o=lg(n,e,c.path,c.children,s,i,r):(g(c.source.fromServer,"Unknown source."),a=c.source.tagged||e.serverCache.isFiltered(),o=Ci(n,e,c.path,c.children,s,i,a,r))}else if(t.type===he.ACK_USER_WRITE){const c=t;c.revert?o=ug(n,e,c.path,s,i,r):o=cg(n,e,c.path,c.affectedTree,s,i,r)}else if(t.type===he.LISTEN_COMPLETE)o=dg(n,e,t.path,s,r);else throw Wt("Unknown operation type: "+t.type);const l=r.getChanges();return ag(e,o,l),{viewCache:o,changes:l}}function ag(n,e,t){const s=e.eventCache;if(s.isFullyInitialized()){const i=s.getNode().isLeafNode()||s.getNode().isEmpty(),r=ps(n);(t.length>0||!n.eventCache.isFullyInitialized()||i&&!s.getNode().equals(r)||!s.getNode().getPriority().equals(r.getPriority()))&&t.push(nc(ps(e)))}}function uc(n,e,t,s,i,r){const o=e.eventCache;if(gs(s,t)!=null)return e;{let a,l;if(I(t))if(g(e.serverCache.isFullyInitialized(),"If change path is empty, we must have complete server data"),e.serverCache.isFiltered()){const c=ft(e),u=c instanceof E?c:E.EMPTY_NODE,d=ar(s,u);a=n.filter.updateFullNode(e.eventCache.getNode(),d,r)}else{const c=ms(s,ft(e));a=n.filter.updateFullNode(e.eventCache.getNode(),c,r)}else{const c=T(t);if(c===".priority"){g(Ke(t)===1,"Can't have a priority with additional path components");const u=o.getNode();l=e.serverCache.getNode();const d=Jo(s,t,u,l);d!=null?a=n.filter.updatePriority(u,d):a=o.getNode()}else{const u=D(t);let d;if(o.isCompleteForChild(c)){l=e.serverCache.getNode();const h=Jo(s,t,o.getNode(),l);h!=null?d=o.getNode().getImmediateChild(c).updateChild(u,h):d=o.getNode().getImmediateChild(c)}else d=lr(s,c,e.serverCache);d!=null?a=n.filter.updateChild(o.getNode(),c,d,u,i,r):a=o.getNode()}}return an(e,a,o.isFullyInitialized()||I(t),n.filter.filtersNodes())}}function _s(n,e,t,s,i,r,o,a){const l=e.serverCache;let c;const u=o?n.filter:n.filter.getIndexedFilter();if(I(t))c=u.updateFullNode(l.getNode(),s,null);else if(u.filtersNodes()&&!l.isFiltered()){const f=l.getNode().updateChild(t,s);c=u.updateFullNode(l.getNode(),f,null)}else{const f=T(t);if(!l.isCompleteForPath(t)&&Ke(t)>1)return e;const m=D(t),v=l.getNode().getImmediateChild(f).updateChild(m,s);f===".priority"?c=u.updatePriority(l.getNode(),v):c=u.updateChild(l.getNode(),f,v,m,dc,null)}const d=ic(e,c,l.isFullyInitialized()||I(t),u.filtersNodes()),h=new cr(i,d,r);return uc(n,d,t,i,h,a)}function Ei(n,e,t,s,i,r,o){const a=e.eventCache;let l,c;const u=new cr(i,e,r);if(I(t))c=n.filter.updateFullNode(e.eventCache.getNode(),s,o),l=an(e,c,!0,n.filter.filtersNodes());else{const d=T(t);if(d===".priority")c=n.filter.updatePriority(e.eventCache.getNode(),s),l=an(e,c,a.isFullyInitialized(),a.isFiltered());else{const h=D(t),f=a.getNode().getImmediateChild(d);let m;if(I(h))m=s;else{const _=u.getCompleteChild(d);_!=null?Zi(h)===".priority"&&_.getChild(Kl(h)).isEmpty()?m=_:m=_.updateChild(h,s):m=E.EMPTY_NODE}if(f.equals(m))l=e;else{const _=n.filter.updateChild(a.getNode(),d,m,h,u,o);l=an(e,_,a.isFullyInitialized(),n.filter.filtersNodes())}}}return l}function Qo(n,e){return n.eventCache.isCompleteForChild(e)}function lg(n,e,t,s,i,r,o){let a=e;return s.foreach((l,c)=>{const u=$(t,l);Qo(e,T(u))&&(a=Ei(n,a,u,c,i,r,o))}),s.foreach((l,c)=>{const u=$(t,l);Qo(e,T(u))||(a=Ei(n,a,u,c,i,r,o))}),a}function Xo(n,e,t){return t.foreach((s,i)=>{e=e.updateChild(s,i)}),e}function Ci(n,e,t,s,i,r,o,a){if(e.serverCache.getNode().isEmpty()&&!e.serverCache.isFullyInitialized())return e;let l=e,c;I(t)?c=s:c=new L(null).setTree(t,s);const u=e.serverCache.getNode();return c.children.inorderTraversal((d,h)=>{if(u.hasChild(d)){const f=e.serverCache.getNode().getImmediateChild(d),m=Xo(n,f,h);l=_s(n,l,new O(d),m,i,r,o,a)}}),c.children.inorderTraversal((d,h)=>{const f=!e.serverCache.isCompleteForChild(d)&&h.value===null;if(!u.hasChild(d)&&!f){const m=e.serverCache.getNode().getImmediateChild(d),_=Xo(n,m,h);l=_s(n,l,new O(d),_,i,r,o,a)}}),l}function cg(n,e,t,s,i,r,o){if(gs(i,t)!=null)return e;const a=e.serverCache.isFiltered(),l=e.serverCache;if(s.value!=null){if(I(t)&&l.isFullyInitialized()||l.isCompleteForPath(t))return _s(n,e,t,l.getNode().getChild(t),i,r,a,o);if(I(t)){let c=new L(null);return l.getNode().forEachChild(Pt,(u,d)=>{c=c.set(new O(u),d)}),Ci(n,e,t,c,i,r,a,o)}else return e}else{let c=new L(null);return s.foreach((u,d)=>{const h=$(t,u);l.isCompleteForPath(h)&&(c=c.set(u,l.getNode().getChild(h)))}),Ci(n,e,t,c,i,r,a,o)}}function dg(n,e,t,s,i){const r=e.serverCache,o=ic(e,r.getNode(),r.isFullyInitialized()||I(t),r.isFiltered());return uc(n,o,t,s,dc,i)}function ug(n,e,t,s,i,r){let o;if(gs(s,t)!=null)return e;{const a=new cr(s,e,i),l=e.eventCache.getNode();let c;if(I(t)||T(t)===".priority"){let u;if(e.serverCache.isFullyInitialized())u=ms(s,ft(e));else{const d=e.serverCache.getNode();g(d instanceof E,"serverChildren would be complete if leaf node"),u=ar(s,d)}u=u,c=n.filter.updateFullNode(l,u,r)}else{const u=T(t);let d=lr(s,u,e.serverCache);d==null&&e.serverCache.isCompleteForChild(u)&&(d=l.getImmediateChild(u)),d!=null?c=n.filter.updateChild(l,u,d,D(t),a,r):e.eventCache.getNode().hasChild(u)?c=n.filter.updateChild(l,u,E.EMPTY_NODE,D(t),a,r):c=l,c.isEmpty()&&e.serverCache.isFullyInitialized()&&(o=ms(s,ft(e)),o.isLeafNode()&&(c=n.filter.updateFullNode(c,o,r)))}return o=e.serverCache.isFullyInitialized()||gs(s,P())!=null,an(e,c,o,n.filter.filtersNodes())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class hg{constructor(e,t){this.query_=e,this.eventRegistrations_=[];const s=this.query_._queryParams,i=new nr(s.getIndex()),r=Pm(s);this.processor_=ig(r);const o=t.serverCache,a=t.eventCache,l=i.updateFullNode(E.EMPTY_NODE,o.getNode(),null),c=r.updateFullNode(E.EMPTY_NODE,a.getNode(),null),u=new Ye(l,o.isFullyInitialized(),i.filtersNodes()),d=new Ye(c,a.isFullyInitialized(),r.filtersNodes());this.viewCache_=Rs(d,u),this.eventGenerator_=new Um(this.query_)}get query(){return this.query_}}function fg(n){return n.viewCache_.serverCache.getNode()}function pg(n){return ps(n.viewCache_)}function mg(n,e){const t=ft(n.viewCache_);return t&&(n.query._queryParams.loadsAllData()||!I(e)&&!t.getImmediateChild(T(e)).isEmpty())?t.getChild(e):null}function Zo(n){return n.eventRegistrations_.length===0}function gg(n,e){n.eventRegistrations_.push(e)}function ea(n,e,t){const s=[];if(t){g(e==null,"A cancel should cancel all event registrations.");const i=n.query._path;n.eventRegistrations_.forEach(r=>{const o=r.createCancelEvent(t,i);o&&s.push(o)})}if(e){let i=[];for(let r=0;r<n.eventRegistrations_.length;++r){const o=n.eventRegistrations_[r];if(!o.matches(e))i.push(o);else if(e.hasAnyCallback()){i=i.concat(n.eventRegistrations_.slice(r+1));break}}n.eventRegistrations_=i}else n.eventRegistrations_=[];return s}function ta(n,e,t,s){e.type===he.MERGE&&e.source.queryId!==null&&(g(ft(n.viewCache_),"We should always have a full cache before handling merges"),g(ps(n.viewCache_),"Missing event cache, even though we have a server cache"));const i=n.viewCache_,r=og(n.processor_,i,e,t,s);return rg(n.processor_,r.viewCache),g(r.viewCache.serverCache.isFullyInitialized()||!i.serverCache.isFullyInitialized(),"Once a server snap is complete, it should never go back"),n.viewCache_=r.viewCache,hc(n,r.changes,r.viewCache.eventCache.getNode(),null)}function _g(n,e){const t=n.viewCache_.eventCache,s=[];return t.getNode().isLeafNode()||t.getNode().forEachChild(H,(r,o)=>{s.push(Ft(r,o))}),t.isFullyInitialized()&&s.push(nc(t.getNode())),hc(n,s,t.getNode(),e)}function hc(n,e,t,s){const i=s?[s]:n.eventRegistrations_;return Fm(n.eventGenerator_,e,t,i)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let vs;class fc{constructor(){this.views=new Map}}function vg(n){g(!vs,"__referenceConstructor has already been defined"),vs=n}function yg(){return g(vs,"Reference.ts has not been loaded"),vs}function bg(n){return n.views.size===0}function dr(n,e,t,s){const i=e.source.queryId;if(i!==null){const r=n.views.get(i);return g(r!=null,"SyncTree gave us an op for an invalid query."),ta(r,e,t,s)}else{let r=[];for(const o of n.views.values())r=r.concat(ta(o,e,t,s));return r}}function pc(n,e,t,s,i){const r=e._queryIdentifier,o=n.views.get(r);if(!o){let a=ms(t,i?s:null),l=!1;a?l=!0:s instanceof E?(a=ar(t,s),l=!1):(a=E.EMPTY_NODE,l=!1);const c=Rs(new Ye(a,l,!1),new Ye(s,i,!1));return new hg(e,c)}return o}function wg(n,e,t,s,i,r){const o=pc(n,e,s,i,r);return n.views.has(e._queryIdentifier)||n.views.set(e._queryIdentifier,o),gg(o,t),_g(o,t)}function Eg(n,e,t,s){const i=e._queryIdentifier,r=[];let o=[];const a=Je(n);if(i==="default")for(const[l,c]of n.views.entries())o=o.concat(ea(c,t,s)),Zo(c)&&(n.views.delete(l),c.query._queryParams.loadsAllData()||r.push(c.query));else{const l=n.views.get(i);l&&(o=o.concat(ea(l,t,s)),Zo(l)&&(n.views.delete(i),l.query._queryParams.loadsAllData()||r.push(l.query)))}return a&&!Je(n)&&r.push(new(yg())(e._repo,e._path)),{removed:r,events:o}}function mc(n){const e=[];for(const t of n.views.values())t.query._queryParams.loadsAllData()||e.push(t);return e}function qe(n,e){let t=null;for(const s of n.views.values())t=t||mg(s,e);return t}function gc(n,e){if(e._queryParams.loadsAllData())return Ns(n);{const s=e._queryIdentifier;return n.views.get(s)}}function _c(n,e){return gc(n,e)!=null}function Je(n){return Ns(n)!=null}function Ns(n){for(const e of n.views.values())if(e.query._queryParams.loadsAllData())return e;return null}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */let ys;function Cg(n){g(!ys,"__referenceConstructor has already been defined"),ys=n}function Sg(){return g(ys,"Reference.ts has not been loaded"),ys}let Ig=1;class na{constructor(e){this.listenProvider_=e,this.syncPointTree_=new L(null),this.pendingWriteTree_=eg(),this.tagToQueryMap=new Map,this.queryToTagMap=new Map}}function Tg(n,e,t,s,i){return Vm(n.pendingWriteTree_,e,t,s,i),i?jt(n,new ht(ir(),e,t)):[]}function kg(n,e,t,s){Wm(n.pendingWriteTree_,e,t,s);const i=L.fromObject(t);return jt(n,new Bt(ir(),e,i))}function ot(n,e,t=!1){const s=zm(n.pendingWriteTree_,e);if(jm(n.pendingWriteTree_,e)){let r=new L(null);return s.snap!=null?r=r.set(P(),!0):q(s.children,o=>{r=r.set(new O(o),!0)}),jt(n,new fs(s.path,r,t))}else return[]}function Un(n,e,t){return jt(n,new ht(rr(),e,t))}function Ag(n,e,t){const s=L.fromObject(t);return jt(n,new Bt(rr(),e,s))}function Rg(n,e){return jt(n,new En(rr(),e))}function Pg(n,e,t){const s=ur(n,t);if(s){const i=hr(s),r=i.path,o=i.queryId,a=J(r,e),l=new En(or(o),a);return fr(n,r,l)}else return[]}function vc(n,e,t,s,i=!1){const r=e._path,o=n.syncPointTree_.get(r);let a=[];if(o&&(e._queryIdentifier==="default"||_c(o,e))){const l=Eg(o,e,t,s);bg(o)&&(n.syncPointTree_=n.syncPointTree_.remove(r));const c=l.removed;if(a=l.events,!i){const u=c.findIndex(h=>h._queryParams.loadsAllData())!==-1,d=n.syncPointTree_.findOnPath(r,(h,f)=>Je(f));if(u&&!d){const h=n.syncPointTree_.subtree(r);if(!h.isEmpty()){const f=Lg(h);for(let m=0;m<f.length;++m){const _=f[m],v=_.query,k=Cc(n,_);n.listenProvider_.startListening(cn(v),Cn(n,v),k.hashFn,k.onComplete)}}}!d&&c.length>0&&!s&&(u?n.listenProvider_.stopListening(cn(e),null):c.forEach(h=>{const f=n.queryToTagMap.get(xs(h));n.listenProvider_.stopListening(cn(h),f)}))}Dg(n,c)}return a}function yc(n,e,t,s){const i=ur(n,s);if(i!=null){const r=hr(i),o=r.path,a=r.queryId,l=J(o,e),c=new ht(or(a),l,t);return fr(n,o,c)}else return[]}function Ng(n,e,t,s){const i=ur(n,s);if(i){const r=hr(i),o=r.path,a=r.queryId,l=J(o,e),c=L.fromObject(t),u=new Bt(or(a),l,c);return fr(n,o,u)}else return[]}function xg(n,e,t,s=!1){const i=e._path;let r=null,o=!1;n.syncPointTree_.foreachOnPath(i,(h,f)=>{const m=J(h,i);r=r||qe(f,m),o=o||Je(f)});let a=n.syncPointTree_.get(i);a?(o=o||Je(a),r=r||qe(a,P())):(a=new fc,n.syncPointTree_=n.syncPointTree_.set(i,a));let l;r!=null?l=!0:(l=!1,r=E.EMPTY_NODE,n.syncPointTree_.subtree(i).foreachChild((f,m)=>{const _=qe(m,P());_&&(r=r.updateImmediateChild(f,_))}));const c=_c(a,e);if(!c&&!e._queryParams.loadsAllData()){const h=xs(e);g(!n.queryToTagMap.has(h),"View does not exist, but we have a tag");const f=Mg();n.queryToTagMap.set(h,f),n.tagToQueryMap.set(f,h)}const u=Ps(n.pendingWriteTree_,i);let d=wg(a,e,t,u,r,l);if(!c&&!o&&!s){const h=gc(a,e);d=d.concat(Ug(n,e,h))}return d}function bc(n,e,t){const i=n.pendingWriteTree_,r=n.syncPointTree_.findOnPath(e,(o,a)=>{const l=J(o,e),c=qe(a,l);if(c)return c});return ac(i,e,r,t,!0)}function Og(n,e){const t=e._path;let s=null;n.syncPointTree_.foreachOnPath(t,(c,u)=>{const d=J(c,t);s=s||qe(u,d)});let i=n.syncPointTree_.get(t);i?s=s||qe(i,P()):(i=new fc,n.syncPointTree_=n.syncPointTree_.set(t,i));const r=s!=null,o=r?new Ye(s,!0,!1):null,a=Ps(n.pendingWriteTree_,e._path),l=pc(i,e,a,r?o.getNode():E.EMPTY_NODE,r);return pg(l)}function jt(n,e){return wc(e,n.syncPointTree_,null,Ps(n.pendingWriteTree_,P()))}function wc(n,e,t,s){if(I(n.path))return Ec(n,e,t,s);{const i=e.get(P());t==null&&i!=null&&(t=qe(i,P()));let r=[];const o=T(n.path),a=n.operationForChild(o),l=e.children.get(o);if(l&&a){const c=t?t.getImmediateChild(o):null,u=lc(s,o);r=r.concat(wc(a,l,c,u))}return i&&(r=r.concat(dr(i,n,s,t))),r}}function Ec(n,e,t,s){const i=e.get(P());t==null&&i!=null&&(t=qe(i,P()));let r=[];return e.children.inorderTraversal((o,a)=>{const l=t?t.getImmediateChild(o):null,c=lc(s,o),u=n.operationForChild(o);u&&(r=r.concat(Ec(u,a,l,c)))}),i&&(r=r.concat(dr(i,n,s,t))),r}function Cc(n,e){const t=e.query,s=Cn(n,t);return{hashFn:()=>(fg(e)||E.EMPTY_NODE).hash(),onComplete:i=>{if(i==="ok")return s?Pg(n,t._path,s):Rg(n,t._path);{const r=Fg(i,t);return vc(n,t,null,r)}}}}function Cn(n,e){const t=xs(e);return n.queryToTagMap.get(t)}function xs(n){return n._path.toString()+"$"+n._queryIdentifier}function ur(n,e){return n.tagToQueryMap.get(e)}function hr(n){const e=n.indexOf("$");return g(e!==-1&&e<n.length-1,"Bad queryKey."),{queryId:n.substr(e+1),path:new O(n.substr(0,e))}}function fr(n,e,t){const s=n.syncPointTree_.get(e);g(s,"Missing sync point for query tag that we're tracking");const i=Ps(n.pendingWriteTree_,e);return dr(s,t,i,null)}function Lg(n){return n.fold((e,t,s)=>{if(t&&Je(t))return[Ns(t)];{let i=[];return t&&(i=mc(t)),q(s,(r,o)=>{i=i.concat(o)}),i}})}function cn(n){return n._queryParams.loadsAllData()&&!n._queryParams.isDefault()?new(Sg())(n._repo,n._path):n}function Dg(n,e){for(let t=0;t<e.length;++t){const s=e[t];if(!s._queryParams.loadsAllData()){const i=xs(s),r=n.queryToTagMap.get(i);n.queryToTagMap.delete(i),n.tagToQueryMap.delete(r)}}}function Mg(){return Ig++}function Ug(n,e,t){const s=e._path,i=Cn(n,e),r=Cc(n,t),o=n.listenProvider_.startListening(cn(e),i,r.hashFn,r.onComplete),a=n.syncPointTree_.subtree(s);if(i)g(!Je(a.value),"If we're adding a query, it shouldn't be shadowed");else{const l=a.fold((c,u,d)=>{if(!I(c)&&u&&Je(u))return[Ns(u).query];{let h=[];return u&&(h=h.concat(mc(u).map(f=>f.query))),q(d,(f,m)=>{h=h.concat(m)}),h}});for(let c=0;c<l.length;++c){const u=l[c];n.listenProvider_.stopListening(cn(u),Cn(n,u))}}return o}function Fg(n,e){let t="Unknown Error";n==="too_big"?t="The data requested exceeds the maximum size that can be accessed with a single request.":n==="permission_denied"?t="Client doesn't have permission to access the desired data.":n==="unavailable"&&(t="The service is unavailable");const s=new Error(n+" at "+e._path.toString()+": "+t);return s.code=n.toUpperCase(),s}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class pr{constructor(e){this.node_=e}getImmediateChild(e){const t=this.node_.getImmediateChild(e);return new pr(t)}node(){return this.node_}}class mr{constructor(e,t){this.syncTree_=e,this.path_=t}getImmediateChild(e){const t=$(this.path_,e);return new mr(this.syncTree_,t)}node(){return bc(this.syncTree_,this.path_)}}const Bg=function(n){return n=n||{},n.timestamp=n.timestamp||new Date().getTime(),n},sa=function(n,e,t){if(!n||typeof n!="object")return n;if(g(".sv"in n,"Unexpected leaf node or priority contents"),typeof n[".sv"]=="string")return $g(n[".sv"],e,t);if(typeof n[".sv"]=="object")return Hg(n[".sv"],e);g(!1,"Unexpected server value: "+JSON.stringify(n,null,2))},$g=function(n,e,t){switch(n){case"timestamp":return t.timestamp;default:g(!1,"Unexpected server value: "+n)}},Hg=function(n,e,t){n.hasOwnProperty("increment")||g(!1,"Unexpected server value: "+JSON.stringify(n,null,2));const s=n.increment;typeof s!="number"&&g(!1,"Unexpected increment value: "+s);const i=e.node();if(g(i!==null&&typeof i<"u","Expected ChildrenNode.EMPTY_NODE for nulls"),!i.isLeafNode())return s;const o=i.getValue();return typeof o!="number"?s:o+s},Sc=function(n,e,t,s){return gr(e,new mr(t,n),s)},Vg=function(n,e,t){return gr(n,new pr(e),t)};function gr(n,e,t){const s=n.getPriority().val(),i=sa(s,e.getImmediateChild(".priority"),t);let r;if(n.isLeafNode()){const o=n,a=sa(o.getValue(),e,t);return a!==o.getValue()||i!==o.getPriority().val()?new W(a,j(i)):n}else{const o=n;return r=o,i!==o.getPriority().val()&&(r=r.updatePriority(new W(i))),o.forEachChild(H,(a,l)=>{const c=gr(l,e.getImmediateChild(a),t);c!==l&&(r=r.updateImmediateChild(a,c))}),r}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class _r{constructor(e="",t=null,s={children:{},childCount:0}){this.name=e,this.parent=t,this.node=s}}function vr(n,e){let t=e instanceof O?e:new O(e),s=n,i=T(t);for(;i!==null;){const r=Mt(s.node.children,i)||{children:{},childCount:0};s=new _r(i,s,r),t=D(t),i=T(t)}return s}function Gt(n){return n.node.value}function Ic(n,e){n.node.value=e,Si(n)}function Tc(n){return n.node.childCount>0}function Wg(n){return Gt(n)===void 0&&!Tc(n)}function Os(n,e){q(n.node.children,(t,s)=>{e(new _r(t,n,s))})}function kc(n,e,t,s){t&&e(n),Os(n,i=>{kc(i,e,!0)})}function zg(n,e,t){let s=n.parent;for(;s!==null;){if(e(s))return!0;s=s.parent}return!1}function Fn(n){return new O(n.parent===null?n.name:Fn(n.parent)+"/"+n.name)}function Si(n){n.parent!==null&&jg(n.parent,n.name,n)}function jg(n,e,t){const s=Wg(t),i=Ce(n.node.children,e);s&&i?(delete n.node.children[e],n.node.childCount--,Si(n)):!s&&!i&&(n.node.children[e]=t.node,n.node.childCount++,Si(n))}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const Gg=/[\[\].#$\/\u0000-\u001F\u007F]/,qg=/[\[\].#$\u0000-\u001F\u007F]/,ti=10*1024*1024,yr=function(n){return typeof n=="string"&&n.length!==0&&!Gg.test(n)},Ac=function(n){return typeof n=="string"&&n.length!==0&&!qg.test(n)},Kg=function(n){return n&&(n=n.replace(/^\/*\.info(\/|$)/,"/")),Ac(n)},Yg=function(n){return n===null||typeof n=="string"||typeof n=="number"&&!Ki(n)||n&&typeof n=="object"&&Ce(n,".sv")},br=function(n,e,t){const s=t instanceof O?new lm(t,n):t;if(e===void 0)throw new Error(n+"contains undefined "+it(s));if(typeof e=="function")throw new Error(n+"contains a function "+it(s)+" with contents = "+e.toString());if(Ki(e))throw new Error(n+"contains "+e.toString()+" "+it(s));if(typeof e=="string"&&e.length>ti/3&&ks(e)>ti)throw new Error(n+"contains a string greater than "+ti+" utf8 bytes "+it(s)+" ('"+e.substring(0,50)+"...')");if(e&&typeof e=="object"){let i=!1,r=!1;if(q(e,(o,a)=>{if(o===".value")i=!0;else if(o!==".priority"&&o!==".sv"&&(r=!0,!yr(o)))throw new Error(n+" contains an invalid key ("+o+") "+it(s)+`.  Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`);cm(s,o),br(n,a,s),dm(s)}),i&&r)throw new Error(n+' contains ".value" child '+it(s)+" in addition to actual children.")}},Jg=function(n,e){let t,s;for(t=0;t<e.length;t++){s=e[t];const r=vn(s);for(let o=0;o<r.length;o++)if(!(r[o]===".priority"&&o===r.length-1)){if(!yr(r[o]))throw new Error(n+"contains an invalid key ("+r[o]+") in path "+s.toString()+`. Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`)}}e.sort(am);let i=null;for(t=0;t<e.length;t++){if(s=e[t],i!==null&&oe(i,s))throw new Error(n+"contains a path "+i.toString()+" that is ancestor of another path "+s.toString());i=s}},Qg=function(n,e,t,s){const i=qi(n,"values");if(!(e&&typeof e=="object")||Array.isArray(e))throw new Error(i+" must be an object containing the children to replace.");const r=[];q(e,(o,a)=>{const l=new O(o);if(br(i,a,$(t,l)),Zi(l)===".priority"&&!Yg(a))throw new Error(i+"contains an invalid value for '"+l.toString()+"', which must be a valid Firebase priority (a string, finite number, server value, or null).");r.push(l)}),Jg(i,r)},Rc=function(n,e,t,s){if(!Ac(t))throw new Error(qi(n,e)+'was an invalid path = "'+t+`". Paths must be non-empty strings and can't contain ".", "#", "$", "[", or "]"`)},Xg=function(n,e,t,s){t&&(t=t.replace(/^\/*\.info(\/|$)/,"/")),Rc(n,e,t)},Zg=function(n,e){const t=e.path.toString();if(typeof e.repoInfo.host!="string"||e.repoInfo.host.length===0||!yr(e.repoInfo.namespace)&&e.repoInfo.host.split(":")[0]!=="localhost"||t.length!==0&&!Kg(t))throw new Error(qi(n,"url")+`must be a valid firebase URL and the path can't contain ".", "#", "$", "[", or "]".`)};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class e_{constructor(){this.eventLists_=[],this.recursionDepth_=0}}function Pc(n,e){let t=null;for(let s=0;s<e.length;s++){const i=e[s],r=i.getPath();t!==null&&!Yl(r,t.path)&&(n.eventLists_.push(t),t=null),t===null&&(t={events:[],path:r}),t.events.push(i)}t&&n.eventLists_.push(t)}function we(n,e,t){Pc(n,t),t_(n,s=>oe(s,e)||oe(e,s))}function t_(n,e){n.recursionDepth_++;let t=!0;for(let s=0;s<n.eventLists_.length;s++){const i=n.eventLists_[s];if(i){const r=i.path;e(r)?(n_(n.eventLists_[s]),n.eventLists_[s]=null):t=!1}}t&&(n.eventLists_=[]),n.recursionDepth_--}function n_(n){for(let e=0;e<n.events.length;e++){const t=n.events[e];if(t!==null){n.events[e]=null;const s=t.getEventRunner();rn&&G("event: "+t.toString()),zt(s)}}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const s_="repo_interrupt",i_=25;class r_{constructor(e,t,s,i){this.repoInfo_=e,this.forceRestClient_=t,this.authTokenProvider_=s,this.appCheckProvider_=i,this.dataUpdateCount=0,this.statsListener_=null,this.eventQueue_=new e_,this.nextWriteId_=1,this.interceptServerDataCallback_=null,this.onDisconnect_=hs(),this.transactionQueueTree_=new _r,this.persistentConnection_=null,this.key=this.repoInfo_.toURLString()}toString(){return(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host}}function o_(n,e,t){if(n.stats_=Qi(n.repoInfo_),n.forceRestClient_||xp())n.server_=new us(n.repoInfo_,(s,i,r,o)=>{ia(n,s,i,r,o)},n.authTokenProvider_,n.appCheckProvider_),setTimeout(()=>ra(n,!0),0);else{if(typeof t<"u"&&t!==null){if(typeof t!="object")throw new Error("Only objects are supported for option databaseAuthVariableOverride");try{V(t)}catch(s){throw new Error("Invalid authOverride provided: "+s)}}n.persistentConnection_=new Ne(n.repoInfo_,e,(s,i,r,o)=>{ia(n,s,i,r,o)},s=>{ra(n,s)},s=>{l_(n,s)},n.authTokenProvider_,n.appCheckProvider_,t),n.server_=n.persistentConnection_}n.authTokenProvider_.addTokenChangeListener(s=>{n.server_.refreshAuthToken(s)}),n.appCheckProvider_.addTokenChangeListener(s=>{n.server_.refreshAppCheckToken(s.token)}),n.statsReporter_=Up(n.repoInfo_,()=>new Mm(n.stats_,n.server_)),n.infoData_=new Nm,n.infoSyncTree_=new na({startListening:(s,i,r,o)=>{let a=[];const l=n.infoData_.getNode(s._path);return l.isEmpty()||(a=Un(n.infoSyncTree_,s._path,l),setTimeout(()=>{o("ok")},0)),a},stopListening:()=>{}}),Er(n,"connected",!1),n.serverSyncTree_=new na({startListening:(s,i,r,o)=>(n.server_.listen(s,r,i,(a,l)=>{const c=o(a,l);we(n.eventQueue_,s._path,c)}),[]),stopListening:(s,i)=>{n.server_.unlisten(s,i)}})}function a_(n){const t=n.infoData_.getNode(new O(".info/serverTimeOffset")).val()||0;return new Date().getTime()+t}function wr(n){return Bg({timestamp:a_(n)})}function ia(n,e,t,s,i){n.dataUpdateCount++;const r=new O(e);t=n.interceptServerDataCallback_?n.interceptServerDataCallback_(e,t):t;let o=[];if(i)if(s){const l=as(t,c=>j(c));o=Ng(n.serverSyncTree_,r,l,i)}else{const l=j(t);o=yc(n.serverSyncTree_,r,l,i)}else if(s){const l=as(t,c=>j(c));o=Ag(n.serverSyncTree_,r,l)}else{const l=j(t);o=Un(n.serverSyncTree_,r,l)}let a=r;o.length>0&&(a=Sn(n,r)),we(n.eventQueue_,a,o)}function ra(n,e){Er(n,"connected",e),e===!1&&u_(n)}function l_(n,e){q(e,(t,s)=>{Er(n,t,s)})}function Er(n,e,t){const s=new O("/.info/"+e),i=j(t);n.infoData_.updateSnapshot(s,i);const r=Un(n.infoSyncTree_,s,i);we(n.eventQueue_,s,r)}function Nc(n){return n.nextWriteId_++}function c_(n,e,t){const s=Og(n.serverSyncTree_,e);return s!=null?Promise.resolve(s):n.server_.get(e).then(i=>{const r=j(i).withIndex(e._queryParams.getIndex());xg(n.serverSyncTree_,e,t,!0);let o;if(e._queryParams.loadsAllData())o=Un(n.serverSyncTree_,e._path,r);else{const a=Cn(n.serverSyncTree_,e);o=yc(n.serverSyncTree_,e._path,r,a)}return we(n.eventQueue_,e._path,o),vc(n.serverSyncTree_,e,t,null,!0),r},i=>(Ls(n,"get for query "+V(e)+" failed: "+i),Promise.reject(new Error(i))))}function d_(n,e,t,s){Ls(n,"update",{path:e.toString(),value:t});let i=!0;const r=wr(n),o={};if(q(t,(a,l)=>{i=!1,o[a]=Sc($(e,a),j(l),n.serverSyncTree_,r)}),i)G("update() called with empty data.  Don't do anything."),oa(n,s,"ok",void 0);else{const a=Nc(n),l=kg(n.serverSyncTree_,e,o,a);Pc(n.eventQueue_,l),n.server_.merge(e.toString(),t,(c,u)=>{const d=c==="ok";d||Z("update at "+e+" failed: "+c);const h=ot(n.serverSyncTree_,a,!d),f=h.length>0?Sn(n,e):e;we(n.eventQueue_,f,h),oa(n,s,c,u)}),q(t,c=>{const u=Mc(n,$(e,c));Sn(n,u)}),we(n.eventQueue_,e,[])}}function u_(n){Ls(n,"onDisconnectEvents");const e=wr(n),t=hs();vi(n.onDisconnect_,P(),(i,r)=>{const o=Sc(i,r,n.serverSyncTree_,e);sc(t,i,o)});let s=[];vi(t,P(),(i,r)=>{s=s.concat(Un(n.serverSyncTree_,i,r));const o=Mc(n,i);Sn(n,o)}),n.onDisconnect_=hs(),we(n.eventQueue_,P(),s)}function h_(n){n.persistentConnection_&&n.persistentConnection_.interrupt(s_)}function Ls(n,...e){let t="";n.persistentConnection_&&(t=n.persistentConnection_.id+":"),G(t,...e)}function oa(n,e,t,s){e&&zt(()=>{if(t==="ok")e(null);else{const i=(t||"error").toUpperCase();let r=i;s&&(r+=": "+s);const o=new Error(r);o.code=i,e(o)}})}function xc(n,e,t){return bc(n.serverSyncTree_,e,t)||E.EMPTY_NODE}function Cr(n,e=n.transactionQueueTree_){if(e||Ds(n,e),Gt(e)){const t=Lc(n,e);g(t.length>0,"Sending zero length transaction queue"),t.every(i=>i.status===0)&&f_(n,Fn(e),t)}else Tc(e)&&Os(e,t=>{Cr(n,t)})}function f_(n,e,t){const s=t.map(c=>c.currentWriteId),i=xc(n,e,s);let r=i;const o=i.hash();for(let c=0;c<t.length;c++){const u=t[c];g(u.status===0,"tryToSendTransactionQueue_: items in queue should all be run."),u.status=1,u.retryCount++;const d=J(e,u.path);r=r.updateChild(d,u.currentOutputSnapshotRaw)}const a=r.val(!0),l=e;n.server_.put(l.toString(),a,c=>{Ls(n,"transaction put response",{path:l.toString(),status:c});let u=[];if(c==="ok"){const d=[];for(let h=0;h<t.length;h++)t[h].status=2,u=u.concat(ot(n.serverSyncTree_,t[h].currentWriteId)),t[h].onComplete&&d.push(()=>t[h].onComplete(null,!0,t[h].currentOutputSnapshotResolved)),t[h].unwatcher();Ds(n,vr(n.transactionQueueTree_,e)),Cr(n,n.transactionQueueTree_),we(n.eventQueue_,e,u);for(let h=0;h<d.length;h++)zt(d[h])}else{if(c==="datastale")for(let d=0;d<t.length;d++)t[d].status===3?t[d].status=4:t[d].status=0;else{Z("transaction at "+l.toString()+" failed: "+c);for(let d=0;d<t.length;d++)t[d].status=4,t[d].abortReason=c}Sn(n,e)}},o)}function Sn(n,e){const t=Oc(n,e),s=Fn(t),i=Lc(n,t);return p_(n,i,s),s}function p_(n,e,t){if(e.length===0)return;const s=[];let i=[];const o=e.filter(a=>a.status===0).map(a=>a.currentWriteId);for(let a=0;a<e.length;a++){const l=e[a],c=J(t,l.path);let u=!1,d;if(g(c!==null,"rerunTransactionsUnderNode_: relativePath should not be null."),l.status===4)u=!0,d=l.abortReason,i=i.concat(ot(n.serverSyncTree_,l.currentWriteId,!0));else if(l.status===0)if(l.retryCount>=i_)u=!0,d="maxretry",i=i.concat(ot(n.serverSyncTree_,l.currentWriteId,!0));else{const h=xc(n,l.path,o);l.currentInputSnapshot=h;const f=e[a].update(h.val());if(f!==void 0){br("transaction failed: Data returned ",f,l.path);let m=j(f);typeof f=="object"&&f!=null&&Ce(f,".priority")||(m=m.updatePriority(h.getPriority()));const v=l.currentWriteId,k=wr(n),F=Vg(m,h,k);l.currentOutputSnapshotRaw=m,l.currentOutputSnapshotResolved=F,l.currentWriteId=Nc(n),o.splice(o.indexOf(v),1),i=i.concat(Tg(n.serverSyncTree_,l.path,F,l.currentWriteId,l.applyLocally)),i=i.concat(ot(n.serverSyncTree_,v,!0))}else u=!0,d="nodata",i=i.concat(ot(n.serverSyncTree_,l.currentWriteId,!0))}we(n.eventQueue_,t,i),i=[],u&&(e[a].status=2,function(h){setTimeout(h,Math.floor(0))}(e[a].unwatcher),e[a].onComplete&&(d==="nodata"?s.push(()=>e[a].onComplete(null,!1,e[a].currentInputSnapshot)):s.push(()=>e[a].onComplete(new Error(d),!1,null))))}Ds(n,n.transactionQueueTree_);for(let a=0;a<s.length;a++)zt(s[a]);Cr(n,n.transactionQueueTree_)}function Oc(n,e){let t,s=n.transactionQueueTree_;for(t=T(e);t!==null&&Gt(s)===void 0;)s=vr(s,t),e=D(e),t=T(e);return s}function Lc(n,e){const t=[];return Dc(n,e,t),t.sort((s,i)=>s.order-i.order),t}function Dc(n,e,t){const s=Gt(e);if(s)for(let i=0;i<s.length;i++)t.push(s[i]);Os(e,i=>{Dc(n,i,t)})}function Ds(n,e){const t=Gt(e);if(t){let s=0;for(let i=0;i<t.length;i++)t[i].status!==2&&(t[s]=t[i],s++);t.length=s,Ic(e,t.length>0?t:void 0)}Os(e,s=>{Ds(n,s)})}function Mc(n,e){const t=Fn(Oc(n,e)),s=vr(n.transactionQueueTree_,e);return zg(s,i=>{ni(n,i)}),ni(n,s),kc(s,i=>{ni(n,i)}),t}function ni(n,e){const t=Gt(e);if(t){const s=[];let i=[],r=-1;for(let o=0;o<t.length;o++)t[o].status===3?(g(r===o-1,"All SENT_NEEDS_ABORT items should be at beginning of queue."),r=o):t[o].status===1?(g(r===o-1,"All SENT items should be at beginning of queue."),r=o,t[o].status=3,t[o].abortReason="set"):(g(t[o].status===0,"Unexpected transaction status in abort"),t[o].unwatcher(),i=i.concat(ot(n.serverSyncTree_,t[o].currentWriteId,!0)),t[o].onComplete&&s.push(t[o].onComplete.bind(null,new Error("set"),!1,null)));r===-1?Ic(e,void 0):t.length=r+1,we(n.eventQueue_,Fn(e),i);for(let o=0;o<s.length;o++)zt(s[o])}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function m_(n){let e="";const t=n.split("/");for(let s=0;s<t.length;s++)if(t[s].length>0){let i=t[s];try{i=decodeURIComponent(i.replace(/\+/g," "))}catch{}e+="/"+i}return e}function g_(n){const e={};n.charAt(0)==="?"&&(n=n.substring(1));for(const t of n.split("&")){if(t.length===0)continue;const s=t.split("=");s.length===2?e[decodeURIComponent(s[0])]=decodeURIComponent(s[1]):Z(`Invalid query segment '${t}' in query '${n}'`)}return e}const aa=function(n,e){const t=__(n),s=t.namespace;t.domain==="firebase.com"&&Oe(t.host+" is no longer supported. Please use <YOUR FIREBASE>.firebaseio.com instead"),(!s||s==="undefined")&&t.domain!=="localhost"&&Oe("Cannot parse Firebase url. Please use https://<YOUR FIREBASE>.firebaseio.com"),t.secure||Sp();const i=t.scheme==="ws"||t.scheme==="wss";return{repoInfo:new Bl(t.host,t.secure,s,i,e,"",s!==t.subdomain),path:new O(t.pathString)}},__=function(n){let e="",t="",s="",i="",r="",o=!0,a="https",l=443;if(typeof n=="string"){let c=n.indexOf("//");c>=0&&(a=n.substring(0,c-1),n=n.substring(c+2));let u=n.indexOf("/");u===-1&&(u=n.length);let d=n.indexOf("?");d===-1&&(d=n.length),e=n.substring(0,Math.min(u,d)),u<d&&(i=m_(n.substring(u,d)));const h=g_(n.substring(Math.min(n.length,d)));c=e.indexOf(":"),c>=0?(o=a==="https"||a==="wss",l=parseInt(e.substring(c+1),10)):c=e.length;const f=e.slice(0,c);if(f.toLowerCase()==="localhost")t="localhost";else if(f.split(".").length<=2)t=f;else{const m=e.indexOf(".");s=e.substring(0,m).toLowerCase(),t=e.substring(m+1),r=s}"ns"in h&&(r=h.ns)}return{host:e,port:l,domain:t,subdomain:s,secure:o,scheme:a,pathString:i,namespace:r}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class v_{constructor(e,t,s,i){this.eventType=e,this.eventRegistration=t,this.snapshot=s,this.prevName=i}getPath(){const e=this.snapshot.ref;return this.eventType==="value"?e._path:e.parent._path}getEventType(){return this.eventType}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.getPath().toString()+":"+this.eventType+":"+V(this.snapshot.exportVal())}}class y_{constructor(e,t,s){this.eventRegistration=e,this.error=t,this.path=s}getPath(){return this.path}getEventType(){return"cancel"}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.path.toString()+":cancel"}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class b_{constructor(e,t){this.snapshotCallback=e,this.cancelCallback=t}onValue(e,t){this.snapshotCallback.call(null,e,t)}onCancel(e){return g(this.hasCancelCallback,"Raising a cancel event on a listener with no cancel callback"),this.cancelCallback.call(null,e)}get hasCancelCallback(){return!!this.cancelCallback}matches(e){return this.snapshotCallback===e.snapshotCallback||this.snapshotCallback.userCallback!==void 0&&this.snapshotCallback.userCallback===e.snapshotCallback.userCallback&&this.snapshotCallback.context===e.snapshotCallback.context}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */class Sr{constructor(e,t,s,i){this._repo=e,this._path=t,this._queryParams=s,this._orderByCalled=i}get key(){return I(this._path)?null:Zi(this._path)}get ref(){return new Le(this._repo,this._path)}get _queryIdentifier(){const e=Go(this._queryParams),t=Yi(e);return t==="{}"?"default":t}get _queryObject(){return Go(this._queryParams)}isEqual(e){if(e=On(e),!(e instanceof Sr))return!1;const t=this._repo===e._repo,s=Yl(this._path,e._path),i=this._queryIdentifier===e._queryIdentifier;return t&&s&&i}toJSON(){return this.toString()}toString(){return this._repo.toString()+om(this._path)}}class Le extends Sr{constructor(e,t){super(e,t,new sr,!1)}get parent(){const e=Kl(this._path);return e===null?null:new Le(this._repo,e)}get root(){let e=this;for(;e.parent!==null;)e=e.parent;return e}}class In{constructor(e,t,s){this._node=e,this.ref=t,this._index=s}get priority(){return this._node.getPriority().val()}get key(){return this.ref.key}get size(){return this._node.numChildren()}child(e){const t=new O(e),s=Ii(this.ref,e);return new In(this._node.getChild(t),s,H)}exists(){return!this._node.isEmpty()}exportVal(){return this._node.val(!0)}forEach(e){return this._node.isLeafNode()?!1:!!this._node.forEachChild(this._index,(s,i)=>e(new In(i,Ii(this.ref,s),H)))}hasChild(e){const t=new O(e);return!this._node.getChild(t).isEmpty()}hasChildren(){return this._node.isLeafNode()?!1:!this._node.isEmpty()}toJSON(){return this.exportVal()}val(){return this._node.val()}}function pt(n,e){return n=On(n),n._checkNotDeleted("ref"),e!==void 0?Ii(n._root,e):n._root}function Ii(n,e){return n=On(n),T(n._path)===null?Xg("child","path",e):Rc("child","path",e),new Le(n._repo,$(n._path,e))}function Uc(n,e){Qg("update",e,n._path);const t=new Gi;return d_(n._repo,n._path,e,t.wrapCallback(()=>{})),t.promise}function Tn(n){n=On(n);const e=new b_(()=>{}),t=new Ir(e);return c_(n._repo,n,t).then(s=>new In(s,new Le(n._repo,n._path),n._queryParams.getIndex()))}class Ir{constructor(e){this.callbackContext=e}respondsTo(e){return e==="value"}createEvent(e,t){const s=t._queryParams.getIndex();return new v_("value",this,new In(e.snapshotNode,new Le(t._repo,t._path),s))}getEventRunner(e){return e.getEventType()==="cancel"?()=>this.callbackContext.onCancel(e.error):()=>this.callbackContext.onValue(e.snapshot,null)}createCancelEvent(e,t){return this.callbackContext.hasCancelCallback?new y_(this,e,t):null}matches(e){return e instanceof Ir?!e.callbackContext||!this.callbackContext?!0:e.callbackContext.matches(this.callbackContext):!1}hasAnyCallback(){return this.callbackContext!==null}}vg(Le);Cg(Le);/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */const w_="FIREBASE_DATABASE_EMULATOR_HOST",Ti={};let E_=!1;function C_(n,e,t,s){const i=e.lastIndexOf(":"),r=e.substring(0,i),o=Sl(r);n.repoInfo_=new Bl(e,o,n.repoInfo_.namespace,n.repoInfo_.webSocketOnly,n.repoInfo_.nodeAdmin,n.repoInfo_.persistenceKey,n.repoInfo_.includeNamespaceInQueryParams,!0,t),s&&(n.authTokenProvider_=s)}function S_(n,e,t,s,i){let r=s||n.options.databaseURL;r===void 0&&(n.options.projectId||Oe("Can't determine Firebase Database URL. Be sure to include  a Project ID when calling firebase.initializeApp()."),G("Using default host for project ",n.options.projectId),r=`${n.options.projectId}-default-rtdb.firebaseio.com`);let o=aa(r,i),a=o.repoInfo,l;typeof process<"u"&&Ao&&(l=Ao[w_]),l?(r=`http://${l}?ns=${a.namespace}`,o=aa(r,i),a=o.repoInfo):o.repoInfo.secure;const c=new Lp(n.name,n.options,e);Zg("Invalid Firebase Database URL",o),I(o.path)||Oe("Database URL must point to the root of a Firebase Database (not including a child path).");const u=T_(a,n,c,new Op(n,t));return new k_(u,n)}function I_(n,e){const t=Ti[e];(!t||t[n.key]!==n)&&Oe(`Database ${e}(${n.repoInfo_}) has already been deleted.`),h_(n),delete t[n.key]}function T_(n,e,t,s){let i=Ti[e.name];i||(i={},Ti[e.name]=i);let r=i[n.toURLString()];return r&&Oe("Database initialized multiple times. Please make sure the format of the database URL matches with each database() call."),r=new r_(n,E_,t,s),i[n.toURLString()]=r,r}class k_{constructor(e,t){this._repoInternal=e,this.app=t,this.type="database",this._instanceStarted=!1}get _repo(){return this._instanceStarted||(o_(this._repoInternal,this.app.options.appId,this.app.options.databaseAuthVariableOverride),this._instanceStarted=!0),this._repoInternal}get _root(){return this._rootInternal||(this._rootInternal=new Le(this._repo,P())),this._rootInternal}_delete(){return this._rootInternal!==null&&(I_(this._repo,this.app.name),this._repoInternal=null,this._rootInternal=null),Promise.resolve()}_checkNotDeleted(e){this._rootInternal===null&&Oe("Cannot call "+e+" on a deleted database.")}}function A_(n=Di(),e){const t=Li(n,"database").getImmediate({identifier:e});if(!t._instanceStarted){const s=op("database");s&&R_(t,...s)}return t}function R_(n,e,t,s={}){n=On(n),n._checkNotDeleted("useEmulator");const i=`${e}:${t}`,r=n._repoInternal;if(n._instanceStarted){if(i===n._repoInternal.repoInfo_.host&&Cl(s,r.repoInfo_.emulatorOptions))return;Oe("connectDatabaseEmulator() cannot initialize or alter the emulator configuration after the database instance has started.")}let o;if(r.repoInfo_.nodeAdmin)s.mockUserToken&&Oe('mockUserToken is not supported by the Admin SDK. For client access with mock users, please use the "firebase" package instead of "firebase-admin".'),o=new Xn(Xn.OWNER);else if(s.mockUserToken){const a=typeof s.mockUserToken=="string"?s.mockUserToken:ap(s.mockUserToken,n.app.options.projectId);o=new Xn(a)}Sl(e)&&gp(e),C_(r,i,s,o)}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function P_(n){vp(Ht),Lt(new _p("database",(e,{instanceIdentifier:t})=>{const s=e.getProvider("app").getImmediate(),i=e.getProvider("auth-internal"),r=e.getProvider("app-check-internal");return S_(s,i,r,t)},"PUBLIC").setMultipleInstances(!0)),at(Ro,Po,n),at(Ro,Po,"esm2020")}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */Ne.prototype.simpleListen=function(n,e){this.sendRequest("q",{p:n},e)};Ne.prototype.echo=function(n,e){this.sendRequest("echo",{d:n},e)};P_();const N_=/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/;function le(n){return String(n||"").trim().replace(/^v/i,"")}function Fc(n){return`v${le(n).replace(/[.#$/[\]]/g,"_")}`}function ki(n){const e=String(n||"").trim().match(N_);if(!e)return null;const[,t,s,i,r]=e;return{major:Number(t),minor:Number(s),patch:Number(i),prerelease:r?r.split("."):[]}}function _e(n){return ki(n)!==null}function x_(n,e){if(n.length===0&&e.length===0)return 0;if(n.length===0)return 1;if(e.length===0)return-1;const t=Math.max(n.length,e.length);for(let s=0;s<t;s+=1){if(s>=n.length)return-1;if(s>=e.length)return 1;const i=n[s],r=e[s],o=/^\d+$/.test(i),a=/^\d+$/.test(r);if(o&&a){const l=Number(i)-Number(r);if(l!==0)return l>0?1:-1}else{if(o!==a)return o?-1:1;if(i!==r)return i>r?1:-1}}return 0}function Tr(n,e){const t=ki(n),s=ki(e);if(!t||!s)return null;for(const i of["major","minor","patch"]){if(t[i]>s[i])return 1;if(t[i]<s[i])return-1}return x_(t.prerelease,s.prerelease)}const la="".replace(/\/+$/,"");function Be(){if(!os)throw new Error("Firebase is not configured. Set the VITE_FIREBASE_* values and rebuild the portal.");if(!la)throw new Error("Realtime Database is not configured. Set VITE_FIREBASE_DATABASE_URL in the build environment and rebuild the portal.");return A_(os,la)}function O_(n){if(/PERMISSION_DENIED|permission denied/i.test(`${(n==null?void 0:n.code)||""} ${(n==null?void 0:n.message)||""}`)){const e=new Error("Realtime Database denied access. Check database.rules.json and add your Firebase Auth UID as true under updaterAdmins in Realtime Database.");return e.status=403,e}return n}async function $e(n){try{const e=await Se.getCurrentUserId();if((await Tn(pt(n,`updaterAdmins/${e}`))).val()!==!0){const s=new Error(`This Firebase account is not authorized to manage releases. Add updaterAdmins/${e} = true in Realtime Database.`);throw s.status=403,s}return e}catch(e){throw O_(e)}}const ca="".replace(/\/+$/,""),L_=ca?`${ca}/updater/active.json`:"";function jn(n){return Fc(n).toLowerCase()}function si(n){if(typeof n!="string"||!/^v[a-z0-9_+-]+$/i.test(n))throw new Error("Invalid release key.");return n}function D_(n){const e=le(n.version);if(!_e(e))throw new Error("Version must use semantic version format, for example 1.3.0.");const t=(o,a)=>{let l;try{l=new URL(String(o||""))}catch{throw new Error(`${a} must be a valid HTTPS URL.`)}if(l.protocol!=="https:")throw new Error(`${a} must be a valid HTTPS URL.`);return l.href},s=String(n.fileName||"").trim();if(!s||s.length>255||/[\\/]/.test(s))throw new Error("Enter a valid installer filename.");const i=String(n.sha512||"").trim();if(i.length<20||i.length>512)throw new Error("A valid SHA-512 checksum is required.");const r=n.size==null||n.size===""?null:Number(n.size);if(r!==null&&(!Number.isSafeInteger(r)||r<=0))throw new Error("File size must be a positive integer number of bytes.");return{version:e,downloadUrl:t(n.downloadUrl,"downloadUrl"),latestYmlUrl:t(n.latestYmlUrl,"latestYmlUrl"),fileName:s,sha512:i,size:r,mandatory:n.mandatory===!0||n.mandatory==="true",releaseNotes:String(n.releaseNotes||"").slice(0,2e4)}}async function pe(n){const[e,t]=await Promise.all([Tn(pt(n,"updater/active")),Tn(pt(n,"updater/releases"))]);return{activeRelease:e.val()||null,history:t.val()||{}}}async function Gn(n,e){const t=Object.fromEntries(Object.entries(e).map(([s,i])=>[`updater/${s}`,i]));await Uc(pt(n),t)}const Et={getFeedEndpoint(){return L_},async fetchState(){const n=Be();return await $e(n),pe(n)},async publishRelease(n){const e=Be(),t=await $e(e),s={...D_(n),publishedAt:Date.now(),publishedBy:t},i=jn(s.version),r=await pe(e),o={active:s,[`releases/${i}`]:s};if(r.activeRelease){const a=jn(r.activeRelease.version);a!==i&&(o[`releases/${a}`]=r.history[a]||r.activeRelease)}return await Gn(e,o),pe(e)},async promoteRelease(n){const e=Be();await $e(e);const t=si(n),i=(await pe(e)).history[t];if(!i)throw new Error("Selected release was not found in the registry.");const r={...i,promotedAt:Date.now()};return await Gn(e,{active:r,[`releases/${t}`]:r}),pe(e)},async deleteHistoryEntry(n){const e=Be();await $e(e);const t=si(n),s=await pe(e);if(!s.history[t])throw new Error("Release was not found.");const i=s.activeRelease;if(i&&jn(i.version)===t)throw new Error("Promote another release before deleting the active release.");return await Gn(e,{[`releases/${t}`]:null}),(await pe(e)).history},async clearHistory(){const n=Be();await $e(n);const e=await pe(n),t=e.activeRelease?jn(e.activeRelease.version):null,s=Object.keys(e.history).filter(i=>i!==t).reduce((i,r)=>(i[`releases/${si(r)}`]=null,i),{});return Object.keys(s).length&&await Gn(n,s),(await pe(n)).history},async simulateUpdate(n,e){const t=Be();await $e(t);const{activeRelease:s}=await pe(t);if(!s)return{outcome:"no-release",updateAvailable:!1,activeRelease:null};const i=e?{...s,version:le(e)}:s;if(!_e(i.version))throw new Error("Remote version must be valid semantic version.");if(!_e(n))throw new Error("Installed version must be valid semantic version (MAJOR.MINOR.PATCH).");const r=Tr(i.version,n);return{outcome:r>0?i.mandatory?"mandatory-update":"update-available":r===0?"up-to-date":"ahead-of-release",updateAvailable:r>0,activeRelease:i}}};var te=Uint8Array,Tt=Uint16Array,M_=Int32Array,Bc=new te([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),$c=new te([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),U_=new te([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Hc=function(n,e){for(var t=new Tt(31),s=0;s<31;++s)t[s]=e+=1<<n[s-1];for(var i=new M_(t[30]),s=1;s<30;++s)for(var r=t[s];r<t[s+1];++r)i[r]=r-t[s]<<5|s;return{b:t,r:i}},Vc=Hc(Bc,2),Wc=Vc.b,F_=Vc.r;Wc[28]=258,F_[258]=28;var B_=Hc($c,0),$_=B_.b,Ai=new Tt(32768);for(var M=0;M<32768;++M){var Fe=(M&43690)>>1|(M&21845)<<1;Fe=(Fe&52428)>>2|(Fe&13107)<<2,Fe=(Fe&61680)>>4|(Fe&3855)<<4,Ai[M]=((Fe&65280)>>8|(Fe&255)<<8)>>1}var dn=function(n,e,t){for(var s=n.length,i=0,r=new Tt(e);i<s;++i)n[i]&&++r[n[i]-1];var o=new Tt(e);for(i=1;i<e;++i)o[i]=o[i-1]+r[i-1]<<1;var a;if(t){a=new Tt(1<<e);var l=15-e;for(i=0;i<s;++i)if(n[i])for(var c=i<<4|n[i],u=e-n[i],d=o[n[i]-1]++<<u,h=d|(1<<u)-1;d<=h;++d)a[Ai[d]>>l]=c}else for(a=new Tt(s),i=0;i<s;++i)n[i]&&(a[i]=Ai[o[n[i]-1]++]>>15-n[i]);return a},Bn=new te(288);for(var M=0;M<144;++M)Bn[M]=8;for(var M=144;M<256;++M)Bn[M]=9;for(var M=256;M<280;++M)Bn[M]=7;for(var M=280;M<288;++M)Bn[M]=8;var zc=new te(32);for(var M=0;M<32;++M)zc[M]=5;var H_=dn(Bn,9,1),V_=dn(zc,5,1),ii=function(n){for(var e=n[0],t=1;t<n.length;++t)n[t]>e&&(e=n[t]);return e},ce=function(n,e,t){var s=e/8|0;return(n[s]|n[s+1]<<8)>>(e&7)&t},ri=function(n,e){var t=e/8|0;return(n[t]|n[t+1]<<8|n[t+2]<<16)>>(e&7)},W_=function(n){return(n+7)/8|0},kr=function(n,e,t){return(e==null||e<0)&&(e=0),(t==null||t>n.length)&&(t=n.length),new te(n.subarray(e,t))},z_=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","invalid extra field","date not in range 1980-2099","filename too long","stream finishing","invalid zip data","comment too long"],ee=function(n,e,t){var s=new Error(e||z_[n]);if(s.code=n,Error.captureStackTrace&&Error.captureStackTrace(s,ee),!t)throw s;return s},j_=function(n,e,t,s){var i=n.length,r=s?s.length:0,o=i*8,a=!t,l=e.i,c=a||l!=2,u=e.f||0,d=e.p||0,h=e.b||0,f=e.l,m=e.d,_=e.m,v=e.n;if(!i||u&&!f)return a?new te(0):t.subarray(0,e.b||0);a&&(t=new te(i*3));var k=function(Fr){var Br=t.length;if(Fr>Br){var $r=new te(Math.max(Br*2,Fr));$r.set(t),t=$r}};do{if(!f){u=ce(n,d,1);var F=ce(n,d+1,3);if(d+=3,F)if(F==1)f=H_,m=V_,_=9,v=5;else if(F==2){var vt=ce(n,d,31)+257,y=ce(n,d+10,15)+4,b=vt+ce(n,d+5,31)+1;d+=14;for(var B=new te(b),N=new te(19),A=0;A<y;++A)N[U_[A]]=ce(n,d+A*3,7);d+=y*3;for(var Y=ii(N),se=(1<<Y)-1,De=dn(N,Y,1),A=0;A<b;){var Or=De[ce(n,d,se)];d+=Or&15;var U=Or>>4;if(U<16)B[A++]=U;else{var yt=0,$n=0;for(U==16?($n=3+ce(n,d,3),d+=2,yt=B[A-1]):U==17?($n=3+ce(n,d,7),d+=3):U==18&&($n=11+ce(n,d,127),d+=7);$n--;)B[A++]=yt}}var Lr=B.subarray(0,vt),Me=B.subarray(vt);_=ii(Lr),v=ii(Me),f=dn(Lr,_,1),m=dn(Me,v,1)}else ee(1);else{var U=W_(d)+4,K=n[U-4]|n[U-3]<<8,ne=U+K;if(ne>i){ee(0);break}c&&k(h+K),t.set(n.subarray(U,Math.min(ne,U+t.length-h)),h),e.b=h+=K,e.p=d=ne*8,e.f=u;continue}if(d>o){ee(0);break}}c&&k(h+131072);for(var Gc=(1<<_)-1,qc=(1<<v)-1,Us=d;;Us=d){var yt=f[ri(n,d)&Gc],bt=yt>>4;if(d+=yt&15,d>o){ee(0);break}if(yt||ee(2),bt<256)t[h++]=bt;else if(bt==256){Us=d,f=null;break}else{var Dr=bt-254;if(bt>264){var A=bt-257,qt=Bc[A];Dr=ce(n,d,(1<<qt)-1)+Wc[A],d+=qt}var Fs=m[ri(n,d)&qc],Bs=Fs>>4;Fs||ee(3),d+=Fs&15;var Me=$_[Bs];if(Bs>3){var qt=$c[Bs];Me+=ri(n,d)&(1<<qt)-1,d+=qt}if(d>o){ee(0);break}c&&k(h+131072);var Mr=h+Dr;if(h<Me){var Ur=r-Me,Kc=Math.min(Me,Mr);for(Ur+h<0&&ee(3);h<Kc;++h)t[h]=s[Ur+h]}for(;h<Mr;++h)t[h]=t[h-Me]}}e.l=f,e.p=Us,e.b=h,e.f=u,f&&(u=1,e.m=_,e.d=m,e.n=v)}while(!u&&(c||h<t.length));return h!=t.length&&a?kr(t,0,h):t.subarray(0,h)},G_=new te(0),ge=function(n,e){return n[e]|n[e+1]<<8},re=function(n,e){return(n[e]|n[e+1]<<8|n[e+2]<<16|n[e+3]<<24)>>>0},un=function(n,e){return re(n,e)+re(n,e+4)*4294967296};function q_(n,e){return j_(n,{i:2},e&&e.out,e&&e.dictionary)}var Ri=typeof TextDecoder<"u"&&new TextDecoder,K_=0;try{Ri.decode(G_,{stream:!0}),K_=1}catch{}var Y_=function(n){for(var e="",t=0;;){var s=n[t++],i=(s>127)+(s>223)+(s>239);if(t+i>n.length)return{s:e,r:kr(n,t-1)};i?i==3?(s=((s&15)<<18|(n[t++]&63)<<12|(n[t++]&63)<<6|n[t++]&63)-65536,e+=String.fromCharCode(55296|s>>10,56320|s&1023)):i&1?e+=String.fromCharCode((s&31)<<6|n[t++]&63):e+=String.fromCharCode((s&15)<<12|(n[t++]&63)<<6|n[t++]&63):e+=String.fromCharCode(s)}};function bs(n,e){if(e){for(var t="",s=0;s<n.length;s+=16384)t+=String.fromCharCode.apply(null,n.subarray(s,s+16384));return t}else{if(Ri)return Ri.decode(n);var i=Y_(n),r=i.s,t=i.r;return t.length&&ee(8),r}}var J_=function(n,e){return e+30+ge(n,e+26)+ge(n,e+28)},Q_=function(n,e,t){return e?bs(n):t?t(n):bs(n,!0)},X_=function(n){return new Date((n>>25)+1980,(n>>21&15)-1,n>>16&31,n>>11&31,n>>5&63,(n&31)<<1)},Z_=function(n,e,t){var s=ge(n,e+28),i=ge(n,e+30),r=Q_(n.subarray(e+46,e+46+s),ge(n,e+8)&2048,t),o=e+46+s,a=ev(n,o,i,re(n,e+20),re(n,e+24),re(n,e+42)),l=a[0],c=a[1],u=a[2];return[ge(n,e+10),X_(re(n,e+12)),l,c,r,o+i+ge(n,e+32),re(n,e+38),u]},ev=function(n,e,t,s,i,r){var o=s==4294967295,a=i==4294967295,l=r==4294967295,c=e+t,u=o+a+l;if(u){for(;e+4<c;e+=4+ge(n,e+2))if(ge(n,e)==1)return[o?un(n,e+4+8*a):s,a?un(n,e+4):i,l?un(n,e+4+8*(a+o)):r,1]}return[s,i,r,0]};function tv(n,e){for(var t=Object.create(null),s=n.length,i=s-22;re(n,i)!=101010256;--i)(i<0||s-i>65558)&&ee(13);var r=ge(n,i+8),o=re(n,i+16);if(re(n,i-20)==117853008){var a=un(n,i-12);re(n,a)==101075792&&(r=re(n,a+32),o=un(n,a+48))}if(!r)return t;for(var l=e,c=0;c<r;++c){var u=Z_(n,o,l),d=u[0];u[1];var h=u[2],f=u[3],m=u[4],_=u[5];u[6];var v=u[7],k=J_(n,v);o=_,(o>s||k+h>s||d==8&&f>h*1032)&&ee(13),d?d==8?t[m]=q_(n.subarray(k,k+h),{out:new te(f)}):ee(14,"unknown compression type "+d):t[m]=kr(n,k,k+h)}return t}const Ar=256*1024,jc=1024*1024,nv=128*1024,sv=/^[a-z][a-z0-9_-]{0,47}$/;function iv(n){const e=new DataView(n.buffer,n.byteOffset,n.byteLength),t=Math.max(0,n.length-65557);let s=-1;for(let l=n.length-22;l>=t;l-=1)if(e.getUint32(l,!0)===101010256){s=l;break}if(s<0||e.getUint16(s+4,!0)!==0||e.getUint16(s+6,!0)!==0||e.getUint16(s+8,!0)!==e.getUint16(s+10,!0))throw new Error("Tool ZIP has an invalid or multi-disk directory.");const i=e.getUint16(s+10,!0),r=e.getUint32(s+12,!0);let o=e.getUint32(s+16,!0);if(i===0||i>64||o+r>s)throw new Error("Tool ZIP has an invalid file directory.");let a=0;for(let l=0;l<i;l+=1){if(e.getUint32(o,!0)!==33639248)throw new Error("Tool ZIP has a malformed file entry.");const c=e.getUint16(o+8,!0),u=e.getUint16(o+10,!0),d=e.getUint32(o+20,!0),h=e.getUint32(o+24,!0),f=e.getUint16(o+28,!0),m=e.getUint16(o+30,!0),_=e.getUint16(o+32,!0);if(c&1||u!==0&&u!==8||d===4294967295||h===4294967295)throw new Error("Tool ZIP uses encryption, unsupported compression, or ZIP64.");if(a+=h,a>jc||d>n.length)throw new Error("Tool ZIP expands beyond the 1 MB unpacked size limit.");if(o+=46+f+m+_,o>s)throw new Error("Tool ZIP has a malformed file directory.")}}function Rr(n){if(!(n instanceof Uint8Array)||n.length===0||n.length>Ar)throw new Error("Tool ZIP must be between 1 byte and 256 KB.");iv(n);const e=tv(n),t=Object.keys(e);if(t.length>64)throw new Error("Tool ZIP cannot contain more than 64 files.");let s=0;for(const c of t){if(!c||c.startsWith("/")||c.includes("\\")||c.split("/").some(u=>u===".."||u==="."))throw new Error(`Tool ZIP contains an unsafe path: ${c}`);if(s+=e[c].length,s>jc)throw new Error("Tool ZIP expands beyond the 1 MB unpacked size limit.")}const i=e["tool-bundle.json"];if(!i)throw new Error("Tool ZIP must contain a root tool-bundle.json manifest.");let r;try{r=JSON.parse(bs(i))}catch{throw new Error("tool-bundle.json must contain valid JSON.")}if(!Array.isArray(r.tools)||r.tools.length===0||r.tools.length>32)throw new Error("The bundle manifest must define between 1 and 32 tools.");const o=new Set,a=r.tools.map(c=>{const u=String((c==null?void 0:c.id)||"").trim(),d=String((c==null?void 0:c.name)||"").trim(),h=String((c==null?void 0:c.description)||"").trim(),f=String((c==null?void 0:c.entry)||"").trim(),m=c==null?void 0:c.parameters;if(!sv.test(u)||o.has(u))throw new Error(`Tool ID "${u}" is invalid or duplicated.`);if(o.add(u),!d||d.length>80||!h||h.length>500)throw new Error(`Tool "${u}" needs a name and a description (80 and 500 characters max).`);if(!f||f.startsWith("/")||f.includes("/")||f.includes("\\")||f.split("/").some(_=>_===".."||_===".")||!f.endsWith(".js")||!e[f])throw new Error(`Tool "${u}" must reference an included JavaScript entry file.`);if(!m||typeof m!="object"||Array.isArray(m)||m.type!=="object"||JSON.stringify(m).length>32*1024)throw new Error(`Tool "${u}" must define an object parameters schema under 32 KB.`);if(e[f].length>nv)throw new Error(`Tool source "${f}" exceeds the 128 KB limit.`);return{id:u,name:d,description:h,entry:f,parameters:m}}),l=Object.fromEntries(t.filter(c=>c.endsWith(".js")).map(c=>[c,bs(e[c])]));if(Object.keys(l).length!==a.length)throw new Error("The ZIP must contain exactly one JavaScript entry file per tool.");return{tools:a,files:l}}function rv(n){let e="";for(let t=0;t<n.length;t+=32768)e+=String.fromCharCode(...n.subarray(t,t+32768));return btoa(e)}const Pr=[{id:"workspace",label:"Workspace & coding",tools:[{id:"fsTool",label:"File system"},{id:"shellTool",label:"Shell & processes"},{id:"gitTool",label:"Git"}]},{id:"web",label:"Web research & browser",tools:[{id:"searchTool",label:"Web search"},{id:"httpTool",label:"HTTP requests"},{id:"stagehand",label:"Stagehand browser"},{id:"browserMcp",label:"Browser MCP"},{id:"chromeDevToolsMcp",label:"Chrome DevTools MCP"}]},{id:"desktop",label:"Desktop & UI",tools:[{id:"windowsOperator",label:"Windows operator"},{id:"robot",label:"Robot control"},{id:"ghost",label:"Ghost background automation"}]},{id:"system",label:"System information",tools:[{id:"systemTool",label:"System information"}]},{id:"interaction",label:"Conversation & audio",tools:[{id:"liveAudio",label:"Live audio"}]}],Nr=[{id:"workspace",label:"Workspace & coding"},{id:"web",label:"Web research & browser"},{id:"desktop",label:"Desktop & UI"},{id:"system",label:"System information"},{id:"agents",label:"Agent orchestration"},{id:"interaction",label:"Conversation & audio"}],ov=new Set(Nr.map(({id:n})=>n)),av=new Map(Pr.flatMap(({id:n,tools:e})=>e.map(t=>[t.id,n])));function lv(n={}){var f;const e=String(n.id||"").trim().toLowerCase();if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(e)||e.length>64)throw new Error("Skill ID must be a lowercase slug, for example repo-auditor.");const t=String(n.name||"").trim();if(!t||t.length>100)throw new Error("Skill name is required and must be 100 characters or fewer.");const s=le(n.version);if(!_e(s))throw new Error("Skill version must use semantic version format, for example 1.0.0.");const i=String(n.category||"").trim();if(!ov.has(i))throw new Error("Select a supported skill category.");const r=String(n.description||"").trim();if(!r||r.length>500)throw new Error("Skill description is required and must be 500 characters or fewer.");const o=String(n.instructions||"").trim();if(!o||o.length>2e4)throw new Error("Skill instructions are required and must be 20,000 characters or fewer.");const a=[...new Set((Array.isArray(n.permissions)?n.permissions:[]).map(m=>String(m||"").trim()).filter(Boolean))];if(a.length===0||a.some(m=>!av.has(m))||a.includes("customToolManager"))throw new Error("Select at least one supported capability, excluding the legacy custom tool manager.");const l=String(((f=n.bundle)==null?void 0:f.base64)||"");if(!l||l.length>35e4)throw new Error("Upload a valid tool ZIP bundle before publishing.");let c;try{const m=atob(l);c=Uint8Array.from(m,_=>_.charCodeAt(0))}catch{throw new Error("The uploaded tool bundle is not valid base64 data.")}const d=Rr(c).tools,h=Pr.filter(({id:m,tools:_})=>_.some(v=>a.includes(v.id))).map(({id:m})=>m);return{id:e,name:t,version:s,category:i,description:r,instructions:o,tools:d,permissions:a.sort(),toolCategories:h,bundle:{tools:d,base64:l}}}async function da(n){return(await Tn(pt(n,"skills/active"))).val()||{}}const ua={async fetchPublishedSkills(){const n=Be();return await $e(n),da(n)},async publishSkill(n){const e=Be(),t=await $e(e),s=lv(n),r=(await Tn(pt(e,`skills/active/${s.id}`))).val();if(r&&Tr(s.version,r.version)<=0)throw new Error(`Publish a version newer than the active v${r.version}.`);const{bundle:o,...a}=s,l={...a,publishedAt:Date.now(),publishedBy:t},c=Fc(s.version).toLowerCase();return l.bundleVersionKey=c,await Uc(pt(e),{[`skills/active/${s.id}`]:l,[`skills/versions/${s.id}/${c}`]:l,[`skills/bundles/${s.id}/${c}`]:o.base64}),da(e)}};function cv(){return`
    <div id="authGate" class="auth-gate-wrapper">
      <div class="auth-ambient-bg" aria-hidden="true">
        <div class="ambient-grid-pattern"></div>
        <div class="ambient-orb orb-blue"></div>
        <div class="ambient-orb orb-teal"></div>
      </div>

      <div class="auth-gate-card">
        <div class="auth-brand-badge">
          <div class="auth-brand-lockup">
            <img src="./assets/branding/open-anchor-icon.svg" alt="" class="auth-brand-mark" />
            <div class="auth-brand-wordmark">
              <strong>Open Anchor</strong>
              <span>Version Updater</span>
            </div>
          </div>
          <p class="auth-subtitle">Sign in to manage Open Anchor releases</p>
        </div>

        <form id="authLoginForm" novalidate>
          <div class="form-group" style="margin-bottom: 14px;">
            <label class="form-label" for="gateEmail">Email</label>
            <input id="gateEmail" type="email" autocomplete="email" required placeholder="you@example.com" />
          </div>

          <div class="form-group" style="margin-bottom: 16px;">
            <label class="form-label" for="gatePassword">
              Password
              <span class="form-hint">
                <a href="#" id="toggleGatePassword" style="color: var(--brand-blue); text-decoration: none; font-weight: 600;">Show</a>
              </span>
            </label>
            <input id="gatePassword" type="password" autocomplete="current-password" required minlength="6" placeholder="Enter your password" />
          </div>

          <div id="authGateMessage" class="auth-message" aria-live="polite"></div>

          <button type="submit" id="gateLoginBtn" class="btn btn-primary btn-lg" style="width: 100%;">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="10 17 15 12 10 7" />
              <line x1="15" y1="12" x2="3" y2="12" />
            </svg>
            Sign In
          </button>
          <button type="button" id="googleLoginBtn" class="btn btn-secondary btn-lg" style="width: 100%; margin-top: 10px;">
            Continue with Google
          </button>
          <p class="auth-subtitle" style="margin-top: 16px; text-align: center;">
            Access is limited to Firebase accounts authorized for this portal.
          </p>
        </form>
      </div>
    </div>
  `}function dv(){return`
    <header class="app-header">
      <div class="header-left">
        <button
          id="sidebarToggleBtn"
          type="button"
          class="icon-btn"
          aria-label="Toggle sidebar"
          aria-expanded="true"
          aria-controls="appSidebar"
          title="Collapse sidebar"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <h1 class="app-title" id="activeSectionTitle">Overview &amp; Endpoint</h1>
        <span class="version-chip" id="headerChannelChip">Windows · x64</span>
      </div>

      <div class="header-right">
        <span id="connectionStatus" class="status online" aria-live="polite">
          <span class="status-dot"></span>
          <span id="statusText">Local Registry Active</span>
        </span>

        <button id="refreshBtn" type="button" class="icon-btn" title="Refresh all data" aria-label="Refresh data">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="23 4 23 10 17 10"></polyline>
            <polyline points="1 20 1 14 7 14"></polyline>
            <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"></path>
          </svg>
        </button>
      </div>
    </header>
  `}function uv(){return`
    <section class="stats-grid" aria-label="Release Metrics">
      <div class="stat-card">
        <div class="stat-header">
          <span>Active Version</span>
          <span class="stat-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 14 14" />
            </svg>
          </span>
        </div>
        <div class="stat-value" id="kpiVersion">v---</div>
        <div class="stat-sub" id="kpiUpdateType">Checking status…</div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span>Release Channel</span>
          <span class="stat-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          </span>
        </div>
        <div class="stat-value">Stable</div>
        <div class="stat-sub">Windows x64 / generic feed</div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span>Package Size</span>
          <span class="stat-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            </svg>
          </span>
        </div>
        <div class="stat-value" id="kpiSize">-- MB</div>
        <div class="stat-sub" id="kpiFileName">No asset linked</div>
      </div>

      <div class="stat-card">
        <div class="stat-header">
          <span>Security Integrity</span>
          <span class="stat-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
          </span>
        </div>
        <div class="stat-value" id="kpiScore">100%</div>
        <div class="stat-sub" id="kpiSecuritySummary">HTTPS &amp; SHA-512 Validated</div>
      </div>
    </section>
  `}function hv(){return`
    <div id="sidebarBackdrop" class="sidebar-backdrop" aria-hidden="true"></div>
    <aside id="appSidebar" class="sidebar" aria-label="Release Orchestrator Navigation">
      <div class="sidebar__header" id="sidebarHeader">
        <div class="sidebar__brand">
          <img
            src="./assets/branding/open-anchor-icon.svg"
            alt="Open Anchor Updater"
            class="sidebar__logo-img"
          />
          <div class="sidebar__brand-meta">
            <span class="sidebar__brand-text">Open Anchor</span>
            <span class="sidebar__brand-sub">Version Updater</span>
          </div>
        </div>
      </div>

      <nav class="sidebar__nav" aria-label="Orchestrator sections">
        <div class="sidebar__group">
          <span class="sidebar__group-title">Orchestrator</span>

          <button
            class="tab-btn active"
            type="button"
            role="tab"
            aria-selected="true"
            data-tab="tab-overview"
            data-title="Overview &amp; Endpoint"
            data-accent="blue"
            title="Overview & Endpoint"
            id="tabBtnOverview"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
            </svg>
            <span class="tab-label">Overview &amp; Endpoint</span>
          </button>

          <button
            class="tab-btn"
            type="button"
            role="tab"
            aria-selected="false"
            data-tab="tab-publish"
            data-title="Publish Release"
            data-accent="indigo"
            title="Publish Release"
            id="tabBtnPublish"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
              <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
            </svg>
            <span class="tab-label">Publish Release</span>
          </button>

          <button
            class="tab-btn"
            type="button"
            role="tab"
            aria-selected="false"
            data-tab="tab-skills"
            data-title="Skills Publisher"
            data-accent="violet"
            title="Skills Publisher"
            id="tabBtnSkills"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              <path d="M8 7h8M8 11h8" />
            </svg>
            <span class="tab-label">Skills Publisher</span>
            <span class="tab-badge" id="skillsCountBadge">0</span>
          </button>

          <button
            class="tab-btn"
            type="button"
            role="tab"
            aria-selected="false"
            data-tab="tab-history"
            data-title="Release Registry"
            data-accent="violet"
            title="Release Registry"
            id="tabBtnHistory"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 8 12 12 14 14" />
            </svg>
            <span class="tab-label">Release Registry</span>
            <span class="tab-badge" id="historyCountBadge">0</span>
          </button>

          <button
            class="tab-btn"
            type="button"
            role="tab"
            aria-selected="false"
            data-tab="tab-tools"
            data-title="SHA-512 &amp; Manifest Studio"
            data-accent="teal"
            title="SHA-512 & Manifest Studio"
            id="tabBtnTools"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
            </svg>
            <span class="tab-label">SHA-512 &amp; Manifest</span>
          </button>

          <button
            class="tab-btn"
            type="button"
            role="tab"
            aria-selected="false"
            data-tab="tab-simulator"
            data-title="Desktop App Update Simulator"
            data-accent="blue"
            title="Update Simulator"
            id="tabBtnSimulator"
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="4 17 10 11 4 5" />
              <line x1="12" y1="19" x2="20" y2="19" />
            </svg>
            <span class="tab-label">Update Simulator</span>
          </button>
        </div>
      </nav>

      <div class="sidebar__footer">
        <div class="sidebar__profile">
          <div class="user-avatar" id="userAvatar">A</div>
          <div class="sidebar__profile-info">
            <span id="headerUserEmail" class="sidebar__username font-mono"></span>
            <span class="sidebar__user-status">Administrator</span>
          </div>
        </div>
        <button id="signOutBtn" type="button" class="btn btn-secondary btn-sm sidebar__signout-btn" title="Sign Out">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          <span class="signout-label">Sign Out</span>
        </button>
      </div>
    </aside>
  `}function kn({title:n,message:e,confirmLabel:t="Confirm",isDanger:s=!0}){return new Promise(i=>{const r=p("#confirmModalOverlay"),o=p("#confirmModalTitle"),a=p("#confirmModalMessage"),l=p("#confirmProceedBtn"),c=p("#confirmCancelBtn"),u=p("#closeConfirmModalBtn");if(!r||!o||!a||!l||!c||!u){i(window.confirm(e));return}o.textContent=n||"Confirm Action",a.textContent=e||"Are you sure you want to proceed?",l.textContent=t,l.className=`btn btn-sm ${s?"btn-danger":"btn-primary"}`,r.classList.remove("hidden");const d=v=>{r.classList.add("hidden"),l.removeEventListener("click",h),c.removeEventListener("click",f),u.removeEventListener("click",f),r.removeEventListener("click",m),document.removeEventListener("keydown",_),i(v)},h=()=>d(!0),f=()=>d(!1),m=v=>{v.target===r&&d(!1)},_=v=>{v.key==="Escape"&&d(!1)};l.addEventListener("click",h),c.addEventListener("click",f),u.addEventListener("click",f),r.addEventListener("click",m),document.addEventListener("keydown",_),l.focus()})}function fv(){return`
    <div id="confirmModalOverlay" class="modal-overlay hidden" role="dialog" aria-modal="true" aria-labelledby="confirmModalTitle">
      <div class="modal-content">
        <div class="modal-header">
          <h3 id="confirmModalTitle" style="font-size: 16px; font-weight: 600; color: var(--text-primary);">
            Confirm Action
          </h3>
          <button type="button" id="closeConfirmModalBtn" class="icon-btn" aria-label="Close dialog">✕</button>
        </div>
        <div class="modal-body" id="confirmModalMessage">
          Are you sure you want to proceed?
        </div>
        <div class="modal-footer">
          <button type="button" id="confirmCancelBtn" class="btn btn-secondary btn-sm">Cancel</button>
          <button type="button" id="confirmProceedBtn" class="btn btn-danger btn-sm">Confirm</button>
        </div>
      </div>
    </div>
  `}function C(n,e="info",t=3400){const s=p("#toastContainer");if(!s)return;const i=document.createElement("div");i.className=`toast ${e}`;let r='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#356AE6" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';e==="success"?r='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16A36A" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>':e==="error"&&(r='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DC5252" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'),i.innerHTML=`
    ${r}
    <span style="flex: 1;">${R(n)}</span>
    <button type="button" aria-label="Dismiss notification" style="background: transparent; border: 0; color: #68748A; cursor: pointer; padding: 2px 6px; font-size: 14px;">✕</button>
  `;const o=()=>{i.parentElement&&(i.style.opacity="0",i.style.transform="translateX(100%)",setTimeout(()=>i.remove(),200))};i.querySelector("button").addEventListener("click",o),s.appendChild(i),setTimeout(o,t)}function Ms(n){if(n==null||n===""||Number.isNaN(Number(n)))return"--";const e=Number(n);return e<1024?`${e} B`:e<1024*1024?`${(e/1024).toFixed(1)} KB`:e<1024*1024*1024?`${(e/(1024*1024)).toFixed(1)} MB`:`${(e/(1024*1024*1024)).toFixed(2)} GB`}function xr(n){if(!n)return"Unknown date";const e=new Date(n);return Number.isNaN(e.getTime())?"Unknown date":e.toLocaleString()}function pv(n){return`
    <section id="tab-overview" class="tab-content active" role="tabpanel" aria-labelledby="tabBtnOverview">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Distribution Service</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand-blue)" stroke-width="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              Live Update Feed URL
            </h2>
          </div>
          <span class="pill pill-channel">HTTPS GET · JSON</span>
        </div>

        <div class="terminal-box">
          <span class="terminal-prefix">GET</span>
          <div class="terminal-content" id="endpoint">${R(n)}</div>
          <div class="terminal-actions">
            <button id="copyEndpointBtn" type="button" class="btn btn-secondary btn-sm" title="Copy endpoint to clipboard">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              Copy URL
            </button>
            <button id="previewFeedJsonBtn" type="button" class="btn btn-secondary btn-sm" title="Copy active JSON feed payload">
              Copy Feed JSON
            </button>
          </div>
        </div>

        <div class="release-showcase" id="currentReleaseContainer">
          <div class="showcase-header">
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <span class="version-badge-lg" id="showcaseVersion">v--.--.--</span>
              <span class="pill" id="showcasePill">Status</span>
              <span class="pill pill-channel">Windows x64</span>
            </div>
            <div style="display: flex; gap: 8px;">
              <a id="showcaseDownloadLink" href="#" target="_blank" rel="noopener" class="btn btn-crimson btn-sm hidden">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
                Download Installer
              </a>
            </div>
          </div>

          <div class="showcase-grid">
            <div class="showcase-item">
              <span class="showcase-label">Published At</span>
              <span class="showcase-val" id="showcaseDate">--</span>
            </div>
            <div class="showcase-item">
              <span class="showcase-label">File Name</span>
              <span class="showcase-val font-mono" id="showcaseFileName">--</span>
            </div>
            <div class="showcase-item">
              <span class="showcase-label">Package Size</span>
              <span class="showcase-val font-mono" id="showcaseSize">--</span>
            </div>
            <div class="showcase-item">
              <span class="showcase-label">SHA-512 Digest</span>
              <span class="showcase-val font-mono truncate" id="showcaseSha512" style="max-width: 260px;">--</span>
            </div>
          </div>

          <div class="showcase-item">
            <span class="showcase-label">Release Notes &amp; Changelog</span>
            <div class="showcase-notes" id="showcaseNotes">No release notes provided for this build.</div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Enterprise Compliance</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--status-success)" stroke-width="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              Security Posture &amp; Integrity Audit
            </h2>
          </div>
          <span class="pill pill-optional" id="mandatoryNoticeBadge">Standard Channel</span>
        </div>

        <div class="security-audit-grid" id="securityAuditGrid"></div>
      </div>
    </section>
  `}function mv(n){if(!n){p("#kpiVersion").textContent="v0.0.0",p("#kpiUpdateType").textContent="No active release",p("#kpiSize").textContent="-- MB",p("#kpiFileName").textContent="None",p("#showcaseVersion").textContent="v0.0.0 (Unpublished)",p("#showcasePill").className="pill pill-optional",p("#showcasePill").textContent="Draft Mode",p("#showcaseDate").textContent="None",p("#showcaseFileName").textContent="None",p("#showcaseSize").textContent="--",p("#showcaseSha512").textContent="--",p("#showcaseNotes").textContent="No release has been published to the live feed yet.",p("#showcaseDownloadLink").classList.add("hidden"),ha(null);return}const e=n.mandatory===!0,t=`v${n.version}`,s=n.size?Ms(n.size):"--";p("#kpiVersion").textContent=t,p("#kpiUpdateType").textContent=e?"Mandatory Patch":"Optional Update",p("#kpiSize").textContent=s,p("#kpiFileName").textContent=n.fileName||"openanchor.setup.exe",p("#showcaseVersion").textContent=t;const i=p("#showcasePill");i.className=`pill ${e?"pill-mandatory":"pill-optional"}`,i.textContent=e?"Mandatory Patch":"Optional Update",p("#showcaseDate").textContent=xr(n.publishedAt),p("#showcaseFileName").textContent=n.fileName||"openanchor.setup.exe",p("#showcaseSize").textContent=n.size?`${Number(n.size).toLocaleString()} bytes (${s})`:"--",p("#showcaseSha512").textContent=n.sha512||"--",p("#showcaseNotes").textContent=n.releaseNotes||"No changelog documented for this release.";const r=p("#showcaseDownloadLink");n.downloadUrl?(r.href=n.downloadUrl,r.classList.remove("hidden")):r.classList.add("hidden"),ha(n)}function ha(n){var d,h;const e=p("#securityAuditGrid");if(!e)return;const t=!!((d=n==null?void 0:n.downloadUrl)!=null&&d.startsWith("https://"))&&!!((h=n==null?void 0:n.latestYmlUrl)!=null&&h.startsWith("https://")),s=!!(n!=null&&n.sha512&&n.sha512.length>=20),i=!!(n!=null&&n.releaseNotes&&n.releaseNotes.trim().length>0),r=!!(n!=null&&n.size&&Number(n.size)>0),o=!!(n!=null&&n.version),a=[{title:"Active Release Deployed",desc:"Valid semantic version published to distribution feed",status:o?"ok":"bad",statusText:o?"Verified":"Missing"},{title:"TLS/HTTPS Transport",desc:"Installer & manifest served over encrypted connection",status:t?"ok":"bad",statusText:t?"HTTPS Enforced":"Insecure"},{title:"SHA-512 Checksum Verified",desc:"Base64 digest present for binary tamper validation",status:s?"ok":"bad",statusText:s?"Integrity OK":"Missing Hash"},{title:"Changelog Documented",desc:"Release notes available for client display",status:i?"ok":"warn",statusText:i?"Documented":"Empty Notes"},{title:"Installer Footprint Audit",desc:"Byte count declared for progress reporting",status:r?"ok":"warn",statusText:r?"Validated":"Size Unset"}],l=a.filter(f=>f.status==="ok").length,c=Math.round(l/a.length*100);p("#kpiScore").textContent=`${c}%`,p("#kpiSecuritySummary").textContent=c===100?"All Checks Passed":`${l} of ${a.length} benchmarks met`;const u=p("#mandatoryNoticeBadge");u&&n&&(u.className=`pill ${n.mandatory?"pill-mandatory":"pill-optional"}`,u.textContent=n.mandatory?"Critical Patch Channel":"Standard Channel"),e.innerHTML=a.map(f=>`
      <div class="audit-card">
        <div class="audit-info">
          <span class="audit-title">${R(f.title)}</span>
          <span class="audit-desc">${R(f.desc)}</span>
        </div>
        <span class="audit-status-badge ${f.status}">${R(f.statusText)}</span>
      </div>
    `).join("")}function gv({getActiveRelease:n,feedEndpoint:e}){var t,s;(t=p("#copyEndpointBtn"))==null||t.addEventListener("click",async()=>{try{await ct(e),C("Update feed URL copied to clipboard","success")}catch{C("Failed to copy URL to clipboard","error")}}),(s=p("#previewFeedJsonBtn"))==null||s.addEventListener("click",async()=>{const i=n();if(!i){C("No active release payload available to copy","error");return}try{await ct(JSON.stringify(i,null,2)),C("Active feed JSON payload copied to clipboard","success")}catch{C("Failed to copy feed JSON","error")}})}function _v(){return`
    <section id="tab-publish" class="tab-content" role="tabpanel" aria-labelledby="tabBtnPublish">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Release Dispatcher</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand-indigo)" stroke-width="2">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
              Publish Windows Release
            </h2>
          </div>
        </div>

        <div class="quick-fill-banner">
          <div class="quick-fill-info">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--brand-indigo)" stroke-width="2">
              <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
            </svg>
            <span><strong>GitHub Fast-Fill:</strong> Paste a GitHub Release tag URL to auto-configure endpoints</span>
          </div>
          <div style="display: flex; gap: 8px; flex: 1; max-width: 500px;">
            <input
              id="githubAutoUrl"
              type="url"
              placeholder="https://github.com/divyanshugupta0/Agentic-HARNESS/releases/tag/v1.3.0"
              style="padding: 8px 12px; font-size: 12px;"
            />
            <button type="button" id="parseGithubBtn" class="btn btn-indigo btn-sm">Auto-Detect</button>
          </div>
        </div>

        <form id="releaseForm" class="publisher-form" novalidate style="margin-top: 20px;">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="version">
                Semantic Version
                <span class="form-hint">e.g. 1.3.0</span>
              </label>
              <input id="version" class="font-mono" placeholder="1.3.0" required aria-required="true" />
              <span class="field-error" id="err-version"></span>
            </div>

            <div class="form-group">
              <label class="form-label" for="mandatory">
                Update Policy
                <span class="form-hint">Client behavior</span>
              </label>
              <select id="mandatory">
                <option value="false">Optional Update (User Prompted)</option>
                <option value="true">Required / Critical (Immediate Force Install)</option>
              </select>
              <span class="field-error"></span>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="downloadUrl">
              Direct Download URL (.exe)
              <span class="form-hint">Must be an HTTPS URL</span>
            </label>
            <input
              id="downloadUrl"
              type="url"
              class="font-mono"
              placeholder="https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.3.0/openanchor.setup.1.3.0.exe"
              required
              aria-required="true"
            />
            <span class="field-error" id="err-downloadUrl"></span>
          </div>

          <div class="form-group">
            <label class="form-label" for="latestYmlUrl">
              latest.yml Manifest URL (electron-updater)
              <span class="form-hint">Used for checksum &amp; delta calculation</span>
            </label>
            <input
              id="latestYmlUrl"
              type="url"
              class="font-mono"
              placeholder="https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.3.0/latest.yml"
              required
              aria-required="true"
            />
            <span class="field-error" id="err-latestYmlUrl"></span>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="sha512">
                SHA-512 Checksum (Base64)
                <span class="form-hint">
                  <a href="#tools" id="jumpToHashStudioLink" style="color: var(--brand-teal); font-weight: 600;">Compute in Studio →</a>
                </span>
              </label>
              <input id="sha512" class="font-mono" placeholder="Base64-encoded 64-byte hash" required aria-required="true" />
              <span class="field-error" id="err-sha512"></span>
            </div>

            <div class="form-group">
              <label class="form-label" for="fileSize">
                Installer Size (Bytes)
                <span class="form-hint" id="sizeFormattedHint">Optional</span>
              </label>
              <input id="fileSize" type="number" class="font-mono" placeholder="e.g. 84932608" min="0" />
              <span class="field-error" id="err-fileSize"></span>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="releaseNotes">
              Release Notes / Changelog
              <span class="form-hint">Markdown supported · Max 4000 characters</span>
            </label>
            <textarea
              id="releaseNotes"
              rows="5"
              maxlength="4000"
              placeholder="Describe the changes included in this release"
            ></textarea>
          </div>

          <div class="form-group">
            <label class="form-label">
              Release Payload Preview
              <span class="form-hint">This release is saved to the authenticated server registry when published.</span>
            </label>
            <pre class="code-block" id="payloadPreview"></pre>
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px; margin-top: 6px;">
            <button type="submit" id="publishButton" class="btn btn-primary btn-lg">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
              Publish Release
            </button>
            <span id="publishStatusIndicator" class="stat-sub"></span>
          </div>
        </form>
      </div>
    </section>
  `}function Ct(){var d,h,f,m,_,v,k;const n=p("#payloadPreview");if(!n)return;const e=((d=p("#version"))==null?void 0:d.value.trim())||"",t=((h=p("#downloadUrl"))==null?void 0:h.value.trim())||"",s=((f=p("#latestYmlUrl"))==null?void 0:f.value.trim())||"",i=((m=p("#sha512"))==null?void 0:m.value.trim())||"",r=(_=p("#fileSize"))==null?void 0:_.value.trim(),o=((v=p("#mandatory"))==null?void 0:v.value)==="true",a=((k=p("#releaseNotes"))==null?void 0:k.value.trim())||"",l=t?decodeURIComponent(t.split("/").pop()||"openanchor.setup.exe"):e?`openanchor.setup.${le(e)}.exe`:"",c={version:le(e)||"",downloadUrl:t,latestYmlUrl:s,fileName:l,sha512:i,size:r?Number(r):null,mandatory:o,releaseNotes:a};n.textContent=JSON.stringify(c,null,2);const u=p("#sizeFormattedHint");u&&(u.textContent=r?Ms(r):"Optional")}function fa(){["version","downloadUrl","latestYmlUrl","sha512","fileSize"].forEach(n=>{var t;(t=p(`#${n}`))==null||t.classList.remove("invalid");const e=p(`#err-${n}`);e&&(e.textContent="")})}function et(n,e){var s;(s=p(`#${n}`))==null||s.classList.add("invalid");const t=p(`#err-${n}`);t&&(t.textContent=e)}function vv({onSwitchTab:n,onPublish:e}){var t,s,i;Ct(),["version","downloadUrl","latestYmlUrl","sha512","fileSize","mandatory","releaseNotes"].forEach(r=>{const o=p(`#${r}`);o==null||o.addEventListener("input",()=>{o.classList.remove("invalid");const a=p(`#err-${r}`);a&&(a.textContent=""),Ct()}),o==null||o.addEventListener("change",Ct)}),(t=p("#jumpToHashStudioLink"))==null||t.addEventListener("click",r=>{r.preventDefault(),n("tab-tools")}),(s=p("#parseGithubBtn"))==null||s.addEventListener("click",()=>{var o;const r=(((o=p("#githubAutoUrl"))==null?void 0:o.value)||"").trim();if(!r){C("Enter a GitHub release tag or asset URL first","error");return}try{const a=new URL(r);if(!a.hostname.includes("github.com")){C("URL must be hosted on github.com","error");return}const l=a.pathname.split("/").filter(Boolean),c=l[0],u=l[1];if(!c||!u){C("Invalid GitHub repository URL","error");return}let d="";a.pathname.includes("/releases/tag/")?d=l[l.indexOf("tag")+1]||"":a.pathname.includes("/releases/download/")&&(d=l[l.indexOf("download")+1]||"");const h=le(d);if(!h){C("The GitHub release URL must include a valid version tag.","error");return}p("#version").value=h;const f=d||`v${h}`,m=`https://github.com/${c}/${u}/releases/download/${f}`;p("#downloadUrl").value=`${m}/openanchor.setup.${h}.exe`,p("#latestYmlUrl").value=`${m}/latest.yml`,fa(),Ct(),C(`Configured endpoints for ${c}/${u} v${h}`,"success")}catch{C("Invalid GitHub URL format","error")}}),(i=p("#releaseForm"))==null||i.addEventListener("submit",async r=>{r.preventDefault(),fa();const o=p("#version").value.trim(),a=p("#downloadUrl").value.trim(),l=p("#latestYmlUrl").value.trim(),c=p("#sha512").value.trim(),u=p("#fileSize").value.trim(),d=p("#mandatory").value==="true",h=p("#releaseNotes").value.trim();let f=!1;_e(o)||(et("version","Enter a valid semantic version (e.g. 1.3.0 or 1.3.0-beta.1)."),f=!0);let m;try{m=new URL(a),m.protocol!=="https:"&&(et("downloadUrl","Download URL must use HTTPS."),f=!0)}catch{et("downloadUrl","Enter a valid HTTPS download URL."),f=!0}let _;try{_=new URL(l),_.protocol!=="https:"&&(et("latestYmlUrl","latest.yml URL must use HTTPS."),f=!0)}catch{et("latestYmlUrl","Enter a valid HTTPS latest.yml URL."),f=!0}if(c.length<20&&(et("sha512","Enter a valid Base64 SHA-512 checksum (at least 20 characters)."),f=!0),u&&(!Number.isSafeInteger(Number(u))||Number(u)<=0)&&(et("fileSize","Installer size must be a positive number of bytes."),f=!0),f){C("Please fix the highlighted form errors before publishing","error");return}const v=le(o);if(!await kn({title:`Publish v${v}?`,message:`This will set v${v} (${d?"Mandatory":"Optional"}) as the active Open Anchor release.`,confirmLabel:"Publish Release",isDanger:d}))return;const F=p("#publishButton"),U=F.innerHTML;F.disabled=!0,F.innerHTML='<span class="status-dot"></span> Publishing…';try{const K=decodeURIComponent(m.pathname.split("/").pop()||`openanchor.setup.${v}.exe`);await e({version:v,downloadUrl:m.href,latestYmlUrl:_.href,fileName:K,sha512:c,size:u?Number(u):null,mandatory:d,releaseNotes:h}),r.target.reset(),Ct(),C(`Release v${v} published successfully`,"success"),n("tab-overview")}catch(K){C(`Publish failed: ${K.message}`,"error")}finally{F.disabled=!1,F.innerHTML=U}})}function yv(){return`
    <section id="tab-history" class="tab-content" role="tabpanel" aria-labelledby="tabBtnHistory">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Audit &amp; Rollback Hub</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand-violet)" stroke-width="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 14 14" />
              </svg>
              Historical Release Registry
            </h2>
          </div>
          <div style="display: flex; gap: 8px; flex-wrap: wrap;">
            <button id="exportHistoryBtn" type="button" class="btn btn-secondary btn-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Export JSON
            </button>
            <button id="clearHistoryBtn" type="button" class="btn btn-danger btn-sm">
              Clear Registry
            </button>
          </div>
        </div>

        <div class="history-controls">
          <div class="search-box">
            <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input id="historySearchInput" type="text" placeholder="Search by version, filename, or release notes…" />
          </div>
          <div>
            <select id="historyFilterSelect" aria-label="Filter releases" style="width: auto; padding: 10px 34px 10px 12px; font-size: 12px;">
              <option value="all">All Releases</option>
              <option value="mandatory">Mandatory Only</option>
              <option value="optional">Optional Only</option>
            </select>
          </div>
        </div>

        <div id="releaseHistoryList" class="history-list">
          <div style="text-align: center; padding: 40px; color: var(--fg-muted);">
            Loading release registry…
          </div>
        </div>
      </div>
    </section>
  `}function bv(){const n=p("#releaseHistoryList");n&&(n.innerHTML=`
    <div style="text-align: center; padding: 44px 20px; color: var(--fg-muted);">
      Synchronizing release registry…
    </div>
  `)}function wv({history:n,activeRelease:e,onPromote:t,onDelete:s}){var u,d;const i=p("#releaseHistoryList"),r=p("#historyCountBadge"),o=Object.entries(n||{}).sort((h,f)=>{var m,_;return(((m=f[1])==null?void 0:m.publishedAt)||0)-(((_=h[1])==null?void 0:_.publishedAt)||0)});if(r&&(r.textContent=String(o.length)),!i)return;if(o.length===0){i.innerHTML=`
      <div style="text-align: center; padding: 48px 20px; color: var(--fg-muted);">
        <p style="font-size: 15px; font-weight: 700; color: var(--brand-navy);">No Historical Releases Recorded</p>
        <p style="font-size: 13px; margin-top: 4px;">Releases published through this dashboard will appear here with rollback and export controls.</p>
      </div>
    `;return}const a=((u=p("#historyFilterSelect"))==null?void 0:u.value)||"all",l=(((d=p("#historySearchInput"))==null?void 0:d.value)||"").trim().toLowerCase(),c=o.filter(([,h])=>a==="mandatory"&&!h.mandatory||a==="optional"&&h.mandatory?!1:l?`${h.version||""} ${h.fileName||""} ${h.releaseNotes||""} ${h.sha512||""}`.toLowerCase().includes(l):!0);if(c.length===0){i.innerHTML=`
      <div style="text-align: center; padding: 36px; color: var(--fg-muted);">
        No releases match your search or filter criteria.
      </div>
    `;return}i.innerHTML=c.map(([h,f])=>{const m=e&&le(e.version)===le(f.version),_=f.size?Ms(f.size):"--",v=R(f.version||h.replace(/^v/,""));return`
        <article class="history-card ${m?"is-active-release":""}" data-key="${R(h)}">
          <div class="history-card-header">
            <div class="history-main-info">
              <span class="history-version">v${v}</span>
              <span class="pill ${f.mandatory?"pill-mandatory":"pill-optional"}">
                ${f.mandatory?"Mandatory Patch":"Optional Update"}
              </span>
              ${m?'<span class="pill pill-success">● Active Live Release</span>':'<span class="pill pill-channel">Archived Release</span>'}
              <span class="pill pill-channel">Windows · x64</span>
            </div>

            <div class="history-actions">
              ${m?"":`<button type="button" class="btn btn-secondary btn-sm rollback-btn" data-key="${R(h)}">Rollback to this</button>`}
              ${f.downloadUrl?`<a href="${R(f.downloadUrl)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Download .exe</a>`:""}
              <button type="button" class="btn btn-secondary btn-sm copy-payload-btn" data-key="${R(h)}">Copy JSON</button>
              ${m?'<button type="button" class="btn btn-secondary btn-sm" disabled title="Promote another release before deleting the active release">Active release</button>':`<button type="button" class="btn btn-danger btn-sm delete-history-btn" data-key="${R(h)}" aria-label="Delete release v${v}">Delete</button>`}
            </div>
          </div>

          <div class="history-details-grid">
            <div class="history-detail-item">
              <span class="detail-label">Published At</span>
              <span class="detail-value">${R(xr(f.publishedAt))}</span>
            </div>
            <div class="history-detail-item">
              <span class="detail-label">Installer Binary</span>
              <span class="detail-value font-mono">${R(f.fileName||"openanchor.setup.exe")}</span>
            </div>
            <div class="history-detail-item">
              <span class="detail-label">Package Size</span>
              <span class="detail-value">${R(_)} ${f.size?`<span style="font-weight: 400; color: var(--fg-muted); font-size: 11px;">(${Number(f.size).toLocaleString()} B)</span>`:""}</span>
            </div>
            <div class="history-detail-item" style="grid-column: 1 / -1;">
              <span class="detail-label">Base64 SHA-512 Checksum</span>
              <div style="display: flex; align-items: center; gap: 8px; margin-top: 3px;">
                <span class="detail-value font-mono" style="font-size: 12px; background: var(--bg-input); padding: 6px 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); flex: 1; overflow-x: auto; white-space: nowrap;">${R(f.sha512||"No checksum available")}</span>
                ${f.sha512?`<button type="button" class="btn btn-secondary btn-sm copy-sha-btn" data-sha="${R(f.sha512)}">Copy Hash</button>`:""}
              </div>
            </div>
          </div>

          <div class="history-notes-box">
            <div class="detail-label" style="margin-bottom: 6px;">Release Notes &amp; Changelog</div>
            <div class="history-notes-content">${R(f.releaseNotes||"No changelog documented for this release.")}</div>
          </div>

          ${f.latestYmlUrl?`
            <div class="history-manifest-link">
              <span class="detail-label">Manifest Endpoint:</span>
              <a href="${R(f.latestYmlUrl)}" target="_blank" rel="noopener" class="font-mono" style="font-size: 12px; color: var(--brand-blue);">
                ${R(f.latestYmlUrl)}
              </a>
            </div>
          `:""}
        </article>
      `}).join(""),i.querySelectorAll(".copy-sha-btn").forEach(h=>{h.addEventListener("click",async()=>{try{await ct(h.dataset.sha||""),C("SHA-512 checksum copied to clipboard","info")}catch{C("Unable to copy checksum","error")}})}),i.querySelectorAll(".copy-payload-btn").forEach(h=>{h.addEventListener("click",async()=>{const f=n[h.dataset.key];if(f)try{await ct(JSON.stringify(f,null,2)),C("Release payload copied to clipboard","info")}catch{C("Unable to copy payload","error")}})}),i.querySelectorAll(".rollback-btn").forEach(h=>{h.addEventListener("click",async()=>{const f=h.dataset.key,m=n[f];if(!m)return;await kn({title:`Promote v${m.version} to Live?`,message:`This will set version ${m.version} as the active live Open Anchor release.`,confirmLabel:"Promote Release",isDanger:!1})&&await t(f)})}),i.querySelectorAll(".delete-history-btn").forEach(h=>{h.addEventListener("click",async()=>{const f=h.dataset.key,m=n[f];if(await kn({title:"Delete from Release Registry",message:`Remove version ${(m==null?void 0:m.version)||f} from the historical registry? This cannot be undone.`,confirmLabel:"Delete Entry",isDanger:!0}))try{await s(f)}catch(v){C((v==null?void 0:v.message)||"Unable to delete this release.","error")}})})}function Ev({getHistory:n,onFilterChange:e,onClearHistory:t}){var s,i,r,o;(s=p("#historySearchInput"))==null||s.addEventListener("input",e),(i=p("#historyFilterSelect"))==null||i.addEventListener("change",e),(r=p("#exportHistoryBtn"))==null||r.addEventListener("click",()=>{const a=n()||{},l=JSON.stringify(a,null,2),c=new Blob([l],{type:"application/json"}),u=URL.createObjectURL(c),d=document.createElement("a");d.href=u,d.download=`open-anchor-release-registry-${new Date().toISOString().slice(0,10)}.json`,d.click(),URL.revokeObjectURL(u),C("Release registry exported as JSON","success")}),(o=p("#clearHistoryBtn"))==null||o.addEventListener("click",async()=>{await kn({title:"Clear Release Registry",message:"Delete all archived release entries? The currently active release will remain preserved.",confirmLabel:"Clear Registry",isDanger:!0})&&await t()})}function Cv(){return`
    <section id="tab-tools" class="tab-content" role="tabpanel" aria-labelledby="tabBtnTools">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Client-Side Cryptography</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand-teal)" stroke-width="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              SHA-512 Hash &amp; Manifest Studio
            </h2>
          </div>
          <span class="pill pill-channel">Web Crypto API · 100% Local</span>
        </div>

        <p class="card-desc" style="margin-bottom: 20px;">
          Electron-updater requires a <strong>Base64-encoded SHA-512 checksum</strong> and exact byte size.
          Drag and drop any built installer or file below to compute its digest locally in your browser.
        </p>

        <div id="hashDropzone" class="dropzone" tabindex="0" role="button" aria-label="Drop installer file or click to browse">
          <div class="dropzone-icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <div class="dropzone-text">
            <h3>Drop an Open Anchor installer or click to browse</h3>
            <p>Calculates Base64 SHA-512, Hexadecimal SHA-512, and exact byte length</p>
          </div>
          <input type="file" id="hashFileInput" class="hidden" />
        </div>

        <div id="hashResultBox" class="hash-result-box hidden">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
            <strong id="hashFileName" class="font-mono" style="color: var(--text-primary);">Setup.exe</strong>
            <span id="hashFileSize" class="pill pill-channel">0 Bytes</span>
          </div>

          <div class="form-group" style="margin-top: 8px;">
            <label class="form-label" for="hashBase64Output">
              Base64 SHA-512 Checksum (Standard electron-updater format)
              <button id="copyHashBase64Btn" type="button" class="btn btn-secondary btn-sm">Copy</button>
            </label>
            <input id="hashBase64Output" class="font-mono" readonly />
          </div>

          <div class="form-group">
            <label class="form-label" for="hashHexOutput">
              Hexadecimal SHA-512 Checksum
              <button id="copyHashHexBtn" type="button" class="btn btn-secondary btn-sm">Copy</button>
            </label>
            <input id="hashHexOutput" class="font-mono" readonly />
          </div>

          <div style="display: flex; gap: 12px; margin-top: 8px; flex-wrap: wrap;">
            <button id="applyHashToFormBtn" type="button" class="btn btn-primary btn-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              Apply to Publisher Form
            </button>
            <button id="downloadLatestYmlBtn" type="button" class="btn btn-crimson btn-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Generate &amp; Download latest.yml
            </button>
          </div>
        </div>
      </div>
    </section>
  `}function Sv({onApplyToForm:n}){var r,o,a,l;const e=p("#hashDropzone"),t=p("#hashFileInput");let s=null;async function i(c){const u=p("#hashResultBox"),d=p("#hashFileName"),h=p("#hashFileSize"),f=p("#hashBase64Output"),m=p("#hashHexOutput");u.classList.remove("hidden"),d.textContent=c.name,h.textContent=`${Number(c.size).toLocaleString()} bytes (${Ms(c.size)})`,f.value="Calculating SHA-512 using Web Crypto API…",m.value="Computing…";try{const _=await c.arrayBuffer(),v=await crypto.subtle.digest("SHA-512",_),k=new Uint8Array(v);let F="";for(let ne=0;ne<k.byteLength;ne+=1)F+=String.fromCharCode(k[ne]);const U=btoa(F),K=Array.from(k).map(ne=>ne.toString(16).padStart(2,"0")).join("");f.value=U,m.value=K,s={fileName:c.name,size:c.size,sha512Base64:U,sha512Hex:K},C("SHA-512 calculation complete","success")}catch(_){f.value=`Error: ${_.message}`,m.value="",C(`Cryptography error: ${_.message}`,"error")}}e==null||e.addEventListener("click",()=>t==null?void 0:t.click()),e==null||e.addEventListener("keydown",c=>{(c.key==="Enter"||c.key===" ")&&(c.preventDefault(),t==null||t.click())}),["dragenter","dragover"].forEach(c=>{e==null||e.addEventListener(c,u=>{u.preventDefault(),e.classList.add("dragover")})}),["dragleave","drop"].forEach(c=>{e==null||e.addEventListener(c,u=>{u.preventDefault(),e.classList.remove("dragover")})}),e==null||e.addEventListener("drop",c=>{var d,h;const u=(h=(d=c.dataTransfer)==null?void 0:d.files)==null?void 0:h[0];u&&i(u)}),t==null||t.addEventListener("change",c=>{var d;const u=(d=c.target.files)==null?void 0:d[0];u&&i(u)}),(r=p("#copyHashBase64Btn"))==null||r.addEventListener("click",async()=>{var u;const c=(u=p("#hashBase64Output"))==null?void 0:u.value;c&&(await ct(c),C("Base64 SHA-512 checksum copied","info"))}),(o=p("#copyHashHexBtn"))==null||o.addEventListener("click",async()=>{var u;const c=(u=p("#hashHexOutput"))==null?void 0:u.value;c&&(await ct(c),C("Hexadecimal SHA-512 checksum copied","info"))}),(a=p("#applyHashToFormBtn"))==null||a.addEventListener("click",()=>{s&&n(s)}),(l=p("#downloadLatestYmlBtn"))==null||l.addEventListener("click",()=>{var k;if(!s)return;const c=(k=p("#version"))==null?void 0:k.value.trim();if(!c){C("Enter a release version before generating latest.yml.","error");return}const{fileName:u,sha512Base64:d,size:h}=s,f=[`version: ${c}`,"files:",`  - url: ${u}`,`    sha512: ${d}`,`    size: ${h}`,`path: ${u}`,`sha512: ${d}`,`releaseDate: '${new Date().toISOString()}'`].join(`
`)+`
`,m=new Blob([f],{type:"text/yaml"}),_=URL.createObjectURL(m),v=document.createElement("a");v.href=_,v.download="latest.yml",v.click(),URL.revokeObjectURL(_),C("Downloaded generated latest.yml manifest","success")})}function Iv(){return`
    <section id="tab-simulator" class="tab-content" role="tabpanel" aria-labelledby="tabBtnSimulator">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Client Verification Workbench</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand-blue)" stroke-width="2">
                <polyline points="4 17 10 11 4 5" />
                <line x1="12" y1="19" x2="20" y2="19" />
              </svg>
              Desktop App Update Simulator
            </h2>
          </div>
          <span class="pill pill-channel">SemVer Evaluation</span>
        </div>

        <p class="card-desc" style="margin-bottom: 20px;">
          Test how the <strong>Open Anchor desktop app</strong> (Electron runtime) evaluates the remote
          release feed using semantic version comparison.
        </p>

        <div class="form-row" style="align-items: flex-end; margin-bottom: 20px;">
          <div class="form-group">
            <label class="form-label" for="simClientVersion">
              Installed Version
              <span class="form-hint">Version running on user's desktop</span>
            </label>
            <input id="simClientVersion" class="font-mono" placeholder="Installed version, e.g. 1.0.0" />
          </div>

          <div class="form-group">
            <label class="form-label" for="simRemoteVersion">
              Remote Release Version
              <span class="form-hint">Synced with active release (editable for testing)</span>
            </label>
            <input id="simRemoteVersion" class="font-mono" placeholder="Loaded from the active release" />
          </div>

          <div class="form-group" style="flex: 0 0 auto;">
            <button id="runSimBtn" type="button" class="btn btn-primary" style="height: 44px; white-space: nowrap;">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Simulate Check
            </button>
          </div>
        </div>

        <div id="simResultBox" class="terminal-box" style="flex-direction: column; align-items: stretch; gap: 10px;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px;">
            <strong style="color: #38bdf8;">Simulation Outcome:</strong>
            <span id="simOutcomeBadge" class="pill pill-optional">Ready</span>
          </div>
          <div id="simLog" class="font-mono" style="font-size: 12px; color: #cbd5e1; line-height: 1.65;">
            Press "Simulate Check" to evaluate installed vs remote release.
          </div>
        </div>
      </div>
    </section>
  `}function Tv(n){const e=p("#simRemoteVersion");e&&(n!=null&&n.version)&&(e.value=n.version)}function Zn(n){var a,l;const e=(((a=p("#simClientVersion"))==null?void 0:a.value)||"").trim(),t=(((l=p("#simRemoteVersion"))==null?void 0:l.value)||"").trim(),s=p("#simOutcomeBadge"),i=p("#simLog");if(!s||!i)return;if(!t){s.className="pill pill-optional",s.textContent="No Remote Release",i.textContent="No remote release version is available to compare against.";return}if(!_e(e)||!_e(t)){s.className="pill pill-mandatory",s.textContent="Invalid Version";const c=[];_e(e)||c.push(`Installed version "${e||"(empty)"}" is not valid SemVer.`),_e(t)||c.push(`Remote version "${t}" is not valid SemVer.`),i.innerHTML=["[Error] Semantic version validation failed.",...c,"[Hint] Expected format: MAJOR.MINOR.PATCH (e.g. 1.2.0 or 1.2.0-beta.1)."].map(R).join("<br>");return}const r=Tr(t,e),o=[`[Client] Installed Version: ${e}`,`[Remote] Feed Version:      ${t}`];if(r>0){const c=(n==null?void 0:n.mandatory)===!0;s.className=`pill ${c?"pill-mandatory":"pill-channel"}`,s.textContent=c?"Mandatory Update Available":"Update Available",o.push(`[Decision] Remote (${t}) > Installed (${e})`),o.push('[Action] AutoUpdater event: "update-available"'),n!=null&&n.downloadUrl&&o.push(`[Download] ${n.downloadUrl}`),o.push("[Verification] Validating SHA-512 digest against downloaded package…"),o.push(c?"[Policy] MANDATORY: Client enforces immediate install & restart.":"[Policy] OPTIONAL: Client notifies user to install at convenience.")}else r===0?(s.className="pill pill-success",s.textContent="Already Up to Date",o.push(`[Decision] Installed (${e}) == Remote (${t})`),o.push('[Action] AutoUpdater event: "update-not-available"'),o.push("[Status] No action required. Running latest build.")):(s.className="pill pill-optional",s.textContent="Ahead of Remote",o.push(`[Decision] Installed (${e}) > Remote (${t})`),o.push("[Status] Local developer or pre-release build detected."));i.innerHTML=o.map(R).join("<br>")}function kv({getActiveRelease:n}){var e,t,s;(e=p("#runSimBtn"))==null||e.addEventListener("click",()=>Zn(n())),(t=p("#simClientVersion"))==null||t.addEventListener("input",()=>Zn(n())),(s=p("#simRemoteVersion"))==null||s.addEventListener("input",()=>Zn(n()))}const Av=Object.fromEntries(Nr.map(({id:n,label:e})=>[n,e]));function Rv(){return`
    <section id="tab-skills" class="tab-content" role="tabpanel" aria-labelledby="tabBtnSkills">
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Agent Capability Registry</span>
            <h2 class="card-title">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--brand-violet)" stroke-width="2">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                <path d="M8 7h8M8 11h8" />
              </svg>
              Publish Agent Skill
            </h2>
          </div>
          <span class="pill pill-channel">Firebase · JavaScript Tool Bundle</span>
        </div>

        <div class="quick-fill-banner skills-publish-note">
          <div class="quick-fill-info">
            <span class="skills-note-icon" aria-hidden="true">i</span>
            <span>Upload JavaScript tools with a tool-bundle.json manifest. Code runs in an isolated runtime and can access only the capabilities selected by the publisher.</span>
          </div>
        </div>

        <details class="tool-zip-requirements" open>
          <summary>How to write and package executable tools</summary>
          <p>Make a ZIP with <code>tool-bundle.json</code> at the ZIP root and exactly one root-level <code>.js</code> entry file for each tool. Do not put the files inside a parent folder.</p>
          <p>Use this file layout:</p>
          <pre class="code-block">my-skill.zip
├── tool-bundle.json
└── sample-tool.js</pre>
          <p>Manifest IDs must be unique lowercase IDs. The parameter schema is a JSON Schema object and is shown to the model when it calls the tool.</p>
          <pre class="code-block">{
  "tools": [{
    "id": "sample-tool",
    "name": "Sample tool",
    "description": "What the tool does",
    "entry": "sample-tool.js",
    "parameters": { "type": "object", "properties": {} }
  }]
}</pre>
          <p>Each entry file must export an async CommonJS function. The runtime calls it with the arguments object and an API containing <code>callTool</code>:</p>
          <pre class="code-block">module.exports = async function(args, api) {
  const exists = await api.callTool('fsTool', 'fileExists', args.path);
  return { path: args.path, exists };
};</pre>
          <ul>
            <li>Define 1–32 tools. Each tool needs a unique ID, a name (up to 80 characters), a description (up to 500 characters), an included <code>.js</code> entry filename, and an object parameters schema.</li>
            <li>ZIP limits: 256 KB compressed, 1 MB unpacked, 64 files, and 128 KB per JavaScript entry.</li>
            <li>Use safe relative paths. Supported compression is stored or deflate; encrypted and ZIP64 archives are not accepted.</li>
            <li>Code runs in an isolated runtime. Call <code>await api.callTool(capabilityId, actionName, arg1, arg2)</code>; each argument after the action becomes one native tool parameter. Select that capability below or calls will be rejected.</li>
            <li>Use exact capability IDs and action names registered in the app. Check the app tool registry for each capability's supported actions and parameter order.</li>
            <li>Do not use imports, network APIs, Node.js APIs, or filesystem APIs directly. Return plain JSON-compatible values and throw clear errors for invalid inputs.</li>
            <li>Declare arguments in <code>parameters</code>, including <code>required</code>, types, enums, and useful limits, and validate them in your entry code.</li>
            <li>For actions that send messages, upload files, or affect other people, require <code>confirm: true</code> and return a confirmation-needed result until approved.</li>
            <li>Zip the root-level files, upload the ZIP, select every capability the code calls, and publish a higher semantic version. Users must install that version to receive the updated code.</li>
          </ul>
          <p>Example: <code>await api.callTool('fsTool', 'fileExists', args.path)</code> calls the native action with one parameter. Pass multiple parameters as separate arguments.</p>
        </details>

        <form id="publishSkillForm" class="publisher-form" novalidate style="margin-top: 20px;">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="skillId">
                Skill ID
                <span class="form-hint">Stable lowercase slug</span>
              </label>
              <input id="skillId" class="font-mono" placeholder="repo-auditor" maxlength="64" required />
              <span class="field-error" id="err-skillId"></span>
            </div>
            <div class="form-group">
              <label class="form-label" for="skillName">
                Skill Name
                <span class="form-hint">Up to 100 characters</span>
              </label>
              <input id="skillName" placeholder="Repository Auditor" maxlength="100" required />
              <span class="field-error" id="err-skillName"></span>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="skillVersion">
                Semantic Version
                <span class="form-hint">e.g. 1.0.0</span>
              </label>
              <input id="skillVersion" class="font-mono" placeholder="1.0.0" required />
              <span class="field-error" id="err-skillVersion"></span>
            </div>
            <div class="form-group">
              <label class="form-label" for="skillCategory">
                Skill Category
                <span class="form-hint">Organizes this skill in the registry</span>
              </label>
              <select id="skillCategory" required>
                <option value="">Select a category</option>
                ${Nr.map(({id:n,label:e})=>`<option value="${n}">${e}</option>`).join("")}
              </select>
              <span class="field-error" id="err-skillCategory"></span>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="skillDescription">
              Description
              <span class="form-hint">Shown in the skill catalog · Max 500 characters</span>
            </label>
            <textarea id="skillDescription" rows="2" maxlength="500" placeholder="What should the agent use this skill for?" required></textarea>
            <span class="field-error" id="err-skillDescription"></span>
          </div>

          <div class="form-group">
            <label class="form-label" for="skillBundle">Tool bundle ZIP
              <span class="form-hint">Up to 256 KB compressed; include tool-bundle.json at the ZIP root</span>
            </label>
            <input id="skillBundle" type="file" accept=".zip,application/zip" required />
            <span class="field-error" id="err-skillBundle"></span>
            <span class="form-hint" id="skillBundleSummary"></span>
          </div>

          <fieldset class="skills-category-fieldset">
            <legend class="form-label">Capabilities available to this bundle</legend>
            <p class="form-hint">These admin-defined capabilities are exposed to the bundle at runtime. Do not select capabilities the code does not need.</p>
            <div class="skills-tool-groups" id="skillTools">
              ${Pr.map(({id:n,label:e,tools:t})=>`
                <fieldset class="skills-tool-group">
                  <legend>${e}</legend>
                  <div class="skills-category-options">
                    ${t.map(s=>`
                      <label class="skills-category-option">
                        <input type="checkbox" name="skillTool" value="${s.id}" data-tool-category="${n}" />
                        <span>${s.label}</span>
                      </label>
                    `).join("")}
                  </div>
                </fieldset>
              `).join("")}
            </div>
            <span class="field-error" id="err-skillTools"></span>
          </fieldset>

          <div class="form-group">
            <label class="form-label" for="skillInstructions">
              Skill Instructions
              <span class="form-hint">Plain text / Markdown · Max 20,000 characters</span>
            </label>
            <textarea id="skillInstructions" rows="8" maxlength="20000" placeholder="Describe the workflow, constraints, and expected output for this skill." required></textarea>
            <span class="field-error" id="err-skillInstructions"></span>
          </div>

          <div class="form-group">
            <label class="form-label" for="skillPayloadPreview">
              Manifest Preview
              <span class="form-hint">Manifest and versioned code are saved separately in Firebase</span>
            </label>
            <pre class="code-block" id="skillPayloadPreview"></pre>
          </div>

          <div class="skills-publish-actions">
            <button type="submit" id="publishSkillButton" class="btn btn-primary btn-lg">
              Publish Skill
            </button>
            <span id="publishSkillStatus" class="stat-sub"></span>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="eyebrow">Published Catalog</span>
            <h2 class="card-title">Active Skills</h2>
          </div>
          <span class="pill pill-channel" id="skillsRegistryStatus">Loading registry…</span>
        </div>
        <div id="publishedSkillsList" class="history-list"></div>
      </div>
    </section>
  `}function tt(){var t,s,i,r,o,a;const n=p("#skillPayloadPreview");if(!n)return;const e={id:((t=p("#skillId"))==null?void 0:t.value.trim().toLowerCase())||"",name:((s=p("#skillName"))==null?void 0:s.value.trim())||"",version:le((i=p("#skillVersion"))==null?void 0:i.value)||"",category:((r=p("#skillCategory"))==null?void 0:r.value)||"",description:((o=p("#skillDescription"))==null?void 0:o.value.trim())||"",permissions:Array.from(tn("#skillTools input:checked")).map(l=>l.value),tools:(Nt==null?void 0:Nt.tools)||[],instructions:((a=p("#skillInstructions"))==null?void 0:a.value.trim())||""};n.textContent=JSON.stringify(e,null,2)}function Pv(){["skillId","skillName","skillVersion","skillCategory","skillDescription","skillInstructions","skillBundle"].forEach(n=>{var t;(t=p(`#${n}`))==null||t.classList.remove("invalid");const e=p(`#err-${n}`);e&&(e.textContent="")}),p("#err-skillTools").textContent="",p("#err-skillBundle").textContent=""}function nt(n,e){var s;(s=p(`#${n}`))==null||s.classList.add("invalid");const t=p(`#err-${n}`);t&&(t.textContent=e)}let Nt=null;async function Nv(){var s,i;const n=(i=(s=p("#skillBundle"))==null?void 0:s.files)==null?void 0:i[0];if(!n)throw new Error("Select a tool bundle ZIP.");if(n.size>Ar)throw new Error("Tool ZIP must be 256 KB or smaller.");const e=new Uint8Array(await n.arrayBuffer()),t=Rr(e);return{id:p("#skillId").value.trim().toLowerCase(),name:p("#skillName").value.trim(),version:le(p("#skillVersion").value),category:p("#skillCategory").value,description:p("#skillDescription").value.trim(),permissions:Array.from(tn("#skillTools input:checked")).map(r=>r.value),bundle:{tools:t.tools,base64:rv(e)},instructions:p("#skillInstructions").value.trim()}}function xv(){const n=p("#publishedSkillsList"),e=p("#skillsRegistryStatus");n&&(n.innerHTML='<div class="skills-empty-state">Loading published skills…</div>'),e&&(e.textContent="Loading registry…")}function Ov(n){const e=p("#publishedSkillsList"),t=p("#skillsRegistryStatus");e&&(e.innerHTML=`<div class="skills-empty-state skills-error-state">${R((n==null?void 0:n.message)||"Unable to load the skills registry.")}</div>`),t&&(t.textContent="Registry unavailable")}function pa(n={}){const e=p("#publishedSkillsList"),t=p("#skillsRegistryStatus"),s=p("#skillsCountBadge"),i=Object.values(n||{}).filter(r=>r&&typeof r=="object"&&r.id).sort((r,o)=>String(r.name||r.id).localeCompare(String(o.name||o.id)));if(s&&(s.textContent=String(i.length)),t&&(t.textContent=`${i.length} active skill${i.length===1?"":"s"}`),!!e){if(i.length===0){e.innerHTML=`
      <div class="skills-empty-state">
        <strong>No skills published yet</strong>
        <span>Publish a versioned manifest above to add the first skill to the catalog.</span>
      </div>
    `;return}e.innerHTML=i.map(r=>`
    <article class="history-card skill-registry-card">
      <div class="history-card-header">
        <div class="history-main-info">
          <span class="history-version">${R(r.name||r.id)}</span>
          <span class="pill pill-success">v${R(r.version||"0.0.0")}</span>
          <span class="pill pill-channel">${R(Av[r.category]||r.category||"Uncategorized")}</span>
        </div>
        <div class="history-actions">
          <button type="button" class="btn btn-secondary btn-sm copy-skill-manifest-btn" data-skill-id="${R(r.id)}">
            Copy Manifest
          </button>
        </div>
      </div>
      <div class="skills-manifest-meta">
        <span class="font-mono">${R(r.id)}</span>
        <span>Published ${R(xr(r.publishedAt))}</span>
      </div>
      <p class="skills-manifest-description">${R(r.description||"")}</p>
      <div class="skills-category-tags">
          ${(Array.isArray(r.tools)?r.tools:[]).map(o=>`
            <span class="pill pill-channel">${R(o.name||o.id||o)}</span>
          `).join("")}
          ${(Array.isArray(r.permissions)?r.permissions:[]).map(o=>`
            <span class="pill pill-channel">Capability: ${R(o)}</span>
          `).join("")}
      </div>
      <details class="skills-instructions-details">
        <summary>View skill instructions</summary>
        <pre>${R(r.instructions||"")}</pre>
      </details>
    </article>
  `).join(""),e.querySelectorAll(".copy-skill-manifest-btn").forEach(r=>{r.addEventListener("click",async()=>{const o=i.find(a=>a.id===r.dataset.skillId);if(o)try{await ct(JSON.stringify(o,null,2)),C("Skill manifest copied to clipboard","info")}catch{C("Unable to copy skill manifest","error")}})})}}function Lv({onPublish:n}){var e,t,s;tt(),["skillId","skillName","skillVersion","skillCategory","skillDescription","skillInstructions"].forEach(i=>{const r=p(`#${i}`);r==null||r.addEventListener("input",()=>{r.classList.remove("invalid");const o=p(`#err-${i}`);o&&(o.textContent=""),tt()}),r==null||r.addEventListener("change",tt)}),(e=p("#skillTools"))==null||e.addEventListener("change",()=>{p("#err-skillTools").textContent="",tt()}),(t=p("#skillBundle"))==null||t.addEventListener("change",async i=>{var l;Nt=null;const r=(l=i.target.files)==null?void 0:l[0],o=p("#skillBundleSummary"),a=p("#err-skillBundle");if(!r){o&&(o.textContent=""),tt();return}try{if(r.size>Ar)throw new Error("Tool ZIP must be 256 KB or smaller.");const c=Rr(new Uint8Array(await r.arrayBuffer()));Nt=c,o&&(o.textContent=`${c.tools.length} tools found: ${c.tools.map(u=>u.name).join(", ")}`),a&&(a.textContent="")}catch(c){a&&(a.textContent=c.message),o&&(o.textContent="")}tt()}),(s=p("#publishSkillForm"))==null||s.addEventListener("submit",async i=>{var u;i.preventDefault(),Pv();let r;try{r=await Nv()}catch(d){nt("skillBundle",d.message);return}let o=!1;if((!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.id)||r.id.length>64)&&(nt("skillId","Use a lowercase slug with letters, numbers, and single hyphens."),o=!0),(!r.name||r.name.length>100)&&(nt("skillName","Enter a skill name of 100 characters or fewer."),o=!0),_e(r.version)||(nt("skillVersion","Enter a valid semantic version (e.g. 1.0.0)."),o=!0),r.category||(nt("skillCategory","Select a skill category."),o=!0),(!r.description||r.description.length>500)&&(nt("skillDescription","Enter a description of 500 characters or fewer."),o=!0),(!r.instructions||r.instructions.length>2e4)&&(nt("skillInstructions","Enter instructions of 20,000 characters or fewer."),o=!0),r.permissions.length===0&&(p("#err-skillTools").textContent="Select at least one admin-granted capability.",o=!0),o){C("Please fix the highlighted skill manifest fields.","error");return}if(!await kn({title:`Publish ${r.name} v${r.version}?`,message:`This publishes ${Array.isArray((u=r.bundle)==null?void 0:u.tools)?r.bundle.tools.length:0} executable tool(s) and their code to Firebase. A new version must be higher than its current active version.`,confirmLabel:"Publish Skill",isDanger:!1}))return;const l=p("#publishSkillButton"),c=l.innerHTML;l.disabled=!0,l.innerHTML='<span class="status-dot"></span> Publishing…',p("#publishSkillStatus").textContent="Writing versioned manifest and code bundle…";try{await n(r),i.target.reset(),Nt=null,p("#skillBundleSummary").textContent="",tt(),C(`Skill "${r.name}" v${r.version} published`,"success")}catch(d){C(`Skill publish failed: ${d.message}`,"error")}finally{l.disabled=!1,l.innerHTML=c,p("#publishSkillStatus").textContent=""}})}const ma="agentic_harness_updater_sidebar_collapsed";function Dv(n){var k,F,U,K,ne,vt;const e=Et.getFeedEndpoint();n.innerHTML=`
    ${cv()}
    <div id="appInterface" class="app-layout hidden">
      ${hv()}
      <div class="main-workspace">
        ${dv()}
        <main class="dashboard-scroll">
          <div class="platform-container">
            ${uv()}
            ${pv(e)}
            ${_v()}
            ${Rv()}
            ${yv()}
            ${Cv()}
            ${Iv()}
          </div>
        </main>
      </div>
      ${fv()}
    </div>
    <div id="toastContainer" class="toast-container" aria-live="polite"></div>
  `;let t=!1;try{t=localStorage.getItem(ma)==="true"}catch{t=!1}const s={user:null,activeRelease:null,history:{},skills:{},sidebarCollapsed:t,mobileMenuOpen:!1},i=window.matchMedia("(max-width: 768px)");function r(){const y=i.matches,b=p("#appSidebar"),B=p("#sidebarHeader"),N=p("#sidebarBackdrop"),A=p("#sidebarToggleBtn"),Y=p("#mobileCloseBtn");if(y)if(b==null||b.classList.remove("sidebar--collapsed"),b==null||b.classList.toggle("open",s.mobileMenuOpen),N==null||N.classList.toggle("visible",s.mobileMenuOpen),N==null||N.setAttribute("aria-hidden",s.mobileMenuOpen?"false":"true"),A&&(A.setAttribute("aria-expanded",s.mobileMenuOpen?"true":"false"),A.title=s.mobileMenuOpen?"Close navigation":"Open navigation",A.setAttribute("aria-label",s.mobileMenuOpen?"Close navigation":"Open navigation")),s.mobileMenuOpen){if(!Y&&B){const se=document.createElement("button");se.id="mobileCloseBtn",se.type="button",se.className="icon-btn sidebar__mobile-close",se.setAttribute("aria-label","Close navigation"),se.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>',se.addEventListener("click",o),B.appendChild(se)}}else Y&&Y.remove();else s.mobileMenuOpen=!1,b==null||b.classList.remove("open"),N==null||N.classList.remove("visible"),N==null||N.setAttribute("aria-hidden","true"),b==null||b.classList.toggle("sidebar--collapsed",s.sidebarCollapsed),Y&&Y.remove(),A&&(A.setAttribute("aria-expanded",s.sidebarCollapsed?"false":"true"),A.title=s.sidebarCollapsed?"Expand sidebar":"Collapse sidebar",A.setAttribute("aria-label",s.sidebarCollapsed?"Expand sidebar":"Collapse sidebar"))}function o(){s.mobileMenuOpen&&(s.mobileMenuOpen=!1,r())}function a(){if(i.matches)s.mobileMenuOpen=!s.mobileMenuOpen;else{s.sidebarCollapsed=!s.sidebarCollapsed;try{localStorage.setItem(ma,String(s.sidebarCollapsed))}catch{}}r()}function l(y){let b="Overview & Endpoint";tn(".tab-btn").forEach(A=>{const Y=A.dataset.tab===y;A.classList.toggle("active",Y),A.setAttribute("aria-selected",Y?"true":"false"),Y&&A.dataset.title&&(b=A.dataset.title)});const B=p("#activeSectionTitle");B&&(B.textContent=b),tn(".tab-content").forEach(A=>{A.classList.toggle("active",A.id===y)}),o();const N=y.replace("tab-","");window.location.hash!==`#${N}`&&(window.location.hash=N)}function c(){mv(s.activeRelease),Tv(s.activeRelease),Zn(s.activeRelease),wv({history:s.history,activeRelease:s.activeRelease,onPromote:async y=>{const b=await Et.promoteRelease(y);s.activeRelease=b.activeRelease,s.history=b.history,c(),C(`v${b.activeRelease.version} promoted to active release`,"success")},onDelete:async y=>{s.history=await Et.deleteHistoryEntry(y),c(),C("Removed release entry from registry","info")}})}async function u(){bv();try{const{activeRelease:y,history:b}=await Et.fetchState();return s.activeRelease=y,s.history=b,c(),!0}catch(y){return s.activeRelease=null,s.history={},c(),C(y.message||"Unable to load the release registry.","error"),(y.status===401||y.status===403)&&(v.textContent=y.message||"Your sign-in expired. Please sign in again.",v.style.color="var(--status-error)",y.status===401&&await Se.signOut()),!1}}async function d(){xv();try{return s.skills=await ua.fetchPublishedSkills(),pa(s.skills),!0}catch(y){return s.skills={},Ov(y),C(y.message||"Unable to load the skills registry.","error"),(y.status===401||y.status===403)&&(v.textContent=y.message||"Your sign-in expired. Please sign in again.",v.style.color="var(--status-error)",y.status===401&&await Se.signOut()),!1}}function h(y){s.user=y;const b=p("#authGate"),B=p("#appInterface");if(!y){b==null||b.classList.remove("hidden"),B==null||B.classList.add("hidden"),s.skills={};return}const N=y.email||y.displayName||"Firebase user";p("#headerUserEmail").textContent=N,p("#userAvatar").textContent=(N[0]||"A").toUpperCase(),b==null||b.classList.add("hidden"),B==null||B.classList.remove("hidden"),r(),u(),d()}(k=p("#sidebarToggleBtn"))==null||k.addEventListener("click",a),(F=p("#sidebarBackdrop"))==null||F.addEventListener("click",o),document.addEventListener("keydown",y=>{y.key==="Escape"&&s.mobileMenuOpen&&o()}),typeof i.addEventListener=="function"?i.addEventListener("change",r):typeof i.addListener=="function"&&i.addListener(r),tn(".tab-btn").forEach(y=>{y.addEventListener("click",()=>l(y.dataset.tab))});const f=()=>{const y=window.location.hash.replace("#","").trim();if(!y)return;const b=`tab-${y}`;p(`#${b}`)&&l(b)};f(),window.addEventListener("hashchange",f);const m=p("#gatePassword"),_=p("#toggleGatePassword"),v=p("#authGateMessage");Se.isConfigured||(v.textContent="Firebase is not configured. Add the VITE_FIREBASE_* values to the static-site build environment.",v.style.color="var(--status-error)"),_==null||_.addEventListener("click",y=>{if(y.preventDefault(),!m)return;const b=m.type==="password";m.type=b?"text":"password",_.textContent=b?"Hide":"Show"}),(U=p("#authLoginForm"))==null||U.addEventListener("submit",async y=>{var Y,se;y.preventDefault();const b=(Y=p("#gateEmail"))==null?void 0:Y.value.trim(),B=((se=p("#gatePassword"))==null?void 0:se.value)||"",N=p("#gateLoginBtn"),A=N.innerHTML;v&&(v.textContent=""),N.disabled=!0,N.innerHTML='<span class="status-dot"></span> Signing in…';try{const De=await Se.signIn(b,B);h(De),C(`Signed in as ${De.email||De.displayName}`,"success")}catch(De){v&&(v.textContent=De.message,v.style.color="var(--status-error)"),C(De.message,"error")}finally{N.disabled=!1,N.innerHTML=A}}),(K=p("#googleLoginBtn"))==null||K.addEventListener("click",async y=>{const b=y.currentTarget,B=b.textContent;b.disabled=!0,b.textContent="Connecting to Google…",v&&(v.textContent="");try{await Se.signInWithGoogle()}catch(N){v&&(v.textContent=N.message,v.style.color="var(--status-error)"),C(N.message,"error")}finally{b.disabled=!1,b.textContent=B}}),(ne=p("#signOutBtn"))==null||ne.addEventListener("click",async()=>{await Se.signOut(),h(null),C("Signed out of Open Anchor","info")}),(vt=p("#refreshBtn"))==null||vt.addEventListener("click",async()=>{const y=p("#refreshBtn");y.classList.add("spinning"),y.disabled=!0;try{(await Promise.all([u(),d()])).every(Boolean)&&C("Release and skill registries synchronized","success")}finally{setTimeout(()=>{y.classList.remove("spinning"),y.disabled=!1},320)}}),gv({getActiveRelease:()=>s.activeRelease,feedEndpoint:e}),vv({onSwitchTab:l,onPublish:async y=>{const b=await Et.publishRelease(y);s.activeRelease=b.activeRelease,s.history=b.history,c()}}),Lv({onPublish:async y=>{s.skills=await ua.publishSkill(y),pa(s.skills)}}),Ev({getHistory:()=>s.history,onFilterChange:()=>c(),onClearHistory:async()=>{s.history=await Et.clearHistory(),c(),C("Archived release registry cleared","info")}}),Sv({onApplyToForm:y=>{p("#sha512").value=y.sha512Base64,p("#fileSize").value=String(y.size),Ct(),l("tab-publish"),C("SHA-512 checksum and byte size applied to publish form","success")}}),kv({getActiveRelease:()=>s.activeRelease}),r(),h(s.user),Se.onAuthStateChanged(h),Se.completeRedirectSignIn().catch(y=>{v&&(v.textContent=y.message,v.style.color="var(--status-error)"),C(y.message,"error")})}const ga=document.getElementById("app");ga&&Dv(ga);
