/* Horta Escolar 3.0 — cliente Supabase. Nunca armazene senhas nem service_role aqui. */
(() => {
'use strict';
const API='https://tulvcrptkoafzmswslom.supabase.co';
const PUBLIC_KEY='sb_publishable__2BztY65eUvrNnzsg4cBNA_4Bb9m5J0';
const SELLER_LOGIN='usuario123';
const SELLER_EMAIL='usuario123@horta-escolar.example';
const AUTH_STORE='horta-escolar-auth-v3';
const app=document.querySelector('#app');
const money = v => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(Number(v)||0);
const esc = v => String(v??'').replace(/[&<>"']/g, k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const day = dt => {const d=new Date(dt);return Number.isNaN(d.getTime())?'—':d.toLocaleDateString('pt-BR');};
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const blank=message=>`<div class="empty">${esc(message)}</div>`;
let session=null,role=null,user=null,loginRole='gestor',showSignup=false,page='dashboard',loading=false;
let data={catalogo:null,vendas:[],lancamentos:[],plantios:[],colheitas:[],equipe:[],perfis:[]};
let toastTimer;
function toast(message,error=false){const root=document.querySelector('#toast');root.innerHTML=`<div class="toast ${error?'error':''}">${esc(message)}</div>`;clearTimeout(toastTimer);toastTimer=setTimeout(()=>root.innerHTML='',4500);}
function errorMessage(error){let text=String(error?.message||error||'Não foi possível concluir a operação.'); if(/invalid login credentials/i.test(text))return 'Login ou senha inválidos.';if(/email not confirmed/i.test(text))return 'Confirme o endereço de e-mail enviado pelo Supabase.';if(/insufficient|estoque insuficiente/i.test(text))return 'Estoque insuficiente. Atualize o estoque antes da venda.';if(/duplicate key|already registered|already been registered/i.test(text))return 'Este usuário já foi cadastrado.';return text.slice(0,200);}
async function call(path,{method='GET',body=null,access=true,refresh=true}={}){
 const headers={apikey:PUBLIC_KEY,Accept:'application/json'};
 if(body!==null)headers['Content-Type']='application/json';
 if(access&&session?.access_token)headers.Authorization=`Bearer ${session.access_token}`;
 if(path.startsWith('/rest/v1/'))headers.Prefer='return=representation';
 let r;
 try{r=await fetch(API+path,{method,headers,body:body===null?undefined:JSON.stringify(body)});}catch(e){throw new Error('Sem conexão com o servidor. Verifique sua internet.');}
 if(r.status===401&&access&&refresh&&session?.refresh_token){await refreshSession();return call(path,{method,body,access,refresh:false});}
 const raw=await r.text();let value;try{value=raw?JSON.parse(raw):null;}catch{value=raw;}
 if(!r.ok)throw new Error(value?.msg||value?.error_description||value?.message||value?.error||`Erro HTTP ${r.status}`);
 return value;
}
async function refreshSession(){if(!session?.refresh_token)throw new Error('Faça login novamente.');const t=await call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:session.refresh_token},access:false,refresh:false});setSession(t);}
function setSession(auth){session={access_token:auth.access_token,refresh_token:auth.refresh_token,expires_at:Math.floor(Date.now()/1000)+(auth.expires_in||3600)};localStorage.setItem(AUTH_STORE,JSON.stringify(session));}
function signOut(){session=null;role=null;user=null;localStorage.removeItem(AUTH_STORE);data={catalogo:null,vendas:[],lancamentos:[],plantios:[],colheitas:[],equipe:[],perfis:[]};renderAuth();}
async function connect(){try{const saved=JSON.parse(localStorage.getItem(AUTH_STORE)||'null');if(!saved?.access_token){renderAuth();return;}session=saved;if(saved.expires_at&&saved.expires_at<Date.now()/1000+40)await refreshSession();await boot();}catch(e){signOut();toast(errorMessage(e),true);}}
async function boot(){user=await call('/auth/v1/user');const profiles=await dbList('horta_profiles',`select=user_id,nome,papel&user_id=eq.${encodeURIComponent(user.id)}&limit=1`);role=profiles[0]?.papel||null;if(!['gestor','integrante'].includes(role)){signOut();throw new Error('Este e-mail não está autorizado para a Horta Escolar. Solicite acesso ao administrador.');}page=role==='gestor'?'dashboard':'sales';await loadData();}
async function dbList(table,query='select=*'){const out=await call(`/rest/v1/${table}?${query}`);return Array.isArray(out)?out:[];}
async function dbInsert(table,record){return call(`/rest/v1/${table}`,{method:'POST',body:record});}
async function dbUpdate(table,record,where){return call(`/rest/v1/${table}?${where}`,{method:'PATCH',body:record});}
async function dbDelete(table,where){return call(`/rest/v1/${table}?${where}`,{method:'DELETE'});}
async function loadData(){loading=true;renderShell();try{
 const tasks=[dbList('horta_catalogo','select=*&id=eq.1'),dbList('horta_vendas_registradas','select=*&order=criada_em.desc&limit=800')];
 if(role==='gestor')tasks.push(dbList('horta_lancamentos','select=*&order=data.desc&limit=800'),dbList('horta_plantios','select=*&order=data_plantio.desc&limit=500'),dbList('horta_colheitas','select=*&order=data.desc&limit=500'),dbList('horta_equipe','select=*&order=nome.asc&limit=200'),dbList('horta_profiles','select=user_id,nome,papel&order=nome.asc'));
 const results=await Promise.all(tasks);data.catalogo=results[0][0]||null;data.vendas=results[1];if(role==='gestor'){data.lancamentos=results[2];data.plantios=results[3];data.colheitas=results[4];data.equipe=results[5];