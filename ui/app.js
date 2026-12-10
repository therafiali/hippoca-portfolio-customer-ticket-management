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
function who(n){var h=0;for(var i=0;i<n.length;i++)h+=n.charCodeAt(i);var c=TONES[h%6].split('|');return '<span class="cust"><span class="av sm" style="background:'+c[0]+';color:'+c[1]+'">'+initials(n)+'</span>'+esc(n)+'</span>';}
function pl(n,w){return n+' '+w+(n===1?'':'s');}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function $(s,r){return (r||document).querySelector(s);}
function ago(t){var m=Math.round((Date.now()-t)/MIN);if(m<1)return 'just now';if(m<60)return m+'m ago';var h=Math.floor(m/60);if(h<24)return h+'h ago';return Math.floor(h/24)+'d ago';}
function dur(m){m=Math.abs(Math.round(m));var h=Math.floor(m/60);return h?h+'h '+(m%60)+'m':m+'m';}
function isOver(t){return t.status!=='resolved'&&t.due<Date.now();}
function sla(t){if(t.status==='resolved')return 'Met';var d=(t.due-Date.now())/MIN;return d<0?'<span class="overdue">Overdue '+dur(d)+'</span>':'Due in '+dur(d);}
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
 var t={id:nextId++,customer:ME.customer,subject:o.subject,category:o.cat,priority:o.pri,status:o.status,assignee:null,created:Date.now(),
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
function dueLabel(t){if(t.status==='resolved')return 'Resolved';var d=(t.due-Date.now())/MIN;return d<0?'<span class="overdue">Overdue '+dur(d)+'</span>':'<span class="soon'+(d<60?' hot':'')+'">Due in '+dur(d)+'</span>';}
function rec(t){var last=t.thread.filter(function(m){return m.who==='customer';}).slice(-1)[0];var kb=findKb(t.subject+' '+(last?last.text:''));return {kb:kb,conf:kb?84+t.id%12:52+t.id%14};}
function timeline(){
 var d=new Date(),nowIdx=(d.getHours()*60+d.getMinutes())/20,pct=nowIdx/72*100;
 var hdr='<div class="tlrow tlhead"><div></div><div class="tlc" style="height:26px">'+[['12 AM',0],['6 AM',25],['12 PM',50],['6 PM',75]].filter(function(x){return Math.abs(x[1]-pct)>8;}).map(function(x){return '<span class="lbl" style="left:'+x[1]+'%">'+x[0]+'</span>';}).join('')+'<span class="nowpill" style="left:'+pct.toFixed(1)+'%">'+d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+'</span></div></div>';
 var rows=CATS.map(function(c,ci){
  var mine=tickets.filter(function(t){return t.category===c;}),od=mine.filter(isOver).length,bars='';
  for(var i=0;i<72;i++){
   var x=i*4;
   if(i<nowIdx){var act=Math.max(.12,Math.sin((i/72)*Math.PI*1.15)),h=3+rnd(ci*131+i)*30*act*(ci%2?1:.8),hot=od&&i>nowIdx-7;bars+='<rect x="'+x+'" y="'+(38-h)+'" width="2.4" height="'+h+'" rx="1" fill="'+(hot?'#F3A33B':'#0B5558')+'" opacity="'+(hot?1:.82)+'"/>';}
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
 var first='<div class="wcard"><div class="row" style="justify-content:space-between"><span class="chip"><i class="dot"></i>'+esc(t.category)+'</span><span class="hint">'+ago(t.created)+'</span></div><h3 style="font-size:17px;margin:10px 0 4px">'+esc(t.subject)+'</h3><p class="hint" style="color:#43556B">'+esc(t.thread[0].text.slice(0,110))+'</p>'+
 '<div class="mini"><div><span>Confidence</span><b>'+r.conf+'%</b><div class="meter" style="width:60px;display:inline-block;margin-left:8px"><i style="width:'+r.conf+'%"></i></div></div><div><span>Suggested</span><b>'+(r.kb?'Reply from article':'Needs a person')+'</b></div></div>'+
 '<div class="row" style="margin-top:12px"><button class="btn sm" data-take="'+t.id+'">Assign to me</button><button class="btn alt sm" data-sel="'+t.id+'" data-toinbox="1">Open ticket</button></div></div>';
 var rest=w.slice(1,4).map(function(x){return '<button class="wrow" data-sel="'+x.id+'" data-toinbox="1"><span class="bot" aria-hidden="true">&#10022;</span><span><b>'+esc(x.subject)+'</b><br><span class="hint">'+esc(x.category)+', '+ago(x.created)+'</span></span></button>';}).join('');
 return first+rest;
}
function vol(){
 var d=[['Mon',96,58,18],['Tue',124,68,22],['Wed',101,52,15],['Thu',118,70,22],['Fri',140,74,26],['Sat',90,48,14]];
 var td=tickets.filter(function(t){return Date.now()-t.created<24*HR;}).length;
 d.push(['Today',88+td,60+td,22]);
 var mx=Math.max.apply(null,d.map(function(r){return r[1]+r[2]+r[3];}));
 return '<div class="vol">'+d.map(function(r){var tot=r[1]+r[2]+r[3];return '<div class="vr'+(r[0]==='Today'?' today':'')+'"><span>'+r[0]+'</span><div class="vb" style="width:'+(tot/mx*100)+'%"><i style="flex:'+r[1]+';background:#0B5558"></i><i style="flex:'+r[2]+';background:#8ED442"></i><i style="flex:'+r[3]+';background:#D7E0DC"></i></div><b>'+tot+'</b></div>';}).join('')+'</div>';
}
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
 var k=function(l,n,u,f,cls){var cu=/^\d+(\.\d)?$/.test(String(n))?' data-countup="'+n+'"'+(String(n).indexOf('.')>-1?' data-decimals="1"':''):'';return '<div class="ks"><div class="l">'+l+'</div><div class="n"><span'+cu+'>'+n+'</span><small>'+u+'</small></div><div class="f '+(cls||'')+'">'+f+'</div></div>';};
 return '<div class="kstrip">'+k('Active tickets',act,'',od?'<i class="d r"></i>'+od+' overdue':'All within SLA')+k('AI resolution rate','82','%','Last 7 days')+k('Avg first response',frt.length?dur(avg(frt)):'None','','Target 2h for high priority')+k('Satisfaction',rt.length?(avg(rt)).toFixed(1):'4.7','<span> / 5</span>',rt.length?rt.length+' ratings':'Last 30 days')+'</div>';
}
function recent(){
 var list=tickets.filter(function(t){return t.customer===ME.customer;}).slice(0,5);
 var rows=list.map(function(t){return '<tr class="pick" data-mysel="'+t.id+'" tabindex="0"><td>#'+t.id+'</td><td>'+esc(t.subject)+'</td><td>'+badge(t.status)+'</td><td>'+ago(t.updated)+'</td></tr>';}).join('');
 return '<div class="card flush"><div class="cardhead"><h2>Your tickets</h2><button class="btn alt sm" data-go="mytickets">View all</button></div><div style="overflow-x:auto"><table><thead><tr><th>#</th><th>Subject</th><th>Status</th><th>Updated</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>';
}
function articlesCard(){
 return '<div class="card"><h2>Popular help articles</h2><div style="display:grid;gap:4px;margin-top:12px">'+KB.slice(0,5).map(function(a){return '<button class="wrow" data-kbopen="'+a.id+'" style="border-bottom:1px solid #EDF1EF"><span><b>'+esc(a.title)+'</b><br><span class="hint">'+esc(a.cat)+'</span></span></button>';}).join('')+'</div></div>';
}
function vOverview(){
 var first=ME[S.role].split(' ')[0],dt=new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
 if(S.role==='customer')return '<div class="head"><div><h1>Good morning, '+esc(first)+'</h1><p class="sub">Here is the status of your support requests.</p></div><button class="btn" data-go="chat">Ask the assistant</button></div><div class="tiles">'+tiles()+'</div><div class="split" style="margin-top:20px">'+recent()+articlesCard()+'</div>';
 return '<div class="head"><div><h1>Today <span class="date">'+dt+'</span></h1><p class="sub">Good morning, '+esc(first)+'. '+tickets.filter(function(t){return t.status==='escalated'||(t.status==='open'&&!t.assignee);}).length+' conversations are waiting for a person.</p></div><div class="row">'+HUI.avatars(TEAM.filter(function(m){return m.r!=='Administrator'||m.n===ME[S.role];}).map(function(m){return m.n;}),4)+'<span class="hint">on shift</span><button class="btn" data-go="inbox" style="margin-left:10px">Open inbox</button></div></div>'+kpiStrip()+
 '<div class="dash"><div class="dleft"><div class="card flush"><div class="cardhead stack"><div><h2>Tickets today</h2><p class="hint">Activity by category in 20 minute bins. Amber marks tickets past their SLA target.</p></div><div class="legend"><span><i style="background:#0B5558"></i>Handled</span><span><i style="background:#F3A33B"></i>Overdue</span><span><i class="ring"></i>Waiting on you</span></div></div><div class="tl">'+timeline()+'</div></div>'+
 '<div class="split2"><div class="card"><div class="cardhead plain"><div><h2>Conversation volume</h2><p class="hint">Daily conversations by resolution.</p></div></div>'+vol()+'<div class="legend" style="margin-top:12px"><span><i style="background:#0B5558"></i>AI resolved 684</span><span><i style="background:#8ED442"></i>Human resolved 424</span><span><i style="background:#D7E0DC"></i>Unresolved 140</span></div></div><div class="card"><div class="cardhead plain"><h2>Quick actions</h2></div><div class="tiles two">'+tiles()+'</div></div></div></div>'+
 '<aside class="dright"><div class="card flush"><div class="cardhead"><div><h2>Waiting on you <span class="count">'+tickets.filter(function(t){return t.status==='escalated'||(t.status==='open'&&!t.assignee);}).length+'</span></h2><p class="hint">Conversations that need a decision</p></div><button class="link" data-go="inbox">View all</button></div><div class="wbody">'+waiting()+'</div></div>'+
 '<div class="card rule"><div class="row" style="justify-content:space-between"><span class="chip"><i class="dot"></i>Rule suggestion</span><span class="hint">Draft ready</span></div><h3 style="font-size:17px;margin:10px 0 4px">Let the assistant answer billing questions above 90% confidence</h3><p class="hint" style="color:#43556B">Agents approved 41 of 44 assistant drafts for billing last month.</p><div class="mini"><div><span>Handoffs</span><b>30% fewer</b></div><div><span>Review time</span><b>12 h less</b></div><div><span>Wrong calls</span><b class="amber">3 of 44</b></div></div><div class="row" style="margin-top:12px"><button class="btn sm" data-go="rules">Open draft</button><button class="btn alt sm" data-act="dismissrule">Dismiss</button></div></div></aside></div>'+'';
}

function chatHtml(){
 if(S.chatLoading)return '<div class="empty">Loading your conversation&hellip;</div>';
 if(!S.chat.length)return '<div class="empty">Ask a question to get an answer from the knowledge base.</div>';
 var m=S.chat.map(function(c){
  if(c.who==='me')return '<div class="m me"><div class="who">You</div>'+esc(c.text)+'</div>';
  var art=kbByTitle(c.source);
  var src=art?'<div class="src">Source article: <button class="link" data-kbopen="'+art.id+'">'+esc(art.title)+'</button></div>':'';
  return '<div class="mrow"><span class="bot" aria-hidden="true">&#10022;</span><div class="m"><div class="who">Hippoca assistant</div>'+esc(c.text)+src+'</div></div>';
 }).join('');
 if(S.chatPending)m+='<div class="mrow" id="typing"><span class="bot" aria-hidden="true">&#10022;</span><div class="m"><div class="who">Hippoca assistant</div><span class="typing" aria-label="Assistant is thinking"><i></i><i></i><i></i></span></div></div>';
 return m;
}
function vChat(){
 var last=S.chat[S.chat.length-1],ask=last&&last.who==='ai'&&!S.chatPending;
 var err=S.chatErr?'<p class="err" style="margin-top:8px">'+esc(S.chatErr)+'</p>':'';
 return '<div class="head"><div><h1>Help chat</h1><p class="sub">Ask a question. The assistant answers from our articles and shows which one it used.</p></div></div>'+
 '<div class="split"><div class="card chat"><div class="msgs" id="msgs">'+chatHtml()+'</div>'+
 (ask?'<div class="row" style="margin-bottom:8px"><button class="btn alt sm" data-act="solved">That solved it</button><button class="btn sm" data-act="escalate">I still need help</button></div>':'')+
 (S.chatRetry&&!S.chatPending?'<div class="row" style="margin-bottom:8px"><button class="btn sm" data-act="retry">Retry last message</button><span class="hint">Your last question did not get an answer.</span></div>':'')+
 '<div class="compose"><input type="text" id="chatIn" placeholder="Ask a question" aria-label="Your question"'+(S.chatPending?' disabled':'')+'><button class="btn" data-act="send"'+(S.chatPending?' disabled':'')+'>Send</button></div>'+err+
 '<p class="callout" style="margin-top:10px">Answers are generated by the assistant from the knowledge base articles above. Check the source article before acting on a reply.</p></div>'+
 '<div class="card"><h2>Popular articles</h2><div style="display:grid;gap:8px;margin-top:10px">'+KB.slice(0,5).map(function(a){return '<button class="link" style="text-align:left" data-kbopen="'+a.id+'">'+esc(a.title)+'</button>';}).join('')+'</div></div></div>';
}

function kbResults(q){
 var list=KB;q=(q||'').toLowerCase().trim();
 if(q)list=KB.filter(function(a){return (a.title+' '+a.tags+' '+a.body).toLowerCase().indexOf(q)>-1;});
 if(!list.length)return '<div class="empty">No articles match "'+esc(q)+'". Try a shorter search, or submit a ticket.</div>';
 return list.map(function(a){return '<div class="card"><h3>'+esc(a.title)+'</h3><p class="hint">'+esc(a.cat)+'</p><p style="margin-top:8px">'+esc(a.body)+'</p></div>';}).join('');
}
function vKb(){
 var open=S.kbOpen?KB.filter(function(a){return a.id===S.kbOpen;})[0]:null;var q0=open?open.title:S.kbQ;
 return '<div class="head"><div><h1>Knowledge base</h1><p class="sub">Search articles and FAQs.</p></div></div>'+
 '<div class="field"><label for="kbq">Search articles</label><input type="search" id="kbq" placeholder="Try refund, password or export" value="'+esc(q0)+'"></div>'+
 '<div class="grid g2" id="kbres">'+kbResults(q0)+'</div>';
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
 var thr=t.thread.map(function(m){return '<div class="m'+(m.who==='note'?' note':m.who==='customer'?'':' agent')+'"><div class="who">'+(m.who==='note'?'Internal note by ':'')+esc(m.name)+' <span style="font-weight:400">'+ago(m.t)+'</span></div>'+esc(m.text)+'</div>';}).join('');
 var opt=function(arr,cur){return arr.map(function(x){return '<option'+(x===cur?' selected':'')+'>'+x+'</option>';}).join('');};
 var why=isOver(t)?'Past its '+SLA_H[t.priority]+' hour SLA target':t.status==='escalated'?'Escalated from chat':'Priority '+t.priority+', SLA '+SLA_H[t.priority]+' hours';
 var others=tickets.filter(function(x){return x.customer===t.customer&&x.id!==t.id;}).length;
 var pills='<div class="pills">'+(r.kb?'<span class="pill ok"><span aria-hidden="true">&#10022;</span> Agent recommends replying from an article, '+r.conf+'% sure</span>':'<span class="pill warn">Agent unsure, '+r.conf+'% confident</span>')+'<span class="pill">Why you: '+why+'</span></div>';
 var chain=res?'<span><i>1</i>Keep record</span><em>&rsaquo;</em><span><i>2</i>Customer can rate</span><em>&rsaquo;</em><span><i>3</i>Customer can reopen</span>':'<span><i>1</i>Send reply above</span><em>&rsaquo;</em><span><i>2</i>Set status to pending</span><em>&rsaquo;</em><span><i>3</i>Notify '+esc(t.customer.split(' ')[0])+'</span>';
 return '<div class="dhead card"><button class="btn alt sm backlist" data-act="backlist" style="margin-bottom:12px">Back to list</button><div class="row" style="justify-content:space-between"><span class="chip"><i class="dot"></i>'+esc(t.category)+'</span><span class="row">'+pbadge(t.priority)+badge(t.status)+'</span></div><h2 style="font-size:24px;margin:10px 0 4px;letter-spacing:-.02em">'+esc(t.subject)+'</h2><p class="hint" style="color:#43556B">'+esc(t.customer)+' opened this ticket '+ago(t.created)+'. SLA: '+sla(t)+'</p>'+pills+
 '<div class="meta"><div><span>Customer</span><b>'+esc(t.customer)+'</b></div><div><span>Other tickets</span><b>'+others+'</b></div><div><span>Due</span><b>'+new Date(t.due).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+'</b></div><div><span>Ticket</span><b>#'+t.id+'</b></div></div></div>'+
 '<div class="card"><h3>Conversation</h3><div class="msgs" style="margin-top:10px">'+thr+'</div></div>'+
 '<div class="card"><div class="row" style="justify-content:space-between"><h3>Reply '+esc(t.customer.split(' ')[0])+' will get</h3><span class="hint">'+(S.suggest?'Drafted from the knowledge base, click to edit':'Write a reply or use a template')+'</span></div>'+
 '<textarea id="reply" style="margin-top:10px">'+esc(S.draft)+'</textarea>'+
 (S.suggest?'<p class="hint" style="margin-top:6px">Source article: <button class="link" data-kbopen="'+S.suggest.id+'">'+esc(S.suggest.title)+'</button>. Review before sending.</p>':'')+
 '<div class="row" style="margin-top:12px"><select id="tpl" style="width:auto;min-width:190px"><option value="">Insert template</option>'+TEMPLATES.map(function(x){return '<option value="'+x.id+'">'+esc(x.name)+'</option>';}).join('')+'</select><label class="row hint"><input type="checkbox" id="isnote"> Internal note only</label></div></div>'+
 '<div class="card"><h3>'+(res?'This ticket is resolved':'When you send')+'</h3><div class="chain">'+chain+'</div><div class="row" style="margin-top:14px"><button class="btn" data-act="sendreply">'+(res?'Send follow up':'Send reply')+'</button><button class="btn alt" data-act="aisuggest">Redraft</button>'+(!res?'<button class="btn alt" data-act="resolve">Resolve ticket</button>':'')+'</div></div>'+
 '<div class="card"><h3>Ticket controls</h3><div class="grid g3c" style="margin-top:12px"><div class="field"><label for="dst">Status</label><select id="dst" data-chg="status">'+opt(STATUSES,t.status)+'</select></div><div class="field"><label for="dpr">Priority</label><select id="dpr" data-chg="priority">'+opt(PRIS,t.priority)+'</select></div><div class="field"><label for="das">Assignee</label><select id="das" data-chg="assignee"><option value="">Unassigned</option>'+AGENTS.map(function(a){return '<option'+(a===t.assignee?' selected':'')+'>'+a+'</option>';}).join('')+'</select></div></div><button class="btn alt sm" data-act="assignme">Assign to me ('+esc(me)+')</button>'+(t.attachments.length?'<p class="hint" style="margin-top:10px">Attachments: '+t.attachments.map(esc).join(', ')+'</p>':'')+(t.rating?'<p class="hint" style="margin-top:10px">Customer satisfaction: '+t.rating+' of 5</p>':'')+
 '<h3 style="margin-top:16px">History</h3><div class="hist">'+t.history.map(function(h){return '<div>'+ago(h.t)+': '+esc(h.text)+'</div>';}).reverse().join('')+'</div></div>';
}

function vMy(){
 var mine=tickets.filter(function(t){return t.customer===ME.customer;});
 var rows=mine.map(function(t){return '<tr class="pick'+(S.myTicket===t.id?' sel':'')+'" data-mysel="'+t.id+'" tabindex="0"><td>#'+t.id+'</td><td>'+esc(t.subject)+'</td><td>'+badge(t.status)+'</td><td>'+ago(t.updated)+'</td></tr>';}).join('');
 var t=S.myTicket&&tk(S.myTicket),d='';
 if(t){
  var vis=t.thread.filter(function(m){return m.who!=='note';}).map(function(m){return '<div class="m'+(m.who==='customer'?' me':'')+'"><div class="who">'+(m.who==='customer'?'You':esc(m.name))+' '+ago(m.t)+'</div>'+esc(m.text)+'</div>';}).join('');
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
 return '<div class="head"><div><h1>Analytics</h1><p class="sub">Ticket volume, response time, resolution time and satisfaction. Figures update as tickets are created and resolved.</p></div></div>'+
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

function render(){
 var allowed=NAV[S.role];if(allowed.indexOf(S.view)<0)S.view=allowed[0];
 $('#nav').innerHTML=allowed.map(function(v){
  var badgeN=v==='inbox'?tickets.filter(function(t){return t.status==='escalated'||(t.status==='open'&&!t.assignee);}).length:v==='overdue'?tickets.filter(isOver).length:'';
  return '<button data-go="'+v+'"'+(S.view===v?' aria-current="page"':'')+'><span class="ni">'+ico(v)+HEADS[v]+'</span>'+(badgeN?'<span class="nb">'+badgeN+'</span>':'')+'</button>';}).join('');
 $('#meName').textContent=ME[S.role];$('#meAv').textContent=initials(ME[S.role]);
 $('#bellN').textContent=tickets.filter(isOver).length||'';
 var od=tickets.filter(isOver).length,pm=$('#promo');
 if(S.role==='customer'&&S.view!=='chat')pm.innerHTML='<b>Need an answer fast?</b><p>Ask the assistant. It searches our help articles and shows its source.</p><button class="btn sm" data-go="chat">Ask the assistant</button>';
 else if(S.role!=='customer'&&S.view!=='overdue'&&od)pm.innerHTML='<b>'+pl(od,'ticket')+' past SLA</b><p>Review overdue tickets before they affect satisfaction.</p><button class="btn sm" data-go="overdue">Review now</button>';
 else pm.innerHTML='';
 pm.hidden=!pm.innerHTML;
 $('#topAv').textContent=initials(ME[S.role]);
 $('#bell').setAttribute('data-tip',od?pl(od,'ticket')+' past SLA':'No overdue tickets');
 $('#side').classList.remove('open');
 $('#roleSelect').value=S.role;
 var v=S.view,h={overview:vOverview,chat:vChat,kb:vKb,newticket:vNew,mytickets:vMy,inbox:function(){return vInbox(false);},overdue:function(){return vInbox(true);},analytics:vAnalytics,templates:vTemplates,team:vTeam,rules:vRules}[v]();
 var keep=$('#msgs')?0:0;
 $('#app').innerHTML='<nav class="crumbs" aria-label="Breadcrumb"><span>Hippoca</span><i>/</i><span>'+ROLE_NAME[S.role]+'</span><i>/</i><b>'+HEADS[v]+'</b></nav>'+h;
 save();
 if(S.animate){HUI.scan($('#app'));S.animate=false;}
 var m=$('#msgs');if(m&&v==='chat')m.scrollTop=m.scrollHeight;
 document.title='Hippoca | '+HEADS[v];
}

/* ---------- actions ---------- */
function go(v){S.view=v;S.kbOpen=null;S.kbQ='';S.showDetail=false;S.qs='';if(v!=='inbox'&&v!=='overdue'){S.sel=null;S.draft='';S.suggest=null;}if(v==='chat')loadHistory();S.animate=true;$('#app').innerHTML=HUI.skeleton();clearTimeout(go.t);go.t=setTimeout(render,170);window.scrollTo(0,0);}
function switchRole(r){S.role=r;S.view='overview';S.sel=null;S.myTicket=null;S.showDetail=false;S.animate=true;render();}
var lastXY={x:innerWidth/2,y:innerHeight/2};
function closeMenu(){var m=$('#acctMenu');if(m){m.hidden=true;$('#acct').setAttribute('aria-expanded','false');}}
function acctHtml(){
 return '<div class="mp-head"><span class="av">'+initials(ME[S.role])+'</span><div><b>'+esc(ME[S.role])+'</b><div class="hint">'+ROLE_NAME[S.role]+'</div></div></div>'+
 '<button role="menuitem" data-act="palette">Command menu <kbd>&#8984; K</kbd></button><div class="mp-label">Switch view</div>'+
 ['customer','agent','manager','admin'].filter(function(r){return r!==S.role;}).map(function(r){return '<button role="menuitem" data-role="'+r+'">'+ROLE_NAME[r]+' ('+ME[r]+')</button>';}).join('')+
 '<div class="mp-sep"></div><a role="menuitem" href="index.html">Back to website</a><button role="menuitem" data-act="resetdata">Reset workspace data</button>';
}
var pal=HUI.palette(function(){
 var it=[],lab={customer:'Customer',agent:'Support agent',manager:'Support manager',admin:'Administrator'};
 NAV[S.role].forEach(function(v){it.push({group:'Go to',label:HEADS[v],hint:'Page',run:function(){go(v);}});});
 var tl=S.role==='customer'?tickets.filter(function(t){return t.customer===ME.customer;}):tickets;
 tl.forEach(function(t){it.push({group:'Tickets',label:'#'+t.id+' '+t.subject,hint:t.customer+', '+t.status,run:function(){S.animate=true;if(S.role==='customer'){S.view='mytickets';S.myTicket=t.id;}else{S.view='inbox';S.filter='all';S.qs='';S.sel=t.id;S.showDetail=innerWidth<1024;prefill(t);}render();window.scrollTo(0,0);}});});
 KB.forEach(function(a){it.push({group:'Articles',label:a.title,hint:a.cat,run:function(){S.kbOpen=a.id;S.view='kb';S.animate=true;render();window.scrollTo(0,0);}});});
 ['customer','agent','manager','admin'].forEach(function(r){if(r!==S.role)it.push({group:'Switch view',label:'Switch to '+lab[r],hint:ME[r],run:function(){switchRole(r);}});});
 return it;
});
document.addEventListener('click',function(e){
 lastXY={x:e.clientX,y:e.clientY};
 if(toast.undo&&e.target.closest('#toast .undo')){var u=toast.undo;toast.undo=null;$('#toast').className='';u();return;}
 if(e.target.closest('#acct')){var m=$('#acctMenu');m.innerHTML=acctHtml();m.hidden=!m.hidden;$('#acct').setAttribute('aria-expanded',String(!m.hidden));return;}
 if(!e.target.closest('#acctMenu'))closeMenu();
 if(e.target.closest('.search kbd')){pal.open();return;}
 var rl=e.target.closest('[data-role]');if(rl){closeMenu();switchRole(rl.dataset.role);return;}
 if(e.target.closest('#menuBtn')){$('#side').classList.toggle('open');return;}
 if(e.target.closest('#bell')){go(S.role==='customer'?'mytickets':'overdue');return;}
 var el=e.target.closest('[data-go],[data-act],[data-filter],[data-sel],[data-mysel],[data-kbopen],[data-rate],[data-take]');if(!el)return;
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
 if(e.key==='Escape')closeMenu();
 if(e.key==='Enter'){
  if(e.target.id==='chatIn'){act('send');}
  else if(e.target.id==='mycr'){act('mysend');}
  else if(e.target.matches&&e.target.matches('tr.pick')){e.target.click();}
 }
});
document.addEventListener('input',function(e){
 if(e.target.id==='kbq'){$('#kbres').innerHTML=kbResults(e.target.value);}
 if(e.target.id==='qsearch'){S.qs=e.target.value;$('#qlist').innerHTML=queueHtml(qList(S.view==='overdue'));}
});
document.addEventListener('change',function(e){
 var el=e.target;
 if(el.id==='roleSelect'){switchRole(el.value);return;}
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
HUI.spotlight();
render();
})();
