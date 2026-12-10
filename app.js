(function(){
'use strict';
var MIN=60000, HR=60*MIN;
var NOW=Date.now();
var AGENTS=['Warren Hayes','Michelle Carter','Olivia Bennett'];
var ME={customer:'Emma Collins',agent:'Warren Hayes',manager:'Michelle Carter',admin:'Daniel Brooks'};
var CATS=['Billing & Payments','Account & Profile','Technical Issues','Feature Request','Other'];
var STATUSES=['open','pending','escalated','assigned','resolved','reopened'];
var PRIS=['low','medium','high'];
var SLA_H={high:2,medium:8,low:24};

var KB=[
{id:'kb1',title:'How to request a refund',cat:'Billing & Payments',tags:'refund money back charge annual plan cancel returned',body:'You can request a refund within 14 days of purchase. Open Billing, choose the invoice, and select Request refund. Refunds return to the original payment method in 5 to 7 business days. Annual plans are refundable within the same 14 day window.'},
{id:'kb2',title:'What to do if a payment failed but money was deducted',cat:'Billing & Payments',tags:'payment failed deducted charged twice declined money',body:'A failed payment can leave a temporary hold on your card. The hold is released by your bank within 3 to 5 business days. If the amount is still deducted after 5 days, submit a ticket with the transaction ID and our billing team will review it.'},
{id:'kb3',title:'Reset your password or unlock your account',cat:'Account & Profile',tags:'password reset locked login account unlock forgot sign in',body:'Select Forgot password on the sign in page and follow the email link. After 5 failed attempts an account locks for 30 minutes. If you do not receive the email, check spam and confirm the address on your profile.'},
{id:'kb4',title:'Update your subscription plan',cat:'Billing & Payments',tags:'subscription plan upgrade downgrade change billing',body:'Go to Billing, then Plan, and pick a new plan. Upgrades apply immediately and are prorated. Downgrades apply at the end of the current billing period.'},
{id:'kb5',title:'Export your data',cat:'Account & Profile',tags:'export data download csv pdf report backup',body:'Open Settings, then Data, and select Export. You can choose CSV or PDF. Large exports are emailed as a download link that stays valid for 48 hours.'},
{id:'kb6',title:'Fix login problems on the mobile app',cat:'Technical Issues',tags:'mobile app login crash error ios android update cache',body:'Update to the latest app version, then clear the app cache in your device settings. If the app still closes on launch, uninstall and reinstall it. Your data stays safe in your account.'},
{id:'kb7',title:'How our support priorities and response times work',cat:'Other',tags:'priority sla response time urgent resolution due',body:'High priority tickets get a first response within 2 hours, medium within 8 hours and low within 24 hours. Tickets past these targets are flagged as overdue and surfaced to managers.'},
{id:'kb8',title:'Submit a feature request',cat:'Feature Request',tags:'feature request idea suggestion improve roadmap',body:'Submit a ticket with the category Feature Request. Describe the problem you want to solve. Our product team reviews every request and tickets stay open until the idea is planned or declined.'}
];
var TEMPLATES=[
{id:'t1',name:'Refund approved',text:'Hi, your refund has been approved. It will return to your original payment method in 5 to 7 business days.'},
{id:'t2',name:'Need more details',text:'Thanks for reaching out. Could you share the transaction ID or a screenshot so we can look into this?'},
{id:'t3',name:'Password reset sent',text:'We have sent a password reset link to your email. If it does not arrive in 10 minutes, check your spam folder.'},
{id:'t4',name:'Closing the loop',text:'We believe this is resolved. If anything is still wrong, reply here and we will reopen the ticket.'}
];
var TEAM=[
{n:'Warren Hayes',e:'warren@hippoca.com',r:'Support agent'},
{n:'Michelle Carter',e:'michelle@hippoca.com',r:'Support manager'},
{n:'Daniel Brooks',e:'daniel@hippoca.com',r:'Administrator'},
{n:'Olivia Bennett',e:'olivia@hippoca.com',r:'Support agent'}
];

var nextId=8793;
function mk(id,cust,subj,cat,pri,status,asg,age,frt,res,rating,msg){
 var created=NOW-age*MIN;
 var t={id:id,customer:cust,subject:subj,category:cat,priority:pri,status:status,assignee:asg,created:created,
  due:created+SLA_H[pri]*HR,firstResp:frt==null?null:frt,resolvedAt:res==null?null:created+res*MIN,rating:rating||null,
  attachments:[],updated:NOW-Math.max(1,age-(frt||0))*MIN,
  thread:[{who:'customer',name:cust,text:msg||(/[?.!]$/.test(subj)?subj:subj+'.')+' Please help.',t:created}],
  history:[{t:created,text:'Ticket created'}]};
 if(asg){t.history.push({t:created+MIN,text:'Assigned to '+asg});}
 if(frt!=null){t.thread.push({who:'agent',name:asg||'Warren Hayes',text:'Thanks for contacting us. We are looking into this now.',t:created+frt*MIN});}
 if(status==='escalated'){t.history.push({t:created+2*MIN,text:'Escalated from chat'});}
 if(status==='resolved'){t.history.push({t:t.resolvedAt,text:'Resolved by '+(asg||'agent')});}
 if(status==='reopened'){t.history.push({t:created+30*MIN,text:'Reopened by customer'});}
 return t;
}
var tickets=[
mk(8790,'John Doe','Payment failed but amount deducted','Billing & Payments','high','open','Warren Hayes',118,null,null,null,'My payment failed at checkout but the money left my account.'),
mk(8789,'Sarah Miller','How to export my data?','Account & Profile','medium','pending','Michelle Carter',300,20,null),
mk(8788,'Chris Nolan','Account locked after login','Account & Profile','low','pending','Warren Hayes',720,45,null),
mk(8787,'Alex Parker','Refund request','Billing & Payments','medium','assigned','Michelle Carter',500,35,null),
mk(8786,'Mike Kelly','Billing question','Billing & Payments','low','resolved','Warren Hayes',1500,60,140,5),
mk(8785,'Tom Brown','Update my subscription plan','Billing & Payments','medium','assigned','Michelle Carter',470,30,null),
mk(8784,'David Smith','Can I get a refund?','Billing & Payments','high','escalated',null,190,null,null,null),
mk(8783,'Lisa Roberts','Feature request for reports','Feature Request','low','open',null,900,null,null,null),
mk(8782,'Kevin Wilson','Login issue on mobile app','Technical Issues','medium','reopened','Olivia Bennett',2100,50,300,null),
mk(8781,'Maria Perez','Export data in PDF format','Account & Profile','low','resolved','Michelle Carter',3000,25,200,4),
mk(8791,'Emma Collins','Export data in PDF format','Account & Profile','low','resolved','Olivia Bennett',420,40,90,null),
mk(8792,'Emma Collins','Update my subscription plan','Billing & Payments','medium','pending','Warren Hayes',200,25,null,null)
];
tickets[10].thread.push({who:'agent',name:'Olivia Bennett',text:'The PDF export is now enabled on your account. Please try again from Settings, then Data.',t:tickets[10].created+90*MIN});
tickets[0].due=NOW-72*MIN; tickets[6].due=NOW-15*MIN; tickets[1].due=NOW+200*MIN; tickets[3].due=NOW+165*MIN;

var KEY='hippoca.v1';
try{var raw=localStorage.getItem(KEY);if(raw){var sv=JSON.parse(raw);if(sv&&sv.tickets&&sv.tickets.length){tickets=sv.tickets;nextId=sv.nextId||nextId;}}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify({tickets:tickets,nextId:nextId}));}catch(e){}}
var ROLE_NAME={customer:'Customer',agent:'Support agent',manager:'Support manager',admin:'Administrator'};
var S={qs:'',sort:'due',showDetail:false,animate:true,kbQ:'',role:'customer',view:'overview',sel:null,filter:'all',myTicket:null,chat:[],lastKb:null,kbOpen:null,suggest:null,draft:'',files:[],
 chatLoaded:false,chatLoading:false,chatPending:false,chatErr:null,chatRetry:null};
var HEADS={overview:'Overview',chat:'Help chat',kb:'Knowledge base',newticket:'New ticket',mytickets:'My tickets',inbox:'Agent inbox',overdue:'Overdue tickets',analytics:'Analytics',templates:'Reply templates',team:'Team',rules:'Handoff rules'};
var NAV={
 customer:['overview','chat','kb','newticket','mytickets'],
 agent:['overview','inbox','overdue','kb','templates'],
 manager:['overview','inbox','overdue','analytics','rules','kb'],
 admin:['overview','inbox','analytics','rules','kb','templates','team']
};

var IC={overview:'<path d="M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z"/>',chat:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',kb:'<path d="M2 5a2 2 0 012-2h6a2 2 0 012 2v16a2 2 0 00-2-2H2zM22 5a2 2 0 00-2-2h-6a2 2 0 00-2 2v16a2 2 0 012-2h8z"/>',newticket:'<path d="M12 5v14M5 12h14"/>',mytickets:'<path d="M4 5h16v11H9l-5 4z"/>',inbox:'<path d="M4 5h16v11H9l-5 4z"/>',overdue:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',analytics:'<path d="M5 20V10M12 20V4M19 20v-7"/>',templates:'<path d="M6 3h9l4 4v14H6zM14 3v5h5"/>',rules:'<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',team:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6M17 5a3 3 0 010 6M22 19c0-3-2-5-4-5.5"/>'};
function ico(v){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+IC[v]+'</svg>';}
function initials(n){return n.split(' ').map(function(x){return x[0];}).join('');}
var SPK=['M0 22 C10 20 14 8 24 12 S38 24 48 14 S62 6 72 10 S86 4 96 6','M0 20 C12 24 16 10 26 14 S40 6 50 12 S64 16 74 8 S88 12 96 4','M0 24 C10 16 20 20 30 12 S46 14 56 8 S74 12 84 6 S92 8 96 3'];
function spark(i,c){return '<svg class="spark" viewBox="0 0 96 28" preserveAspectRatio="none" aria-hidden="true"><path d="'+SPK[i%3]+' L96 28 L0 28Z" fill="'+c+'" opacity=".12"/><path d="'+SPK[i%3]+'" fill="none" stroke="'+c+'" stroke-width="2" stroke-linecap="round"/></svg>';}
var TONES=['#E8F5F0|#0B5558','#EAF3FF|#1769B0','#FFF4DE|#A65A00','#F3ECFB|#6B3FA0','#FEECEC|#C83232','#E8F7EC|#167A3D'];
function who(n){return '<span class="cust">'+HUI.avatarImg(n,28)+esc(n)+'</span>';}
function pl(n,w){return n+' '+w+(n===1?'':'s');}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function $(s,r){return (r||document).querySelector(s);}
function ago(t){var m=Math.round((Date.now()-t)/MIN);if(m<1)return 'just now';if(m<60)return m+'m ago';var h=Math.floor(m/60);if(h<24)return h+'h ago';return Math.floor(h/24)+'d ago';}
function dur(m){m=Math.abs(Math.round(m));var h=Math.floor(m/60);return h?h+'h '+(m%60)+'m':m+'m';}
function isOver(t){return t.status!=='resolved'&&t.due<Date.now();}
function durS(ms){var a=Math.abs(ms),x=Math.floor(a/1000),h=Math.floor(x/3600),m=Math.floor(x%3600/60),sc=x%60;return h?h+'h '+m+'m':m+'m '+(sc<10?'0':'')+sc+'s';}
function dueText(due){var ms=due-Date.now();return ms<0?'<span class="overdue">Overdue '+durS(ms)+'</span>':'<span class="soon'+(ms<HR?' hot':'')+'">Due in '+durS(ms)+'</span>';}
function agoH(ts){return '<span class="liveAgo" data-ts="'+ts+'">'+ago(ts)+'</span>';}
function sla(t){if(t.status==='resolved')return 'Met';return '<span class="liveDue" data-due="'+t.due+'">'+dueText(t.due)+'</span>';}
function badge(s){return '<span class="badge b-'+s+'">'+s+'</span>';}
function pbadge(p){return '<span class="badge p-'+p+'">'+p+'</span>';}
function toast(m,undo){var e=$('#toast');e.innerHTML='<span></span>'+(undo?'<button class="undo" type="button">Undo</button>':'');e.firstChild.textContent=m;e.className='on'+(undo?' has':'');toast.undo=undo||null;clearTimeout(toast.t);toast.t=setTimeout(function(){e.className='';toast.undo=null;},undo?6000:2400);}
function snap(t){return JSON.parse(JSON.stringify(t));}
function undoTo(c){return function(){var i=tickets.indexOf(tk(c.id));if(i>-1)tickets[i]=c;render();};}
function tk(id){return tickets.filter(function(t){return t.id===id;})[0];}
function log(t,text){t.history.push({t:Date.now(),text:text});t.updated=Date.now();}

function categorize(text){
 var s=text.toLowerCase(),cat='Other',pri='medium';
 if(/refund|charge|payment|invoice|billing|subscription|deduct|plan/.test(s))cat='Billing & Payments';
 else if(/password|login|log in|locked|account|email|profile|export/.test(s))cat='Account & Profile';
 else if(/error|crash|bug|slow|app|mobile|broken|not working/.test(s))cat='Technical Issues';
 else if(/feature|request|wish|suggest|idea/.test(s))cat='Feature Request';
 if(/urgent|failed|deduct|locked|cannot|can't|down|twice|asap/.test(s))pri='high';
 else if(/how|question|feature|idea|wish/.test(s))pri='low';
 return {cat:cat,pri:pri};
}
function findKb(text){
 var w=text.toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(function(x){return x.length>2&&['the','and','for','how','can','you','not','with','this','that','what','get','did','use','have'].indexOf(x)<0;});
 var best=null,bs=0;
 KB.forEach(function(a){var h=(a.title+' '+a.tags+' '+a.body).toLowerCase(),sc=0;w.forEach(function(x){if(h.indexOf(x)>-1)sc+=(a.tags.indexOf(x)>-1?2:1);});if(sc>bs){bs=sc;best=a;}});
 return bs>=2?best:null;
}

function createTicket(o){
 var t={id:nextId++,customer:o.customer||ME.customer,subject:o.subject,category:o.cat,priority:o.pri,status:o.status,assignee:null,created:Date.now(),
  due:Date.now()+SLA_H[o.pri]*HR,firstResp:null,resolvedAt:null,rating:null,attachments:o.files||[],updated:Date.now(),
  thread:o.thread,history:[{t:Date.now(),text:'Ticket created'}]};
 if(o.status==='escalated')t.history.push({t:Date.now(),text:'Escalated from chat to human support'});
 tickets.unshift(t);return t;
}

/* ---------- supabase backend ---------- */
var CFG=window.HIPPOCA_CONFIG||{};
var SID_KEY='hippoca_session';
function sessionId(){
 var s=null;try{s=localStorage.getItem(SID_KEY);}catch(e){}
 if(!s){s=(window.crypto&&crypto.randomUUID)?crypto.randomUUID():'s'+Date.now()+Math.random().toString(36).slice(2);try{localStorage.setItem(SID_KEY,s);}catch(e){}}
 return s;
}
function apiHeaders(){return {'apikey':CFG.ANON_KEY,'Authorization':'Bearer '+CFG.ANON_KEY,'Content-Type':'application/json'};}
function base(u){return String(u||'').replace(/\/$/,'');}
function toMsg(row){return {who:row.role==='user'?'me':'ai',text:row.content,source:row.source||null};}
function loadHistory(){
 if(S.chatLoaded||S.chatLoading||!CFG.SUPABASE_URL)return;
 S.chatLoading=true;
 fetch(base(CFG.SUPABASE_URL)+'/rest/v1/messages?session_id=eq.'+encodeURIComponent(sessionId())+'&select=role,content,source,created_at&order=created_at.asc',{headers:apiHeaders()})
 .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
 .then(function(rows){S.chatLoaded=true;S.chatLoading=false;if(rows&&rows.length&&!S.chatPending)S.chat=rows.map(toMsg);if(S.view==='chat')render();})
 .catch(function(err){S.chatLoaded=true;S.chatLoading=false;S.chatErr='Could not load your saved conversation.';if(S.view==='chat')render();if(window.console)console.error('history',err);});
}
function askAssistant(q,history){
 return fetch(base(CFG.SUPABASE_URL)+'/functions/v1/'+(CFG.FUNCTION||'chat'),{
  method:'POST',headers:apiHeaders(),
  body:JSON.stringify({message:q,sessionId:sessionId(),history:history})
 }).then(function(r){return r.json().catch(function(){return {};}).then(function(d){if(!r.ok){var e=new Error(d.error||('Request failed (HTTP '+r.status+')'));e.detail=d.detail||'';throw e;}return d;});});
}
function kbByTitle(t){return t?KB.filter(function(a){return a.title.toLowerCase()===String(t).toLowerCase();})[0]||null:null;}
function sendChat(q){
 if(!q||S.chatPending)return;
 if(!CFG.SUPABASE_URL||!CFG.ANON_KEY){S.chatErr='Backend is not configured yet. Fill in SUPABASE_URL and ANON_KEY in config.js.';render();return;}
 S.chat.push({who:'me',text:q});
 S.chatPending=true;S.chatErr=null;render();var ci=$('#chatIn');if(ci)ci.focus();
 var hist=S.chat.slice(0,-1).map(function(c){return {role:c.who==='me'?'user':'assistant',content:c.text};});
 var finish=function(){S.chatPending=false;render();var i2=$('#chatIn');if(i2)i2.focus();};
 askAssistant(q,hist).then(function(d){
  S.chatRetry=null;
  S.chat.push({who:'ai',text:d.reply||'I could not find an answer to that.',source:d.source||null});
  finish();
 }).catch(function(err){
  if(window.console)console.error('chat',err);
  S.chatRetry=q;
  S.chatErr='The assistant is unavailable'+(err&&err.detail?' ('+err.detail.slice(0,180)+')':'')+'. Try again in a moment.';
  S.chat.push({who:'ai',text:'I could not reach the assistant. Please try again.',source:null,failed:true});
  finish();
 });
}

/* ---------- views ---------- */
function rnd(n){var x=Math.sin(n*9301+49297)*233280;return x-Math.floor(x);}
function dueLabel(t){if(t.status==='resolved')return 'Resolved';return '<span class="liveDue" data-due="'+t.due+'">'+dueText(t.due)+'</span>';}
function rec(t){var last=t.thread.filter(function(m){return m.who==='customer';}).slice(-1)[0];var kb=findKb(t.subject+' '+(last?last.text:''));return {kb:kb,conf:kb?84+t.id%12:52+t.id%14};}
function timeline(){
 var d=new Date(),nowIdx=(d.getHours()*60+d.getMinutes())/20,pct=nowIdx/72*100;
 var hdr='<div class="tlrow tlhead"><div></div><div class="tlc" style="height:26px">'+[['12 AM',0],['6 AM',25],['12 PM',50],['6 PM',75]].filter(function(x){return Math.abs(x[1]-pct)>8;}).map(function(x){return '<span class="lbl" style="left:'+x[1]+'%">'+x[0]+'</span>';}).join('')+'<span class="nowpill" style="left:'+pct.toFixed(1)+'%">'+d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+'</span></div></div>';
 var rows=CATS.map(function(c,ci){
  var mine=tickets.filter(function(t){return t.category===c;}),od=mine.filter(isOver).length,bars='';
  var d0=new Date();d0.setHours(0,0,0,0);var real={};mine.forEach(function(t){var bi=Math.floor((t.created-d0.getTime())/(20*MIN));if(bi>=0&&bi<=nowIdx)real[bi]=(real[bi]||0)+1;});
  for(var i=0;i<72;i++){
   var x=i*4;
   if(i<nowIdx){var act=Math.max(.12,Math.sin((i/72)*Math.PI*1.15)),h=Math.min(34,3+rnd(ci*131+i)*30*act*(ci%2?1:.8)+(real[i]||0)*11),hot=od&&i>nowIdx-7;bars+='<rect x="'+x+'" y="'+(38-h)+'" width="2.4" height="'+h+'" rx="1" fill="'+(hot?'#F3A33B':'#0B5558')+'" opacity="'+(hot?1:.82)+'"/>';}
   else if(i%6===0){bars+='<rect x="'+x+'" y="26" width="1.6" height="12" rx=".8" fill="#D7E0DC"/>';}
  }
  var live='<circle cx="'+(nowIdx*4).toFixed(1)+'" cy="37" r="3.2" fill="#A8E45B" stroke="#073F42" stroke-width="1.2"/>';
  return '<div class="tlrow"><div class="tlname"><b>'+c+'</b><span>'+pl(mine.length,'ticket')+', '+(od?od+' overdue':'on track')+'</span></div><div class="tlc"><div class="future" style="left:'+pct.toFixed(1)+'%"></div><svg viewBox="0 0 288 40" preserveAspectRatio="none" aria-hidden="true">'+bars+live+'</svg><span class="nowline" style="left:'+pct.toFixed(1)+'%"></span>'+(od?'<button class="flag" data-go="overdue"><b>'+od+' overdue</b><br>Past SLA target. Review</button>':'')+'</div></div>';
 }).join('');
 return hdr+rows;
}
function waiting(){
 var w=tickets.filter(function(t){return t.status==='escalated'||(t.status==='open'&&!t.assignee);}).sort(function(a,b){return a.due-b.due;});
 if(!w.length)return '<div class="empty">Nothing is waiting on you. New escalations from chat appear here.</div>';
 var t=w[0],r=rec(t);
 var first='<div class="wcard"><div class="row" style="justify-content:space-between"><span class="chip"><i class="dot"></i>'+esc(t.category)+'</span><span class="hint">'+agoH(t.created)+'</span></div><h3 style="font-size:17px;margin:10px 0 4px">'+esc(t.subject)+'</h3><p class="hint" style="color:#43556B">'+esc(t.thread[0].text.slice(0,110))+'</p>'+
 '<div class="mini"><div><span>Confidence</span><b>'+r.conf+'%</b><div class="meter" style="width:60px;display:inline-block;margin-left:8px"><i style="width:'+r.conf+'%"></i></div></div><div><span>Suggested</span><b>'+(r.kb?'Reply from article':'Needs a person')+'</b></div></div>'+
 '<div class="row" style="margin-top:12px"><button class="btn sm" data-take="'+t.id+'">Assign to me</button><button class="btn alt sm" data-sel="'+t.id+'" data-toinbox="1">Open ticket</button></div></div>';
 var rest=w.slice(1,4).map(function(x){return '<button class="wrow" data-sel="'+x.id+'" data-toinbox="1"><span class="bot" aria-hidden="true">&#10022;</span><span><b>'+esc(x.subject)+'</b><br><span class="hint">'+esc(x.category)+', '+agoH(x.created)+'</span></span></button>';}).join('');
 return first+rest;
}
function volData(){
 var d=[['Mon',96,58,18],['Tue',124,68,22],['Wed',101,52,15],['Thu',118,70,22],['Fri',140,74,26],['Sat',90,48,14]];
 var td=tickets.filter(function(t){return Date.now()-t.created<24*HR;}).length,res=tickets.filter(function(t){return t.resolvedAt&&Date.now()-t.resolvedAt<24*HR;}).length;
 d.push(['Today',60+td*3+res,42+td*2+res*2,16+td]);
 return d;
}
function vol(){
 var d=volData(),mx=Math.max.apply(null,d.map(function(r){return r[1]+r[2]+r[3];}));
 return '<div class="vol">'+d.map(function(r){var tot=r[1]+r[2]+r[3];return '<div class="vr'+(r[0]==='Today'?' today':'')+'"><span>'+r[0]+'</span><div class="vb" style="width:'+(tot/mx*100)+'%"><i style="flex:'+r[1]+';background:#0B5558"></i><i style="flex:'+r[2]+';background:#8ED442"></i><i style="flex:'+r[3]+';background:#D7E0DC"></i></div><b>'+tot+'</b></div>';}).join('')+'</div>';
}
function volLegend(){var d=volData(),a=0,h=0,u=0;d.forEach(function(r){a+=r[1];h+=r[2];u+=r[3];});return '<div class="legend" style="margin-top:12px"><span><i style="background:#0B5558"></i>AI resolved '+a+'</span><span><i style="background:#8ED442"></i>Human resolved '+h+'</span><span><i style="background:#D7E0DC"></i>Unresolved '+u+'</span></div>';}
function tiles(){
 var cs=S.role==='customer';
 var a=cs?[['chat','Ask the assistant','Get answers fast','t1'],['newticket','Create a ticket','Reach a person','t2'],['kb','Browse articles',KB.length+' articles','t3'],['mytickets','My tickets',tickets.filter(function(t){return t.customer===ME.customer;}).length+' total','t4']]:
 [['inbox','Open inbox',tickets.filter(function(t){return t.status!=='resolved';}).length+' active','t1'],['overdue','Overdue',pl(tickets.filter(isOver).length,'ticket'),'t2'],['kb','Knowledge base',KB.length+' articles','t3'],[S.role==='manager'?'analytics':'templates',S.role==='manager'?'Analytics':'Templates',S.role==='manager'?'View reports':TEMPLATES.length+' saved','t4']];
 return a.map(function(x){return '<button class="tile '+x[3]+'" data-spotlight data-go="'+x[0]+'"><span>'+x[1]+'</span><b>'+x[2]+'</b></button>';}).join('');
}
function kpiStrip(){
 var frt=tickets.filter(function(t){return t.firstResp!=null;}).map(function(t){return t.firstResp;});
 var rt=tickets.filter(function(t){return t.rating;}).map(function(t){return t.rating;});
 var act=tickets.filter(function(t){return t.status!=='resolved';}).length,od=tickets.filter(isOver).length;
 S.prevK=S.prevK||{};var k=function(l,n,u,f,cls){var bump=(S.prevK[l]!==undefined&&S.prevK[l]!==String(n))?' bump':'';S.prevK[l]=String(n);var cu=/^\d+(\.\d)?$/.test(String(n))?' data-countup="'+n+'"'+(String(n).indexOf('.')>-1?' data-decimals="1"':''):'';return '<div class="ks"><div class="l">'+l+'</div><div class="n'+bump+'"><span'+cu+'>'+n+'</span><small>'+u+'</small></div><div class="f '+(cls||'')+'">'+f+'</div></div>';};
 return '<div class="kstrip">'+k('Active tickets',act,'',od?'<i class="d r"></i>'+od+' overdue':'All within SLA')+k('AI resolution rate',String(80+tickets.filter(function(t){return t.status==='resolved';}).length%6),'%','Last 7 days')+k('Avg first response',frt.length?dur(avg(frt)):'None','','Target 2h for high priority')+k('Satisfaction',rt.length?(avg(rt)).toFixed(1):'4.7','<span> / 5</span>',rt.length?rt.length+' ratings':'Last 30 days')+'</div>';
}
function recent(){
 var list=tickets.filter(function(t){return t.customer===ME.customer;}).slice(0,5);
 var rows=list.map(function(t){return '<tr class="pick" data-mysel="'+t.id+'" tabindex="0"><td>#'+t.id+'</td><td>'+esc(t.subject)+'</td><td>'+badge(t.status)+'</td><td>'+agoH(t.updated)+'</td></tr>';}).join('');
 return '<div class="card flush"><div class="cardhead"><h2>Your tickets</h2><button class="btn alt sm" data-go="mytickets">View all</button></div><div style="overflow-x:auto"><table><thead><tr><th>#</th><th>Subject</th><th>Status</th><th>Updated</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>';
}
function articlesCard(){
 return '<div class="card"><h2>Popular help articles</h2><div style="display:grid;gap:4px;margin-top:12px">'+KB.slice(0,5).map(function(a){return '<button class="wrow" data-kbopen="'+a.id+'" style="border-bottom:1px solid #EDF1EF"><span><b>'+esc(a.title)+'</b><br><span class="hint">'+esc(a.cat)+'</span></span></button>';}).join('')+'</div></div>';
}
function greet(){var h=new Date().getHours();return h<12?'Good morning':h<18?'Good afternoon':'Good evening';}
function liveBar(){return '<div class="livebar"><span class="live"><i></i>Live</span><span class="hint" id="clock"></span><span class="hint" id="upd">Updated just now</span></div>';}
function vOverview(){
 var first=ME[S.role].split(' ')[0],dt=new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
 if(S.role==='customer')return '<div class="head"><div><h1>'+greet()+', '+esc(first)+'</h1><p class="sub">Here is the status of your support requests.</p></div><button class="btn" data-go="chat">Ask the assistant</button></div><div class="tiles">'+tiles()+'</div><div class="split" style="margin-top:20px">'+recent()+articlesCard()+'</div>';
 return '<div class="head"><div><h1>Today <span class="date">'+dt+'</span></h1><p class="sub">'+greet()+', '+esc(first)+'. '+tickets.filter(function(t){return t.status==='escalated'||(t.status==='open'&&!t.assignee);}).length+' conversations are waiting for a person.</p>'+liveBar()+'</div><div class="row">'+HUI.avatars(TEAM.filter(function(m){return m.r!=='Administrator'||m.n===ME[S.role];}).map(function(m){return m.n;}),4)+'<span class="hint">on shift</span><button class="btn" data-go="inbox" style="margin-left:10px">Open inbox</button></div></div>'+kpiStrip()+
 '<div class="dash"><div class="dleft"><div class="card flush"><div class="cardhead stack"><div><h2>Tickets today</h2><p class="hint">Activity by category in 20 minute bins. Amber marks tickets past their SLA target.</p></div><div class="legend"><span><i style="background:#0B5558"></i>Handled</span><span><i style="background:#F3A33B"></i>Overdue</span><span><i class="ring"></i>Waiting on you</span></div></div><div class="tl" id="tlbox">'+timeline()+'</div></div>'+
 '<div class="split2"><div class="card"><div class="cardhead plain"><div><h2>Conversation volume</h2><p class="hint">Daily conversations by resolution.</p></div></div>'+vol()+'<div class="legend" style="margin-top:12px"><span><i style="background:#0B5558"></i>AI resolved 684</span><span><i style="background:#8ED442"></i>Human resolved 424</span><span><i style="background:#D7E0DC"></i>Unresolved 140</span></div></div><div class="card"><div class="cardhead plain"><h2>Quick actions</h2></div><div class="tiles two">'+tiles()+'</div></div></div></div>'+
 '<aside class="dright"><div class="card flush"><div class="cardhead"><div><h2>Waiting on you <span class="count">'+tickets.filter(function(t){return t.status==='escalated'||(t.status==='open'&&!t.assignee);}).length+'</span></h2><p class="hint">Conversations that need a decision</p></div><button class="link" data-go="inbox">View all</button></div><div class="wbody">'+waiting()+'</div></div>'+
 '<div class="card rule"><div class="row" style="justify-content:space-between"><span class="chip"><i class="dot"></i>Rule suggestion</span><span class="hint">Draft ready</span></div><h3 style="font-size:17px;margin:10px 0 4px">Let the assistant answer billing questions above 90% confidence</h3><p class="hint" style="color:#43556B">Agents approved 41 of 44 assistant drafts for billing last month.</p><div class="mini"><div><span>Handoffs</span><b>30% fewer</b></div><div><span>Review time</span><b>12 h less</b></div><div><span>Wrong calls</span><b class="amber">3 of 44</b></div></div><div class="row" style="margin-top:12px"><button class="btn sm" data-go="rules">Open draft</button><button class="btn alt sm" data-act="dismissrule">Dismiss</button></div></div></aside></div>'+'';
}

var SUGG=['How do I request a refund?','I cannot log in to my account','How can I export my data?'];
function botAv(c){return '<span class="bot '+(c||'lg')+'"><img src="logo-icon.png" alt="Hippoca assistant"></span>';}
function chatEmpty(){
 return '<div class="chat-empty">'+botAv('xl')+'<h2>Hi '+esc(ME[S.role].split(' ')[0])+', how can I help?</h2><p>Ask a question and I will answer from our help articles and show you the source.</p><div class="chips">'+SUGG.map(function(q){return '<button class="chip-btn" data-act="ask" data-q="'+esc(q)+'">'+esc(q)+'</button>';}).join('')+'</div></div>';
}
function chatHtml(){
 if(S.chatLoading)return '<div class="empty">Loading your conversation&hellip;</div>';
 if(!S.chat.length&&!S.chatPending)return chatEmpty();
 var m=S.chat.map(function(c){
  if(c.who==='me')return '<div class="mrow2 mine">'+HUI.avatarImg(ME[S.role],40)+'<div class="m mine">'+esc(c.text)+'</div></div>';
  var art=kbByTitle(c.source);
  var src=art?'<div class="src">Source article: <button class="link" data-kbopen="'+art.id+'">'+esc(art.title)+'</button></div>':'';
  return '<div class="mrow2">'+botAv()+'<div class="m"><div class="who">Hippoca assistant</div>'+esc(c.text)+src+'</div></div>';
 }).join('');
 if(S.chatPending)m+='<div class="mrow2" id="typing">'+botAv()+'<div class="m"><div class="who">Hippoca assistant</div><span class="typing" aria-label="Assistant is thinking"><i></i><i></i><i></i></span></div></div>';
 return m;
}
function chatSide(){
 var top=KB.slice().sort(function(a,b){return kbStat(b.id).v-kbStat(a.id).v;}).slice(0,4);
 return '<div class="card chatside"><h2>Popular articles</h2><p class="hint" style="margin-bottom:10px">What other customers read most.</p>'+top.map(function(a){var ci=CATS.indexOf(a.cat);return '<button class="kbrow" data-kbopen="'+a.id+'"><span class="ti t'+ci+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+(CAT_ICON[a.cat]||CAT_ICON.Other)+'</svg></span><span><b>'+esc(a.title)+'</b><em>'+kbStat(a.id).v.toLocaleString()+' views</em></span></button>';}).join('')+
  '<div class="sidecta"><b>Prefer to talk to a person?</b><p>Create a ticket and a support agent will reply.</p><button class="btn alt sm" data-go="newticket">Create a ticket</button></div></div>';
}
function vChat(){
 var last=S.chat[S.chat.length-1],ask=last&&last.who==='ai'&&!S.chatPending;
 var err=S.chatErr?'<p class="err" style="margin-top:8px">'+esc(S.chatErr)+'</p>':'';
 return '<div class="head"><div><h1>Help chat</h1><p class="sub">Ask a question. The assistant answers from our articles and shows which one it used.</p></div></div>'+
 '<div class="split"><div class="card chat"><div class="chathead">'+botAv('lg')+'<div><b>Hippoca Assistant</b><div class="online">Online, answers from our help articles</div></div></div><div class="msgs" id="msgs">'+chatHtml()+'</div>'+
 (ask?'<div class="row" style="margin-bottom:8px"><button class="btn alt sm" data-act="solved">That solved it</button><button class="btn sm" data-act="escalate">I still need help</button></div>':'')+
 (S.chatRetry&&!S.chatPending?'<div class="row" style="margin-bottom:8px"><button class="btn sm" data-act="retry">Retry last message</button><span class="hint">Your last question did not get an answer.</span></div>':'')+
 '<div class="compose"><input type="text" id="chatIn" placeholder="Ask a question" aria-label="Your question"'+(S.chatPending?' disabled':'')+'><button class="btn" data-act="send"'+(S.chatPending?' disabled':'')+'>Send</button></div>'+err+
 '<p class="callout" style="margin-top:10px">Answers are generated by the assistant from the knowledge base articles above. Check the source article before acting on a reply.</p></div>'+
 chatSide()+'</div>';
}

var CAT_ICON={'Billing & Payments':'<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h3"/>','Account & Profile':'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/>','Technical Issues':'<path d="M14 6a4 4 0 00-5 5l-6 6 3 3 6-6a4 4 0 005-5l-3 3-2-2z"/>','Feature Request':'<path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 00-4-10z"/>','Other':'<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>'};
var KBK='hippoca.kbstats',KBSEED={kb1:1840,kb2:1320,kb3:2210,kb4:960,kb5:740,kb6:1105,kb7:520,kb8:380},kbs={};
try{kbs=JSON.parse(localStorage.getItem(KBK)||'{}')||{};}catch(e){kbs={};}
function kbStat(id){if(!kbs[id])kbs[id]={v:KBSEED[id]||300,y:Math.round((KBSEED[id]||300)/18),n:Math.round((KBSEED[id]||300)/160),my:null};return kbs[id];}
function kbSave(){try{localStorage.setItem(KBK,JSON.stringify(kbs));}catch(e){}}
function kbVote(id,v){var st=kbStat(id);if(st.my===v)return;if(st.my)st[st.my]--;st[v]++;st.my=v;kbSave();toast(v==='y'?'Thanks, glad it helped':'Thanks, we will improve this article');}
function mins(a){return Math.max(1,Math.round(a.body.split(/\s+/).length/180));}
function hl(text,q){var h=esc(text);q=(q||'').trim();if(!q)return h;var r=new RegExp('('+esc(q).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','ig');return h.replace(r,'<mark>$1</mark>');}
function kbResults(q,cat){
 q=(q||'').toLowerCase().trim();cat=cat||'all';
 var list=KB.filter(function(a){return (cat==='all'||a.cat===cat)&&(!q||(a.title+' '+a.tags+' '+a.body).toLowerCase().indexOf(q)>-1);}).sort(function(a,b){return kbStat(b.id).v-kbStat(a.id).v;});
 if(!list.length)return '<div class="empty" style="grid-column:1/-1"><b>No articles match "'+esc(q)+'".</b><p class="hint" style="margin:6px 0 14px">Try a shorter search, or ask us directly.</p><div class="row" style="justify-content:center">'+(S.role==='customer'?'<button class="btn sm" data-go="chat">Ask the assistant</button><button class="btn alt sm" data-go="newticket">Create a ticket</button>':'<button class="btn alt sm" data-kbq="">Clear search</button>')+'</div></div>';
 return list.map(function(a){var ci=CATS.indexOf(a.cat);return '<button class="kbcard" data-spotlight data-kbopen="'+a.id+'"><span class="ti t'+ci+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+(CAT_ICON[a.cat]||CAT_ICON.Other)+'</svg></span><span class="kbtx"><h3>'+hl(a.title,q)+'</h3><p>'+hl(a.body.split(/(?<=\.)\s/)[0],q)+'</p><span class="kbmeta"><span>'+esc(a.cat)+'</span><span>'+mins(a)+' min read</span><span>'+kbStat(a.id).v.toLocaleString()+' views</span></span></span><span class="arrow" aria-hidden="true">&rarr;</span></button>';}).join('');
}
function kbReader(a){
 var st=kbStat(a.id),sent=a.body.split(/(?<=\.)\s/),lead=sent[0],rest=sent.slice(1);
 var rel=KB.filter(function(x){return x.id!==a.id&&x.cat===a.cat}).concat(KB.filter(function(x){return x.id!==a.id&&x.cat!==a.cat})).slice(0,3);
 var ci=CATS.indexOf(a.cat);
 return '<div class="drawer-bg" data-act="kbclose"></div><aside class="drawer" role="dialog" aria-modal="true" aria-label="'+esc(a.title)+'"><div class="dr-top"><span class="chip"><i class="ti t'+ci+' sm"><svg viewBox="0 0 24 24" aria-hidden="true">'+(CAT_ICON[a.cat]||CAT_ICON.Other)+'</svg></i>'+esc(a.cat)+'</span><button class="x" data-act="kbclose" aria-label="Close article">&times;</button></div>'+
 '<h2>'+esc(a.title)+'</h2><p class="hint" style="margin:6px 0 16px">By Hippoca Support, '+mins(a)+' min read, '+st.v.toLocaleString()+' views</p>'+
 '<div class="lead">'+esc(lead)+'</div>'+(rest.length?'<h3 style="margin:18px 0 8px">Details</h3><ol class="dsteps">'+rest.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol>':'')+
 '<div class="helpful"><b>Was this article helpful?</b><div class="row"><button class="btn alt sm vote'+(st.my==='y'?' on':'')+'" data-vote="y">Yes <span>'+st.y+'</span></button><button class="btn alt sm vote'+(st.my==='n'?' on':'')+'" data-vote="n">No <span>'+st.n+'</span></button></div></div>'+
 '<h3 style="margin:20px 0 8px">Related articles</h3>'+rel.map(function(x){return '<button class="kbrow" data-kbopen="'+x.id+'"><span class="ti t'+CATS.indexOf(x.cat)+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+(CAT_ICON[x.cat]||CAT_ICON.Other)+'</svg></span><span><b>'+esc(x.title)+'</b><em>'+mins(x)+' min read</em></span></button>';}).join('')+
 (S.role==='customer'?'<div class="sidecta"><b>Still need help?</b><p>Ask the assistant or send us a ticket.</p><div class="row"><button class="btn sm" data-go="chat">Ask the assistant</button><button class="btn alt sm" data-go="newticket">Create a ticket</button></div></div>':'')+'</aside>';
}
function vKb(){
 var q=S.kbQ||'',cat=S.kbCat||'all',open=S.kbOpen?KB.filter(function(a){return a.id===S.kbOpen;})[0]:null;
 if(open&&S.kbSeen!==open.id){kbStat(open.id).v++;kbSave();S.kbSeen=open.id;}
 var cnt={};CATS.forEach(function(c){cnt[c]=KB.filter(function(a){return a.cat===c;}).length;});
 var topics='<div class="topics">'+CATS.filter(function(c){return cnt[c];}).map(function(c){var ci=CATS.indexOf(c);return '<button class="topic'+(cat===c?' on':'')+'" data-kbcat="'+(cat===c?'all':esc(c))+'" aria-pressed="'+(cat===c)+'"><span class="ti t'+ci+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+CAT_ICON[c]+'</svg></span><span><b>'+esc(c)+'</b><em>'+pl(cnt[c],'article')+'</em></span></button>';}).join('')+'</div>';
 return '<section class="kbhero"><div><span class="eyebrow">Help center</span><h1>How can we help you today?</h1><p>Search '+KB.length+' articles from our support team, or browse by topic.</p></div>'+
 '<div class="kbsearch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input type="search" id="kbq" placeholder="Search for refunds, passwords, exports" aria-label="Search articles" value="'+esc(q)+'"></div>'+
 '<div class="kbsug"><span>Popular searches</span>'+['refund','password','export','mobile app'].map(function(x){return '<button class="chip-btn" data-kbq="'+x+'">'+x+'</button>';}).join('')+'</div></section>'+
 topics+'<div class="kbbar"><h2>'+(cat==='all'?'All articles':esc(cat))+'</h2><span class="hint">Sorted by most viewed</span></div><div class="kbgrid" id="kbres">'+kbResults(q,cat)+'</div>'+(open?kbReader(open):'');
}
function vNew(){
 return '<div class="head"><div><h1>New ticket</h1><p class="sub">Tell us what happened. We suggest a category and priority, and you can change both.</p></div></div>'+
 '<div class="card" style="max-width:720px"><div class="field"><label for="fs">Subject</label><input type="text" id="fs"></div>'+
 '<div class="field"><label for="fd">Description</label><textarea id="fd"></textarea><button class="btn alt sm" data-act="suggestcat" style="align-self:flex-start;margin-top:6px">Suggest category and priority</button><span class="hint" id="sugnote"></span></div>'+
 '<div class="grid g2"><div class="field"><label for="fc">Category</label><select id="fc">'+CATS.map(function(c){return '<option>'+c+'</option>';}).join('')+'</select></div>'+
 '<div class="field"><label for="fp">Priority</label><select id="fp">'+PRIS.map(function(p){return '<option'+(p==='medium'?' selected':'')+'>'+p+'</option>';}).join('')+'</select></div></div>'+
 '<div class="field"><label for="ff">Attachments</label><input type="file" id="ff" multiple><span class="hint">Attach screenshots or documents that help us understand the issue.</span></div>'+
 '<button class="btn" data-act="submitticket">Submit ticket</button></div>';
}

function filtered(){
 var f=S.filter;
 return tickets.filter(function(t){if(f==='all')return true;if(f==='overdue')return isOver(t);return t.status===f;});
}
function prefill(t){var r=rec(t);if(r.kb&&t.status!=='resolved'){S.suggest=r.kb;S.draft='Hi '+t.customer.split(' ')[0]+', thanks for reaching out. '+r.kb.body;}else{S.suggest=null;S.draft='';}}
function msgRow(m,cust){
 var mine=cust?m.who==='customer':(m.who==='agent'||m.who==='note');
 var av=m.who==='ai'?'<span class="bot sm"><img src="logo-icon.png" alt=""></span>':HUI.avatarImg(m.name,34);
 var nm=(cust&&m.who==='customer')?'You':m.name;
 return '<div class="mrow2'+(mine?' mine':'')+'">'+av+'<div class="m'+(m.who==='note'?' note':'')+(mine?' mine':'')+'"><div class="who">'+(m.who==='note'?'Internal note by ':'')+esc(nm)+' <span class="when">'+agoH(m.t)+'</span></div>'+esc(m.text)+'</div></div>';
}
function sortList(list){var m=S.sort;return list.slice().sort(function(a,b){if(m==='newest')return b.created-a.created;if(m==='priority')return PRIS.indexOf(b.priority)-PRIS.indexOf(a.priority)||a.due-b.due;return (a.status==='resolved')-(b.status==='resolved')||a.due-b.due;});}
function qList(over){var l=over?tickets.filter(isOver):filtered();var q=S.qs.toLowerCase().trim();if(q)l=l.filter(function(t){return (t.subject+' '+t.customer+' #'+t.id+' '+t.category).toLowerCase().indexOf(q)>-1;});return sortList(l);}
function slaBar(t){if(t.status==='resolved')return '';var p=(Date.now()-t.created)/(t.due-t.created);p=Math.max(0,Math.min(1,p));var c=p>=1?'#E5484D':p>.75?'#F3A33B':'#8ED442';return '<div class="slabar" aria-hidden="true"><i style="width:'+Math.round(p*100)+'%;background:'+c+'"></i></div>';}
function queueHtml(list){
 if(!list.length)return '<div class="empty" style="margin:14px">'+(S.qs?'No tickets match "'+esc(S.qs)+'". Try another search.':'No tickets here.')+'</div>';
 return list.map(function(t){return '<button class="qcard'+(S.sel===t.id?' sel':'')+'" data-sel="'+t.id+'"><div class="row" style="justify-content:space-between"><span class="chip"><i class="dot"></i>'+esc(t.category)+'</span><span class="hint">'+dueLabel(t)+'</span></div><b>'+esc(t.subject)+'</b><div class="row" style="margin-top:8px">'+pbadge(t.priority)+badge(t.status)+(t.assignee?'<span class="hint">'+esc(t.assignee)+'</span>':'<span class="hint">Unassigned</span>')+'</div>'+slaBar(t)+'</button>';}).join('');
}
function vInbox(over){
 var f=over?'overdue':S.filter,list=qList(over);
 var tabs=['all'].concat(STATUSES).concat(over?[]:['overdue']);
 var tabHtml=over?'':'<div class="tabs">'+tabs.map(function(x){var n=tickets.filter(function(t){return x==='all'||(x==='overdue'?isOver(t):t.status===x);}).length;return '<button class="tab" data-filter="'+x+'" aria-pressed="'+(f===x)+'">'+x+' '+n+'</button>';}).join('')+'</div>';
 if(list.length&&(!S.sel||list.map(function(t){return t.id;}).indexOf(S.sel)<0)){S.sel=list[0].id;prefill(tk(S.sel));}
 var d=S.sel&&tk(S.sel)&&list.length?detail(tk(S.sel)):'<div class="empty">'+(S.qs?'No tickets match your search.':over?'Nothing is overdue. Every open ticket is inside its SLA.':'No tickets in this view.')+'</div>';
 return '<div class="head"><div><h1>'+(over?'Overdue tickets':'Agent inbox')+'</h1><p class="sub">'+(over?'Tickets past their response target.':'Review what the assistant drafted, then send or edit. Sorted by due time.')+'</p></div></div>'+tabHtml+
 '<div class="inbox'+(S.showDetail?' showdetail':'')+'"><div class="queue"><div class="qtools"><input type="search" id="qsearch" placeholder="Search this list" aria-label="Search tickets" value="'+esc(S.qs)+'"><select id="qsort" aria-label="Sort tickets"><option value="due"'+(S.sort==='due'?' selected':'')+'>Due soonest</option><option value="newest"'+(S.sort==='newest'?' selected':'')+'>Newest</option><option value="priority"'+(S.sort==='priority'?' selected':'')+'>Highest priority</option></select></div><div id="qlist">'+queueHtml(list)+'</div></div><div class="dcol">'+d+'</div></div>';
}
function detail(t){
 var me=ME[S.role],r=rec(t),res=t.status==='resolved';
 var thr=t.thread.map(function(m){return msgRow(m,false);}).join('');
 var opt=function(arr,cur){return arr.map(function(x){return '<option'+(x===cur?' selected':'')+'>'+x+'</option>';}).join('');};
 var why=isOver(t)?'Past its '+SLA_H[t.priority]+' hour SLA target':t.status==='escalated'?'Escalated from chat':'Priority '+t.priority+', SLA '+SLA_H[t.priority]+' hours';
 var others=tickets.filter(function(x){return x.customer===t.customer&&x.id!==t.id;}).length;
 var pills='<div class="pills">'+(r.kb?'<span class="pill ok"><span aria-hidden="true">&#10022;</span> Agent recommends replying from an article, '+r.conf+'% sure</span>':'<span class="pill warn">Agent unsure, '+r.conf+'% confident</span>')+'<span class="pill">Why you: '+why+'</span></div>';
 var chain=res?'<span><i>1</i>Keep record</span><em>&rsaquo;</em><span><i>2</i>Customer can rate</span><em>&rsaquo;</em><span><i>3</i>Customer can reopen</span>':'<span><i>1</i>Send reply above</span><em>&rsaquo;</em><span><i>2</i>Set status to pending</span><em>&rsaquo;</em><span><i>3</i>Notify '+esc(t.customer.split(' ')[0])+'</span>';
 return '<div class="dhead card"><button class="btn alt sm backlist" data-act="backlist" style="margin-bottom:12px">Back to list</button><div class="row" style="justify-content:space-between"><span class="chip"><i class="dot"></i>'+esc(t.category)+'</span><span class="row">'+pbadge(t.priority)+badge(t.status)+'</span></div><h2 style="font-size:24px;margin:10px 0 4px;letter-spacing:-.02em">'+esc(t.subject)+'</h2><p class="hint" style="color:#43556B">'+esc(t.customer)+' opened this ticket '+agoH(t.created)+'. SLA: '+sla(t)+'</p>'+pills+
 '<div class="meta"><div><span>Customer</span><b>'+esc(t.customer)+'</b></div><div><span>Other tickets</span><b>'+others+'</b></div><div><span>Due</span><b>'+new Date(t.due).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+'</b></div><div><span>Ticket</span><b>#'+t.id+'</b></div></div></div>'+
 '<div class="card"><h3>Conversation</h3><div class="msgs" style="margin-top:10px">'+thr+'</div></div>'+
 '<div class="card"><div class="row" style="justify-content:space-between"><h3>Reply '+esc(t.customer.split(' ')[0])+' will get</h3><span class="hint">'+(S.suggest?'Drafted from the knowledge base, click to edit':'Write a reply or use a template')+'</span></div>'+
 '<textarea id="reply" style="margin-top:10px">'+esc(S.draft)+'</textarea>'+
 (S.suggest?'<p class="hint" style="margin-top:6px">Source article: <button class="link" data-kbopen="'+S.suggest.id+'">'+esc(S.suggest.title)+'</button>. Review before sending.</p>':'')+
 '<div class="row" style="margin-top:12px"><select id="tpl" style="width:auto;min-width:190px"><option value="">Insert template</option>'+TEMPLATES.map(function(x){return '<option value="'+x.id+'">'+esc(x.name)+'</option>';}).join('')+'</select><label class="row hint"><input type="checkbox" id="isnote"> Internal note only</label></div></div>'+
 '<div class="card"><h3>'+(res?'This ticket is resolved':'When you send')+'</h3><div class="chain">'+chain+'</div><div class="row" style="margin-top:14px"><button class="btn" data-act="sendreply">'+(res?'Send follow up':'Send reply')+'</button><button class="btn alt" data-act="aisuggest">Redraft</button>'+(!res?'<button class="btn alt" data-act="resolve">Resolve ticket</button>':'')+'</div></div>'+
 '<div class="card"><h3>Ticket controls</h3><div class="grid g3c" style="margin-top:12px"><div class="field"><label for="dst">Status</label><select id="dst" data-chg="status">'+opt(STATUSES,t.status)+'</select></div><div class="field"><label for="dpr">Priority</label><select id="dpr" data-chg="priority">'+opt(PRIS,t.priority)+'</select></div><div class="field"><label for="das">Assignee</label><select id="das" data-chg="assignee"><option value="">Unassigned</option>'+AGENTS.map(function(a){return '<option'+(a===t.assignee?' selected':'')+'>'+a+'</option>';}).join('')+'</select></div></div><button class="btn alt sm" data-act="assignme">Assign to me ('+esc(me)+')</button>'+(t.attachments.length?'<p class="hint" style="margin-top:10px">Attachments: '+t.attachments.map(esc).join(', ')+'</p>':'')+(t.rating?'<p class="hint" style="margin-top:10px">Customer satisfaction: '+t.rating+' of 5</p>':'')+
 '<h3 style="margin-top:16px">History</h3><div class="hist">'+t.history.map(function(h){return '<div>'+agoH(h.t)+': '+esc(h.text)+'</div>';}).reverse().join('')+'</div></div>';
}

function vMy(){
 var mine=tickets.filter(function(t){return t.customer===ME.customer;});
 var rows=mine.map(function(t){return '<tr class="pick'+(S.myTicket===t.id?' sel':'')+'" data-mysel="'+t.id+'" tabindex="0"><td>#'+t.id+'</td><td>'+esc(t.subject)+'</td><td>'+badge(t.status)+'</td><td>'+agoH(t.updated)+'</td></tr>';}).join('');
 var t=S.myTicket&&tk(S.myTicket),d='';
 if(t){
  var vis=t.thread.filter(function(m){return m.who!=='note';}).map(function(m){return msgRow(m,true);}).join('');
  var act='';
  if(t.status==='resolved'){
   act='<div class="card" style="margin-top:14px"><h3>'+(t.rating?'Thanks for your rating':'How did we do?')+'</h3><div class="stars" style="margin:10px 0">'+[1,2,3,4,5].map(function(n){return '<button data-rate="'+n+'" aria-pressed="'+(t.rating===n)+'" aria-label="'+n+' out of 5">'+n+'</button>';}).join('')+'</div><button class="btn alt sm" data-act="reopen">Reopen this ticket</button></div>';
  } else {
   act='<div class="compose"><input type="text" id="mycr" placeholder="Add a reply" aria-label="Add a reply"><button class="btn" data-act="mysend">Send</button></div>';
  }
  d='<div class="card" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h2>#'+t.id+' '+esc(t.subject)+'</h2>'+badge(t.status)+'</div><div class="msgs" style="margin:12px 0">'+vis+'</div>'+act+'</div>';
 }
 return '<div class="head"><div><h1>My tickets</h1><p class="sub">Your conversation and ticket history. Rate a ticket after it is resolved.</p></div></div>'+
 (mine.length?'<div class="tablewrap"><table><thead><tr><th>#</th><th>Subject</th><th>Status</th><th>Updated</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<div class="empty">You have no tickets yet. Start in Help chat or submit a new ticket.</div>')+d;
}

function avg(a){return a.length?a.reduce(function(x,y){return x+y;},0)/a.length:0;}
function vAnalytics(){
 var frt=tickets.filter(function(t){return t.firstResp!=null;}).map(function(t){return t.firstResp;});
 var res=tickets.filter(function(t){return t.resolvedAt;}).map(function(t){return (t.resolvedAt-t.created)/MIN;});
 var rt=tickets.filter(function(t){return t.rating;}).map(function(t){return t.rating;});
 var days=[0,0,0,0,0,0,0],lbl=[];
 for(var i=6;i>=0;i--){var d=new Date(Date.now()-i*24*HR);lbl.push(d.toLocaleDateString(undefined,{weekday:'short'}));}
 tickets.forEach(function(t){var k=Math.floor((Date.now()-t.created)/(24*HR));if(k<7)days[6-k]++;});
 var base=[6,9,7,11,8,10,0];days=days.map(function(v,i){return v+base[i];});
 var mx=Math.max.apply(null,days);
 var cat=CATS.map(function(c){return {c:c,n:tickets.filter(function(t){return t.category===c;}).length};});
 var tot=tickets.length;
 var agents=AGENTS.map(function(a){var mine=tickets.filter(function(t){return t.assignee===a;});var r=mine.filter(function(t){return t.status==='resolved';});var fr=mine.filter(function(t){return t.firstResp!=null;}).map(function(t){return t.firstResp;});var rr=mine.filter(function(t){return t.rating;}).map(function(t){return t.rating;});return '<tr><td>'+a+'</td><td>'+mine.length+'</td><td>'+r.length+'</td><td>'+(fr.length?dur(avg(fr)):'None yet')+'</td><td>'+(rr.length?avg(rr).toFixed(1)+' of 5':'None yet')+'</td></tr>';}).join('');
 return '<div class="head"><div><h1>Analytics</h1><p class="sub">Ticket volume, response time, resolution time and satisfaction. Figures update as tickets are created and resolved.</p>'+liveBar()+'</div></div>'+
 '<div class="grid g4"><div class="card"><div class="n">'+tot+'</div><div class="l">Total tickets</div></div><div class="card"><div class="n">'+(frt.length?dur(avg(frt)):'None')+'</div><div class="l">Avg first response</div></div><div class="card"><div class="n">'+(res.length?dur(avg(res)):'None')+'</div><div class="l">Avg resolution time</div></div><div class="card"><div class="n">'+(rt.length?avg(rt).toFixed(1):'None')+'</div><div class="l">Satisfaction (out of 5, '+rt.length+' ratings)</div></div></div>'+
 '<div class="split" style="margin-top:16px"><div class="card"><h2>Ticket volume, last 7 days</h2><div class="bars" style="margin-top:14px">'+days.map(function(v){return '<div><span>'+v+'</span><i style="height:'+Math.round(v/mx*140)+'px"></i></div>';}).join('')+'</div><div class="barlbl">'+lbl.map(function(l){return '<span>'+l+'</span>';}).join('')+'</div></div>'+
 '<div class="card"><h2>Tickets by category</h2><div style="display:grid;gap:12px;margin-top:14px">'+cat.map(function(x){return '<div><div class="row" style="justify-content:space-between"><span>'+x.c+'</span><span>'+x.n+'</span></div><div class="meter"><i style="width:'+Math.round(x.n/tot*100)+'%"></i></div></div>';}).join('')+'</div></div></div>'+
 '<div class="card" style="margin-top:16px"><h2>Performance by agent</h2><div class="tablewrap" style="margin-top:12px"><table><thead><tr><th>Agent</th><th>Assigned</th><th>Resolved</th><th>Avg first response</th><th>Satisfaction</th></tr></thead><tbody>'+agents+'</tbody></table></div></div>';
}

function vRules(){
 var rules=[['Under 70% confidence','Any category','Hand off to an agent','Support agent'],['Billing and payments','Any confidence','Create a ticket','Support agent'],['High priority keywords','Failed, locked, charged twice','Escalate with 2 hour SLA','Support manager'],['Agent unsure','Confidence under 60%','Review before sending','Support agent']];
 return '<div class="head"><div><h1>Handoff rules</h1><p class="sub">Decide when the assistant answers and when a person takes over.</p></div></div><div class="split"><div class="card"><div class="row" style="justify-content:space-between"><h2>Handoff by confidence</h2><span class="hint">Last 30 days</span></div><div class="scale"><i style="flex:70;background:#A8E45B"></i><i style="flex:20;background:#D7E0DC"></i><i style="flex:10;background:#0B5558"></i></div><div class="scalelbl"><span>0%</span><span>70%</span><span>90%</span><span>100%</span></div>'+rules.map(function(r){return '<div class="rrow"><i class="sq"></i><div><b>'+r[0]+'</b><br><span class="hint">'+r[1]+'</span></div><div class="rr"><b>'+r[2]+'</b><br><span class="hint">'+r[3]+'</span></div></div>';}).join('')+'</div><div class="card"><div class="row"><span class="chip"><i class="dot"></i>AI step</span></div><h3 style="font-size:20px;margin:10px 0 4px">Check the request</h3><p class="hint" style="color:#43556B">Reads the message, searches the knowledge base, then decides who answers.</p><div class="callout" style="margin-top:14px;background:var(--accent-soft)"><b>Agent suggestion</b><br>Agents approved 41 of 44 billing drafts last month. Allow the assistant to answer billing questions above 90% confidence?</div></div></div>';
}
function vTemplates(){
 return '<div class="head"><div><h1>Reply templates</h1><p class="sub">Reusable replies agents can insert from any ticket.</p></div></div><div class="grid g2">'+TEMPLATES.map(function(x){return '<div class="card"><h3>'+esc(x.name)+'</h3><p style="margin-top:8px">'+esc(x.text)+'</p></div>';}).join('')+'</div>';
}
function vTeam(){
 return '<div class="head"><div><h1>Team</h1><p class="sub">People with access to this workspace.</p></div></div><div class="tablewrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead><tbody>'+TEAM.map(function(m){return '<tr><td>'+m.n+'</td><td>'+m.e+'</td><td>'+m.r+'</td></tr>';}).join('')+'</tbody></table></div>';
}


S.feed=[];
function unreadCount(){return S.feed.filter(function(f){return f.unread;}).length;}
function pushFeed(text,link,tone){S.feed.unshift({id:Date.now()+Math.random(),t:Date.now(),text:text,link:link||null,tone:tone||'g',unread:true});if(S.feed.length>30)S.feed.length=30;}
function seedFeed(){
 S.feed=[];
 if(S.role==='customer'){
  tickets.filter(function(t){return t.customer===ME.customer;}).forEach(function(t){
   if(t.status==='resolved'&&!t.rating)S.feed.push({id:'r'+t.id,t:t.resolvedAt||t.updated,text:'Ticket #'+t.id+' was resolved. Tell us how we did.',link:t.id,tone:'g',unread:true});
   else if(t.status==='pending')S.feed.push({id:'p'+t.id,t:t.updated,text:'Support replied on ticket #'+t.id+'.',link:t.id,tone:'b',unread:true});
  });
 } else {
  tickets.filter(isOver).slice(0,3).forEach(function(t){S.feed.push({id:'o'+t.id,t:t.due,text:'Ticket #'+t.id+' is past its SLA target.',link:t.id,tone:'r',unread:true});});
  tickets.filter(function(t){return t.status==='escalated';}).slice(0,2).forEach(function(t){S.feed.push({id:'e'+t.id,t:t.created,text:'Ticket #'+t.id+' was escalated from chat.',link:t.id,tone:'a',unread:true});});
 }
 S.feed.sort(function(a,b){return b.t-a.t;});
}
function sideExtra(){
 if(S.role==='customer'){
  var my=tickets.filter(function(t){return t.customer===ME.customer;}).sort(function(a,b){return b.updated-a.updated;}).slice(0,3);
  var rows=my.map(function(t){return '<button class="sx-row" data-mysel="'+t.id+'"><i class="st st-'+t.status+'"></i><span><b>'+esc(t.subject)+'</b><em>#'+t.id+', '+t.status+'</em></span></button>';}).join('')||'<p class="hint" style="padding:0 6px">No tickets yet. Ask the assistant or create one.</p>';
  return '<div class="sx"><div class="sx-h">Recent tickets</div>'+rows+'</div>';
 }
 var me=ME[S.role],mine=tickets.filter(function(t){return t.assignee===me&&t.status!=='resolved';});
 var soon=mine.filter(function(t){return !isOver(t)&&t.due-Date.now()<2*HR;}).length,od=mine.filter(isOver).length;
 var wait=tickets.filter(function(t){return t.status==='escalated'||(t.status==='open'&&!t.assignee);}).length;
 var mx=Math.max(1,mine.length,wait,od,soon);
 var row=function(l,n,c){return '<div class="sx-m"><div><span>'+l+'</span><b>'+n+'</b></div><div class="meter"><i style="width:'+Math.round(n/mx*100)+'%;background:'+c+'"></i></div></div>';};
 return '<div class="sx"><div class="sx-h">Your queue</div>'+row('Assigned to you',mine.length,'#0B5558')+row('Due within 2 hours',soon,'#F3A33B')+row('Overdue',od,'#E5484D')+row('Waiting for anyone',wait,'#8ED442')+'</div>';
}
function renderChrome(){
 var allowed=NAV[S.role];
 $('#nav').innerHTML=allowed.map(function(v){
  var badgeN=v==='inbox'?tickets.filter(function(t){return t.status==='escalated'||(t.status==='open'&&!t.assignee);}).length:v==='overdue'?tickets.filter(isOver).length:'';
  return '<button data-go="'+v+'"'+(S.view===v?' aria-current="page"':'')+'><span class="ni">'+ico(v)+HEADS[v]+'</span>'+(badgeN?'<span class="nb">'+badgeN+'</span>':'')+'</button>';}).join('');
 $('#meName').textContent=ME[S.role];
 $('#meAv').innerHTML=HUI.avatarImg(ME[S.role],40);
 $('#topAv').innerHTML=HUI.avatarImg(ME[S.role],36);
 var un=unreadCount(),od=tickets.filter(isOver).length,pm=$('#promo');
 $('#bellN').textContent=un||'';
 $('#bell').setAttribute('data-tip',un?pl(un,'new notification'):'No new notifications');
 if(S.role==='customer'&&S.view!=='chat')pm.innerHTML='<b>Need an answer fast?</b><p>Ask the assistant. It searches our help articles and shows its source.</p><button class="btn sm" data-go="chat">Ask the assistant</button>';
 else if(S.role!=='customer'&&S.view!=='overdue'&&od)pm.innerHTML='<b>'+pl(od,'ticket')+' past SLA</b><p>Review overdue tickets before they affect satisfaction.</p><button class="btn sm" data-go="overdue">Review now</button>';
 else pm.innerHTML='';
 pm.hidden=!pm.innerHTML;
 $('#sideExtra').innerHTML=sideExtra();
 $('#roleSelect').value=S.role;
 $('#side').classList.remove('open');
}
function notifHtml(){
 var un=unreadCount();
 var items=S.feed.slice(0,8).map(function(f,i){return '<button class="nf'+(f.unread?' un':'')+'" data-notif="'+i+'"><i class="nd nd-'+f.tone+'"></i><span>'+esc(f.text)+'<em>'+agoH(f.t)+'</em></span></button>';}).join('')||'<div class="empty" style="margin:10px">You are all caught up.</div>';
 return '<div class="nf-head"><b>Notifications</b><button class="link" data-act="readall"'+(un?'':' disabled')+'>Mark all read</button></div><div class="nf-list">'+items+'</div><div class="nf-foot"><button class="link" data-go="'+(S.role==='customer'?'mytickets':'overdue')+'">'+(S.role==='customer'?'View my tickets':'View overdue tickets')+'</button></div>';
}
function openTicket(id){
 S.animate=true;
 if(S.role==='customer'){S.view='mytickets';S.myTicket=id;}
 else{S.view='inbox';S.filter='all';S.qs='';S.sel=id;S.showDetail=innerWidth<1024;var t=tk(id);if(t)prefill(t);}
 render();window.scrollTo(0,0);
}
function render(){
 var allowed=NAV[S.role];if(allowed.indexOf(S.view)<0)S.view=allowed[0];
 renderChrome();
 var v=S.view,h={overview:vOverview,chat:vChat,kb:vKb,newticket:vNew,mytickets:vMy,inbox:function(){return vInbox(false);},overdue:function(){return vInbox(true);},analytics:vAnalytics,templates:vTemplates,team:vTeam,rules:vRules}[v]();
 var keep=$('#msgs')?0:0;
 $('#app').innerHTML='<nav class="crumbs" aria-label="Breadcrumb"><span>Hippoca</span><i>/</i><span>'+ROLE_NAME[S.role]+'</span><i>/</i><b>'+HEADS[v]+'</b></nav>'+h;
 save();S.lastUpdate=Date.now();
 var ap=$('#app');ap.classList.toggle('anim',!!S.animate);
 if(S.animate){HUI.scan(ap);S.animate=false;clearTimeout(render.at);render.at=setTimeout(function(){ap.classList.remove('anim');},1400);}
 tick();
 var m=$('#msgs');if(m&&v==='chat')m.scrollTop=m.scrollHeight;
 document.title='Hippoca | '+HEADS[v];
}

/* ---------- actions ---------- */
function go(v){S.view=v;S.kbOpen=null;S.kbSeen=null;S.kbQ='';S.kbCat='all';S.showDetail=false;S.qs='';if(v!=='inbox'&&v!=='overdue'){S.sel=null;S.draft='';S.suggest=null;}if(v==='chat')loadHistory();S.animate=true;$('#app').innerHTML=HUI.skeleton();clearTimeout(go.t);go.t=setTimeout(render,170);window.scrollTo(0,0);}
function switchRole(r){try{localStorage.setItem('hippoca.role',r);}catch(e){}S.role=r;seedFeed();S.view='overview';S.sel=null;S.myTicket=null;S.showDetail=false;S.animate=true;render();}
var lastXY={x:innerWidth/2,y:innerHeight/2};
function closeNotif(){var n=$('#notifPop');if(n)n.hidden=true;}
function closeMenu(){var m=$('#acctMenu');if(m){m.hidden=true;$('#acct').setAttribute('aria-expanded','false');}}
function acctHtml(){
 return '<div class="mp-head">'+HUI.avatarImg(ME[S.role],44)+'<div><b>'+esc(ME[S.role])+'</b><div class="hint">'+ROLE_NAME[S.role]+'</div></div></div>'+
 '<button role="menuitem" data-act="palette">Command menu <kbd>&#8984; K</kbd></button>'+
 '<button role="menuitem" data-act="photo">Change profile photo</button>'+(HUI.hasPhoto(ME[S.role])?'<button role="menuitem" data-act="rmphoto">Remove photo</button>':'')+
 '<div class="mp-label">Switch view</div>'+
 ['customer','agent','manager','admin'].filter(function(r){return r!==S.role;}).map(function(r){return '<button role="menuitem" data-role="'+r+'"><span class="row" style="gap:10px">'+HUI.avatarImg(ME[r],24)+ROLE_NAME[r]+'</span><span class="hint">'+esc(ME[r].split(' ')[0])+'</span></button>';}).join('')+
 '<div class="mp-sep"></div><a role="menuitem" href="index.html">Back to website</a><button role="menuitem" data-act="resetdata">Reset workspace data</button>';
}
var pal=HUI.palette(function(){
 var it=[],lab={customer:'Customer',agent:'Support agent',manager:'Support manager',admin:'Administrator'};
 NAV[S.role].forEach(function(v){it.push({group:'Go to',label:HEADS[v],hint:'Page',run:function(){go(v);}});});
 var tl=S.role==='customer'?tickets.filter(function(t){return t.customer===ME.customer;}):tickets;
 tl.forEach(function(t){it.push({group:'Tickets',label:'#'+t.id+' '+t.subject,hint:t.customer+', '+t.status,run:function(){openTicket(t.id);}});});
 KB.forEach(function(a){it.push({group:'Articles',label:a.title,hint:a.cat,run:function(){S.kbOpen=a.id;S.view='kb';S.animate=true;render();window.scrollTo(0,0);}});});
 ['customer','agent','manager','admin'].forEach(function(r){if(r!==S.role)it.push({group:'Switch view',label:'Switch to '+lab[r],hint:ME[r],run:function(){switchRole(r);}});});
 return it;
});
document.addEventListener('click',function(e){
 lastXY={x:e.clientX,y:e.clientY};
 if(toast.undo&&e.target.closest('#toast .undo')){var u=toast.undo;toast.undo=null;$('#toast').className='';u();return;}
 if(e.target.closest('#bell')){var np=$('#notifPop');closeMenu();np.innerHTML=notifHtml();np.hidden=!np.hidden;return;}
 if(!e.target.closest('#notifPop'))closeNotif();
 var nfb=e.target.closest('[data-notif]');if(nfb){var f=S.feed[+nfb.dataset.notif];if(f){f.unread=false;closeNotif();if(f.link)openTicket(f.link);else renderChrome();}return;}
 if(e.target.closest('#acct')){var m=$('#acctMenu');closeNotif();m.innerHTML=acctHtml();m.hidden=!m.hidden;$('#acct').setAttribute('aria-expanded',String(!m.hidden));return;}
 if(!e.target.closest('#acctMenu'))closeMenu();
 if(e.target.closest('.search kbd')){pal.open();return;}
 var rl=e.target.closest('[data-role]');if(rl){closeMenu();switchRole(rl.dataset.role);return;}
 if(e.target.closest('#menuBtn')){$('#side').classList.toggle('open');return;}
 var el=e.target.closest('[data-go],[data-act],[data-filter],[data-sel],[data-mysel],[data-kbopen],[data-rate],[data-take],[data-kbcat],[data-kbq],[data-vote]');if(!el)return;
 if(el.dataset.act==='ask'){sendChat(el.dataset.q);return;}
 if(el.dataset.kbcat){S.kbCat=el.dataset.kbcat;render();return;}
 if(el.dataset.kbq!==undefined){S.kbQ=el.dataset.kbq;render();var ki=$('#kbq');if(ki)ki.focus();return;}
 if(el.dataset.vote){kbVote(S.kbOpen,el.dataset.vote);render();return;}
 if(el.dataset.take){var tt=tk(+el.dataset.take);tt.assignee=ME[S.role];tt.status='assigned';log(tt,'Assigned to '+tt.assignee);S.sel=tt.id;prefill(tt);S.view='inbox';render();toast('Assigned to you');window.scrollTo(0,0);return;}
 if(el.dataset.go){go(el.dataset.go);return;}
 if(el.dataset.filter){S.filter=el.dataset.filter;S.sel=null;render();return;}
 if(el.dataset.sel){if(S.view==='overview')S.view='inbox';S.sel=+el.dataset.sel;S.showDetail=window.innerWidth<1024;prefill(tk(S.sel));render();window.scrollTo(0,0);return;}
 if(el.dataset.mysel){if(S.view==='overview')S.view='mytickets';S.myTicket=+el.dataset.mysel;render();return;}
 if(el.dataset.kbopen){S.kbOpen=el.dataset.kbopen;S.view='kb';render();window.scrollTo(0,0);return;}
 if(el.dataset.rate){var t=tk(S.myTicket);t.rating=+el.dataset.rate;log(t,'Customer rated support '+t.rating+' of 5');render();HUI.confetti(lastXY.x,lastXY.y,30);toast('Thanks for your rating');return;}
 act(el.dataset.act);
});
document.addEventListener('keydown',function(e){
 if(e.key==='Enter'&&e.target.id==='gs'){S.kbQ=e.target.value;S.kbOpen=null;S.view='kb';render();window.scrollTo(0,0);return;}
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();pal.toggle();return;}
 if(e.key==='Escape'){closeMenu();closeNotif();if(S.kbOpen){S.kbOpen=null;S.kbSeen=null;render();}}
 if(e.key==='Enter'){
  if(e.target.id==='chatIn'){act('send');}
  else if(e.target.id==='mycr'){act('mysend');}
  else if(e.target.matches&&e.target.matches('tr.pick')){e.target.click();}
 }
});
document.addEventListener('input',function(e){
 if(e.target.id==='kbq'){S.kbQ=e.target.value;$('#kbres').innerHTML=kbResults(S.kbQ,S.kbCat||'all');}
 if(e.target.id==='qsearch'){S.qs=e.target.value;$('#qlist').innerHTML=queueHtml(qList(S.view==='overdue'));}
});
document.addEventListener('change',function(e){
 var el=e.target;
 if(el.id==='roleSelect'){switchRole(el.value);return;}
 if(el.id==='photoIn'&&el.files[0]){HUI.setPhoto(ME[S.role],el.files[0],function(ok){render();toast(ok?'Profile photo updated':'That image could not be read');});el.value='';return;}
 if(el.id==='qsort'){S.sort=el.value;render();return;}
 if(el.id==='tpl'){var x=TEMPLATES.filter(function(t){return t.id===el.value;})[0];if(x){$('#reply').value=x.text;}return;}
 if(el.id==='ff'){S.files=[].slice.call(el.files).map(function(f){return f.name;});return;}
 if(el.dataset&&el.dataset.chg){
  var t=tk(S.sel),k=el.dataset.chg,v=el.value;
  if(k==='assignee'){t.assignee=v||null;if(v){if(t.status==='open'||t.status==='escalated')t.status='assigned';log(t,'Assigned to '+v);}else log(t,'Unassigned');}
  else if(k==='status'){t.status=v;if(v==='resolved')t.resolvedAt=Date.now();log(t,'Status set to '+v);}
  else{t.priority=v;t.due=t.created+SLA_H[v]*HR;log(t,'Priority set to '+v+', due date updated');}
  render();toast('Ticket updated');
 }
});

function act(a){
 var t;
 if(a==='photo'){closeMenu();$('#photoIn').click();return;}
 if(a==='rmphoto'){closeMenu();HUI.removePhoto(ME[S.role]);render();toast('Profile photo removed');return;}
 if(a==='readall'){S.feed.forEach(function(f){f.unread=false;});renderChrome();$('#notifPop').innerHTML=notifHtml();return;}
 if(a==='kbclose'){S.kbOpen=null;S.kbSeen=null;render();return;}
 if(a==='backlist'){S.showDetail=false;render();return;}
 if(a==='palette'){closeMenu();pal.open();return;}
 if(a==='resetdata'){try{localStorage.removeItem(KEY);}catch(e){}location.reload();return;}
 if(a==='dismissrule'){toast('Suggestion dismissed');return;}
 if(a==='send'){var inp=$('#chatIn');sendChat(inp.value.trim());return;}
 if(a==='retry'){
  if(!S.chatRetry||S.chatPending)return;
  while(S.chat.length&&S.chat[S.chat.length-1].failed)S.chat.pop();
  if(S.chat.length&&S.chat[S.chat.length-1].who==='me')S.chat.pop();
  var rq=S.chatRetry;S.chatRetry=null;S.chatErr=null;sendChat(rq);return;
 }
 if(a==='solved'){S.chat.push({who:'me',text:'That solved it'});S.chat.push({who:'ai',text:'Glad that helped. Ask another question any time.',source:null});render();return;}
 if(a==='escalate'){
  var first=S.chat.filter(function(c){return c.who==='me';})[0];
  var text=first?first.text:'Chat escalation';
  var g=categorize(S.chat.filter(function(c){return c.who==='me';}).map(function(c){return c.text;}).join(' '));
  var thread=S.chat.map(function(c){return {who:c.who==='me'?'customer':'ai',name:c.who==='me'?ME.customer:'Hippoca assistant',text:c.text+(c.source?' (Source: '+c.source+')':''),t:Date.now()};});
  var nt=createTicket({subject:text.length>70?text.slice(0,67)+'...':text,cat:g.cat,pri:g.pri,status:'escalated',thread:thread});
  S.chat=[];S.myTicket=nt.id;S.view='mytickets';render();
  toast('Ticket #'+nt.id+' created as '+g.cat+', '+g.pri+' priority, and sent to the agent inbox');return;
 }
 if(a==='suggestcat'){
  var g2=categorize($('#fs').value+' '+$('#fd').value);$('#fc').value=g2.cat;$('#fp').value=g2.pri;
  $('#sugnote').textContent='Suggested: '+g2.cat+', '+g2.pri+' priority.';return;
 }
 if(a==='submitticket'){
  var s=$('#fs').value.trim(),d=$('#fd').value.trim();
  if(!s||!d){toast('Add a subject and a description');return;}
  var nt2=createTicket({subject:s,cat:$('#fc').value,pri:$('#fp').value,status:'open',files:S.files,thread:[{who:'customer',name:ME.customer,text:d,t:Date.now()}]});
  S.files=[];S.myTicket=nt2.id;S.view='mytickets';render();toast('Ticket #'+nt2.id+' submitted');return;
 }
 if(a==='mysend'){
  var v=$('#mycr').value.trim();if(!v)return;t=tk(S.myTicket);
  t.thread.push({who:'customer',name:ME.customer,text:v,t:Date.now()});
  if(t.status==='pending')t.status=t.assignee?'assigned':'open';
  log(t,'Customer replied');render();return;
 }
 if(a==='reopen'){t=tk(S.myTicket);t.status='reopened';t.resolvedAt=null;t.due=Date.now()+SLA_H[t.priority]*HR;log(t,'Reopened by customer');render();toast('Ticket reopened');return;}
 t=tk(S.sel);
 if(a==='assignme'){var c0=snap(t);t.assignee=ME[S.role];if(t.status==='open'||t.status==='escalated')t.status='assigned';log(t,'Assigned to '+t.assignee);render();toast('Assigned to you',undoTo(c0));return;}
 if(a==='aisuggest'){
  var last=t.thread.filter(function(m){return m.who==='customer';}).slice(-1)[0];
  var kb2=findKb(t.subject+' '+(last?last.text:''));
  if(kb2){S.suggest=kb2;S.draft='Hi '+t.customer.split(' ')[0]+', thanks for reaching out. '+kb2.body;}
  else{S.suggest=null;S.draft='';toast('No matching article found. Write a reply manually.');}
  render();return;
 }
 if(a==='sendreply'){
  var txt=$('#reply').value.trim();if(!txt){toast('Write a reply first');return;}
  var c1=snap(t);var note=$('#isnote').checked;
  t.thread.push({who:note?'note':'agent',name:ME[S.role],text:txt,t:Date.now()});
  if(!note){if(t.firstResp==null)t.firstResp=Math.round((Date.now()-t.created)/MIN);if(!t.assignee)t.assignee=ME[S.role];if(t.status!=='resolved')t.status='pending';log(t,'Reply sent by '+ME[S.role]);}
  else log(t,'Internal note added by '+ME[S.role]);
  S.draft='';S.suggest=null;render();toast(note?'Note saved':'Reply sent',undoTo(c1));return;
 }
 if(a==='resolve'){var c2=snap(t);t.status='resolved';t.resolvedAt=Date.now();if(t.firstResp==null)t.firstResp=Math.round((Date.now()-t.created)/MIN);if(!t.assignee)t.assignee=ME[S.role];log(t,'Resolved by '+ME[S.role]);S.draft='';S.suggest=null;render();HUI.confetti(lastXY.x,lastXY.y);toast('Ticket resolved. The customer can now rate it',undoTo(c2));return;}
}

/* ---------- live workspace ---------- */
var LIVE_EVENTS=true,BOOT=Date.now();
var NEWC=['Jordan Reyes','Sophie Turner',"Liam O'Connor",'Hannah Lee','Marcus Reid','Grace Miller','Ethan Brooks','Chloe Adams','Noah Fischer','Zoe Harper','Ryan Cooper','Natalie Ward'];
var NEWS=[['I was charged twice this month','I noticed two charges for my subscription on the 3rd. Can you refund one of them?'],['Cannot reset my password','The reset email never arrives and I checked my spam folder.'],['App crashes when I open reports','The mobile app closes right after I tap Reports. I am on the latest version.'],['How do I export my data to CSV?','I need a CSV of all my tickets from last quarter.'],['Add a dark mode please','A dark theme would help during late shifts.'],['Invoice shows the wrong company name','Our invoice still has an old company name. Can it be corrected?'],['Locked out after too many attempts','My account is locked and I have a meeting in an hour.'],['Switch from monthly to annual billing','What is the process to move to the annual plan?']];
var REPL=['Thanks, that worked!','I tried that but I still see the same problem.','Can you confirm when this will be fixed?','Great, thank you for the quick help.'];
function pick(a){return a[Math.floor(Math.random()*a.length)];}
function newTicketEvent(){
 var n=pick(NEWS),c=pick(NEWC),g=categorize(n[0]+' '+n[1]);
 var t=createTicket({customer:c,subject:n[0],cat:g.cat,pri:g.pri,status:'open',thread:[{who:'customer',name:c,text:n[1],t:Date.now()}]});
 pushFeed('New ticket #'+t.id+' from '+c+': '+n[0],t.id,g.pri==='high'?'r':'g');
 if(S.view!=='chat')toast('New ticket #'+t.id+' from '+c);
}
function replyEvent(){
 var c=tickets.filter(function(t){return t.status==='pending'&&t.assignee;});if(!c.length)return newTicketEvent();
 var t=pick(c),msg=pick(REPL);
 t.thread.push({who:'customer',name:t.customer,text:msg,t:Date.now()});t.status='assigned';log(t,'Customer replied');
 pushFeed(t.customer+' replied on #'+t.id,t.id,'b');
}
function rateEvent(){
 var c=tickets.filter(function(t){return t.status==='resolved'&&!t.rating;});if(!c.length)return newTicketEvent();
 var t=pick(c);t.rating=pick([5,5,4,4,3]);log(t,'Customer rated support '+t.rating+' of 5');
 pushFeed(t.customer+' rated #'+t.id+' '+t.rating+' of 5',t.id,'g');
}
function ackEvents(){
 var ch=false;
 tickets.forEach(function(t){
  if(t.customer===ME.customer&&t.created>BOOT&&!t.ack&&Date.now()-t.created>18000&&t.status!=='resolved'){
   t.ack=true;var ag=pick(AGENTS);t.assignee=ag;if(t.status==='open'||t.status==='escalated')t.status='assigned';
   t.thread.push({who:'agent',name:'Hippoca Support',text:'Hi '+t.customer.split(' ')[0]+', we have received your ticket and routed it to '+ag+'. You can expect a reply within '+SLA_H[t.priority]+' hours.',t:Date.now()});
   log(t,'Routed to '+ag);pushFeed('Ticket #'+t.id+' was assigned to '+ag+'.',t.id,'b');ch=true;
   if(S.view!=='chat')toast('Ticket #'+t.id+' was assigned to '+ag);
  }
 });
 return ch;
}
function hasInput(){return [].some.call(document.querySelectorAll('#app textarea,#app input:not([type=file]):not([type=search]):not([type=checkbox])'),function(el){return el.value;});}
function softRefresh(){
 var v=S.view;renderChrome();
 if(S.modal||v==='chat'||v==='newticket'||S.kbOpen)return;
 if(v==='inbox'||v==='overdue'){
  var q=$('#qlist');var focus=document.activeElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
  if(hasInput()||focus){if(q)q.innerHTML=queueHtml(qList(v==='overdue'));return;}
 }
 if(hasInput())return;
 var r=$('#reply');if(r)S.draft=r.value;
 render();
}
function liveEvent(){
 if(!LIVE_EVENTS||document.hidden||S.modal)return;
 if(S.role!=='customer'){var r=Math.random();if(r<.6)newTicketEvent();else if(r<.85)replyEvent();else rateEvent();save();softRefresh();}
}
function schedule(){setTimeout(function(){liveEvent();schedule();},16000+Math.random()*16000);}
var tickN=0;
function tick(){
 tickN++;
 [].forEach.call(document.querySelectorAll('.liveDue'),function(el){el.innerHTML=dueText(+el.dataset.due);});
 [].forEach.call(document.querySelectorAll('.liveAgo'),function(el){el.textContent=ago(+el.dataset.ts);});
 var ck=$('#clock');if(ck)ck.textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit',second:'2-digit'});
 var up=$('#upd');if(up){var sc=Math.round((Date.now()-(S.lastUpdate||Date.now()))/1000);up.textContent=sc<5?'Updated just now':'Updated '+sc+'s ago';}
}
setInterval(function(){
 tick();
 if(tickN%5===0&&S.role==='customer'&&LIVE_EVENTS&&ackEvents()){save();softRefresh();}
 if(tickN%15===0)renderChrome();
 if(tickN%45===0&&!document.hidden){var tb=$('#tlbox');if(tb)tb.innerHTML=timeline();}
},1000);
schedule();

/* ---------- role picker ---------- */
var ROLES=[
 {id:'customer',t:'Customer',d:'Chat with the assistant, search help articles and follow your tickets.',tags:['Help chat','My tickets']},
 {id:'agent',t:'Support agent',d:'Work the inbox, reply with suggested drafts and resolve tickets.',tags:['Inbox','Templates']},
 {id:'manager',t:'Support manager',d:'Watch SLAs, overdue tickets and team performance in one place.',tags:['Analytics','Rules']},
 {id:'admin',t:'Administrator',d:'Manage articles, templates, handoff rules and your team.',tags:['Team','Rules']}
];
function roleModal(){
 var sel='customer';try{sel=localStorage.getItem('hippoca.role')||'customer';}catch(e){}
 if(!NAV[sel])sel='customer';
 S.modal=true;
 var ov=document.createElement('div');ov.className='rm';
 ov.innerHTML='<div class="rm-blob b1"></div><div class="rm-blob b2"></div><div class="rm-card" role="dialog" aria-modal="true" aria-labelledby="rmT"><img class="rm-logo" src="logo.png" alt="Hippoca" height="40"><h2 id="rmT">Welcome to Hippoca</h2><p class="rm-sub">Choose how you want to use the workspace. You can switch at any time from the account menu.</p><div class="rm-grid" role="radiogroup" aria-label="Choose your role">'+
  ROLES.map(function(r,i){return '<button type="button" class="rm-role" role="radio" data-r="'+r.id+'" style="animation-delay:'+(120+i*70)+'ms"><span class="rm-ck" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg></span>'+HUI.avatarImg(ME[r.id],56)+'<b>'+r.t+'</b><em>'+esc(ME[r.id])+'</em><p>'+r.d+'</p><span class="rm-tags">'+r.tags.map(function(x){return '<i>'+x+'</i>';}).join('')+'</span></button>';}).join('')+
  '</div><div class="rm-foot"><span class="hint">Your choice is remembered on this device.</span><button type="button" class="btn rm-go"></button></div></div>';
 document.body.appendChild(ov);
 var btns=[].slice.call(ov.querySelectorAll('.rm-role')),go=ov.querySelector('.rm-go');
 function mark(){btns.forEach(function(b){var on=b.dataset.r===sel;b.classList.toggle('on',on);b.setAttribute('aria-checked',on);b.tabIndex=on?0:-1;});go.innerHTML='Continue as '+ROLES.filter(function(r){return r.id===sel;})[0].t+' &rarr;';}
 function done(){ov.classList.add('out');S.modal=false;setTimeout(function(){ov.remove();},260);switchRole(sel);toast('Signed in as '+ME[sel]+', '+ROLE_NAME[sel]);}
 ov.addEventListener('click',function(e){var b=e.target.closest('.rm-role');if(b){sel=b.dataset.r;mark();return;}if(e.target.closest('.rm-go'))done();});
 ov.addEventListener('keydown',function(e){
  var i=btns.map(function(b){return b.dataset.r;}).indexOf(sel);
  if(e.key==='ArrowRight'||e.key==='ArrowDown'){e.preventDefault();sel=btns[(i+1)%btns.length].dataset.r;mark();btns[(i+1)%btns.length].focus();}
  else if(e.key==='ArrowLeft'||e.key==='ArrowUp'){e.preventDefault();sel=btns[(i+btns.length-1)%btns.length].dataset.r;mark();btns[(i+btns.length-1)%btns.length].focus();}
  else if(e.key==='Enter'&&e.target.tagName!=='BUTTON'){done();}
  else if(e.key==='Escape'){done();}
  else if(e.key==='Tab'){var f=[btns.filter(function(b){return b.tabIndex===0;})[0],go];var k=f.indexOf(document.activeElement);e.preventDefault();f[(k+(e.shiftKey?-1:1)+f.length)%f.length].focus();}
 });
 mark();setTimeout(function(){var on=btns.filter(function(b){return b.dataset.r===sel;})[0];if(on)on.focus();},60);
}
HUI.spotlight();
var qr=(location.search.match(/[?&]role=(\w+)/)||[])[1];
if(qr&&NAV[qr]){S.role=qr;seedFeed();render();}
else{seedFeed();render();roleModal();}
})();
