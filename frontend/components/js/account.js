/* Account page: create an account, log in, see and delete my posts. Session helpers live in common.js. */
(function(){
 const msg=$("#acctMsg");
 // ?next=market.html sends people back to the page that asked them to log in
 const nextRaw=new URLSearchParams(location.search).get("next"),NEXT=/^[a-z]+\.html$/.test(nextRaw||"")?nextRaw:null;

 function showTab(which){const reg=which!=="log";$("#regform").hidden=!reg;$("#logform").hidden=reg;
  $("#tabReg").classList.toggle("pri",reg);$("#tabLog").classList.toggle("pri",!reg);
  $("#tabReg").setAttribute("aria-selected",String(reg));$("#tabLog").setAttribute("aria-selected",String(!reg));
  $("#acctTitle").textContent=reg?"Create your account":"Welcome back";msg.textContent=""}
 $("#tabReg").onclick=()=>showTab("reg");$("#tabLog").onclick=()=>showTab("log");
 if(location.hash==="#login")showTab("log");

 function view(u){$("#acctOut").hidden=!!u;$("#acctIn").hidden=!u;
  $("#acctTitle").textContent=u?"My account":(location.hash==="#login"?"Welcome back":"Create your account");
  if(u){$("#hello").textContent="Hello, "+u.name;loadMine()}else $("#myposts").replaceChildren()}
 document.addEventListener("fcuser",e=>view(e.detail));
 whoami.then(()=>view(USER));

 async function send(e,path,body,busy){e.preventDefault();const f=e.target,btn=f.querySelector("button[type=submit]");
  btn.disabled=true;msg.textContent=busy;
  try{const r=await jreq(path,body);
   if(r.ok){f.reset();msg.textContent="";setUser(r.j.user);if(NEXT){location.href=NEXT;return}window.scrollTo(0,0)}
   else msg.textContent=r.j.error?(r.status>=500?r.j.error+" (error "+r.status+")":r.j.error):
    (r.status===404||r.status===405)?"This link is not running the FarmConnect server, so accounts cannot work here (error "+r.status+").":
    "The account service did not answer (error "+r.status+"). The server may be asleep. Wait a minute and try again."}
  catch(err){msg.textContent="No connection. Please check your internet and try again."}
  btn.disabled=false}
 $("#regform").addEventListener("submit",e=>{const f=e.target;
  if(f.elements.password.value!==f.elements.password2.value){e.preventDefault();msg.textContent="The two passwords are not the same.";return}
  send(e,"/api/register",{name:f.elements.name.value,login:f.elements.login.value,password:f.elements.password.value},"Creating your account...")});
 $("#logform").addEventListener("submit",e=>{const f=e.target;
  send(e,"/api/login",{login:f.elements.login.value,password:f.elements.password.value},"Logging in...")});
 $("#logout").onclick=async()=>{try{await jreq("/api/logout",{})}catch(e){}setUser(null);showTab("reg");window.scrollTo(0,0)};

 const GROUPS=[["listings","Product","shopping-cart"],["lands","Land","land-plot"],["trips","Transport","truck"]];
 async function loadMine(){
  try{const r=await jreq("/api/my");if(!r.ok)return;const box=$("#myposts");box.replaceChildren();let n=0;$("#productTotal").textContent=(r.j.listings||[]).length;$("#landTotal").textContent=(r.j.lands||[]).length;$("#transportTotal").textContent=(r.j.trips||[]).length;
   GROUPS.forEach(([key,label,icon])=>{(r.j[key]||[]).forEach(p=>{n++;
    const c=el("div","card dashboard-post"),b=el("div");
    const title=key==="trips"?(p.route||""):(p.title||"");
    const m=key==="listings"?(p.price+" \u00b7 "+p.village):key==="lands"?(p.price+" "+p.cur+" \u00b7 "+p.place):((p.kind==="offer"?"Vehicle offered":"Transport needed")+" \u00b7 "+p.when);
    const d=el("button");d.type="button";d.append(ic("trash-2"),document.createTextNode(" Delete"));
    d.onclick=async()=>{if(!confirm("Delete this post?"))return;const x=await jreq("/api/mine/delete",{table:key,id:p.id});if(x.ok)loadMine()};
    b.append(tagIc(icon,label),el("h3","",title),el("p","note",m),d);c.append(b);box.append(c)})});
   if(!n)box.append(el("p","note","You have not posted anything yet."))}catch(e){}}
})();
