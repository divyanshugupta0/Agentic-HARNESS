(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const i of document.querySelectorAll('link[rel="modulepreload"]'))s(i);new MutationObserver(i=>{for(const r of i)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&s(a)}).observe(document,{childList:!0,subtree:!0});function t(i){const r={};return i.integrity&&(r.integrity=i.integrity),i.referrerPolicy&&(r.referrerPolicy=i.referrerPolicy),i.crossOrigin==="use-credentials"?r.credentials="include":i.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function s(i){if(i.ep)return;i.ep=!0;const r=t(i);fetch(i.href,r)}})();const d=(n,e=document)=>e.querySelector(n),lt=(n,e=document)=>Array.from(e.querySelectorAll(n));function S(n){if(n==null)return"";const e=document.createElement("div");return e.textContent=String(n),e.innerHTML}async function ve(n){if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(n);return}const e=document.createElement("textarea");e.value=n,e.style.position="fixed",e.style.opacity="0",document.body.appendChild(e),e.focus(),e.select();const t=document.execCommand("copy");if(e.remove(),!t)throw new Error("Clipboard copy is unavailable in this browser context.")}const Os=()=>{};var Ft={};/**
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
 */const Cn=function(n){const e=[];let t=0;for(let s=0;s<n.length;s++){let i=n.charCodeAt(s);i<128?e[t++]=i:i<2048?(e[t++]=i>>6|192,e[t++]=i&63|128):(i&64512)===55296&&s+1<n.length&&(n.charCodeAt(s+1)&64512)===56320?(i=65536+((i&1023)<<10)+(n.charCodeAt(++s)&1023),e[t++]=i>>18|240,e[t++]=i>>12&63|128,e[t++]=i>>6&63|128,e[t++]=i&63|128):(e[t++]=i>>12|224,e[t++]=i>>6&63|128,e[t++]=i&63|128)}return e},Ls=function(n){const e=[];let t=0,s=0;for(;t<n.length;){const i=n[t++];if(i<128)e[s++]=String.fromCharCode(i);else if(i>191&&i<224){const r=n[t++];e[s++]=String.fromCharCode((i&31)<<6|r&63)}else if(i>239&&i<365){const r=n[t++],a=n[t++],o=n[t++],c=((i&7)<<18|(r&63)<<12|(a&63)<<6|o&63)-65536;e[s++]=String.fromCharCode(55296+(c>>10)),e[s++]=String.fromCharCode(56320+(c&1023))}else{const r=n[t++],a=n[t++];e[s++]=String.fromCharCode((i&15)<<12|(r&63)<<6|a&63)}}return e.join("")},kn={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(n,e){if(!Array.isArray(n))throw Error("encodeByteArray takes an array as a parameter");this.init_();const t=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,s=[];for(let i=0;i<n.length;i+=3){const r=n[i],a=i+1<n.length,o=a?n[i+1]:0,c=i+2<n.length,l=c?n[i+2]:0,p=r>>2,f=(r&3)<<4|o>>4;let u=(o&15)<<2|l>>6,h=l&63;c||(h=64,a||(u=64)),s.push(t[p],t[f],t[u],t[h])}return s.join("")},encodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(n):this.encodeByteArray(Cn(n),e)},decodeString(n,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(n):Ls(this.decodeStringToByteArray(n,e))},decodeStringToByteArray(n,e){this.init_();const t=e?this.charToByteMapWebSafe_:this.charToByteMap_,s=[];for(let i=0;i<n.length;){const r=t[n.charAt(i++)],o=i<n.length?t[n.charAt(i)]:0;++i;const l=i<n.length?t[n.charAt(i)]:64;++i;const f=i<n.length?t[n.charAt(i)]:64;if(++i,r==null||o==null||l==null||f==null)throw new Ns;const u=r<<2|o>>4;if(s.push(u),l!==64){const h=o<<4&240|l>>2;if(s.push(h),f!==64){const m=l<<6&192|f;s.push(m)}}}return s},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let n=0;n<this.ENCODED_VALS.length;n++)this.byteToCharMap_[n]=this.ENCODED_VALS.charAt(n),this.charToByteMap_[this.byteToCharMap_[n]]=n,this.byteToCharMapWebSafe_[n]=this.ENCODED_VALS_WEBSAFE.charAt(n),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[n]]=n,n>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(n)]=n,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(n)]=n)}}};class Ns extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}}const xs=function(n){const e=Cn(n);return kn.encodeByteArray(e,!0)},An=function(n){return xs(n).replace(/\./g,"")},Rn=function(n){try{return kn.decodeString(n,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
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
 */function Ds(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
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
 */const Ms=()=>Ds().__FIREBASE_DEFAULTS__,Us=()=>{if(typeof process>"u"||typeof Ft>"u")return;const n=Ft.__FIREBASE_DEFAULTS__;if(n)return JSON.parse(n)},Bs=()=>{if(typeof document>"u")return;let n;try{n=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}const e=n&&Rn(n[1]);return e&&JSON.parse(e)},Rt=()=>{try{return Os()||Ms()||Us()||Bs()}catch(n){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${n}`);return}},$s=n=>{var e,t;return(t=(e=Rt())==null?void 0:e.emulatorHosts)==null?void 0:t[n]},Pn=()=>{var n;return(n=Rt())==null?void 0:n.config},On=n=>{var e;return(e=Rt())==null?void 0:e[`_${n}`]};/**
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
 */class Ln{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,t)=>{this.resolve=e,this.reject=t})}wrapCallback(e){return(t,s)=>{t?this.reject(t):this.resolve(s),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(t):e(t,s))}}}/**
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
 */function A(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function Hs(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(A())}function Fs(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function Vs(){const n=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof n=="object"&&n.id!==void 0}function zs(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function Ws(){const n=A();return n.indexOf("MSIE ")>=0||n.indexOf("Trident/")>=0}function js(){try{return typeof indexedDB=="object"}catch{return!1}}function Gs(){return new Promise((n,e)=>{try{let t=!0;const s="validate-browser-context-for-indexeddb-analytics-module",i=self.indexedDB.open(s);i.onsuccess=()=>{i.result.close(),t||self.indexedDB.deleteDatabase(s),n(!0)},i.onupgradeneeded=()=>{t=!1},i.onerror=()=>{var r;e(((r=i.error)==null?void 0:r.message)||"")}}catch(t){e(t)}})}/**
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
 */const qs="FirebaseError";class te extends Error{constructor(e,t,s){super(t),this.code=e,this.customData=s,this.name=qs,Object.setPrototypeOf(this,te.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,xe.prototype.create)}}class xe{constructor(e,t,s){this.service=e,this.serviceName=t,this.errors=s}create(e,...t){const s=t[0]||{},i=`${this.service}/${e}`,r=this.errors[e],a=r?Ks(r,s):"Error",o=`${this.serviceName}: ${a} (${i}).`;return new te(i,o,s)}}function Ks(n,e){try{let t=0,s="";for(;t<n.length;){const i=n.indexOf("{$",t);if(i===-1){s+=n.substring(t);break}const r=n.indexOf("}",i+2);if(r===-1){s+=n.substring(t);break}const a=n.substring(i+2,r),o=e[a];s+=n.substring(t,i)+(o!=null?String(o):`<${a}?>`),t=r+1}return s}catch{return n}}function Js(n){for(const e in n)if(Object.prototype.hasOwnProperty.call(n,e))return!1;return!0}function ye(n,e){if(n===e)return!0;const t=Object.keys(n),s=Object.keys(e);for(const i of t){if(!s.includes(i))return!1;const r=n[i],a=e[i];if(Vt(r)&&Vt(a)){if(!ye(r,a))return!1}else if(r!==a)return!1}for(const i of s)if(!t.includes(i))return!1;return!0}function Vt(n){return n!==null&&typeof n=="object"}/**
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
 */function De(n){const e=[];for(const[t,s]of Object.entries(n))Array.isArray(s)?s.forEach(i=>{e.push(encodeURIComponent(t)+"="+encodeURIComponent(i))}):e.push(encodeURIComponent(t)+"="+encodeURIComponent(s));return e.length?"&"+e.join("&"):""}function Ie(n){const e={};return n.replace(/^\?/,"").split("&").forEach(s=>{if(s){const[i,r]=s.split("=");e[decodeURIComponent(i)]=decodeURIComponent(r)}}),e}function Se(n){const e=n.indexOf("?");if(!e)return"";const t=n.indexOf("#",e);return n.substring(e,t>0?t:void 0)}function Ys(n,e){const t=new Xs(n,e);return t.subscribe.bind(t)}class Xs{constructor(e,t){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=t,this.task.then(()=>{e(this)}).catch(s=>{this.error(s)})}next(e){this.forEachObserver(t=>{t.next(e)})}error(e){this.forEachObserver(t=>{t.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,t,s){let i;if(e===void 0&&t===void 0&&s===void 0)throw new Error("Missing Observer.");Qs(e,["next","error","complete"])?i=e:i={next:e,error:t,complete:s},i.next===void 0&&(i.next=dt),i.error===void 0&&(i.error=dt),i.complete===void 0&&(i.complete=dt);const r=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?i.error(this.finalError):i.complete()}catch{}}),this.observers.push(i),r}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let t=0;t<this.observers.length;t++)this.sendOne(t,e)}sendOne(e,t){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{t(this.observers[e])}catch(s){typeof console<"u"&&console.error&&console.error(s)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}}function Qs(n,e){if(typeof n!="object"||n===null)return!1;for(const t of e)if(t in n&&typeof n[t]=="function")return!0;return!1}function dt(){}/**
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
 */function $(n){return n&&n._delegate?n._delegate:n}/**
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
 */function Pt(n){try{return(n.startsWith("http://")||n.startsWith("https://")?new URL(n).hostname:n).endsWith(".cloudworkstations.dev")}catch{return!1}}async function Zs(n){return(await fetch(n,{credentials:"include"})).ok}class be{constructor(e,t,s){this.name=e,this.instanceFactory=t,this.type=s,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}}/**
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
 */const ae="[DEFAULT]";/**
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
 */class ei{constructor(e,t){this.name=e,this.container=t,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){const t=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(t)){const s=new Ln;if(this.instancesDeferred.set(t,s),this.isInitialized(t)||this.shouldAutoInitialize())try{const i=this.getOrInitializeService({instanceIdentifier:t});i&&s.resolve(i)}catch{}}return this.instancesDeferred.get(t).promise}getImmediate(e){const t=this.normalizeInstanceIdentifier(e==null?void 0:e.identifier),s=(e==null?void 0:e.optional)??!1;if(this.isInitialized(t)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:t})}catch(i){if(s)return null;throw i}else{if(s)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(ni(e))try{this.getOrInitializeService({instanceIdentifier:ae})}catch{}for(const[t,s]of this.instancesDeferred.entries()){const i=this.normalizeInstanceIdentifier(t);try{const r=this.getOrInitializeService({instanceIdentifier:i});s.resolve(r)}catch{}}}}clearInstance(e=ae){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){const e=Array.from(this.instances.values());await Promise.all([...e.filter(t=>"INTERNAL"in t).map(t=>t.INTERNAL.delete()),...e.filter(t=>"_delete"in t).map(t=>t._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=ae){return this.instances.has(e)}getOptions(e=ae){return this.instancesOptions.get(e)||{}}initialize(e={}){const{options:t={}}=e,s=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(s))throw Error(`${this.name}(${s}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);const i=this.getOrInitializeService({instanceIdentifier:s,options:t});for(const[r,a]of this.instancesDeferred.entries()){const o=this.normalizeInstanceIdentifier(r);s===o&&a.resolve(i)}return i}onInit(e,t){const s=this.normalizeInstanceIdentifier(t),i=this.onInitCallbacks.get(s)??new Set;i.add(e),this.onInitCallbacks.set(s,i);const r=this.instances.get(s);return r&&e(r,s),()=>{i.delete(e)}}invokeOnInitCallbacks(e,t){const s=this.onInitCallbacks.get(t);if(s)for(const i of s)try{i(e,t)}catch{}}getOrInitializeService({instanceIdentifier:e,options:t={}}){let s=this.instances.get(e);if(!s&&this.component&&(s=this.component.instanceFactory(this.container,{instanceIdentifier:ti(e),options:t}),this.instances.set(e,s),this.instancesOptions.set(e,t),this.invokeOnInitCallbacks(s,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,s)}catch{}return s||null}normalizeInstanceIdentifier(e=ae){return this.component?this.component.multipleInstances?e:ae:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}}function ti(n){return n===ae?void 0:n}function ni(n){return n.instantiationMode==="EAGER"}/**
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
 */class si{constructor(e){this.name=e,this.providers=new Map}addComponent(e){const t=this.getProvider(e.name);if(t.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);t.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);const t=new ei(e,this);return this.providers.set(e,t),t}getProviders(){return Array.from(this.providers.values())}}/**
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
 */var I;(function(n){n[n.DEBUG=0]="DEBUG",n[n.VERBOSE=1]="VERBOSE",n[n.INFO=2]="INFO",n[n.WARN=3]="WARN",n[n.ERROR=4]="ERROR",n[n.SILENT=5]="SILENT"})(I||(I={}));const ii={debug:I.DEBUG,verbose:I.VERBOSE,info:I.INFO,warn:I.WARN,error:I.ERROR,silent:I.SILENT},ri=I.INFO,ai={[I.DEBUG]:"log",[I.VERBOSE]:"log",[I.INFO]:"info",[I.WARN]:"warn",[I.ERROR]:"error"},oi=(n,e,...t)=>{if(e<n.logLevel)return;const s=new Date().toISOString(),i=ai[e];if(i)console[i](`[${s}]  ${n.name}:`,...t);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)};class Nn{constructor(e){this.name=e,this._logLevel=ri,this._logHandler=oi,this._userLogHandler=null}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in I))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?ii[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,I.DEBUG,...e),this._logHandler(this,I.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,I.VERBOSE,...e),this._logHandler(this,I.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,I.INFO,...e),this._logHandler(this,I.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,I.WARN,...e),this._logHandler(this,I.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,I.ERROR,...e),this._logHandler(this,I.ERROR,...e)}}const ci=(n,e)=>e.some(t=>n instanceof t);let zt,Wt;function li(){return zt||(zt=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function di(){return Wt||(Wt=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}const xn=new WeakMap,bt=new WeakMap,Dn=new WeakMap,ut=new WeakMap,Ot=new WeakMap;function ui(n){const e=new Promise((t,s)=>{const i=()=>{n.removeEventListener("success",r),n.removeEventListener("error",a)},r=()=>{t(ee(n.result)),i()},a=()=>{s(n.error),i()};n.addEventListener("success",r),n.addEventListener("error",a)});return e.then(t=>{t instanceof IDBCursor&&xn.set(t,n)}).catch(()=>{}),Ot.set(e,n),e}function hi(n){if(bt.has(n))return;const e=new Promise((t,s)=>{const i=()=>{n.removeEventListener("complete",r),n.removeEventListener("error",a),n.removeEventListener("abort",a)},r=()=>{t(),i()},a=()=>{s(n.error||new DOMException("AbortError","AbortError")),i()};n.addEventListener("complete",r),n.addEventListener("error",a),n.addEventListener("abort",a)});bt.set(n,e)}let wt={get(n,e,t){if(n instanceof IDBTransaction){if(e==="done")return bt.get(n);if(e==="objectStoreNames")return n.objectStoreNames||Dn.get(n);if(e==="store")return t.objectStoreNames[1]?void 0:t.objectStore(t.objectStoreNames[0])}return ee(n[e])},set(n,e,t){return n[e]=t,!0},has(n,e){return n instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in n}};function pi(n){wt=n(wt)}function fi(n){return n===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...t){const s=n.call(ht(this),e,...t);return Dn.set(s,e.sort?e.sort():[e]),ee(s)}:di().includes(n)?function(...e){return n.apply(ht(this),e),ee(xn.get(this))}:function(...e){return ee(n.apply(ht(this),e))}}function mi(n){return typeof n=="function"?fi(n):(n instanceof IDBTransaction&&hi(n),ci(n,li())?new Proxy(n,wt):n)}function ee(n){if(n instanceof IDBRequest)return ui(n);if(ut.has(n))return ut.get(n);const e=mi(n);return e!==n&&(ut.set(n,e),Ot.set(e,n)),e}const ht=n=>Ot.get(n);function gi(n,e,{blocked:t,upgrade:s,blocking:i,terminated:r}={}){const a=indexedDB.open(n,e),o=ee(a);return s&&a.addEventListener("upgradeneeded",c=>{s(ee(a.result),c.oldVersion,c.newVersion,ee(a.transaction),c)}),t&&a.addEventListener("blocked",c=>t(c.oldVersion,c.newVersion,c)),o.then(c=>{r&&c.addEventListener("close",()=>r()),i&&c.addEventListener("versionchange",l=>i(l.oldVersion,l.newVersion,l))}).catch(()=>{}),o}const vi=["get","getKey","getAll","getAllKeys","count"],yi=["put","add","delete","clear"],pt=new Map;function jt(n,e){if(!(n instanceof IDBDatabase&&!(e in n)&&typeof e=="string"))return;if(pt.get(e))return pt.get(e);const t=e.replace(/FromIndex$/,""),s=e!==t,i=yi.includes(t);if(!(t in(s?IDBIndex:IDBObjectStore).prototype)||!(i||vi.includes(t)))return;const r=async function(a,...o){const c=this.transaction(a,i?"readwrite":"readonly");let l=c.store;return s&&(l=l.index(o.shift())),(await Promise.all([l[t](...o),i&&c.done]))[0]};return pt.set(e,r),r}pi(n=>({...n,get:(e,t,s)=>jt(e,t)||n.get(e,t,s),has:(e,t)=>!!jt(e,t)||n.has(e,t)}));/**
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
 */class bi{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(t=>{if(wi(t)){const s=t.getImmediate();return`${s.library}/${s.version}`}else return null}).filter(t=>t).join(" ")}}function wi(n){const e=n.getComponent();return(e==null?void 0:e.type)==="VERSION"}const _t="@firebase/app",Gt="0.16.7";/**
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
 */const B=new Nn("@firebase/app"),_i="@firebase/app-compat",Ei="@firebase/analytics-compat",Ii="@firebase/analytics",Si="@firebase/app-check-compat",Ti="@firebase/app-check",Ci="@firebase/auth",ki="@firebase/auth-compat",Ai="@firebase/crashlytics",Ri="@firebase/database",Pi="@firebase/data-connect",Oi="@firebase/database-compat",Li="@firebase/functions",Ni="@firebase/functions-compat",xi="@firebase/installations",Di="@firebase/installations-compat",Mi="@firebase/messaging",Ui="@firebase/messaging-compat",Bi="@firebase/performance",$i="@firebase/performance-compat",Hi="@firebase/remote-config",Fi="@firebase/remote-config-compat",Vi="@firebase/storage",zi="@firebase/storage-compat",Wi="@firebase/firestore",ji="@firebase/ai",Gi="@firebase/firestore-compat",qi="firebase",Ki="13.4.0";/**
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
 */const Et="[DEFAULT]",Ji={[_t]:"fire-core",[_i]:"fire-core-compat",[Ii]:"fire-analytics",[Ei]:"fire-analytics-compat",[Ti]:"fire-app-check",[Si]:"fire-app-check-compat",[Ci]:"fire-auth",[ki]:"fire-auth-compat",[Ai]:"fire-cls",[Ri]:"fire-rtdb",[Pi]:"fire-data-connect",[Oi]:"fire-rtdb-compat",[Li]:"fire-fn",[Ni]:"fire-fn-compat",[xi]:"fire-iid",[Di]:"fire-iid-compat",[Mi]:"fire-fcm",[Ui]:"fire-fcm-compat",[Bi]:"fire-perf",[$i]:"fire-perf-compat",[Hi]:"fire-rc",[Fi]:"fire-rc-compat",[Vi]:"fire-gcs",[zi]:"fire-gcs-compat",[Wi]:"fire-fst",[Gi]:"fire-fst-compat",[ji]:"fire-vertex","fire-js":"fire-js",[qi]:"fire-js-all"};/**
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
 */const Re=new Map,Yi=new Map,It=new Map;function qt(n,e){try{n.container.addComponent(e)}catch(t){B.debug(`Component ${e.name} failed to register with FirebaseApp ${n.name}`,t)}}function Pe(n){const e=n.name;if(It.has(e))return B.debug(`There were multiple attempts to register component ${e}.`),!1;It.set(e,n);for(const t of Re.values())qt(t,n);for(const t of Yi.values())qt(t,n);return!0}function Mn(n,e){const t=n.container.getProvider("heartbeat").getImmediate({optional:!0});return t&&t.triggerHeartbeat(),n.container.getProvider(e)}function L(n){return n==null?!1:n.settings!==void 0}/**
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
 */const Xi={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},V=new xe("app","Firebase",Xi);/**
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
 */class Qi{constructor(e,t,s){this._isDeleted=!1,this._options={...e},this._config={...t},this._name=t.name,this._automaticDataCollectionEnabled=t.automaticDataCollectionEnabled,this._container=s,this.container.addComponent(new be("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw V.create("app-deleted",{appName:this._name})}}/**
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
 */const Me=Ki;function Un(n,e={}){let t=n;typeof e!="object"&&(e={name:e});const s={name:Et,automaticDataCollectionEnabled:!0,...e},i=s.name;if(typeof i!="string"||!i)throw V.create("bad-app-name",{appName:String(i)});if(t||(t=Pn()),!t)throw V.create("no-options");const r=Re.get(i);if(r)if(ye(t,r.options)){if(ye(s,r.config))return r;throw V.create("duplicate-app",{appName:i,mismatchedParam:"config",oldValue:JSON.stringify(r.config),newValue:JSON.stringify(s)})}else throw V.create("duplicate-app",{appName:i,mismatchedParam:"options",oldValue:JSON.stringify(r.options),newValue:JSON.stringify(t)});const a=new si(i);for(const c of It.values())a.addComponent(c);const o=new Qi(t,s,a);return Re.set(i,o),o}function Bn(n=Et){const e=Re.get(n);if(!e&&n===Et&&Pn())return Un();if(!e)throw V.create("no-app",{appName:n});return e}function Zi(){return Array.from(Re.values())}function Ce(n,e,t){let s=Ji[n]??n;t&&(s+=`-${t}`);const i=s.match(/\s|\//),r=e.match(/\s|\//);if(i||r){const a=[`Unable to register library "${s}" with version "${e}":`];i&&a.push(`library name "${s}" contains illegal characters (whitespace or "/")`),i&&r&&a.push("and"),r&&a.push(`version name "${e}" contains illegal characters (whitespace or "/")`),B.warn(a.join(" "));return}Pe(new be(`${s}-version`,()=>({library:s,version:e}),"VERSION"))}/**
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
 */const er="firebase-heartbeat-database",tr=1,Oe="firebase-heartbeat-store";let ft=null;function $n(){return ft||(ft=gi(er,tr,{upgrade:(n,e)=>{switch(e){case 0:try{n.createObjectStore(Oe)}catch(t){console.warn(t)}}}}).catch(n=>{throw V.create("idb-open",{originalErrorMessage:n.message})})),ft}async function nr(n){try{const t=(await $n()).transaction(Oe),s=await t.objectStore(Oe).get(Hn(n));return await t.done,s}catch(e){if(e instanceof te)B.warn(e.message);else{const t=V.create("idb-get",{originalErrorMessage:e==null?void 0:e.message});B.warn(t.message)}}}async function Kt(n,e){try{const s=(await $n()).transaction(Oe,"readwrite");await s.objectStore(Oe).put(e,Hn(n)),await s.done}catch(t){if(t instanceof te)B.warn(t.message);else{const s=V.create("idb-set",{originalErrorMessage:t==null?void 0:t.message});B.warn(s.message)}}}function Hn(n){return`${n.name}!${n.options.appId}`}/**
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
 */const sr=1024,ir=30;class rr{constructor(e){this.container=e,this._heartbeatsCache=null;const t=this.container.getProvider("app").getImmediate();this._storage=new or(t),this._heartbeatsCachePromise=this._storage.read().then(s=>(this._heartbeatsCache=s,s))}async triggerHeartbeat(){var e,t;try{const i=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),r=Jt();if(((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((t=this._heartbeatsCache)==null?void 0:t.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===r||this._heartbeatsCache.heartbeats.some(a=>a.date===r))return;if(this._heartbeatsCache.heartbeats.push({date:r,agent:i}),this._heartbeatsCache.heartbeats.length>ir){const a=cr(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(a,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(s){B.warn(s)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)==null?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";const t=Jt(),{heartbeatsToSend:s,unsentEntries:i}=ar(this._heartbeatsCache.heartbeats),r=An(JSON.stringify({version:2,heartbeats:s}));return this._heartbeatsCache.lastSentHeartbeatDate=t,i.length>0?(this._heartbeatsCache.heartbeats=i,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),r}catch(t){return B.warn(t),""}}}function Jt(){return new Date().toISOString().substring(0,10)}function ar(n,e=sr){const t=[];let s=n.slice();for(const i of n){const r=t.find(a=>a.agent===i.agent);if(r){if(r.dates.push(i.date),Yt(t)>e){r.dates.pop();break}}else if(t.push({agent:i.agent,dates:[i.date]}),Yt(t)>e){t.pop();break}s=s.slice(1)}return{heartbeatsToSend:t,unsentEntries:s}}class or{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return js()?Gs().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){const t=await nr(this.app);return t!=null&&t.heartbeats?t:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){if(await this._canUseIndexedDBPromise){const s=await this.read();return Kt(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??s.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){if(await this._canUseIndexedDBPromise){const s=await this.read();return Kt(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??s.lastSentHeartbeatDate,heartbeats:[...s.heartbeats,...e.heartbeats]})}else return}}function Yt(n){return An(JSON.stringify({version:2,heartbeats:n})).length}function cr(n){if(n.length===0)return-1;let e=0,t=n[0].date;for(let s=1;s<n.length;s++)n[s].date<t&&(t=n[s].date,e=s);return e}/**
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
 */function lr(n){Pe(new be("platform-logger",e=>new bi(e),"PRIVATE")),Pe(new be("heartbeat",e=>new rr(e),"PRIVATE")),Ce(_t,Gt,n),Ce(_t,Gt,"esm2020"),Ce("fire-js","")}/**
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
 */const St="firebase-js-sdk-policy",dr=["https://www.googletagmanager.com/gtag/js","https://apis.google.com/js/api.js","https://www.google.com/recaptcha/api.js","https://www.google.com/recaptcha/enterprise.js"];let He,Fn=!1;function Vn(n){if(!dr.some(t=>n.startsWith(t)&&(n.length===t.length||n.charAt(t.length)==="?")))throw new TypeError(`Firebase: Refusing to load untrusted script URL: ${n}`);return n}function ur(){if(He===void 0){He=null;const n=typeof window<"u"?window.trustedTypes:void 0;if(n!=null&&n.createPolicy)try{He=n.createPolicy(St,{createScriptURL:Vn})}catch{Fn=!0}}return He}function hr(n,e){Vn(e);const t=ur();if(t){n.src=t.createScriptURL(e);return}try{n.src=e}catch(s){throw Fn&&B.error(`Unable to load ${e} because this page requires Trusted Types for scripts but does not allow the "${St}" Trusted Types policy. To fix this, add "${St}" to the trusted-types directive of the page's Content-Security-Policy.`),s}}/**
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
 */lr("");function zn(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}const pr=zn,Wn=new xe("auth","Firebase",zn());/**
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
 */const Je=new Nn("@firebase/auth");function ze(n,...e){Je.logLevel<=I.WARN&&Je.warn(`Auth (${Me}): ${n}`,...e)}function We(n,...e){Je.logLevel<=I.ERROR&&Je.error(`Auth (${Me}): ${n}`,...e)}/**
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
 */function O(n,...e){throw Lt(n,...e)}function M(n,...e){return Lt(n,...e)}function nt(n,e,t){const s={...pr(),[e]:t};return new xe("auth","Firebase",s).create(e,{appName:n.name})}function j(n){return nt(n,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function fr(n,e,t){const s=t;if(!(e instanceof s))throw s.name!==e.constructor.name&&O(n,"argument-error"),nt(n,"argument-error",`Type of ${e.constructor.name} does not match expected instance.Did you pass a reference from a different Auth SDK?`)}function Lt(n,...e){if(typeof n!="string"){const t=e[0],s=[...e.slice(1)];return s[0]&&(s[0].appName=n.name),n._errorFactory.create(t,...s)}return Wn.create(n,...e)}function g(n,e,...t){if(!n)throw Lt(e,...t)}function z(n){const e="INTERNAL ASSERTION FAILED: "+n;throw We(e),new Error(e)}function G(n,e){n||z(e)}/**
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
 */function Tt(){var n;return typeof self<"u"&&((n=self.location)==null?void 0:n.href)||""}function mr(){return Xt()==="http:"||Xt()==="https:"}function Xt(){var n;return typeof self<"u"&&((n=self.location)==null?void 0:n.protocol)||null}/**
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
 */function gr(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(mr()||Vs()||"connection"in navigator)?navigator.onLine:!0}function vr(){if(typeof navigator>"u")return null;const n=navigator;return n.languages&&n.languages[0]||n.language||null}/**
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
 */class Ue{constructor(e,t){this.shortDelay=e,this.longDelay=t,G(t>e,"Short delay should be less than long delay!"),this.isMobile=Hs()||zs()}get(){return gr()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}}/**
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
 */function Nt(n,e){G(n.emulator,"Emulator should always be set here");const{url:t}=n.emulator;return e?`${t}${e.startsWith("/")?e.slice(1):e}`:t}/**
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
 */class jn{static initialize(e,t,s){this.fetchImpl=e,t&&(this.headersImpl=t),s&&(this.responseImpl=s)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;z("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;z("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;z("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}}/**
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
 */const yr={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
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
 */const br=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],wr=new Ue(3e4,6e4);function le(n,e){return n.tenantId&&!e.tenantId?{...e,tenantId:n.tenantId}:e}async function ne(n,e,t,s,i={}){return Gn(n,i,async()=>{let r={},a={};s&&(e==="GET"?a=s:r={body:JSON.stringify(s)});const o=De({...a,key:n.config.apiKey}).slice(1),c=await n._getAdditionalHeaders();c["Content-Type"]="application/json",n.languageCode&&(c["X-Firebase-Locale"]=n.languageCode);const l={method:e,headers:c,...r};return Fs()||(l.referrerPolicy="strict-origin-when-cross-origin"),n.emulatorConfig&&Pt(n.emulatorConfig.host)&&(l.credentials="include"),jn.fetch()(await qn(n,n.config.apiHost,t,o),l)})}async function Gn(n,e,t){n._canInitEmulator=!1;const s={...yr,...e};try{const i=new Er(n),r=await Promise.race([t(),i.promise]);i.clearNetworkTimeout();const a=await r.json();if("needConfirmation"in a)throw Fe(n,"account-exists-with-different-credential",a);if(r.ok&&!("errorMessage"in a))return a;{const o=r.ok?a.errorMessage:a.error.message,[c,l]=o.split(" : ");if(c==="FEDERATED_USER_ID_ALREADY_LINKED")throw Fe(n,"credential-already-in-use",a);if(c==="EMAIL_EXISTS")throw Fe(n,"email-already-in-use",a);if(c==="USER_DISABLED")throw Fe(n,"user-disabled",a);const p=s[c]||c.toLowerCase().replace(/[_\s]+/g,"-");if(l)throw nt(n,p,l);O(n,p)}}catch(i){if(i instanceof te)throw i;O(n,"network-request-failed",{message:String(i)})}}async function st(n,e,t,s,i={}){const r=await ne(n,e,t,s,i);return"mfaPendingCredential"in r&&O(n,"multi-factor-auth-required",{_serverResponse:r}),r}async function qn(n,e,t,s){const i=`${e}${t}?${s}`,r=n,a=r.config.emulator?Nt(n.config,i):`${n.config.apiScheme}://${i}`;return br.includes(t)&&(await r._persistenceManagerAvailable,r._getPersistenceType()==="COOKIE")?r._getPersistence()._getFinalTarget(a).toString():a}function _r(n){switch(n){case"ENFORCE":return"ENFORCE";case"AUDIT":return"AUDIT";case"OFF":return"OFF";default:return"ENFORCEMENT_STATE_UNSPECIFIED"}}class Er{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((t,s)=>{this.timer=setTimeout(()=>s(M(this.auth,"network-request-failed")),wr.get())})}}function Fe(n,e,t){const s={appName:n.name};t.email&&(s.email=t.email),t.phoneNumber&&(s.phoneNumber=t.phoneNumber);const i=M(n,e,s);return i.customData._tokenResponse=t,i}function Qt(n){return n!==void 0&&n.enterprise!==void 0}class Ir{constructor(e){if(this.siteKey="",this.recaptchaEnforcementState=[],e.recaptchaKey===void 0)throw new Error("recaptchaKey undefined");this.siteKey=e.recaptchaKey.split("/")[3],this.recaptchaEnforcementState=e.recaptchaEnforcementState}getProviderEnforcementState(e){if(!this.recaptchaEnforcementState||this.recaptchaEnforcementState.length===0)return null;for(const t of this.recaptchaEnforcementState)if(t.provider&&t.provider===e)return _r(t.enforcementState);return null}isProviderEnabled(e){return this.getProviderEnforcementState(e)==="ENFORCE"||this.getProviderEnforcementState(e)==="AUDIT"}isAnyProviderEnabled(){return this.isProviderEnabled("EMAIL_PASSWORD_PROVIDER")||this.isProviderEnabled("PHONE_PROVIDER")}}async function Sr(n,e){return ne(n,"GET","/v2/recaptchaConfig",le(n,e))}/**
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
 */async function Tr(n,e){return ne(n,"POST","/v1/accounts:delete",e)}async function Ye(n,e){return ne(n,"POST","/v1/accounts:lookup",e)}/**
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
 */function ke(n){if(n)try{const e=new Date(Number(n));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}async function Cr(n,e=!1){const t=$(n),s=await t.getIdToken(e),i=xt(s);g(i&&i.exp&&i.auth_time&&i.iat,t.auth,"internal-error");const r=typeof i.firebase=="object"?i.firebase:void 0,a=r==null?void 0:r.sign_in_provider;return{claims:i,token:s,authTime:ke(mt(i.auth_time)),issuedAtTime:ke(mt(i.iat)),expirationTime:ke(mt(i.exp)),signInProvider:a||null,signInSecondFactor:(r==null?void 0:r.sign_in_second_factor)||null}}function mt(n){return Number(n)*1e3}function xt(n){const[e,t,s]=n.split(".");if(e===void 0||t===void 0||s===void 0)return We("JWT malformed, contained fewer than 3 sections"),null;try{const i=Rn(t);return i?JSON.parse(i):(We("Failed to decode base64 JWT payload"),null)}catch(i){return We("Caught error parsing JWT payload as JSON",i==null?void 0:i.toString()),null}}function Zt(n){const e=xt(n);return g(e,"internal-error"),g(typeof e.exp<"u","internal-error"),g(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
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
 */async function Le(n,e,t=!1){if(t)return e;try{return await e}catch(s){throw Kn(s)&&n.auth.currentUser===n&&await n.auth.signOut(),s}}function Kn(n){return n instanceof te?n.code==="auth/user-disabled"||n.code==="auth/user-token-expired":!1}/**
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
 */class kr{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(e){if(e){const t=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),t}else{this.errorBackoff=3e4;const s=(this.user.stsTokenManager.expirationTime??0)-Date.now()-3e5;return Math.max(0,s)}}schedule(e=!1){if(!this.isRunning)return;const t=this.getInterval(e);this.timerId=setTimeout(async()=>{await this.iteration()},t)}async iteration(){try{await this.user.getIdToken(!0)}catch(e){(e==null?void 0:e.code)==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}}/**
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
 */class Ct{constructor(e,t){this.createdAt=e,this.lastLoginAt=t,this._initializeTime()}_initializeTime(){this.lastSignInTime=ke(this.lastLoginAt),this.creationTime=ke(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}}/**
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
 */async function Xe(n){var f;const e=n.auth,t=await n.getIdToken(),s=await Le(n,Ye(e,{idToken:t}));g(s==null?void 0:s.users.length,e,"internal-error");const i=s.users[0];n._notifyReloadListener(i);const r=(f=i.providerUserInfo)!=null&&f.length?Jn(i.providerUserInfo):[],a=Rr(n.providerData,r),o=n.isAnonymous,c=!(n.email&&i.passwordHash)&&!(a!=null&&a.length),l=o?c:!1,p={uid:i.localId,displayName:i.displayName||null,photoURL:i.photoUrl||null,email:i.email||null,emailVerified:i.emailVerified||!1,phoneNumber:i.phoneNumber||null,tenantId:i.tenantId||null,providerData:a,metadata:new Ct(i.createdAt,i.lastLoginAt),isAnonymous:l};Object.assign(n,p)}async function Ar(n){const e=$(n);await Xe(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function Rr(n,e){return[...n.filter(s=>!e.some(i=>i.providerId===s.providerId)),...e]}function Jn(n){return n.map(({providerId:e,...t})=>({providerId:e,uid:t.rawId||"",displayName:t.displayName||null,email:t.email||null,phoneNumber:t.phoneNumber||null,photoURL:t.photoUrl||null}))}/**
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
 */async function Pr(n,e){const t=await Gn(n,{},async()=>{const s=De({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:i,apiKey:r}=n.config,a=await qn(n,i,"/v1/token",`key=${r}`),o=await n._getAdditionalHeaders();o["Content-Type"]="application/x-www-form-urlencoded";const c={method:"POST",headers:o,body:s};return n.emulatorConfig&&Pt(n.emulatorConfig.host)&&(c.credentials="include"),jn.fetch()(a,c)});return{accessToken:t.access_token,expiresIn:t.expires_in,refreshToken:t.refresh_token}}async function Or(n,e){return ne(n,"POST","/v2/accounts:revokeToken",le(n,e))}/**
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
 */class me{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e5}updateFromServerResponse(e){g(e.idToken,"internal-error"),g(typeof e.idToken<"u","internal-error"),g(typeof e.refreshToken<"u","internal-error");const t="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):Zt(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,t)}updateFromIdToken(e){g(e.length!==0,"internal-error");const t=Zt(e);this.updateTokensAndExpiration(e,null,t)}async getToken(e,t=!1){return!t&&this.accessToken&&!this.isExpired?this.accessToken:(g(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,t){const{accessToken:s,refreshToken:i,expiresIn:r}=await Pr(e,t);this.updateTokensAndExpiration(s,i,Number(r))}updateTokensAndExpiration(e,t,s){this.refreshToken=t||null,this.accessToken=e||null,this.expirationTime=Date.now()+s*1e3}static fromJSON(e,t){const{refreshToken:s,accessToken:i,expirationTime:r}=t,a=new me;return s&&(g(typeof s=="string","internal-error",{appName:e}),a.refreshToken=s),i&&(g(typeof i=="string","internal-error",{appName:e}),a.accessToken=i),r&&(g(typeof r=="number","internal-error",{appName:e}),a.expirationTime=r),a}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new me,this.toJSON())}_performRefresh(){return z("not implemented")}}/**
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
 */function K(n,e){g(typeof n=="string"||typeof n>"u","internal-error",{appName:e})}class N{constructor({uid:e,auth:t,stsTokenManager:s,...i}){this.providerId="firebase",this.proactiveRefresh=new kr(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=e,this.auth=t,this.stsTokenManager=s,this.accessToken=s.accessToken,this.displayName=i.displayName||null,this.email=i.email||null,this.emailVerified=i.emailVerified||!1,this.phoneNumber=i.phoneNumber||null,this.photoURL=i.photoURL||null,this.isAnonymous=i.isAnonymous||!1,this.tenantId=i.tenantId||null,this.providerData=i.providerData?[...i.providerData]:[],this.metadata=new Ct(i.createdAt||void 0,i.lastLoginAt||void 0)}async getIdToken(e){const t=await Le(this,this.stsTokenManager.getToken(this.auth,e));return g(t,this.auth,"internal-error"),this.accessToken!==t&&(this.accessToken=t,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),t}getIdTokenResult(e){return Cr(this,e)}reload(){return Ar(this)}_assign(e){this!==e&&(g(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(t=>({...t})),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){const t=new N({...this,auth:e,stsTokenManager:this.stsTokenManager._clone()});return t.metadata._copy(this.metadata),t}_onReload(e){g(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,t=!1){let s=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),s=!0),t&&await Xe(this),await this.auth._persistUserIfCurrent(this),s&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(L(this.auth.app))return Promise.reject(j(this.auth));const e=await this.getIdToken();return await Le(this,Tr(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return{uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>({...e})),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId,...this.metadata.toJSON(),apiKey:this.auth.config.apiKey,appName:this.auth.name}}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,t){const s=t.displayName??void 0,i=t.email??void 0,r=t.phoneNumber??void 0,a=t.photoURL??void 0,o=t.tenantId??void 0,c=t._redirectEventId??void 0,l=t.createdAt??void 0,p=t.lastLoginAt??void 0,{uid:f,emailVerified:u,isAnonymous:h,providerData:m,stsTokenManager:v}=t;g(f&&v,e,"internal-error");const _=me.fromJSON(this.name,v);g(typeof f=="string",e,"internal-error"),K(s,e.name),K(i,e.name),g(typeof u=="boolean",e,"internal-error"),g(typeof h=="boolean",e,"internal-error"),K(r,e.name),K(a,e.name),K(o,e.name),K(c,e.name),K(l,e.name),K(p,e.name);const C=new N({uid:f,auth:e,email:i,emailVerified:u,displayName:s,isAnonymous:h,photoURL:a,phoneNumber:r,tenantId:o,stsTokenManager:_,createdAt:l,lastLoginAt:p});return m&&Array.isArray(m)&&(C.providerData=m.map(R=>({...R}))),c&&(C._redirectEventId=c),C}static async _fromIdTokenResponse(e,t,s=!1){const i=new me;i.updateFromServerResponse(t);const r=new N({uid:t.localId,auth:e,stsTokenManager:i,isAnonymous:s});return await Xe(r),r}static async _fromGetAccountInfoResponse(e,t,s){const i=t.users[0];g(i.localId!==void 0,"internal-error");const r=i.providerUserInfo!==void 0?Jn(i.providerUserInfo):[],a=!(i.email&&i.passwordHash)&&!(r!=null&&r.length),o=new me;o.updateFromIdToken(s);const c=new N({uid:i.localId,auth:e,stsTokenManager:o,isAnonymous:a}),l={uid:i.localId,displayName:i.displayName||null,photoURL:i.photoUrl||null,email:i.email||null,emailVerified:i.emailVerified||!1,phoneNumber:i.phoneNumber||null,tenantId:i.tenantId||null,providerData:r,metadata:new Ct(i.createdAt,i.lastLoginAt),isAnonymous:!(i.email&&i.passwordHash)&&!(r!=null&&r.length)};return Object.assign(c,l),c}}/**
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
 */const en=new Map;function W(n){G(n instanceof Function,"Expected a class definition");let e=en.get(n);return e?(G(e instanceof n,"Instance stored in cache mismatched with class"),e):(e=new n,en.set(n,e),e)}/**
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
 */class Yn{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,t){this.storage[e]=t}async _get(e){const t=this.storage[e];return t===void 0?null:t}async _remove(e){delete this.storage[e]}_addListener(e,t){}_removeListener(e,t){}}Yn.type="NONE";const tn=Yn;/**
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
 */function je(n,e,t){return`firebase:${n}:${e}:${t}`}class oe{constructor(e,t,s){this.persistence=e,this.auth=t,this.userKey=s;const{config:i,name:r}=this.auth;this.fullUserKey=je(this.userKey,i.apiKey,r),this.fullPersistenceKey=je("persistence",i.apiKey,r),this.boundEventHandler=t._onStorageEvent.bind(t);try{this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}catch{}}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){const e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){const t=await Ye(this.auth,{idToken:e}).catch(()=>{});return t?N._fromGetAccountInfoResponse(this.auth,t,e):null}return N._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;const t=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,t)return this.setCurrentUser(t)}delete(){try{this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}catch{}}static async create(e,t,s="authUser"){if(!t.length)return new oe(W(tn),e,s);const i=je(s,e.config.apiKey,e.name);let r=null,a=null;const o=new Set;for(const u of t){let h=null;try{h=await u._get(i)}catch{o.add(u);continue}try{if(h){let m;if(typeof h=="string"){const v=await Ye(e,{idToken:h}).catch(()=>{});if(!v)break;m=await N._fromGetAccountInfoResponse(e,v,h)}else m=N._fromJSON(e,h);r=m,a=u;break}}catch{}}const c=(await Promise.all(t.map(async u=>{try{if(await u._isAvailable())return u;u._lastProbeTimedOut&&o.add(u)}catch{return}}))).filter(u=>u);let l=c[0]||W(tn),p=null;a&&r&&(a!==l&&(p=r),l=a);const f=c.filter(u=>u._shouldAllowMigration);return!l._shouldAllowMigration||!f.length?new oe(l,e,s):(l=f[0],p&&await l._set(i,p.toJSON()),await Promise.all(t.map(async u=>{if(u!==l&&!o.has(u))try{await u._remove(i)}catch{}})),new oe(l,e,s))}}/**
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
 */function nn(n){const e=n.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if(es(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(Xn(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(ns(e))return"Blackberry";if(ss(e))return"Webos";if(Qn(e))return"Safari";if((e.includes("chrome/")||Zn(e))&&!e.includes("edge/"))return"Chrome";if(ts(e))return"Android";{const t=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,s=n.match(t);if((s==null?void 0:s.length)===2)return s[1]}return"Other"}function Xn(n=A()){return/firefox\//i.test(n)}function Qn(n=A()){const e=n.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function Zn(n=A()){return/crios\//i.test(n)}function es(n=A()){return/iemobile/i.test(n)}function ts(n=A()){return/android/i.test(n)}function ns(n=A()){return/blackberry/i.test(n)}function ss(n=A()){return/webos/i.test(n)}function Dt(n=A()){return/iphone|ipad|ipod/i.test(n)||/macintosh/i.test(n)&&/mobile/i.test(n)}function Lr(n=A()){var e;return Dt(n)&&!!((e=window.navigator)!=null&&e.standalone)}function Nr(){return Ws()&&document.documentMode===10}function is(n=A()){return Dt(n)||ts(n)||ss(n)||ns(n)||/windows phone/i.test(n)||es(n)}/**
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
 */function rs(n,e=[]){let t;switch(n){case"Browser":t=nn(A());break;case"Worker":t=`${nn(A())}-${n}`;break;default:t=n}const s=e.length?e.join(","):"FirebaseCore-web";return`${t}/JsCore/${Me}/${s}`}/**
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
 */class xr{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,t){const s=r=>new Promise((a,o)=>{try{const c=e(r);a(c)}catch(c){o(c)}});s.onAbort=t,this.queue.push(s);const i=this.queue.length-1;return()=>{this.queue[i]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;const t=[];try{for(const s of this.queue)await s(e),s.onAbort&&t.push(s.onAbort)}catch(s){t.reverse();for(const i of t)try{i()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:s==null?void 0:s.message})}}}/**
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
 */async function Dr(n,e={}){return ne(n,"GET","/v2/passwordPolicy",le(n,e))}/**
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
 */const Mr=6;class Ur{constructor(e){var s;const t=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=t.minPasswordLength??Mr,t.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=t.maxPasswordLength),t.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=t.containsLowercaseCharacter),t.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=t.containsUppercaseCharacter),t.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=t.containsNumericCharacter),t.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=t.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=((s=e.allowedNonAlphanumericCharacters)==null?void 0:s.join(""))??"",this.forceUpgradeOnSignin=e.forceUpgradeOnSignin??!1,this.schemaVersion=e.schemaVersion}validatePassword(e){const t={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,t),this.validatePasswordCharacterOptions(e,t),t.isValid&&(t.isValid=t.meetsMinPasswordLength??!0),t.isValid&&(t.isValid=t.meetsMaxPasswordLength??!0),t.isValid&&(t.isValid=t.containsLowercaseLetter??!0),t.isValid&&(t.isValid=t.containsUppercaseLetter??!0),t.isValid&&(t.isValid=t.containsNumericCharacter??!0),t.isValid&&(t.isValid=t.containsNonAlphanumericCharacter??!0),t}validatePasswordLengthOptions(e,t){const s=this.customStrengthOptions.minPasswordLength,i=this.customStrengthOptions.maxPasswordLength;s&&(t.meetsMinPasswordLength=e.length>=s),i&&(t.meetsMaxPasswordLength=e.length<=i)}validatePasswordCharacterOptions(e,t){this.updatePasswordCharacterOptionsStatuses(t,!1,!1,!1,!1);let s;for(let i=0;i<e.length;i++)s=e.charAt(i),this.updatePasswordCharacterOptionsStatuses(t,s>="a"&&s<="z",s>="A"&&s<="Z",s>="0"&&s<="9",this.allowedNonAlphanumericCharacters.includes(s))}updatePasswordCharacterOptionsStatuses(e,t,s,i,r){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=t)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=s)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=i)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=r))}}/**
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
 */class Br{constructor(e,t,s,i){this.app=e,this.heartbeatServiceProvider=t,this.appCheckServiceProvider=s,this.config=i,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new sn(this),this.idTokenSubscription=new sn(this),this.beforeStateQueue=new xr(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=Wn,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=i.sdkClientVersion,this._persistenceManagerAvailable=new Promise(r=>this._resolvePersistenceManagerAvailable=r)}_initializeWithPersistence(e,t){return t&&(this._popupRedirectResolver=W(t)),this._initializationPromise=this.queue(async()=>{var s,i,r;if(!this._deleted){try{this.persistenceManager=await oe.create(this,e)}catch(a){ze(`Failed to initialize persistence: ${a}`),this.persistenceManager=await oe.create(this,[])}finally{(s=this._resolvePersistenceManagerAvailable)==null||s.call(this)}if(!this._deleted){if((i=this._popupRedirectResolver)!=null&&i._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}try{await this.initializeCurrentUser(t)}catch(a){ze(`Failed to initialize current user: ${a}`)}this.lastNotifiedUid=((r=this.currentUser)==null?void 0:r.uid)||null,!this._deleted&&(this._isInitialized=!0)}}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;const e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{const t=await Ye(this,{idToken:e}),s=await N._fromGetAccountInfoResponse(this,t,e);await this.directlySetCurrentUser(s)}catch(t){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",t),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){var r;if(L(this.app)){const a=this.app.settings.authIdToken;return a?new Promise(o=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(a).then(o,o))}):this.directlySetCurrentUser(null)}const t=await this.assertedPersistence.getCurrentUser();let s=t,i=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();const a=(r=this.redirectUser)==null?void 0:r._redirectEventId,o=s==null?void 0:s._redirectEventId,c=await this.tryRedirectSignIn(e);(!a||a===o)&&(c!=null&&c.user)&&(s=c.user,i=!0)}if(!s)return this.directlySetCurrentUser(null);if(!s._redirectEventId){if(i)try{await this.beforeStateQueue.runMiddleware(s)}catch(a){s=t,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(a))}return s?this.reloadAndSetCurrentUserOrClear(s):this.directlySetCurrentUser(null)}return g(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===s._redirectEventId?this.directlySetCurrentUser(s):this.reloadAndSetCurrentUserOrClear(s)}async tryRedirectSignIn(e){let t=null;try{t=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return t}async reloadAndSetCurrentUserOrClear(e){try{await Xe(e)}catch(t){if(Kn(t))return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=vr()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(L(this.app))return Promise.reject(j(this));const t=e?$(e):null;return t&&g(t.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(t&&t._clone(this))}async _updateCurrentUser(e,t=!1){if(!this._deleted)return e&&g(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),t||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return L(this.app)?Promise.reject(j(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return L(this.app)?Promise.reject(j(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(W(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();const t=this._getPasswordPolicyInternal();return t.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):t.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){const e=await Dr(this),t=new Ur(e);this.tenantId===null?this._projectPasswordPolicy=t:this._tenantPasswordPolicies[this.tenantId]=t}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new xe("auth","Firebase",e())}onAuthStateChanged(e,t,s){return this.registerStateListener(this.authStateSubscription,e,t,s)}beforeAuthStateChanged(e,t){return this.beforeStateQueue.pushCallback(e,t)}onIdTokenChanged(e,t,s){return this.registerStateListener(this.idTokenSubscription,e,t,s)}authStateReady(){return new Promise((e,t)=>{if(this.currentUser)e();else{const s=this.onAuthStateChanged(()=>{s(),e()},t)}})}async revokeAccessToken(e){if(this.currentUser){const t=await this.currentUser.getIdToken(),s={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:t};this.tenantId!=null&&(s.tenantId=this.tenantId),await Or(this,s)}}toJSON(){var e;return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:(e=this._currentUser)==null?void 0:e.toJSON()}}async _setRedirectUser(e,t){const s=await this.getOrInitRedirectPersistenceManager(t);return e===null?s.removeCurrentUser():s.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){const t=e&&W(e)||this._popupRedirectResolver;g(t,this,"argument-error"),this.redirectPersistenceManager=await oe.create(this,[W(t._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){var t,s;return this._isInitialized&&await this.queue(async()=>{}),((t=this._currentUser)==null?void 0:t._redirectEventId)===e?this._currentUser:((s=this.redirectUser)==null?void 0:s._redirectEventId)===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){var t;if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);const e=((t=this.currentUser)==null?void 0:t.uid)??null;this.lastNotifiedUid!==e&&(this.lastNotifiedUid=e,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,t,s,i){if(this._deleted)return()=>{};const r=typeof t=="function"?t:t.next.bind(t);let a=!1;const o=this._isInitialized?Promise.resolve():this._initializationPromise;if(g(o,this,"internal-error"),o.then(()=>{a||r(this.currentUser)}).catch(c=>{if(!a)if(typeof t!="function"&&t.error)t.error(c);else if(s)s(c);else throw c}),typeof t=="function"){const c=e.addObserver(t,s,i);return()=>{a=!0,c()}}else{const c=e.addObserver(t);return()=>{a=!0,c()}}}async directlySetCurrentUser(e){if(this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,this.persistenceManager)try{e?await this.persistenceManager.setCurrentUser(e):await this.persistenceManager.removeCurrentUser()}catch(t){const s=(t==null?void 0:t.message)||String(t),i=nt(this,"internal-error",`An internal AuthError has occurred: ${s}`);throw i.customData={originalError:t},i}}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return g(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=rs(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){var i;const e={"X-Client-Version":this.clientVersion};this.app.options.appId&&(e["X-Firebase-gmpid"]=this.app.options.appId);const t=await((i=this.heartbeatServiceProvider.getImmediate({optional:!0}))==null?void 0:i.getHeartbeatsHeader());t&&(e["X-Firebase-Client"]=t);const s=await this._getAppCheckToken();return s&&(e["X-Firebase-AppCheck"]=s),e}async _getAppCheckToken(){var t;if(L(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;const e=await((t=this.appCheckServiceProvider.getImmediate({optional:!0}))==null?void 0:t.getToken());return e!=null&&e.error&&ze(`Error while retrieving App Check token: ${e.error}`),e==null?void 0:e.token}}function se(n){return $(n)}class sn{constructor(e){this.auth=e,this.observer=null,this.addObserver=Ys(t=>this.observer=t)}get next(){return g(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}}/**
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
 */let it={async loadJS(){throw new Error("Unable to load external scripts")},recaptchaV2Script:"",recaptchaEnterpriseScript:"",gapiScript:""};function $r(n){it=n}function as(n){return it.loadJS(n)}function Hr(){return it.recaptchaEnterpriseScript}function Fr(){return it.gapiScript}function Vr(n){return`__${n}${Math.floor(Math.random()*1e6)}`}class zr{constructor(){this.enterprise=new Wr}ready(e){e()}execute(e,t){return Promise.resolve("token")}render(e,t){return""}}class Wr{ready(e){e()}execute(e,t){return Promise.resolve("token")}render(e,t){return""}}/**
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
 */const jr="recaptcha-enterprise",os="NO_RECAPTCHA",rn="onFirebaseAuthREInstanceReady";class Y{constructor(e){this.type=jr,this.auth=se(e)}async verify(e="verify",t=!1){async function s(r){if(!t){if(r.tenantId==null&&r._agentRecaptchaConfig!=null)return r._agentRecaptchaConfig.siteKey;if(r.tenantId!=null&&r._tenantRecaptchaConfigs[r.tenantId]!==void 0)return r._tenantRecaptchaConfigs[r.tenantId].siteKey}return new Promise(async(a,o)=>{Sr(r,{clientType:"CLIENT_TYPE_WEB",version:"RECAPTCHA_ENTERPRISE"}).then(c=>{if(c.recaptchaKey===void 0)o(new Error("recaptcha Enterprise site key undefined"));else{const l=new Ir(c);return r.tenantId==null?r._agentRecaptchaConfig=l:r._tenantRecaptchaConfigs[r.tenantId]=l,a(l.siteKey)}}).catch(c=>{o(c)})})}function i(r,a,o){const c=window.grecaptcha;Qt(c)?c.enterprise.ready(()=>{c.enterprise.execute(r,{action:e}).then(l=>{a(l)}).catch(()=>{a(os)})}):o(Error("No reCAPTCHA enterprise script loaded."))}return this.auth.settings.appVerificationDisabledForTesting?new zr().execute("siteKey",{action:"verify"}):new Promise((r,a)=>{s(this.auth).then(async o=>{if(!t&&Qt(window.grecaptcha)&&Y.scriptInjectionDeferred)await Y.scriptInjectionDeferred.promise,i(o,r,a);else{if(typeof window>"u"){a(new Error("RecaptchaVerifier is only supported in browser"));return}let c=Hr();c.length!==0&&(c+=o+`&onload=${rn}`),Y.scriptInjectionDeferred=new Ln,window[rn]=()=>{var l;(l=Y.scriptInjectionDeferred)==null||l.resolve()},as(c).then(()=>{var l;return(l=Y.scriptInjectionDeferred)==null?void 0:l.promise}).then(()=>{i(o,r,a)}).catch(l=>{a(l)})}}).catch(o=>{a(o)})})}}Y.scriptInjectionDeferred=null;async function an(n,e,t,s=!1,i=!1){const r=new Y(n);let a;if(i)a=os;else try{a=await r.verify(t)}catch{a=await r.verify(t,!0)}const o={...e};if(t==="mfaSmsEnrollment"||t==="mfaSmsSignIn"){if("phoneEnrollmentInfo"in o){const c=o.phoneEnrollmentInfo.phoneNumber,l=o.phoneEnrollmentInfo.recaptchaToken;Object.assign(o,{phoneEnrollmentInfo:{phoneNumber:c,recaptchaToken:l,captchaResponse:a,clientType:"CLIENT_TYPE_WEB",recaptchaVersion:"RECAPTCHA_ENTERPRISE"}})}else if("phoneSignInInfo"in o){const c=o.phoneSignInInfo.recaptchaToken;Object.assign(o,{phoneSignInInfo:{recaptchaToken:c,captchaResponse:a,clientType:"CLIENT_TYPE_WEB",recaptchaVersion:"RECAPTCHA_ENTERPRISE"}})}return o}return s?Object.assign(o,{captchaResp:a}):Object.assign(o,{captchaResponse:a}),Object.assign(o,{clientType:"CLIENT_TYPE_WEB"}),Object.assign(o,{recaptchaVersion:"RECAPTCHA_ENTERPRISE"}),o}async function on(n,e,t,s,i){var r;if((r=n._getRecaptchaConfig())!=null&&r.isProviderEnabled("EMAIL_PASSWORD_PROVIDER")){const a=await an(n,e,t,t==="getOobCode");return s(n,a)}else return s(n,e).catch(async a=>{if(a.code==="auth/missing-recaptcha-token"){console.log(`${t} is protected by reCAPTCHA Enterprise for this project. Automatically triggering the reCAPTCHA flow and restarting the flow.`);const o=await an(n,e,t,t==="getOobCode");return s(n,o)}else return Promise.reject(a)})}/**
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
 */function Gr(n,e){const t=Mn(n,"auth");if(t.isInitialized()){const i=t.getImmediate(),r=t.getOptions();if(ye(r,e??{}))return i;O(i,"already-initialized")}return t.initialize({options:e})}function qr(n,e){const t=(e==null?void 0:e.persistence)||[],s=(Array.isArray(t)?t:[t]).map(W);e!=null&&e.errorMap&&n._updateErrorMap(e.errorMap),n._initializeWithPersistence(s,e==null?void 0:e.popupRedirectResolver)}function Kr(n,e,t){const s=se(n);g(/^https?:\/\//.test(e),s,"invalid-emulator-scheme");const i=!1,r=cs(e),{host:a,port:o}=Jr(e),c=o===null?"":`:${o}`,l={url:`${r}//${a}${c}/`},p=Object.freeze({host:a,port:o,protocol:r.replace(":",""),options:Object.freeze({disableWarnings:i})});if(!s._canInitEmulator){g(s.config.emulator&&s.emulatorConfig,s,"emulator-config-failed"),g(ye(l,s.config.emulator)&&ye(p,s.emulatorConfig),s,"emulator-config-failed");return}s.config.emulator=l,s.emulatorConfig=p,s.settings.appVerificationDisabledForTesting=!0,Pt(a)?Zs(`${r}//${a}${c}`):Yr()}function cs(n){const e=n.indexOf(":");return e<0?"":n.substr(0,e+1)}function Jr(n){const e=cs(n),t=/(\/\/)?([^?#/]+)/.exec(n.substr(e.length));if(!t)return{host:"",port:null};const s=t[2].split("@").pop()||"",i=/^(\[[^\]]+\])(:|$)/.exec(s);if(i){const r=i[1];return{host:r,port:cn(s.substr(r.length+1))}}else{const[r,a]=s.split(":");return{host:r,port:cn(a)}}}function cn(n){if(!n)return null;const e=Number(n);return isNaN(e)?null:e}function Yr(){function n(){const e=document.createElement("p"),t=e.style;e.innerText="Running in emulator mode. Do not use with production credentials.",t.position="fixed",t.width="100%",t.backgroundColor="#ffffff",t.border=".1em solid #000000",t.color="#b50000",t.bottom="0px",t.left="0px",t.margin="0px",t.zIndex="10000",t.textAlign="center",e.classList.add("firebase-emulator-warning"),document.body.appendChild(e)}typeof console<"u"&&typeof console.info=="function"&&console.info("WARNING: You are using the Auth Emulator, which is intended for local testing only.  Do not use with production credentials."),typeof window<"u"&&typeof document<"u"&&(document.readyState==="loading"?window.addEventListener("DOMContentLoaded",n):n())}/**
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
 */class Mt{constructor(e,t){this.providerId=e,this.signInMethod=t}toJSON(){return z("not implemented")}_getIdTokenResponse(e){return z("not implemented")}_linkToIdToken(e,t){return z("not implemented")}_getReauthenticationResolver(e){return z("not implemented")}}async function Xr(n,e){return ne(n,"POST","/v1/accounts:signUp",e)}/**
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
 */async function Qr(n,e){return st(n,"POST","/v1/accounts:signInWithPassword",le(n,e))}/**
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
 */async function Zr(n,e){return st(n,"POST","/v1/accounts:signInWithEmailLink",le(n,e))}async function ea(n,e){return st(n,"POST","/v1/accounts:signInWithEmailLink",le(n,e))}/**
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
 */class Ne extends Mt{constructor(e,t,s,i=null){super("password",s),this._email=e,this._password=t,this._tenantId=i}static _fromEmailAndPassword(e,t){return new Ne(e,t,"password")}static _fromEmailAndCode(e,t,s=null){return new Ne(e,t,"emailLink",s)}toJSON(){return{email:this._email,password:this._password,signInMethod:this.signInMethod,tenantId:this._tenantId}}static fromJSON(e){const t=typeof e=="string"?JSON.parse(e):e;if(t!=null&&t.email&&(t!=null&&t.password)){if(t.signInMethod==="password")return this._fromEmailAndPassword(t.email,t.password);if(t.signInMethod==="emailLink")return this._fromEmailAndCode(t.email,t.password,t.tenantId)}return null}async _getIdTokenResponse(e){switch(this.signInMethod){case"password":const t={returnSecureToken:!0,email:this._email,password:this._password,clientType:"CLIENT_TYPE_WEB"};return on(e,t,"signInWithPassword",Qr);case"emailLink":return Zr(e,{email:this._email,oobCode:this._password});default:O(e,"internal-error")}}async _linkToIdToken(e,t){switch(this.signInMethod){case"password":const s={idToken:t,returnSecureToken:!0,email:this._email,password:this._password,clientType:"CLIENT_TYPE_WEB"};return on(e,s,"signUpPassword",Xr);case"emailLink":return ea(e,{idToken:t,email:this._email,oobCode:this._password});default:O(e,"internal-error")}}_getReauthenticationResolver(e){return this._getIdTokenResponse(e)}}/**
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
 */async function ge(n,e){return st(n,"POST","/v1/accounts:signInWithIdp",le(n,e))}/**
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
 */const ta="http://localhost";class ce extends Mt{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(e){const t=new ce(e.providerId,e.signInMethod);return e.idToken||e.accessToken?(e.idToken&&(t.idToken=e.idToken),e.accessToken&&(t.accessToken=e.accessToken),e.nonce&&!e.pendingToken&&(t.nonce=e.nonce),e.pendingToken&&(t.pendingToken=e.pendingToken)):e.oauthToken&&e.oauthTokenSecret?(t.accessToken=e.oauthToken,t.secret=e.oauthTokenSecret):O("argument-error"),t}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(e){const t=typeof e=="string"?JSON.parse(e):e,{providerId:s,signInMethod:i,...r}=t;if(!s||!i)return null;const a=new ce(s,i);return a.idToken=r.idToken||void 0,a.accessToken=r.accessToken||void 0,a.secret=r.secret,a.nonce=r.nonce,a.pendingToken=r.pendingToken||null,a}_getIdTokenResponse(e){const t=this.buildRequest();return ge(e,t)}_linkToIdToken(e,t){const s=this.buildRequest();return s.idToken=t,ge(e,s)}_getReauthenticationResolver(e){const t=this.buildRequest();return t.autoCreate=!1,ge(e,t)}buildRequest(){const e={requestUri:ta,returnSecureToken:!0};if(this.pendingToken)e.pendingToken=this.pendingToken;else{const t={};this.idToken&&(t.id_token=this.idToken),this.accessToken&&(t.access_token=this.accessToken),this.secret&&(t.oauth_token_secret=this.secret),t.providerId=this.providerId,this.nonce&&!this.pendingToken&&(t.nonce=this.nonce),e.postBody=De(t)}return e}}/**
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
 */function na(n){switch(n){case"recoverEmail":return"RECOVER_EMAIL";case"resetPassword":return"PASSWORD_RESET";case"signIn":return"EMAIL_SIGNIN";case"verifyEmail":return"VERIFY_EMAIL";case"verifyAndChangeEmail":return"VERIFY_AND_CHANGE_EMAIL";case"revertSecondFactorAddition":return"REVERT_SECOND_FACTOR_ADDITION";default:return null}}function sa(n){const e=Ie(Se(n)).link,t=e?Ie(Se(e)).deep_link_id:null,s=Ie(Se(n)).deep_link_id;return(s?Ie(Se(s)).link:null)||s||t||e||n}class Ut{constructor(e){const t=Ie(Se(e)),s=t.apiKey??null,i=t.oobCode??null,r=na(t.mode??null);g(s&&i&&r,"argument-error"),this.apiKey=s,this.operation=r,this.code=i,this.continueUrl=t.continueUrl??null,this.languageCode=t.lang??null,this.tenantId=t.tenantId??null}static parseLink(e){const t=sa(e);try{return new Ut(t)}catch{return null}}}/**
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
 */class Ee{constructor(){this.providerId=Ee.PROVIDER_ID}static credential(e,t){return Ne._fromEmailAndPassword(e,t)}static credentialWithLink(e,t){const s=Ut.parseLink(t);return g(s,"argument-error"),Ne._fromEmailAndCode(e,s.code,s.tenantId)}}Ee.PROVIDER_ID="password";Ee.EMAIL_PASSWORD_SIGN_IN_METHOD="password";Ee.EMAIL_LINK_SIGN_IN_METHOD="emailLink";/**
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
 */class Bt{constructor(e){this.providerId=e,this.defaultLanguageCode=null,this.customParameters={}}setDefaultLanguage(e){this.defaultLanguageCode=e}setCustomParameters(e){return this.customParameters=e,this}getCustomParameters(){return this.customParameters}}/**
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
 */class Be extends Bt{constructor(){super(...arguments),this.scopes=[]}addScope(e){return this.scopes.includes(e)||this.scopes.push(e),this}getScopes(){return[...this.scopes]}}/**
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
 */class X extends Be{constructor(){super("facebook.com")}static credential(e){return ce._fromParams({providerId:X.PROVIDER_ID,signInMethod:X.FACEBOOK_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return X.credentialFromTaggedObject(e)}static credentialFromError(e){return X.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return X.credential(e.oauthAccessToken)}catch{return null}}}X.FACEBOOK_SIGN_IN_METHOD="facebook.com";X.PROVIDER_ID="facebook.com";/**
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
 */class F extends Be{constructor(){super("google.com"),this.addScope("profile")}static credential(e,t){return ce._fromParams({providerId:F.PROVIDER_ID,signInMethod:F.GOOGLE_SIGN_IN_METHOD,idToken:e,accessToken:t})}static credentialFromResult(e){return F.credentialFromTaggedObject(e)}static credentialFromError(e){return F.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthIdToken:t,oauthAccessToken:s}=e;if(!t&&!s)return null;try{return F.credential(t,s)}catch{return null}}}F.GOOGLE_SIGN_IN_METHOD="google.com";F.PROVIDER_ID="google.com";/**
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
 */class Q extends Be{constructor(){super("github.com")}static credential(e){return ce._fromParams({providerId:Q.PROVIDER_ID,signInMethod:Q.GITHUB_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return Q.credentialFromTaggedObject(e)}static credentialFromError(e){return Q.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return Q.credential(e.oauthAccessToken)}catch{return null}}}Q.GITHUB_SIGN_IN_METHOD="github.com";Q.PROVIDER_ID="github.com";/**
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
 */class Z extends Be{constructor(){super("twitter.com")}static credential(e,t){return ce._fromParams({providerId:Z.PROVIDER_ID,signInMethod:Z.TWITTER_SIGN_IN_METHOD,oauthToken:e,oauthTokenSecret:t})}static credentialFromResult(e){return Z.credentialFromTaggedObject(e)}static credentialFromError(e){return Z.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;const{oauthAccessToken:t,oauthTokenSecret:s}=e;if(!t||!s)return null;try{return Z.credential(t,s)}catch{return null}}}Z.TWITTER_SIGN_IN_METHOD="twitter.com";Z.PROVIDER_ID="twitter.com";/**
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
 */class we{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,t,s,i=!1){const r=await N._fromIdTokenResponse(e,s,i),a=ln(s);return new we({user:r,providerId:a,_tokenResponse:s,operationType:t})}static async _forOperation(e,t,s){await e._updateTokensIfNecessary(s,!0);const i=ln(s);return new we({user:e,providerId:i,_tokenResponse:s,operationType:t})}}function ln(n){return n.providerId?n.providerId:"phoneNumber"in n?"phone":null}/**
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
 */class Qe extends te{constructor(e,t,s,i){super(t.code,t.message),this.operationType=s,this.user=i,Object.setPrototypeOf(this,Qe.prototype),this.customData={appName:e.name,tenantId:e.tenantId??void 0,_serverResponse:t.customData._serverResponse,operationType:s}}static _fromErrorAndOperation(e,t,s,i){return new Qe(e,t,s,i)}}function ls(n,e,t,s){return(e==="reauthenticate"?t._getReauthenticationResolver(n):t._getIdTokenResponse(n)).catch(r=>{throw r.code==="auth/multi-factor-auth-required"?Qe._fromErrorAndOperation(n,r,e,s):r})}async function ia(n,e,t=!1){const s=await Le(n,e._linkToIdToken(n.auth,await n.getIdToken()),t);return we._forOperation(n,"link",s)}/**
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
 */async function ra(n,e,t=!1){const{auth:s}=n;if(L(s.app))return Promise.reject(j(s));const i="reauthenticate";try{const r=await Le(n,ls(s,i,e,n),t);g(r.idToken,s,"internal-error");const a=xt(r.idToken);g(a,s,"internal-error");const{sub:o}=a;return g(n.uid===o,s,"user-mismatch"),we._forOperation(n,i,r)}catch(r){throw(r==null?void 0:r.code)==="auth/user-not-found"&&O(s,"user-mismatch"),r}}/**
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
 */async function ds(n,e,t=!1){if(L(n.app))return Promise.reject(j(n));const s="signIn",i=await ls(n,s,e),r=await we._fromIdTokenResponse(n,s,i);return t||await n._updateCurrentUser(r.user),r}async function aa(n,e){return ds(se(n),e)}/**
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
 */async function oa(n){const e=se(n);e._getPasswordPolicyInternal()&&await e._updatePasswordPolicy()}function ca(n,e,t){return L(n.app)?Promise.reject(j(n)):aa($(n),Ee.credential(e,t)).catch(async s=>{throw s.code==="auth/password-does-not-meet-requirements"&&oa(n),s})}/**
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
 */function la(n,e){return $(n).setPersistence(e)}function da(n,e,t,s){return $(n).onIdTokenChanged(e,t,s)}function ua(n,e,t){return $(n).beforeAuthStateChanged(e,t)}function ha(n,e,t,s){return $(n).onAuthStateChanged(e,t,s)}function pa(n){return $(n).signOut()}const Ze="__sak";/**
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
 */class us{constructor(e,t){this.storageRetriever=e,this.type=t}_isAvailable(){try{return this.storage?(this.storage.setItem(Ze,"1"),this.storage.removeItem(Ze),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(e,t){return this.storage.setItem(e,JSON.stringify(t)),Promise.resolve()}_get(e){const t=this.storage.getItem(e);return Promise.resolve(t?JSON.parse(t):null)}_remove(e){return this.storage.removeItem(e),Promise.resolve()}get storage(){return this.storageRetriever()}}/**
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
 */const fa=1e3,ma=10;class hs extends us{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,t)=>this.onStorageEvent(e,t),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=is(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(const t of Object.keys(this.listeners)){const s=this.storage.getItem(t),i=this.localCache[t];s!==i&&e(t,i,s)}}onStorageEvent(e,t=!1){if(!e.key){this.forAllChangedKeys((a,o,c)=>{this.notifyListeners(a,c)});return}const s=e.key;t?this.detachListener():this.stopPolling();const i=()=>{const a=this.storage.getItem(s);!t&&this.localCache[s]===a||this.notifyListeners(s,a)},r=this.storage.getItem(s);Nr()&&r!==e.newValue&&e.newValue!==e.oldValue?setTimeout(i,ma):i()}notifyListeners(e,t){this.localCache[e]=t;const s=this.listeners[e];if(s)for(const i of Array.from(s))i(t&&JSON.parse(t))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,t,s)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:t,newValue:s}),!0)})},fa)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,t){await super._set(e,t),this.localCache[e]=JSON.stringify(t)}async _get(e){const t=await super._get(e);return this.localCache[e]=JSON.stringify(t),t}async _remove(e){await super._remove(e),delete this.localCache[e]}}hs.type="LOCAL";const ps=hs;/**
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
 */class fs extends us{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,t){}_removeListener(e,t){}}fs.type="SESSION";const ms=fs;/**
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
 */function ga(n){return Promise.all(n.map(async e=>{try{return{fulfilled:!0,value:await e}}catch(t){return{fulfilled:!1,reason:t}}}))}/**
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
 */class rt{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){const t=this.receivers.find(i=>i.isListeningto(e));if(t)return t;const s=new rt(e);return this.receivers.push(s),s}isListeningto(e){return this.eventTarget===e}async handleEvent(e){const t=e,{eventId:s,eventType:i,data:r}=t.data,a=this.handlersMap[i];if(!(a!=null&&a.size))return;t.ports[0].postMessage({status:"ack",eventId:s,eventType:i});const o=Array.from(a).map(async l=>l(t.origin,r)),c=await ga(o);t.ports[0].postMessage({status:"done",eventId:s,eventType:i,response:c})}_subscribe(e,t){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(t)}_unsubscribe(e,t){this.handlersMap[e]&&t&&this.handlersMap[e].delete(t),(!t||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}}rt.receivers=[];/**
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
 */function $t(n="",e=10){let t="";for(let s=0;s<e;s++)t+=Math.floor(Math.random()*10);return n+t}/**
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
 */class va{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,t,s=50){const i=typeof MessageChannel<"u"?new MessageChannel:null;if(!i)throw new Error("connection_unavailable");let r,a;return new Promise((o,c)=>{const l=$t("",20);i.port1.start();const p=setTimeout(()=>{c(new Error("unsupported_event"))},s);a={messageChannel:i,onMessage(f){const u=f;if(u.data.eventId===l)switch(u.data.status){case"ack":clearTimeout(p),r=setTimeout(()=>{c(new Error("timeout"))},3e3);break;case"done":clearTimeout(r),o(u.data.response);break;default:clearTimeout(p),clearTimeout(r),c(new Error("invalid_response"));break}}},this.handlers.add(a),i.port1.addEventListener("message",a.onMessage),this.target.postMessage({eventType:e,eventId:l,data:t},[i.port2])}).finally(()=>{a&&this.removeMessageHandler(a)})}}/**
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
 */function U(){return window}function ya(n){U().location.href=n}/**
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
 */function gs(){return typeof U().WorkerGlobalScope<"u"&&typeof U().importScripts=="function"}async function ba(){if(!(navigator!=null&&navigator.serviceWorker))return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function wa(){var n;return((n=navigator==null?void 0:navigator.serviceWorker)==null?void 0:n.controller)||null}function _a(){return gs()?self:null}/**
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
 */const vs="firebaseLocalStorageDb",Ea=1,et="firebaseLocalStorage",ys="fbase_key",Ia=800,Sa=3,dn=800,at=2500,Ae="DB_TIMEOUT";class $e{constructor(e){this.request=e}toPromise(e=at){return new Promise((t,s)=>{let i=!1;const r=setTimeout(()=>{var a;if(!i){i=!0;try{(a=this.request.transaction)==null||a.abort()}catch{}s(new Error(Ae))}},e);this.request.addEventListener("success",()=>{i||(i=!0,clearTimeout(r),t(this.request.result))}),this.request.addEventListener("error",()=>{i||(i=!0,clearTimeout(r),s(this.request.error))})})}}function ot(n,e){return n.transaction([et],e?"readwrite":"readonly").objectStore(et)}function Ta(){const n=indexedDB.deleteDatabase(vs);return new $e(n).toPromise()}function bs(){const n=indexedDB.open(vs,Ea);return new Promise((e,t)=>{let s=!1;const i=setTimeout(()=>{s||(s=!0,t(new Error(Ae)))},at);n.addEventListener("error",()=>{s||(s=!0,clearTimeout(i),t(n.error))}),n.addEventListener("upgradeneeded",()=>{const r=n.result;try{r.createObjectStore(et,{keyPath:ys})}catch(a){s||(s=!0,clearTimeout(i),t(a))}}),n.addEventListener("success",async()=>{const r=n.result;if(s){r.close();return}if(clearTimeout(i),r.objectStoreNames.contains(et))s=!0,e(r);else{r.close();try{await Ta();const a=await bs();s=!0,e(a)}catch(a){s||(s=!0,t(a))}}})})}async function un(n,e,t,s=at){const i=ot(n,!0).put({[ys]:e,value:t});return new $e(i).toPromise(s)}async function Ca(n,e){const t=ot(n,!1).get(e),s=await new $e(t).toPromise();return s===void 0?null:s.value}function hn(n,e,t=at){const s=ot(n,!0).delete(e);return new $e(s).toPromise(t)}class ws{registerLifecycleListeners(){typeof window<"u"&&typeof window.addEventListener=="function"&&(window.addEventListener("pagehide",this.onPageHide),window.addEventListener("pageshow",this.onPageShow))}unregisterLifecycleListeners(){typeof window<"u"&&typeof window.removeEventListener=="function"&&(window.removeEventListener("pagehide",this.onPageHide),window.removeEventListener("pageshow",this.onPageShow))}constructor(){this.type="LOCAL",this.dbPromise=null,this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.isClosing=!1,this.pendingWrites=0,this._lastProbeTimedOut=!1,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this.onPageHide=()=>{this.isClosing=!0,this.stopPolling(),this.dbPromise&&(this.dbPromise.then(e=>e.close()).catch(()=>{}),this.dbPromise=null)},this.onPageShow=()=>{this.isClosing&&(this.isClosing=!1,Object.keys(this.listeners).length>0&&this.startPolling())},this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){if(this.dbPromise)return this.dbPromise;const e=bs();return this.dbPromise=e,e.catch(()=>{this.dbPromise===e&&(this.dbPromise=null)}),e}async _withRetries(e){let t=0;for(;;){let s,i=null;try{const r=this._openDb();return i=this.dbPromise,s=await r,await e(s)}catch(r){if(s)s.close(),i&&this.dbPromise===i&&(this.dbPromise=null);else if(this.dbPromise&&this.dbPromise===i){const o=this.dbPromise;this.dbPromise=null;try{(await o).close()}catch{}}if(r instanceof Error&&r.message===Ae||t++>Sa)throw r}}}async initializeServiceWorkerMessaging(){return gs()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=rt._getInstance(_a()),this.receiver._subscribe("keyChanged",async(e,t)=>({keyProcessed:(await this._poll()).includes(t.key)})),this.receiver._subscribe("ping",async(e,t)=>["keyChanged"])}async initializeSender(){var t,s;if(this.activeServiceWorker=await ba(),!this.activeServiceWorker)return;this.sender=new va(this.activeServiceWorker);const e=await this.sender._send("ping",{},800);e&&(t=e[0])!=null&&t.fulfilled&&(s=e[0])!=null&&s.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||wa()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){this._lastProbeTimedOut=!1;try{return indexedDB?(await this._withRetries(async e=>{await un(e,Ze,"1",dn),await hn(e,Ze,dn)}),!0):!1}catch(e){this._lastProbeTimedOut=e instanceof Error&&e.message===Ae}return!1}async _withPendingWrite(e){this.pendingWrites++;try{await e()}finally{this.pendingWrites--}}async _set(e,t){return this._withPendingWrite(async()=>(await this._withRetries(s=>un(s,e,t)),this.localCache[e]=t,this.notifyServiceWorker(e)))}async _get(e){try{const t=await this._withRetries(s=>Ca(s,e));return this.localCache[e]=t,t}catch(t){if(t instanceof Error&&t.message===Ae&&this.localCache[e]!=null)return this.localCache[e];throw t}}async _remove(e){return this._withPendingWrite(async()=>(await this._withRetries(t=>hn(t,e)),delete this.localCache[e],this.notifyServiceWorker(e)))}async _poll(){if(this.isClosing)return[];try{const e=await this._withRetries(i=>{const r=ot(i,!1).getAll();return new $e(r).toPromise()});if(this.isClosing)return[];if(!e)return[];if(this.pendingWrites!==0)return[];const t=[],s=new Set;if(e.length!==0)for(const{fbase_key:i,value:r}of e)s.add(i),JSON.stringify(this.localCache[i])!==JSON.stringify(r)&&(this.notifyListeners(i,r),t.push(i));for(const i of Object.keys(this.localCache))this.localCache[i]&&!s.has(i)&&(this.notifyListeners(i,null),t.push(i));return t}catch(e){return this.isClosing||ze(`Firebase Auth cross-tab polling failed with error: ${e}`),[]}}notifyListeners(e,t){this.localCache[e]=t;const s=this.listeners[e];if(s)for(const i of Array.from(s))i(t)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),Ia)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,t){Object.keys(this.listeners).length===0&&(this.startPolling(),this.registerLifecycleListeners()),this.listeners[e]||(this.listeners[e]=new Set,e in this.localCache||this._get(e).catch(()=>{})),this.listeners[e].add(t)}_removeListener(e,t){this.listeners[e]&&(this.listeners[e].delete(t),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.stopPolling(),this.unregisterLifecycleListeners())}}ws.type="LOCAL";const ka=ws;new Ue(3e4,6e4);/**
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
 */function _s(n,e){return e?W(e):(g(n._popupRedirectResolver,n,"argument-error"),n._popupRedirectResolver)}/**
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
 */class Ht extends Mt{constructor(e){super("custom","custom"),this.params=e}_getIdTokenResponse(e){return ge(e,this._buildIdpRequest())}_linkToIdToken(e,t){return ge(e,this._buildIdpRequest(t))}_getReauthenticationResolver(e){return ge(e,this._buildIdpRequest())}_buildIdpRequest(e){const t={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return e&&(t.idToken=e),t}}function Aa(n){return ds(n.auth,new Ht(n),n.bypassAuthState)}function Ra(n){const{auth:e,user:t}=n;return g(t,e,"internal-error"),ra(t,new Ht(n),n.bypassAuthState)}async function Pa(n){const{auth:e,user:t}=n;return g(t,e,"internal-error"),ia(t,new Ht(n),n.bypassAuthState)}/**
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
 */class Es{constructor(e,t,s,i,r=!1){this.auth=e,this.resolver=s,this.user=i,this.bypassAuthState=r,this.pendingPromise=null,this.eventManager=null,this.filter=Array.isArray(t)?t:[t]}execute(){return new Promise(async(e,t)=>{this.pendingPromise={resolve:e,reject:t};try{if(this.eventManager=await this.resolver._initialize(this.auth),!this.pendingPromise||(await this.onExecution(),!this.pendingPromise))return;this.eventManager.registerConsumer(this)}catch(s){this.pendingPromise&&this.reject(s)}})}async onAuthEvent(e){if(!this.pendingPromise)return;const{urlResponse:t,sessionId:s,postBody:i,tenantId:r,error:a,type:o}=e;if(a){this.reject(a);return}const c={auth:this.auth,requestUri:t,sessionId:s,tenantId:r||void 0,postBody:i||void 0,user:this.user,bypassAuthState:this.bypassAuthState};try{this.resolve(await this.getIdpTask(o)(c))}catch(l){this.reject(l)}}onError(e){this.reject(e)}getIdpTask(e){switch(e){case"signInViaPopup":case"signInViaRedirect":return Aa;case"linkViaPopup":case"linkViaRedirect":return Pa;case"reauthViaPopup":case"reauthViaRedirect":return Ra;default:O(this.auth,"internal-error")}}resolve(e){G(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.resolve(e),this.unregisterAndCleanUp()}reject(e){G(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.reject(e),this.unregisterAndCleanUp()}unregisterAndCleanUp(){this.eventManager&&this.eventManager.unregisterConsumer(this),this.pendingPromise=null,this.cleanUp()}}/**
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
 */const Oa=new Ue(2e3,1e4);class fe extends Es{constructor(e,t,s,i,r){super(e,t,i,r),this.provider=s,this.authWindow=null,this.pollId=null,fe.currentPopupAction&&fe.currentPopupAction.cancel(),fe.currentPopupAction=this}async executeNotNull(){const e=await this.execute();return g(e,this.auth,"internal-error"),e}async onExecution(){G(this.filter.length===1,"Popup operations only handle one event");const e=$t();this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],e),this.authWindow.associatedEvent=e,this.resolver._originValidation(this.auth).catch(t=>{this.reject(t)}),this.resolver._isIframeWebStorageSupported(this.auth,t=>{t||this.reject(M(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}get eventId(){var e;return((e=this.authWindow)==null?void 0:e.associatedEvent)||null}cancel(){this.reject(M(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.pollId&&window.clearTimeout(this.pollId),this.authWindow=null,this.pollId=null,fe.currentPopupAction=null}pollUserCancellation(){const e=()=>{var t,s;if((s=(t=this.authWindow)==null?void 0:t.window)!=null&&s.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,this.reject(M(this.auth,"popup-closed-by-user"))},8e3);return}this.pollId=window.setTimeout(e,Oa.get())};e()}}fe.currentPopupAction=null;/**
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
 */const La="pendingRedirect",Ge=new Map;class Na extends Es{constructor(e,t,s=!1){super(e,["signInViaRedirect","linkViaRedirect","reauthViaRedirect","unknown"],t,void 0,s),this.eventId=null}async execute(){let e=Ge.get(this.auth._key());if(!e){try{const s=await xa(this.resolver,this.auth)?await super.execute():null;e=()=>Promise.resolve(s)}catch(t){e=()=>Promise.reject(t)}Ge.set(this.auth._key(),e)}return this.bypassAuthState||Ge.set(this.auth._key(),()=>Promise.resolve(null)),e()}async onAuthEvent(e){if(e.type==="signInViaRedirect")return super.onAuthEvent(e);if(e.type==="unknown"){this.resolve(null);return}if(e.eventId){const t=await this.auth._redirectUserForId(e.eventId);if(t)return this.user=t,super.onAuthEvent(e);this.resolve(null)}}async onExecution(){}cleanUp(){}}async function xa(n,e){const t=Ss(e),s=Is(n);if(!await s._isAvailable())return!1;const i=await s._get(t)==="true";return await s._remove(t),i}async function Da(n,e){return Is(n)._set(Ss(e),"true")}function Ma(n,e){Ge.set(n._key(),e)}function Is(n){return W(n._redirectPersistence)}function Ss(n){return je(La,n.config.apiKey,n.name)}/**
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
 */function Ua(n,e,t){return Ba(n,e,t)}async function Ba(n,e,t){if(L(n.app))return Promise.reject(j(n));const s=se(n);fr(n,e,Bt),await s._initializationPromise;const i=_s(s,t);return await Da(i,s),i._openRedirect(s,e,"signInViaRedirect")}async function $a(n,e){return await se(n)._initializationPromise,Ts(n,e,!1)}async function Ts(n,e,t=!1){if(L(n.app))return Promise.reject(j(n));const s=se(n),i=_s(s,e),a=await new Na(s,i,t).execute();return a&&!t&&(delete a.user._redirectEventId,await s._persistUserIfCurrent(a.user),await s._setRedirectUser(null,e)),a}/**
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
 */const Ha=10*60*1e3;class Fa{constructor(e){this.auth=e,this.cachedEventUids=new Set,this.consumers=new Set,this.queuedRedirectEvent=null,this.hasHandledPotentialRedirect=!1,this.lastProcessedEventTime=Date.now()}registerConsumer(e){this.consumers.add(e),this.queuedRedirectEvent&&this.isEventForConsumer(this.queuedRedirectEvent,e)&&(this.sendToConsumer(this.queuedRedirectEvent,e),this.saveEventToCache(this.queuedRedirectEvent),this.queuedRedirectEvent=null)}unregisterConsumer(e){this.consumers.delete(e)}onEvent(e){if(this.hasEventBeenHandled(e))return!1;let t=!1;return this.consumers.forEach(s=>{this.isEventForConsumer(e,s)&&(t=!0,this.sendToConsumer(e,s),this.saveEventToCache(e))}),this.hasHandledPotentialRedirect||!Va(e)||(this.hasHandledPotentialRedirect=!0,t||(this.queuedRedirectEvent=e,t=!0)),t}sendToConsumer(e,t){var s;if(e.error&&!Cs(e)){const i=((s=e.error.code)==null?void 0:s.split("auth/")[1])||"internal-error";t.onError(M(this.auth,i))}else t.onAuthEvent(e)}isEventForConsumer(e,t){const s=t.eventId===null||!!e.eventId&&e.eventId===t.eventId;return t.filter.includes(e.type)&&s}hasEventBeenHandled(e){return Date.now()-this.lastProcessedEventTime>=Ha&&this.cachedEventUids.clear(),this.cachedEventUids.has(pn(e))}saveEventToCache(e){this.cachedEventUids.add(pn(e)),this.lastProcessedEventTime=Date.now()}}function pn(n){return[n.type,n.eventId,n.sessionId,n.tenantId].filter(e=>e).join("-")}function Cs({type:n,error:e}){return n==="unknown"&&(e==null?void 0:e.code)==="auth/no-auth-event"}function Va(n){switch(n.type){case"signInViaRedirect":case"linkViaRedirect":case"reauthViaRedirect":return!0;case"unknown":return Cs(n);default:return!1}}/**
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
 */async function za(n,e={}){return ne(n,"GET","/v1/projects",e)}/**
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
 */const Wa=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,ja=/^https?/;async function Ga(n){if(n.config.emulator)return;const{authorizedDomains:e}=await za(n);for(const t of e)try{if(qa(t))return}catch{}O(n,"unauthorized-domain")}function qa(n){const e=Tt(),{protocol:t,hostname:s}=new URL(e);if(n.startsWith("chrome-extension://")){const a=new URL(n);return a.hostname===""&&s===""?t==="chrome-extension:"&&n.replace("chrome-extension://","")===e.replace("chrome-extension://",""):t==="chrome-extension:"&&a.hostname===s}if(!ja.test(t))return!1;if(Wa.test(n))return s===n;const i=n.replace(/\./g,"\\.");return new RegExp("^(.+\\."+i+"|"+i+")$","i").test(s)}/**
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
 */const Ka=new Ue(3e4,6e4);function fn(){const n=U().___jsl;if(n!=null&&n.H){for(const e of Object.keys(n.H))if(n.H[e].r=n.H[e].r||[],n.H[e].L=n.H[e].L||[],n.H[e].r=[...n.H[e].L],n.CP)for(let t=0;t<n.CP.length;t++)n.CP[t]=null}}function Ja(n){return new Promise((e,t)=>{var i,r,a;function s(){fn(),gapi.load("gapi.iframes",{callback:()=>{e(gapi.iframes.getContext())},ontimeout:()=>{fn(),t(M(n,"network-request-failed"))},timeout:Ka.get()})}if((r=(i=U().gapi)==null?void 0:i.iframes)!=null&&r.Iframe)e(gapi.iframes.getContext());else if((a=U().gapi)!=null&&a.load)s();else{const o=Vr("iframefcb");return U()[o]=()=>{gapi.load?s():t(M(n,"network-request-failed"))},as(`${Fr()}?onload=${o}`).catch(c=>t(c))}}).catch(e=>{throw qe=null,e})}let qe=null;function Ya(n){return qe=qe||Ja(n),qe}/**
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
 */const Xa=new Ue(5e3,15e3),Qa="__/auth/iframe",Za="emulator/auth/iframe",eo={style:{position:"absolute",top:"-100px",width:"1px",height:"1px"},"aria-hidden":"true",tabindex:"-1"},to=new Map([["identitytoolkit.googleapis.com","p"],["staging-identitytoolkit.sandbox.googleapis.com","s"],["test-identitytoolkit.sandbox.googleapis.com","t"]]);function no(n){const e=n.config;g(e.authDomain,n,"auth-domain-config-required");const t=e.emulator?Nt(e,Za):`https://${n.config.authDomain}/${Qa}`,s={apiKey:e.apiKey,appName:n.name,v:Me},i=to.get(n.config.apiHost);i&&(s.eid=i);const r=n._getFrameworks();return r.length&&(s.fw=r.join(",")),`${t}?${De(s).slice(1)}`}async function so(n){const e=await Ya(n),t=U().gapi;return g(t,n,"internal-error"),e.open({where:document.body,url:no(n),messageHandlersFilter:t.iframes.CROSS_ORIGIN_IFRAMES_FILTER,attributes:eo,dontclear:!0},s=>new Promise(async(i,r)=>{await s.restyle({setHideOnLeave:!1});const a=M(n,"network-request-failed"),o=U().setTimeout(()=>{r(a)},Xa.get());function c(){U().clearTimeout(o),i(s)}s.ping(c).then(c,()=>{r(a)})}))}/**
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
 */const io={location:"yes",resizable:"yes",statusbar:"yes",toolbar:"no"},ro=500,ao=600,oo="_blank",co="http://localhost";class mn{constructor(e){this.window=e,this.associatedEvent=null}close(){if(this.window)try{this.window.close()}catch{}}}function lo(n,e,t,s=ro,i=ao){const r=Math.max((window.screen.availHeight-i)/2,0).toString(),a=Math.max((window.screen.availWidth-s)/2,0).toString();let o="";const c={...io,width:s.toString(),height:i.toString(),top:r,left:a},l=A().toLowerCase();t&&(o=Zn(l)?oo:t),Xn(l)&&(e=e||co,c.scrollbars="yes");const p=Object.entries(c).reduce((u,[h,m])=>`${u}${h}=${m},`,"");if(Lr(l)&&o!=="_self")return uo(e||"",o),new mn(null);const f=window.open(e||"",o,p);g(f,n,"popup-blocked");try{f.focus()}catch{}return new mn(f)}function uo(n,e){const t=document.createElement("a");t.href=n,t.target=e;const s=document.createEvent("MouseEvent");s.initMouseEvent("click",!0,!0,window,1,0,0,0,0,!1,!1,!1,!1,1,null),t.dispatchEvent(s)}/**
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
 */const ho="__/auth/handler",po="emulator/auth/handler",fo=encodeURIComponent("fac");async function gn(n,e,t,s,i,r){g(n.config.authDomain,n,"auth-domain-config-required"),g(n.config.apiKey,n,"invalid-api-key");const a={apiKey:n.config.apiKey,appName:n.name,authType:t,redirectUrl:s,v:Me,eventId:i};if(e instanceof Bt){e.setDefaultLanguage(n.languageCode),a.providerId=e.providerId||"",Js(e.getCustomParameters())||(a.customParameters=JSON.stringify(e.getCustomParameters()));for(const[p,f]of Object.entries({}))a[p]=f}if(e instanceof Be){const p=e.getScopes().filter(f=>f!=="");p.length>0&&(a.scopes=p.join(","))}n.tenantId&&(a.tid=n.tenantId);const o=a;for(const p of Object.keys(o))o[p]===void 0&&delete o[p];const c=await n._getAppCheckToken(),l=c?`#${fo}=${encodeURIComponent(c)}`:"";return`${mo(n)}?${De(o).slice(1)}${l}`}function mo({config:n}){return n.emulator?Nt(n,po):`https://${n.authDomain}/${ho}`}/**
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
 */const gt="webStorageSupport";class go{constructor(){this.eventManagers={},this.iframes={},this.originValidationPromises={},this._redirectPersistence=ms,this._completeRedirectFn=Ts,this._overrideRedirectResult=Ma}async _openPopup(e,t,s,i){var a;G((a=this.eventManagers[e._key()])==null?void 0:a.manager,"_initialize() not called before _openPopup()");const r=await gn(e,t,s,Tt(),i);return lo(e,r,$t())}async _openRedirect(e,t,s,i){await this._originValidation(e);const r=await gn(e,t,s,Tt(),i);return ya(r),new Promise(()=>{})}_initialize(e){const t=e._key();if(this.eventManagers[t]){const{manager:i,promise:r}=this.eventManagers[t];return i?Promise.resolve(i):(G(r,"If manager is not set, promise should be"),r)}const s=this.initAndGetManager(e);return this.eventManagers[t]={promise:s},s.catch(()=>{delete this.eventManagers[t]}),s}async initAndGetManager(e){const t=await so(e),s=new Fa(e);return t.register("authEvent",i=>(g(i==null?void 0:i.authEvent,e,"invalid-auth-event"),{status:s.onEvent(i.authEvent)?"ACK":"ERROR"}),gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER),this.eventManagers[e._key()]={manager:s},this.iframes[e._key()]=t,s}_isIframeWebStorageSupported(e,t){this.iframes[e._key()].send(gt,{type:gt},i=>{var a;const r=(a=i==null?void 0:i[0])==null?void 0:a[gt];r!==void 0&&t(!!r),O(e,"internal-error")},gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER)}_originValidation(e){const t=e._key();return this.originValidationPromises[t]||(this.originValidationPromises[t]=Ga(e)),this.originValidationPromises[t]}get _shouldInitProactively(){return is()||Qn()||Dt()}}const vo=go;var vn="@firebase/auth",yn="1.13.11";/**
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
 */class yo{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){var e;return this.assertAuthConfigured(),((e=this.auth.currentUser)==null?void 0:e.uid)||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;const t=this.auth.onIdTokenChanged(s=>{e((s==null?void 0:s.stsTokenManager.accessToken)||null)});this.internalListeners.set(e,t),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();const t=this.internalListeners.get(e);t&&(this.internalListeners.delete(e),t(),this.updateProactiveRefresh())}assertAuthConfigured(){g(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}}/**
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
 */function bo(n){switch(n){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function wo(n){Pe(new be("auth",(e,{options:t})=>{const s=e.getProvider("app").getImmediate(),i=e.getProvider("heartbeat"),r=e.getProvider("app-check-internal"),{apiKey:a,authDomain:o}=s.options;g(a&&!a.includes(":"),"invalid-api-key",{appName:s.name});const c={apiKey:a,authDomain:o,clientPlatform:n,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:rs(n)},l=new Br(s,i,r,c);return qr(l,t),l},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,t,s)=>{e.getProvider("auth-internal").initialize()})),Pe(new be("auth-internal",e=>{const t=se(e.getProvider("auth").getImmediate());return(s=>new yo(s))(t)},"PRIVATE").setInstantiationMode("EXPLICIT")),Ce(vn,yn,bo(n)),Ce(vn,yn,"esm2020")}/**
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
 */function _o(){var n;return((n=document.getElementsByTagName("head"))==null?void 0:n[0])??document}function Eo(n){return new Promise((e,t)=>{const s=document.createElement("script");try{hr(s,n)}catch(i){t(i);return}s.onload=e,s.onerror=i=>{const r=M("internal-error");r.customData=i,t(r)},s.type="text/javascript",s.charset="UTF-8",_o().appendChild(s)})}/**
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
 */const Io=5*60,So=On("authIdTokenMaxAge")||Io;let bn=null;const To=n=>async e=>{const t=e&&await e.getIdTokenResult(),s=t&&(new Date().getTime()-Date.parse(t.issuedAtTime))/1e3;if(s&&s>So)return;const i=t==null?void 0:t.token;bn!==i&&(bn=i,await fetch(n,{method:i?"POST":"DELETE",headers:i?{Authorization:`Bearer ${i}`}:{}}))};function Co(n=Bn()){const e=Mn(n,"auth");if(e.isInitialized())return e.getImmediate();const t=Gr(n,{popupRedirectResolver:vo,persistence:[ka,ps,ms]}),s=On("authTokenSyncURL");if(s&&typeof isSecureContext=="boolean"&&isSecureContext){const r=new URL(s,location.origin);if(location.origin===r.origin){const a=To(r.toString());ua(t,a,()=>a(t.currentUser)),da(t,o=>a(o))}}const i=$s("auth");return i&&Kr(t,`http://${i}`),t}$r({loadJS:Eo,gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});wo("Browser");const ks={apiKey:void 0,authDomain:void 0,projectId:void 0,appId:void 0},As=Object.values(ks).every(n=>typeof n=="string"&&n.trim()),wn=As?Zi().length?Bn():Un(ks):null,D=wn?Co(wn):null;let _n;function Ve(){if(!D)throw new Error("Firebase is not configured. Set the VITE_FIREBASE_* values for the updater portal, then rebuild it.");return _n||(_n=la(D,ps)),_n.then(()=>D)}function vt(n){return n?{uid:n.uid,email:n.email||"",displayName:n.displayName||"",photoURL:n.photoURL||""}:null}function yt(n){const e={"auth/invalid-credential":"The email or password is incorrect.","auth/user-not-found":"No Firebase account exists for this email.","auth/wrong-password":"The email or password is incorrect.","auth/too-many-requests":"Firebase temporarily blocked sign-in attempts. Try again later.","auth/popup-closed-by-user":"Google sign-in was canceled."};return new Error(e[n==null?void 0:n.code]||(n==null?void 0:n.message)||"Firebase sign-in failed.")}const J={isConfigured:As,onAuthStateChanged(n){return D?ha(D,e=>n(vt(e))):(queueMicrotask(()=>n(null)),()=>{})},async signIn(n,e){const t=await Ve();try{const s=await ca(t,n.trim(),e);return vt(s.user)}catch(s){throw yt(s)}},async signInWithGoogle(){const n=await Ve(),e=new F;e.setCustomParameters({prompt:"select_account"});try{await Ua(n,e)}catch(t){throw yt(t)}},async completeRedirectSignIn(){if(!D)return null;const n=await Ve();try{const e=await $a(n);return vt(e==null?void 0:e.user)}catch(e){throw yt(e)}},async getIdToken(){const n=await Ve();if(!n.currentUser)throw new Error("Sign in to continue.");return n.currentUser.getIdToken()},async signOut(){D!=null&&D.currentUser&&await pa(D)}},kt="".replace(/\/$/,""),Rs=`${kt}/api/updater`,ko=`${Rs}/feed/latest.json`;async function ue(n,e={}){if(!kt)throw new Error("Updater API is not configured. Set VITE_API_BASE_URL to the deployed backend URL and rebuild the portal.");const t=await J.getIdToken();let s;try{s=await fetch(`${Rs}${n}`,{...e,headers:{"Content-Type":"application/json",Authorization:`Bearer ${t}`,...e.headers||{}}})}catch{throw new Error(`Could not reach the updater API at ${kt}. Check VITE_API_BASE_URL and the backend CORS configuration.`)}const i=s.status===204?null:await s.json().catch(()=>({}));if(!s.ok){const r=new Error((i==null?void 0:i.error)||`Request failed (${s.status})`);throw r.status=s.status,r}return i}const he={getFeedEndpoint(){return ko},async fetchState(){return ue("/state")},async publishRelease(n){return ue("/releases",{method:"POST",body:JSON.stringify(n)})},async promoteRelease(n){return ue(`/releases/${encodeURIComponent(n)}/promote`,{method:"POST",body:"{}"})},async deleteHistoryEntry(n){return(await ue(`/releases/${encodeURIComponent(n)}`,{method:"DELETE"})).history},async clearHistory(){return(await ue("/history",{method:"DELETE"})).history},async simulateUpdate(n,e){return ue("/simulate",{method:"POST",body:JSON.stringify({installedVersion:n,remoteVersion:e})})}};function Ao(){return`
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
  `}function Ro(){return`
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
  `}function Po(){return`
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
  `}function Oo(){return`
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
  `}function tt({title:n,message:e,confirmLabel:t="Confirm",isDanger:s=!0}){return new Promise(i=>{const r=d("#confirmModalOverlay"),a=d("#confirmModalTitle"),o=d("#confirmModalMessage"),c=d("#confirmProceedBtn"),l=d("#confirmCancelBtn"),p=d("#closeConfirmModalBtn");if(!r||!a||!o||!c||!l||!p){i(window.confirm(e));return}a.textContent=n||"Confirm Action",o.textContent=e||"Are you sure you want to proceed?",c.textContent=t,c.className=`btn btn-sm ${s?"btn-danger":"btn-primary"}`,r.classList.remove("hidden");const f=_=>{r.classList.add("hidden"),c.removeEventListener("click",u),l.removeEventListener("click",h),p.removeEventListener("click",h),r.removeEventListener("click",m),document.removeEventListener("keydown",v),i(_)},u=()=>f(!0),h=()=>f(!1),m=_=>{_.target===r&&f(!1)},v=_=>{_.key==="Escape"&&f(!1)};c.addEventListener("click",u),l.addEventListener("click",h),p.addEventListener("click",h),r.addEventListener("click",m),document.addEventListener("keydown",v),c.focus()})}function Lo(){return`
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
  `}function w(n,e="info",t=3400){const s=d("#toastContainer");if(!s)return;const i=document.createElement("div");i.className=`toast ${e}`;let r='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#356AE6" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>';e==="success"?r='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16A36A" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>':e==="error"&&(r='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DC5252" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'),i.innerHTML=`
    ${r}
    <span style="flex: 1;">${S(n)}</span>
    <button type="button" aria-label="Dismiss notification" style="background: transparent; border: 0; color: #68748A; cursor: pointer; padding: 2px 6px; font-size: 14px;">✕</button>
  `;const a=()=>{i.parentElement&&(i.style.opacity="0",i.style.transform="translateX(100%)",setTimeout(()=>i.remove(),200))};i.querySelector("button").addEventListener("click",a),s.appendChild(i),setTimeout(a,t)}function ct(n){if(n==null||n===""||Number.isNaN(Number(n)))return"--";const e=Number(n);return e<1024?`${e} B`:e<1024*1024?`${(e/1024).toFixed(1)} KB`:e<1024*1024*1024?`${(e/(1024*1024)).toFixed(1)} MB`:`${(e/(1024*1024*1024)).toFixed(2)} GB`}function Ps(n){if(!n)return"Unknown date";const e=new Date(n);return Number.isNaN(e.getTime())?"Unknown date":e.toLocaleString()}function No(n){return`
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
          <div class="terminal-content" id="endpoint">${S(n)}</div>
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
  `}function xo(n){if(!n){d("#kpiVersion").textContent="v0.0.0",d("#kpiUpdateType").textContent="No active release",d("#kpiSize").textContent="-- MB",d("#kpiFileName").textContent="None",d("#showcaseVersion").textContent="v0.0.0 (Unpublished)",d("#showcasePill").className="pill pill-optional",d("#showcasePill").textContent="Draft Mode",d("#showcaseDate").textContent="None",d("#showcaseFileName").textContent="None",d("#showcaseSize").textContent="--",d("#showcaseSha512").textContent="--",d("#showcaseNotes").textContent="No release has been published to the live feed yet.",d("#showcaseDownloadLink").classList.add("hidden"),En(null);return}const e=n.mandatory===!0,t=`v${n.version}`,s=n.size?ct(n.size):"--";d("#kpiVersion").textContent=t,d("#kpiUpdateType").textContent=e?"Mandatory Patch":"Optional Update",d("#kpiSize").textContent=s,d("#kpiFileName").textContent=n.fileName||"OpenAnchor Setup.exe",d("#showcaseVersion").textContent=t;const i=d("#showcasePill");i.className=`pill ${e?"pill-mandatory":"pill-optional"}`,i.textContent=e?"Mandatory Patch":"Optional Update",d("#showcaseDate").textContent=Ps(n.publishedAt),d("#showcaseFileName").textContent=n.fileName||"OpenAnchor Setup.exe",d("#showcaseSize").textContent=n.size?`${Number(n.size).toLocaleString()} bytes (${s})`:"--",d("#showcaseSha512").textContent=n.sha512||"--",d("#showcaseNotes").textContent=n.releaseNotes||"No changelog documented for this release.";const r=d("#showcaseDownloadLink");n.downloadUrl?(r.href=n.downloadUrl,r.classList.remove("hidden")):r.classList.add("hidden"),En(n)}function En(n){var f,u;const e=d("#securityAuditGrid");if(!e)return;const t=!!((f=n==null?void 0:n.downloadUrl)!=null&&f.startsWith("https://"))&&!!((u=n==null?void 0:n.latestYmlUrl)!=null&&u.startsWith("https://")),s=!!(n!=null&&n.sha512&&n.sha512.length>=20),i=!!(n!=null&&n.releaseNotes&&n.releaseNotes.trim().length>0),r=!!(n!=null&&n.size&&Number(n.size)>0),a=!!(n!=null&&n.version),o=[{title:"Active Release Deployed",desc:"Valid semantic version published to distribution feed",status:a?"ok":"bad",statusText:a?"Verified":"Missing"},{title:"TLS/HTTPS Transport",desc:"Installer & manifest served over encrypted connection",status:t?"ok":"bad",statusText:t?"HTTPS Enforced":"Insecure"},{title:"SHA-512 Checksum Verified",desc:"Base64 digest present for binary tamper validation",status:s?"ok":"bad",statusText:s?"Integrity OK":"Missing Hash"},{title:"Changelog Documented",desc:"Release notes available for client display",status:i?"ok":"warn",statusText:i?"Documented":"Empty Notes"},{title:"Installer Footprint Audit",desc:"Byte count declared for progress reporting",status:r?"ok":"warn",statusText:r?"Validated":"Size Unset"}],c=o.filter(h=>h.status==="ok").length,l=Math.round(c/o.length*100);d("#kpiScore").textContent=`${l}%`,d("#kpiSecuritySummary").textContent=l===100?"All Checks Passed":`${c} of ${o.length} benchmarks met`;const p=d("#mandatoryNoticeBadge");p&&n&&(p.className=`pill ${n.mandatory?"pill-mandatory":"pill-optional"}`,p.textContent=n.mandatory?"Critical Patch Channel":"Standard Channel"),e.innerHTML=o.map(h=>`
      <div class="audit-card">
        <div class="audit-info">
          <span class="audit-title">${S(h.title)}</span>
          <span class="audit-desc">${S(h.desc)}</span>
        </div>
        <span class="audit-status-badge ${h.status}">${S(h.statusText)}</span>
      </div>
    `).join("")}function Do({getActiveRelease:n,feedEndpoint:e}){var t,s;(t=d("#copyEndpointBtn"))==null||t.addEventListener("click",async()=>{try{await ve(e),w("Update feed URL copied to clipboard","success")}catch{w("Failed to copy URL to clipboard","error")}}),(s=d("#previewFeedJsonBtn"))==null||s.addEventListener("click",async()=>{const i=n();if(!i){w("No active release payload available to copy","error");return}try{await ve(JSON.stringify(i,null,2)),w("Active feed JSON payload copied to clipboard","success")}catch{w("Failed to copy feed JSON","error")}})}const Mo=/^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+([0-9A-Za-z.-]+))?$/;function _e(n){return String(n||"").trim().replace(/^v/i,"")}function At(n){const e=String(n||"").trim().match(Mo);if(!e)return null;const[,t,s,i,r]=e;return{major:Number(t),minor:Number(s),patch:Number(i),prerelease:r?r.split("."):[]}}function Te(n){return At(n)!==null}function Uo(n,e){if(n.length===0&&e.length===0)return 0;if(n.length===0)return 1;if(e.length===0)return-1;const t=Math.max(n.length,e.length);for(let s=0;s<t;s+=1){if(s>=n.length)return-1;if(s>=e.length)return 1;const i=n[s],r=e[s],a=/^\d+$/.test(i),o=/^\d+$/.test(r);if(a&&o){const c=Number(i)-Number(r);if(c!==0)return c>0?1:-1}else{if(a!==o)return a?-1:1;if(i!==r)return i>r?1:-1}}return 0}function Bo(n,e){const t=At(n),s=At(e);if(!t||!s)return null;for(const i of["major","minor","patch"]){if(t[i]>s[i])return 1;if(t[i]<s[i])return-1}return Uo(t.prerelease,s.prerelease)}function $o(){return`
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
              placeholder="https://github.com/divyanshugupta0/Agentic-HARNESS/releases/download/v1.3.0/OpenAnchor%20Setup%201.3.0.exe"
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
  `}function pe(){var f,u,h,m,v,_,C;const n=d("#payloadPreview");if(!n)return;const e=((f=d("#version"))==null?void 0:f.value.trim())||"",t=((u=d("#downloadUrl"))==null?void 0:u.value.trim())||"",s=((h=d("#latestYmlUrl"))==null?void 0:h.value.trim())||"",i=((m=d("#sha512"))==null?void 0:m.value.trim())||"",r=(v=d("#fileSize"))==null?void 0:v.value.trim(),a=((_=d("#mandatory"))==null?void 0:_.value)==="true",o=((C=d("#releaseNotes"))==null?void 0:C.value.trim())||"",c=t?decodeURIComponent(t.split("/").pop()||"OpenAnchor Setup.exe"):e?`OpenAnchor Setup-${_e(e)}.exe`:"",l={version:_e(e)||"",downloadUrl:t,latestYmlUrl:s,fileName:c,sha512:i,size:r?Number(r):null,mandatory:a,releaseNotes:o};n.textContent=JSON.stringify(l,null,2);const p=d("#sizeFormattedHint");p&&(p.textContent=r?ct(r):"Optional")}function In(){["version","downloadUrl","latestYmlUrl","sha512","fileSize"].forEach(n=>{var t;(t=d(`#${n}`))==null||t.classList.remove("invalid");const e=d(`#err-${n}`);e&&(e.textContent="")})}function re(n,e){var s;(s=d(`#${n}`))==null||s.classList.add("invalid");const t=d(`#err-${n}`);t&&(t.textContent=e)}function Ho({onSwitchTab:n,onPublish:e}){var t,s,i;pe(),["version","downloadUrl","latestYmlUrl","sha512","fileSize","mandatory","releaseNotes"].forEach(r=>{const a=d(`#${r}`);a==null||a.addEventListener("input",()=>{a.classList.remove("invalid");const o=d(`#err-${r}`);o&&(o.textContent=""),pe()}),a==null||a.addEventListener("change",pe)}),(t=d("#jumpToHashStudioLink"))==null||t.addEventListener("click",r=>{r.preventDefault(),n("tab-tools")}),(s=d("#parseGithubBtn"))==null||s.addEventListener("click",()=>{var a;const r=(((a=d("#githubAutoUrl"))==null?void 0:a.value)||"").trim();if(!r){w("Enter a GitHub release tag or asset URL first","error");return}try{const o=new URL(r);if(!o.hostname.includes("github.com")){w("URL must be hosted on github.com","error");return}const c=o.pathname.split("/").filter(Boolean),l=c[0],p=c[1];if(!l||!p){w("Invalid GitHub repository URL","error");return}let f="";o.pathname.includes("/releases/tag/")?f=c[c.indexOf("tag")+1]||"":o.pathname.includes("/releases/download/")&&(f=c[c.indexOf("download")+1]||"");const u=_e(f);if(!u){w("The GitHub release URL must include a valid version tag.","error");return}d("#version").value=u;const h=f||`v${u}`,m=`https://github.com/${l}/${p}/releases/download/${h}`;d("#downloadUrl").value=`${m}/OpenAnchor%20Setup%20${u}.exe`,d("#latestYmlUrl").value=`${m}/latest.yml`,In(),pe(),w(`Configured endpoints for ${l}/${p} v${u}`,"success")}catch{w("Invalid GitHub URL format","error")}}),(i=d("#releaseForm"))==null||i.addEventListener("submit",async r=>{r.preventDefault(),In();const a=d("#version").value.trim(),o=d("#downloadUrl").value.trim(),c=d("#latestYmlUrl").value.trim(),l=d("#sha512").value.trim(),p=d("#fileSize").value.trim(),f=d("#mandatory").value==="true",u=d("#releaseNotes").value.trim();let h=!1;Te(a)||(re("version","Enter a valid semantic version (e.g. 1.3.0 or 1.3.0-beta.1)."),h=!0);let m;try{m=new URL(o),m.protocol!=="https:"&&(re("downloadUrl","Download URL must use HTTPS."),h=!0)}catch{re("downloadUrl","Enter a valid HTTPS download URL."),h=!0}let v;try{v=new URL(c),v.protocol!=="https:"&&(re("latestYmlUrl","latest.yml URL must use HTTPS."),h=!0)}catch{re("latestYmlUrl","Enter a valid HTTPS latest.yml URL."),h=!0}if(l.length<20&&(re("sha512","Enter a valid Base64 SHA-512 checksum (at least 20 characters)."),h=!0),p&&(Number.isNaN(Number(p))||Number(p)<0)&&(re("fileSize","Installer size must be a non-negative number of bytes."),h=!0),h){w("Please fix the highlighted form errors before publishing","error");return}const _=_e(a);if(!await tt({title:`Publish v${_}?`,message:`This will set v${_} (${f?"Mandatory":"Optional"}) as the active Open Anchor release.`,confirmLabel:"Publish Release",isDanger:f}))return;const R=d("#publishButton"),ie=R.innerHTML;R.disabled=!0,R.innerHTML='<span class="status-dot"></span> Publishing…';try{const H=decodeURIComponent(m.pathname.split("/").pop()||`OpenAnchor Setup ${_}.exe`);await e({version:_,downloadUrl:m.href,latestYmlUrl:v.href,fileName:H,sha512:l,size:p?Number(p):null,mandatory:f,releaseNotes:u}),r.target.reset(),pe(),w(`Release v${_} published successfully`,"success"),n("tab-overview")}catch(H){w(`Publish failed: ${H.message}`,"error")}finally{R.disabled=!1,R.innerHTML=ie}})}function Fo(){return`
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
  `}function Vo(){const n=d("#releaseHistoryList");n&&(n.innerHTML=`
    <div style="text-align: center; padding: 44px 20px; color: var(--fg-muted);">
      Synchronizing release registry…
    </div>
  `)}function zo({history:n,activeRelease:e,onPromote:t,onDelete:s}){var p,f;const i=d("#releaseHistoryList"),r=d("#historyCountBadge"),a=Object.entries(n||{}).sort((u,h)=>{var m,v;return(((m=h[1])==null?void 0:m.publishedAt)||0)-(((v=u[1])==null?void 0:v.publishedAt)||0)});if(r&&(r.textContent=String(a.length)),!i)return;if(a.length===0){i.innerHTML=`
      <div style="text-align: center; padding: 48px 20px; color: var(--fg-muted);">
        <p style="font-size: 15px; font-weight: 700; color: var(--brand-navy);">No Historical Releases Recorded</p>
        <p style="font-size: 13px; margin-top: 4px;">Releases published through this dashboard will appear here with rollback and export controls.</p>
      </div>
    `;return}const o=((p=d("#historyFilterSelect"))==null?void 0:p.value)||"all",c=(((f=d("#historySearchInput"))==null?void 0:f.value)||"").trim().toLowerCase(),l=a.filter(([,u])=>o==="mandatory"&&!u.mandatory||o==="optional"&&u.mandatory?!1:c?`${u.version||""} ${u.fileName||""} ${u.releaseNotes||""} ${u.sha512||""}`.toLowerCase().includes(c):!0);if(l.length===0){i.innerHTML=`
      <div style="text-align: center; padding: 36px; color: var(--fg-muted);">
        No releases match your search or filter criteria.
      </div>
    `;return}i.innerHTML=l.map(([u,h])=>{const m=e&&_e(e.version)===_e(h.version),v=h.size?ct(h.size):"--",_=S(h.version||u.replace(/^v/,""));return`
        <article class="history-card ${m?"is-active-release":""}" data-key="${S(u)}">
          <div class="history-card-header">
            <div class="history-main-info">
              <span class="history-version">v${_}</span>
              <span class="pill ${h.mandatory?"pill-mandatory":"pill-optional"}">
                ${h.mandatory?"Mandatory Patch":"Optional Update"}
              </span>
              ${m?'<span class="pill pill-success">● Active Live Release</span>':'<span class="pill pill-channel">Archived Release</span>'}
              <span class="pill pill-channel">Windows · x64</span>
            </div>

            <div class="history-actions">
              ${m?"":`<button type="button" class="btn btn-secondary btn-sm rollback-btn" data-key="${S(u)}">Rollback to this</button>`}
              ${h.downloadUrl?`<a href="${S(h.downloadUrl)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Download .exe</a>`:""}
              <button type="button" class="btn btn-secondary btn-sm copy-payload-btn" data-key="${S(u)}">Copy JSON</button>
              <button type="button" class="btn btn-danger btn-sm delete-history-btn" data-key="${S(u)}" aria-label="Delete release v${_}">Delete</button>
            </div>
          </div>

          <div class="history-details-grid">
            <div class="history-detail-item">
              <span class="detail-label">Published At</span>
              <span class="detail-value">${S(Ps(h.publishedAt))}</span>
            </div>
            <div class="history-detail-item">
              <span class="detail-label">Installer Binary</span>
              <span class="detail-value font-mono">${S(h.fileName||"OpenAnchor Setup.exe")}</span>
            </div>
            <div class="history-detail-item">
              <span class="detail-label">Package Size</span>
              <span class="detail-value">${S(v)} ${h.size?`<span style="font-weight: 400; color: var(--fg-muted); font-size: 11px;">(${Number(h.size).toLocaleString()} B)</span>`:""}</span>
            </div>
            <div class="history-detail-item" style="grid-column: 1 / -1;">
              <span class="detail-label">Base64 SHA-512 Checksum</span>
              <div style="display: flex; align-items: center; gap: 8px; margin-top: 3px;">
                <span class="detail-value font-mono" style="font-size: 12px; background: var(--bg-input); padding: 6px 10px; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); flex: 1; overflow-x: auto; white-space: nowrap;">${S(h.sha512||"No checksum available")}</span>
                ${h.sha512?`<button type="button" class="btn btn-secondary btn-sm copy-sha-btn" data-sha="${S(h.sha512)}">Copy Hash</button>`:""}
              </div>
            </div>
          </div>

          <div class="history-notes-box">
            <div class="detail-label" style="margin-bottom: 6px;">Release Notes &amp; Changelog</div>
            <div class="history-notes-content">${S(h.releaseNotes||"No changelog documented for this release.")}</div>
          </div>

          ${h.latestYmlUrl?`
            <div class="history-manifest-link">
              <span class="detail-label">Manifest Endpoint:</span>
              <a href="${S(h.latestYmlUrl)}" target="_blank" rel="noopener" class="font-mono" style="font-size: 12px; color: var(--brand-blue);">
                ${S(h.latestYmlUrl)}
              </a>
            </div>
          `:""}
        </article>
      `}).join(""),i.querySelectorAll(".copy-sha-btn").forEach(u=>{u.addEventListener("click",async()=>{try{await ve(u.dataset.sha||""),w("SHA-512 checksum copied to clipboard","info")}catch{w("Unable to copy checksum","error")}})}),i.querySelectorAll(".copy-payload-btn").forEach(u=>{u.addEventListener("click",async()=>{const h=n[u.dataset.key];if(h)try{await ve(JSON.stringify(h,null,2)),w("Release payload copied to clipboard","info")}catch{w("Unable to copy payload","error")}})}),i.querySelectorAll(".rollback-btn").forEach(u=>{u.addEventListener("click",async()=>{const h=u.dataset.key,m=n[h];if(!m)return;await tt({title:`Promote v${m.version} to Live?`,message:`This will set version ${m.version} as the active live Open Anchor release.`,confirmLabel:"Promote Release",isDanger:!1})&&await t(h)})}),i.querySelectorAll(".delete-history-btn").forEach(u=>{u.addEventListener("click",async()=>{const h=u.dataset.key,m=n[h];await tt({title:"Delete from Release Registry",message:`Remove version ${(m==null?void 0:m.version)||h} from the historical registry? This cannot be undone.`,confirmLabel:"Delete Entry",isDanger:!0})&&await s(h)})})}function Wo({getHistory:n,onFilterChange:e,onClearHistory:t}){var s,i,r,a;(s=d("#historySearchInput"))==null||s.addEventListener("input",e),(i=d("#historyFilterSelect"))==null||i.addEventListener("change",e),(r=d("#exportHistoryBtn"))==null||r.addEventListener("click",()=>{const o=n()||{},c=JSON.stringify(o,null,2),l=new Blob([c],{type:"application/json"}),p=URL.createObjectURL(l),f=document.createElement("a");f.href=p,f.download=`open-anchor-release-registry-${new Date().toISOString().slice(0,10)}.json`,f.click(),URL.revokeObjectURL(p),w("Release registry exported as JSON","success")}),(a=d("#clearHistoryBtn"))==null||a.addEventListener("click",async()=>{await tt({title:"Clear Release Registry",message:"Delete all archived release entries? The currently active release will remain preserved.",confirmLabel:"Clear Registry",isDanger:!0})&&await t()})}function jo(){return`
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
  `}function Go({onApplyToForm:n}){var r,a,o,c;const e=d("#hashDropzone"),t=d("#hashFileInput");let s=null;async function i(l){const p=d("#hashResultBox"),f=d("#hashFileName"),u=d("#hashFileSize"),h=d("#hashBase64Output"),m=d("#hashHexOutput");p.classList.remove("hidden"),f.textContent=l.name,u.textContent=`${Number(l.size).toLocaleString()} bytes (${ct(l.size)})`,h.value="Calculating SHA-512 using Web Crypto API…",m.value="Computing…";try{const v=await l.arrayBuffer(),_=await crypto.subtle.digest("SHA-512",v),C=new Uint8Array(_);let R="";for(let q=0;q<C.byteLength;q+=1)R+=String.fromCharCode(C[q]);const ie=btoa(R),H=Array.from(C).map(q=>q.toString(16).padStart(2,"0")).join("");h.value=ie,m.value=H,s={fileName:l.name,size:l.size,sha512Base64:ie,sha512Hex:H},w("SHA-512 calculation complete","success")}catch(v){h.value=`Error: ${v.message}`,m.value="",w(`Cryptography error: ${v.message}`,"error")}}e==null||e.addEventListener("click",()=>t==null?void 0:t.click()),e==null||e.addEventListener("keydown",l=>{(l.key==="Enter"||l.key===" ")&&(l.preventDefault(),t==null||t.click())}),["dragenter","dragover"].forEach(l=>{e==null||e.addEventListener(l,p=>{p.preventDefault(),e.classList.add("dragover")})}),["dragleave","drop"].forEach(l=>{e==null||e.addEventListener(l,p=>{p.preventDefault(),e.classList.remove("dragover")})}),e==null||e.addEventListener("drop",l=>{var f,u;const p=(u=(f=l.dataTransfer)==null?void 0:f.files)==null?void 0:u[0];p&&i(p)}),t==null||t.addEventListener("change",l=>{var f;const p=(f=l.target.files)==null?void 0:f[0];p&&i(p)}),(r=d("#copyHashBase64Btn"))==null||r.addEventListener("click",async()=>{var p;const l=(p=d("#hashBase64Output"))==null?void 0:p.value;l&&(await ve(l),w("Base64 SHA-512 checksum copied","info"))}),(a=d("#copyHashHexBtn"))==null||a.addEventListener("click",async()=>{var p;const l=(p=d("#hashHexOutput"))==null?void 0:p.value;l&&(await ve(l),w("Hexadecimal SHA-512 checksum copied","info"))}),(o=d("#applyHashToFormBtn"))==null||o.addEventListener("click",()=>{s&&n(s)}),(c=d("#downloadLatestYmlBtn"))==null||c.addEventListener("click",()=>{var C;if(!s)return;const l=(C=d("#version"))==null?void 0:C.value.trim();if(!l){w("Enter a release version before generating latest.yml.","error");return}const{fileName:p,sha512Base64:f,size:u}=s,h=[`version: ${l}`,"files:",`  - url: ${p}`,`    sha512: ${f}`,`    size: ${u}`,`path: ${p}`,`sha512: ${f}`,`releaseDate: '${new Date().toISOString()}'`].join(`
`)+`
`,m=new Blob([h],{type:"text/yaml"}),v=URL.createObjectURL(m),_=document.createElement("a");_.href=v,_.download="latest.yml",_.click(),URL.revokeObjectURL(v),w("Downloaded generated latest.yml manifest","success")})}function qo(){return`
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
  `}function Ko(n){const e=d("#simRemoteVersion");e&&(n!=null&&n.version)&&(e.value=n.version)}function Ke(n){var o,c;const e=(((o=d("#simClientVersion"))==null?void 0:o.value)||"").trim(),t=(((c=d("#simRemoteVersion"))==null?void 0:c.value)||"").trim(),s=d("#simOutcomeBadge"),i=d("#simLog");if(!s||!i)return;if(!t){s.className="pill pill-optional",s.textContent="No Remote Release",i.textContent="No remote release version is available to compare against.";return}if(!Te(e)||!Te(t)){s.className="pill pill-mandatory",s.textContent="Invalid Version";const l=[];Te(e)||l.push(`Installed version "${e||"(empty)"}" is not valid SemVer.`),Te(t)||l.push(`Remote version "${t}" is not valid SemVer.`),i.innerHTML=["[Error] Semantic version validation failed.",...l,"[Hint] Expected format: MAJOR.MINOR.PATCH (e.g. 1.2.0 or 1.2.0-beta.1)."].map(S).join("<br>");return}const r=Bo(t,e),a=[`[Client] Installed Version: ${e}`,`[Remote] Feed Version:      ${t}`];if(r>0){const l=(n==null?void 0:n.mandatory)===!0;s.className=`pill ${l?"pill-mandatory":"pill-channel"}`,s.textContent=l?"Mandatory Update Available":"Update Available",a.push(`[Decision] Remote (${t}) > Installed (${e})`),a.push('[Action] AutoUpdater event: "update-available"'),n!=null&&n.downloadUrl&&a.push(`[Download] ${n.downloadUrl}`),a.push("[Verification] Validating SHA-512 digest against downloaded package…"),a.push(l?"[Policy] MANDATORY: Client enforces immediate install & restart.":"[Policy] OPTIONAL: Client notifies user to install at convenience.")}else r===0?(s.className="pill pill-success",s.textContent="Already Up to Date",a.push(`[Decision] Installed (${e}) == Remote (${t})`),a.push('[Action] AutoUpdater event: "update-not-available"'),a.push("[Status] No action required. Running latest build.")):(s.className="pill pill-optional",s.textContent="Ahead of Remote",a.push(`[Decision] Installed (${e}) > Remote (${t})`),a.push("[Status] Local developer or pre-release build detected."));i.innerHTML=a.map(S).join("<br>")}function Jo({getActiveRelease:n}){var e,t,s;(e=d("#runSimBtn"))==null||e.addEventListener("click",()=>Ke(n())),(t=d("#simClientVersion"))==null||t.addEventListener("input",()=>Ke(n())),(s=d("#simRemoteVersion"))==null||s.addEventListener("input",()=>Ke(n()))}const Sn="agentic_harness_updater_sidebar_collapsed";function Yo(n){var _,C,R,ie,H,q;const e=he.getFeedEndpoint();n.innerHTML=`
    ${Ao()}
    <div id="appInterface" class="app-layout hidden">
      ${Oo()}
      <div class="main-workspace">
        ${Ro()}
        <main class="dashboard-scroll">
          <div class="platform-container">
            ${Po()}
            ${No(e)}
            ${$o()}
            ${Fo()}
            ${jo()}
            ${qo()}
          </div>
        </main>
      </div>
      ${Lo()}
    </div>
    <div id="toastContainer" class="toast-container" aria-live="polite"></div>
  `;let t=!1;try{t=localStorage.getItem(Sn)==="true"}catch{t=!1}const s={user:null,activeRelease:null,history:{},sidebarCollapsed:t,mobileMenuOpen:!1},i=window.matchMedia("(max-width: 768px)");function r(){const y=i.matches,b=d("#appSidebar"),k=d("#sidebarHeader"),E=d("#sidebarBackdrop"),T=d("#sidebarToggleBtn"),P=d("#mobileCloseBtn");if(y)if(b==null||b.classList.remove("sidebar--collapsed"),b==null||b.classList.toggle("open",s.mobileMenuOpen),E==null||E.classList.toggle("visible",s.mobileMenuOpen),E==null||E.setAttribute("aria-hidden",s.mobileMenuOpen?"false":"true"),T&&(T.setAttribute("aria-expanded",s.mobileMenuOpen?"true":"false"),T.title=s.mobileMenuOpen?"Close navigation":"Open navigation",T.setAttribute("aria-label",s.mobileMenuOpen?"Close navigation":"Open navigation")),s.mobileMenuOpen){if(!P&&k){const x=document.createElement("button");x.id="mobileCloseBtn",x.type="button",x.className="icon-btn sidebar__mobile-close",x.setAttribute("aria-label","Close navigation"),x.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>',x.addEventListener("click",a),k.appendChild(x)}}else P&&P.remove();else s.mobileMenuOpen=!1,b==null||b.classList.remove("open"),E==null||E.classList.remove("visible"),E==null||E.setAttribute("aria-hidden","true"),b==null||b.classList.toggle("sidebar--collapsed",s.sidebarCollapsed),P&&P.remove(),T&&(T.setAttribute("aria-expanded",s.sidebarCollapsed?"false":"true"),T.title=s.sidebarCollapsed?"Expand sidebar":"Collapse sidebar",T.setAttribute("aria-label",s.sidebarCollapsed?"Expand sidebar":"Collapse sidebar"))}function a(){s.mobileMenuOpen&&(s.mobileMenuOpen=!1,r())}function o(){if(i.matches)s.mobileMenuOpen=!s.mobileMenuOpen;else{s.sidebarCollapsed=!s.sidebarCollapsed;try{localStorage.setItem(Sn,String(s.sidebarCollapsed))}catch{}}r()}function c(y){let b="Overview & Endpoint";lt(".tab-btn").forEach(T=>{const P=T.dataset.tab===y;T.classList.toggle("active",P),T.setAttribute("aria-selected",P?"true":"false"),P&&T.dataset.title&&(b=T.dataset.title)});const k=d("#activeSectionTitle");k&&(k.textContent=b),lt(".tab-content").forEach(T=>{T.classList.toggle("active",T.id===y)}),a();const E=y.replace("tab-","");window.location.hash!==`#${E}`&&(window.location.hash=E)}function l(){xo(s.activeRelease),Ko(s.activeRelease),Ke(s.activeRelease),zo({history:s.history,activeRelease:s.activeRelease,onPromote:async y=>{const b=await he.promoteRelease(y);s.activeRelease=b.activeRelease,s.history=b.history,l(),w(`v${b.activeRelease.version} promoted to active release`,"success")},onDelete:async y=>{s.history=await he.deleteHistoryEntry(y),l(),w("Removed release entry from registry","info")}})}async function p(){Vo();try{const{activeRelease:y,history:b}=await he.fetchState();s.activeRelease=y,s.history=b,l()}catch(y){s.activeRelease=null,s.history={},l(),w(y.message||"Unable to load the release registry.","error"),(y.status===401||y.status===403)&&(v.textContent=y.status===403?"This Firebase account is not authorized to manage Open Anchor releases.":"Your sign-in expired. Please sign in again.",v.style.color="var(--status-error)",await J.signOut())}}function f(y){s.user=y;const b=d("#authGate"),k=d("#appInterface");if(!y){b==null||b.classList.remove("hidden"),k==null||k.classList.add("hidden");return}const E=y.email||y.displayName||"Firebase user";d("#headerUserEmail").textContent=E,d("#userAvatar").textContent=(E[0]||"A").toUpperCase(),b==null||b.classList.add("hidden"),k==null||k.classList.remove("hidden"),r(),p()}(_=d("#sidebarToggleBtn"))==null||_.addEventListener("click",o),(C=d("#sidebarBackdrop"))==null||C.addEventListener("click",a),document.addEventListener("keydown",y=>{y.key==="Escape"&&s.mobileMenuOpen&&a()}),typeof i.addEventListener=="function"?i.addEventListener("change",r):typeof i.addListener=="function"&&i.addListener(r),lt(".tab-btn").forEach(y=>{y.addEventListener("click",()=>c(y.dataset.tab))});const u=()=>{const y=window.location.hash.replace("#","").trim();if(!y)return;const b=`tab-${y}`;d(`#${b}`)&&c(b)};u(),window.addEventListener("hashchange",u);const h=d("#gatePassword"),m=d("#toggleGatePassword"),v=d("#authGateMessage");J.isConfigured||(v.textContent="Firebase is not configured. Add the VITE_FIREBASE_* values to the static-site build environment.",v.style.color="var(--status-error)"),m==null||m.addEventListener("click",y=>{if(y.preventDefault(),!h)return;const b=h.type==="password";h.type=b?"text":"password",m.textContent=b?"Hide":"Show"}),(R=d("#authLoginForm"))==null||R.addEventListener("submit",async y=>{var P,x;y.preventDefault();const b=(P=d("#gateEmail"))==null?void 0:P.value.trim(),k=((x=d("#gatePassword"))==null?void 0:x.value)||"",E=d("#gateLoginBtn"),T=E.innerHTML;v&&(v.textContent=""),E.disabled=!0,E.innerHTML='<span class="status-dot"></span> Signing in…';try{const de=await J.signIn(b,k);f(de),w(`Signed in as ${de.email||de.displayName}`,"success")}catch(de){v&&(v.textContent=de.message,v.style.color="var(--status-error)"),w(de.message,"error")}finally{E.disabled=!1,E.innerHTML=T}}),(ie=d("#googleLoginBtn"))==null||ie.addEventListener("click",async y=>{const b=y.currentTarget,k=b.textContent;b.disabled=!0,b.textContent="Connecting to Google…",v&&(v.textContent="");try{await J.signInWithGoogle()}catch(E){v&&(v.textContent=E.message,v.style.color="var(--status-error)"),w(E.message,"error")}finally{b.disabled=!1,b.textContent=k}}),(H=d("#signOutBtn"))==null||H.addEventListener("click",async()=>{await J.signOut(),f(null),w("Signed out of Open Anchor","info")}),(q=d("#refreshBtn"))==null||q.addEventListener("click",async()=>{const y=d("#refreshBtn");y.classList.add("spinning"),y.disabled=!0;try{await p(),w("Release data synchronized","success")}finally{setTimeout(()=>{y.classList.remove("spinning"),y.disabled=!1},320)}}),Do({getActiveRelease:()=>s.activeRelease,feedEndpoint:e}),Ho({onSwitchTab:c,onPublish:async y=>{const b=await he.publishRelease(y);s.activeRelease=b.activeRelease,s.history=b.history,l()}}),Wo({getHistory:()=>s.history,onFilterChange:()=>l(),onClearHistory:async()=>{s.history=await he.clearHistory(),l(),w("Archived release registry cleared","info")}}),Go({onApplyToForm:y=>{d("#sha512").value=y.sha512Base64,d("#fileSize").value=String(y.size),pe(),c("tab-publish"),w("SHA-512 checksum and byte size applied to publish form","success")}}),Jo({getActiveRelease:()=>s.activeRelease}),r(),f(s.user),J.onAuthStateChanged(f),J.completeRedirectSignIn().catch(y=>{v&&(v.textContent=y.message,v.style.color="var(--status-error)"),w(y.message,"error")})}const Tn=document.getElementById("app");Tn&&Yo(Tn);
