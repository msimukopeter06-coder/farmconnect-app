/* Village Market — searchable catalogue, product details and seller profiles.
   Uses the existing public listings API and preserves its data contract. */
(function(){
 let rows=[],cat="All",activeProduct=null;
 const CATS=["All","Crops","Vegetables","Fruit","Livestock","Eggs & Dairy","Honey & Other"];
 const byId=id=>rows.find(x=>String(x.id)===String(id));
 const safe=s=>String(s==null?"":s);
 const priceNumber=s=>{const m=safe(s).replace(/,/g,"").match(/\d+(?:\.\d+)?/);return m?Number(m[0]):Number.POSITIVE_INFINITY};
 const sellerKey=l=>digits(l.phone)||safe(l.name).trim().toLowerCase();
 function filters(){const f=$("#filters");f.replaceChildren();CATS.forEach(k=>{const b=el("button",k===cat?"on":"");b.type="button";if(CATIC[k])b.append(ic(CATIC[k]),document.createTextNode(" "));b.append(document.createTextNode(k));b.setAttribute("aria-pressed",String(k===cat));b.onclick=()=>{cat=k;filters();render()};f.append(b)})}
 function currentList(){const q=$("#q").value.trim().toLowerCase(),v=$("#villageFilter").value.trim().toLowerCase(),sort=$("#sortListings").value;
  let list=rows.filter(l=>(cat==="All"||l.cat===cat)&&(!v||safe(l.village).toLowerCase().includes(v))&&(!q||[l.title,l.village,l.desc,l.name,l.cat,l.price].map(safe).join(" ").toLowerCase().includes(q)));
  list.sort((a,b)=>sort==="price-low"?priceNumber(a.price)-priceNumber(b.price):sort==="price-high"?priceNumber(b.price)-priceNumber(a.price):sort==="title"?safe(a.title).localeCompare(safe(b.title)):Number(b.ts||b.id||0)-Number(a.ts||a.id||0));return list}
 function render(){const g=$("#listings");g.replaceChildren();const list=currentList(),count=$("#listingCount");if(count)count.textContent=list.length+ (list.length===1?" listing":" listings");
  if(!list.length){const empty=el("div","market-empty");empty.append(el("strong","","No products found"),el("p","note","Try a different search, location or category. You can also clear your filters."));if($("#q").value||$("#villageFilter").value||cat!=="All"){const clear=el("button","","Clear filters");clear.type="button";clear.onclick=()=>{$("#q").value="";$("#villageFilter").value="";cat="All";filters();render()};empty.append(clear)}g.append(empty);return}
  list.forEach(l=>{const c=el("article","card pic market-product"),b=el("div","b");c.append(pic(l.img,l.cat,l.title||l.cat));
   b.append(tagIc(CATIC[l.cat]||"wheat",l.cat||"Product"),el("h3","",l.title||"Untitled product"),el("div","price",l.price||"Price on request"));
   if(l.qty)b.append(el("div","note market-qty","Available: "+l.qty));
   b.append(metaRow([["map-pin",l.village||"Location not specified"],["user-round",l.name||"Seller"]]));
   const row=el("div","market-card-actions"),detail=el("button","btn p","View details");detail.type="button";detail.onclick=()=>openProduct(l);row.append(detail);
   const profile=el("button","btn market-seller-link","Seller profile");profile.type="button";profile.onclick=()=>openSeller(l);row.append(profile);b.append(row);c.append(b);g.append(c)});stagger(g)}
 function closeDialog(id){const d=$("#"+id);if(d&&d.open)d.close()}
 function openProduct(l){activeProduct=l;const box=$("#productDetail");box.replaceChildren();const head=el("div","detail-layout");
  const photo=pic(l.img,l.cat,l.title);photo.className="detail-photo";head.append(photo);const info=el("div","detail-copy");
  info.append(tagIc(CATIC[l.cat]||"wheat",l.cat||"Product"),el("h2","",l.title||"Product details"),el("div","price detail-price",l.price||"Price on request"));
  const facts=el("div","detail-facts");[["Package / quantity",l.qty||"Ask seller"],["Location",l.village||"Not provided"],["Seller",l.name||"Not provided"]].forEach(([k,v])=>{const f=el("div","detail-fact");f.append(el("span","",k),el("strong","",v));facts.append(f)});info.append(facts);
  if(l.desc)info.append(el("p","detail-description",l.desc));info.append(el("p","detail-disclaimer","Listing information is provided by the seller. Confirm availability, quality, quantity and final price before paying."));
  const actionsBox=el("div","detail-actions");if(digits(l.phone)){const call=btn("btn p","phone","Call seller","tel:+"+digits(l.phone));const wa=btn("btn","message-circle","WhatsApp seller","https://wa.me/"+digits(l.phone)+"?text="+encodeURIComponent("Hello, I'm interested in your FarmConnect listing: "+safe(l.title)+" ("+safe(l.price)+"). Is it still available?"));wa.target="_blank";wa.rel="noopener";actionsBox.append(call,wa)}
  const seller=el("button","btn","View seller profile");seller.type="button";seller.onclick=()=>{closeDialog("productDialog");openSeller(l)};actionsBox.append(seller);info.append(actionsBox);head.append(info);box.append(head);
  const share=el("button","btn market-share","Share listing");share.type="button";share.onclick=()=>shareListing(l);box.append(share);
  const url=new URL(location.href);url.searchParams.set("product",l.id);history.replaceState(null,"",url.pathname+url.search+url.hash);
  $("#productDialog").showModal();}
 function openSeller(l){const box=$("#sellerDetail");box.replaceChildren();const matches=rows.filter(x=>sellerKey(x)===sellerKey(l));
  box.append(el("span","eyebrow","FARMCONNECT SELLER"),el("h2","",l.name||"Seller"),el("p","note","Seller information is supplied with their public listings. Contact them directly to confirm details."));
  const facts=el("div","seller-facts"),place=el("div","seller-fact");place.append(ic("map-pin"),document.createTextNode(" "+(l.village||"Location not specified")));facts.append(place);if(digits(l.phone)){const tel=btn("btn p","phone","Call seller","tel:+"+digits(l.phone));const wa=btn("btn","message-circle","WhatsApp","https://wa.me/"+digits(l.phone));wa.target="_blank";wa.rel="noopener";facts.append(tel,wa)}box.append(facts);
  const h=el("h3","seller-listings-heading","Listings from this seller ("+matches.length+")");box.append(h);const grid=el("div","seller-mini-list");matches.forEach(x=>{const item=el("button","seller-mini");item.type="button";item.append(pic(x.img,x.cat,x.title),el("span","",x.title||"Product"),el("strong","",x.price||"Price on request"));item.onclick=()=>{closeDialog("sellerDialog");openProduct(x)};grid.append(item)});box.append(grid);$("#sellerDialog").showModal()}
 async function shareListing(l){const url=new URL(location.href);url.searchParams.set("product",l.id);const payload={title:safe(l.title)||"FarmConnect listing",text:(safe(l.title)+" — "+safe(l.price)+" · "+safe(l.village)),url:url.href};try{if(navigator.share)await navigator.share(payload);else if(navigator.clipboard){await navigator.clipboard.writeText(payload.text+"\n"+payload.url);alert("Listing details copied. You can now share them.")}else prompt("Copy this listing link",url.href)}catch(e){if(e.name!=="AbortError")console.warn("Share unavailable",e)}}
 $("#q").addEventListener("input",render);$("#villageFilter").addEventListener("input",render);$("#sortListings").addEventListener("change",render);
 document.querySelectorAll("[data-close]").forEach(b=>b.addEventListener("click",()=>closeDialog(b.dataset.close)));
 ["productDialog","sellerDialog"].forEach(id=>$("#"+id).addEventListener("click",e=>{if(e.target===$("#"+id))closeDialog(id)}));
 filters();render();const live=liveData({listings:r=>{rows=r;render();const id=new URLSearchParams(location.search).get("product");if(id){const found=byId(id);if(found)openProduct(found)}}});
 wire("#lform","listings",{after:()=>live.reload("listings")});
})();
