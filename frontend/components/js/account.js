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
  if(u){const first=(u.name||"").trim().split(/\s+/)[0]||"there";$("#hello").textContent="Hello, "+first;
   $("#dashAvatar").textContent=(u.name||"?").trim().charAt(0).toUpperCase()||"?";
   $("#dashLogin").textContent=[u.name,u.login||u.phone].filter(Boolean).join(" \u00b7 ");
   document.title="My account \u2013 FarmConnect Zambia";filter="all";loadMine()}else $("#myposts").replaceChildren()}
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

 const GROUPS=[["listings","Product","shopping-cart","Products","market.html#lform"],["lands","Land","land-plot","Land","land.html"],["trips","Transport","truck","Transport","transport.html"]];
 let mine={listings:[],lands:[],trips:[]},filter="all";
 const fmtDate=ts=>{const d=new Date(Number(ts));return isFinite(d)&&Number(ts)>1e11?d.toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}):""};

 function filterTabs(){const f=$("#postFilters");f.replaceChildren();
  const total=GROUPS.reduce((n,g)=>n+mine[g[0]].length,0);
  [["all","All",total]].concat(GROUPS.map(g=>[g[0],g[3],mine[g[0]].length])).forEach(([k,label,n])=>{
   const b=el("button",k===filter?"on":"",label+" ("+n+")");b.type="button";b.setAttribute("role","tab");b.setAttribute("aria-selected",String(k===filter));
   b.onclick=()=>{filter=k;filterTabs();renderPosts()};f.append(b)});
  document.querySelectorAll("#dashboardStats [data-filter]").forEach(b=>{b.classList.toggle("active",b.dataset.filter===filter);b.onclick=()=>{filter=filter===b.dataset.filter?"all":b.dataset.filter;filterTabs();renderPosts()}})}

 function postCard(key,label,icon,p){
  const c=el("article","card pic dash-post");
  const isTrip=key==="trips",title=isTrip?(p.route||"Transport post"):(p.title||"Untitled post");
  if(p.img)c.append(pic(p.img,key==="lands"?"land":isTrip?(p.veh==="car"?"car":"trip"):p.cat,title));
  const b=el("div","b");
  const top=el("div","dash-post-top");top.append(tagIc(icon,label));const when=fmtDate(p.ts);if(when)top.append(el("span","note",when));
  b.append(top,el("h3","",title));
  if(key==="listings"){b.append(el("div","price",p.price||"Price on request"));b.append(metaRow([["map-pin",p.village||"Location not specified"]]))}
  else if(key==="lands"){b.append(el("div","price",(p.price||"")+" "+(p.cur||"")));b.append(metaRow([["map-pin",p.place||"Location not specified"]].concat(p.size?[[null,p.size]]:[])))}
  else b.append(metaRow([[isTrip?"truck":null,(p.kind==="offer"?"Vehicle offered":"Transport needed")],["calendar",p.when||""]]));
  const row=el("div","dash-post-actions");
  if(key==="listings"){const v=btn("btn","arrow-right","View in market","market.html?product="+encodeURIComponent(p.id));row.append(v)}
  const d=el("button","dash-delete");d.type="button";d.append(ic("trash-2"),document.createTextNode(" Delete"));d.setAttribute("aria-label","Delete "+title);
  d.onclick=async()=>{if(!confirm("Delete this post?"))return;d.disabled=true;const x=await jreq("/api/mine/delete",{table:key,id:p.id});if(x.ok)loadMine();else d.disabled=false};
  row.append(d);b.append(row);c.append(b);return c}

 function renderPosts(){const box=$("#myposts");box.replaceChildren();let n=0;
  GROUPS.forEach(([key,label,icon])=>{if(filter!=="all"&&filter!==key)return;mine[key].forEach(p=>{n++;box.append(postCard(key,label,icon,p))})});
  if(!n){const empty=el("div","dash-empty");const any=GROUPS.some(g=>mine[g[0]].length);
   empty.append(el("strong","",any?"No posts in this category":"You have not posted anything yet"),el("p","note",any?"Choose another tab to see your other posts.":"Your first post takes a minute and is free. Buyers will be able to find and contact you directly."));
   if(!any){const a=btn("btn p lg","shopping-cart","Post your first product","market.html#lform");empty.append(a)}box.append(empty)}
  stagger(box)}

 async function loadMine(){
  try{const r=await jreq("/api/my");if(!r.ok)return;
   mine={listings:r.j.listings||[],lands:r.j.lands||[],trips:r.j.trips||[]};
   $("#productTotal").textContent=mine.listings.length;$("#landTotal").textContent=mine.lands.length;$("#transportTotal").textContent=mine.trips.length;
   filterTabs();renderPosts()}catch(e){}}
})();
