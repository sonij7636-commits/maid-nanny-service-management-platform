const helpers = [
  {id:1,name:"Ananya R.",initials:"AR",service:"maid",label:"Home care & cooking",years:6,rating:4.9,reviews:38,plans:["hourly","monthly"],price:250,unit:"hour",location:"Indiranagar",available:true,colors:["sage","sage"],skills:["Cooking","Cleaning","Hindi"],bio:"I love keeping a home warm and welcoming. I have six years of experience with cooking, daily cleaning and caring for plants. I’m punctual, thoughtful and happy to learn your family’s preferences."},
  {id:2,name:"Meera S.",initials:"MS",service:"nanny",label:"Newborn & infant care",years:8,rating:5.0,reviews:26,plans:["monthly","yearly"],price:18000,unit:"month",location:"Koramangala",available:true,colors:["rose","rose"],skills:["Infant care","First aid","Kannada"],bio:"An experienced nanny who believes every child deserves patient, attentive care. I’m trained in infant first aid and love supporting little ones through their early milestones."},
  {id:3,name:"Farida K.",initials:"FK",service:"babysitter",label:"Playful after-school care",years:4,rating:4.8,reviews:19,plans:["hourly","monthly"],price:300,unit:"hour",location:"HSR Layout",available:true,colors:["blue","blue"],skills:["Homework help","Playtime","English"],bio:"I create a safe and joyful space for school-age children, from homework time to creative play. I have four years of childcare experience and can provide references."},
  {id:4,name:"Lakshmi P.",initials:"LP",service:"maid",label:"Cleaning & home care",years:10,rating:4.9,reviews:52,plans:["monthly","yearly"],price:14000,unit:"month",location:"Jayanagar",available:false,colors:["lilac","lilac"],skills:["Deep cleaning","Laundry","Tamil"],bio:"With ten years of experience, I take pride in making homes feel fresh and organised. I’m reliable, detail-oriented and comfortable with pets."},
  {id:5,name:"Pooja N.",initials:"PN",service:"nanny",label:"Toddler & child care",years:5,rating:4.9,reviews:31,plans:["hourly","monthly","yearly"],price:350,unit:"hour",location:"Whitefield",available:true,colors:["amber","amber"],skills:["Toddler care","First aid","Cooking"],bio:"I bring a calm, caring approach to every family I work with. I enjoy planning age-appropriate activities and preparing simple, healthy meals for children."},
  {id:6,name:"Sana B.",initials:"SB",service:"babysitter",label:"Gentle evening babysitter",years:3,rating:4.7,reviews:14,plans:["hourly"],price:280,unit:"hour",location:"JP Nagar",available:true,colors:["mint","mint"],skills:["Bedtime routine","First aid","Urdu"],bio:"I offer kind and dependable evening babysitting for busy families. I’m attentive to each child’s routine and always keep parents updated."}
];
const pendingProfiles = [
  {id:"a",name:"Rani M.",initials:"RM",service:"Home care & cooking",area:"Malleshwaram",experience:"7 years",color:"sage"},
  {id:"b",name:"Josephine D.",initials:"JD",service:"Newborn & infant care",area:"Bellandur",experience:"5 years",color:"rose"},
  {id:"c",name:"Kavita T.",initials:"KT",service:"Cleaning & home care",area:"Basavanagudi",experience:"9 years",color:"amber"}
];
const state = {
  bookings: load("hearthly-bookings", []),
  saved: load("hearthly-saved", []),
  approved: load("hearthly-approved", []),
  declined: load("hearthly-declined", []),
  availability: load("hearthly-availability", true),
  service: "all",
  bookingFilter: "all",
  search: "",
  plan: "all",
  experience: "all",
  availableOnly: false,
  sort: "recommended",
  auth: load("hearthly-user", null),
  adminView: false
};
function load(key, fallback) {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch (error) { console.warn(`Could not read ${key} from local storage.`, error); return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch (error) { console.warn(`Could not save ${key} to local storage.`, error); showToast("Your browser could not save this change."); }
}
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => Array.from(root.querySelectorAll(selector));
const safe = (value) => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const titleCase = (value) => value.charAt(0).toUpperCase()+value.slice(1);
const money = (value) => "₹"+Number(value).toLocaleString("en-IN");
function showToast(message) {
  const toast=$("#toast"); toast.textContent=message; toast.classList.remove("hidden");
  clearTimeout(showToast.timer); showToast.timer=setTimeout(()=>toast.classList.add("hidden"),2600);
}
function renderHelpers() {
  let list=helpers.filter(helper=>{
    const text=`${helper.name} ${helper.label} ${serviceName(helper.service)} ${helper.location} ${helper.skills.join(" ")}`.toLowerCase();
    return (state.service==="all"||helper.service===state.service) &&
      (!state.search||text.includes(state.search.toLowerCase())) &&
      (state.plan==="all"||helper.plans.includes(state.plan)) &&
      (state.experience==="all"||helper.years>=Number(state.experience)) &&
      (!state.availableOnly||helper.available);
  });
  if(state.sort==="rating") list.sort((a,b)=>b.rating-a.rating);
  if(state.sort==="price") list.sort((a,b)=>a.price-b.price);
  $("#results-count").textContent=`${list.length} ${list.length===1?"helper":"helpers"} near ${$("#location-input").value.trim()||"you"}`;
  $("#helper-grid").innerHTML=list.map(helper=>`
    <article class="helper-card">
      <div class="helper-cover cover-${helper.colors[0]}">
        <button class="save-helper ${state.saved.includes(helper.id)?"saved":""}" data-save="${helper.id}" aria-label="${state.saved.includes(helper.id)?"Remove saved helper":"Save helper"}">${state.saved.includes(helper.id)?"♥":"♡"}</button>
        <div class="helper-portrait portrait-${helper.colors[1]}">${helper.initials}</div>
        <span class="verified-badge"><span>✓</span> Verified</span>
      </div>
      <div class="helper-info"><div class="name-row"><h3>${helper.name}</h3><span class="rating"><b>★</b> ${helper.rating.toFixed(1)} <span>(${helper.reviews})</span></span></div>
        <p class="helper-subtitle">${helper.label} · ${helper.years} years</p>
        <div class="helper-tags">${helper.skills.slice(0,3).map(skill=>`<span class="helper-tag">${skill}</span>`).join("")}</div>
        <div class="helper-bottom"><span class="price"><strong>${money(helper.price)}</strong><small> / ${helper.unit}</small></span><button class="view-profile" data-profile="${helper.id}">View profile →</button></div>
      </div>
    </article>`).join("");
  $("#empty-state").classList.toggle("hidden",list.length>0);
  $("#helper-grid").classList.toggle("hidden",list.length===0);
  const activeFilters=(state.plan!=="all"?1:0)+(state.experience!=="all"?1:0)+(state.availableOnly?1:0)+(state.service!=="all"?1:0);
  $("#filter-count").textContent=activeFilters;
  $$(".service-chip").forEach(chip=>chip.classList.toggle("active",chip.dataset.service===state.service));
}
function helperById(id) { return helpers.find(helper=>helper.id===Number(id)); }
function serviceName(service) { return ({maid:"Maid service",nanny:"Nanny service",babysitter:"Babysitting"})[service]||service; }
function openModal(content) {
  $("#modal-content").innerHTML=content;
  $("#modal-backdrop").classList.remove("hidden");
  document.body.style.overflow="hidden";
  const first=$("#modal-content input, #modal-content select, #modal-content button");
  if(first) first.focus();
}
function closeModal() { $("#modal-backdrop").classList.add("hidden"); document.body.style.overflow=""; }
function profileModal(id) {
  const helper=helperById(id); if(!helper)return;
  openModal(`<div class="profile-modal-hero"><div class="helper-portrait portrait-${helper.colors[1]}">${helper.initials}</div><div><h2>${helper.name}</h2><p>${helper.label} · ${helper.location}</p><p style="margin-top:5px;color:#557b5d">✓ Identity checked</p></div></div>
    <div class="profile-stats"><span><strong>★ ${helper.rating.toFixed(1)}</strong><small>${helper.reviews} family reviews</small></span><span><strong>${helper.years} years</strong><small>of experience</small></span><span><strong>${helper.available?"Available":"Limited"}</strong><small>this week</small></span></div>
    <div class="profile-section-title">A little about me</div><p class="profile-bio">${helper.bio}</p>
    <div class="profile-section-title">My skills</div><div class="helper-tags">${helper.skills.map(skill=>`<span class="helper-tag">${skill}</span>`).join("")}</div>
    <div class="profile-section-title">Plans & pricing</div><p class="profile-bio">${helper.plans.map(plan=>`${titleCase(plan)}: ${money(plan==="hourly"?helper.price:plan==="monthly"?helper.price*55:helper.price*600)} / ${plan==="hourly"?"hour":plan==="monthly"?"month":"year"}`).join(" · ")}</p>
    <button class="modal-submit" data-book="${helper.id}">Request a booking <span>→</span></button><p class="modal-note">No payment needed to send a request.</p>`);
}
function bookingModal(id) {
  const helper=helperById(id);if(!helper)return;
  openModal(`<div class="eyebrow muted-eyebrow">LET’S MAKE IT HAPPEN</div><h2 id="modal-title">Request a booking</h2><p class="modal-intro">Share a few details with ${helper.name.split(" ")[0]}. They’ll get back to you soon.</p>
    <div class="modal-helper"><div class="helper-portrait portrait-${helper.colors[1]}">${helper.initials}</div><div><strong>${helper.name} · ${serviceName(helper.service)}</strong><small>${money(helper.price)} / ${helper.unit} · ${helper.location}</small></div></div>
    <form id="booking-form" data-helper-id="${helper.id}">
      <div class="form-row"><label class="modal-field"><span>Service plan</span><select name="plan" required>${helper.plans.map(plan=>`<option value="${plan}">${titleCase(plan)}</option>`).join("")}</select></label><label class="modal-field"><span>Preferred start date</span><input name="date" type="date" min="${new Date().toISOString().slice(0,10)}" required></label></div>
      <label class="modal-field"><span>Your neighbourhood</span><input name="area" placeholder="e.g. Indiranagar" value="${safe($("#location-input").value)}" required maxlength="70"></label>
      <label class="modal-field"><span>Anything they should know?</span><textarea name="note" placeholder="Tell them a little about your needs" maxlength="500"></textarea></label>
      <button class="modal-submit" type="submit">Send booking request <span>→</span></button>
      <p class="modal-note">Your request is saved on this device for this demo.</p>
    </form>`);
}
function renderBookings(container, filter="all", options={}) {
  let list=state.bookings.filter(item=>filter==="all"||item.status===filter);
  if(options.helperOnly) list=list.filter(item=>item.status==="confirmed"||item.status==="completed");
  if(options.admin) list=state.bookings.slice().reverse().slice(0,4);
  if(options.helperOnly) list=list.slice().reverse();
  if(!list.length){container.innerHTML=`<div class="bookings-empty"><span>✳</span><h3>${options.helperOnly?"Your work history will appear here":"Nothing on the calendar yet"}</h3><p>${options.helperOnly?"Accepted and completed services will be listed here.":"When you request a service, you’ll find it here."}</p>${!options.helperOnly?'<button class="outline-button" data-page="browse">Find a helper →</button>':""}</div>`;return;}
  container.innerHTML=list.map(item=>{
    const helper=helperById(item.helperId)||{name:item.helperName||"Household",initials:item.initials||"H",colors:["sage","sage"]};
    const date=new Date(`${item.date}T12:00:00`).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});
    const household=item.household||state.auth?.name||"Your household";
    return `<article class="booking-card"><div class="booking-avatar portrait-${helper.colors[1]}">${options.helperOnly?household.split(/\s+/).map(w=>w[0]).join("").slice(0,2):helper.initials}</div>
      <div class="booking-summary"><h3>${options.helperOnly?safe(household):helper.name}</h3><p>${serviceName(item.service)} · ${titleCase(item.plan)} plan</p></div>
      <div class="booking-detail"><strong>${date}</strong>${safe(item.area)}</div>
      <span class="status-pill status-${item.status}">${titleCase(item.status)}</span>
      ${item.status==="pending"&&!options.admin?`<div class="booking-actions"><button class="small-button" data-cancel="${item.id}">Cancel</button></div>`:""}
      ${options.admin?`<div class="booking-detail"><strong>${safe(household)}</strong>${money(item.price)} / ${item.plan==="hourly"?"hour":item.plan==="monthly"?"month":"year"}</div>`:""}
      </article>`;
  }).join("");
}
function renderAllBookings() {
  renderBookings($("#booking-list"),state.bookingFilter);
  $("#booking-count").textContent=state.bookings.filter(item=>item.status==="pending").length;
  $("#pending-count").textContent=state.bookings.filter(item=>item.status==="pending").length;
  $("#admin-booking-count").textContent=state.bookings.filter(item=>item.status==="pending"||item.status==="confirmed").length;
  renderBookings($("#admin-recent-bookings"),"all",{admin:true});
  renderBookings($("#helper-history"),"all",{helperOnly:true});
  $("#helper-earnings").textContent=money(state.bookings.filter(item=>item.status==="completed").reduce((sum,item)=>sum+item.price,0));
}
function renderHelperRequests() {
  const requests=state.bookings.filter(item=>item.status==="pending");
  $("#helper-request-count").textContent=`${requests.length} ${requests.length===1?"request":"requests"}`;
  $("#helper-request-list").innerHTML=requests.length?requests.map(item=>`<article class="request-card"><div class="request-top"><div class="booking-avatar portrait-sage">${(item.household||"H").split(/\s+/).map(w=>w[0]).join("").slice(0,2)}</div><div><strong>${safe(item.household||"A household")}</strong><small>${safe(item.area)} · requested ${new Date(item.createdAt).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}</small></div></div><p class="request-desc">${serviceName(item.service)} · ${titleCase(item.plan)} plan · starts ${new Date(`${item.date}T12:00:00`).toLocaleDateString("en-IN",{day:"numeric",month:"short"})}${item.note?`<br>“${safe(item.note)}”`:""}</p><div class="request-footer"><span>${money(item.price)} / ${item.plan==="hourly"?"hour":item.plan==="monthly"?"month":"year"}</span><div class="request-actions"><button class="small-button" data-decline="${item.id}">Decline</button><button class="small-button primary" data-accept="${item.id}">Accept</button></div></div></article>`).join(""):`<div class="bookings-empty"><span>♡</span><h3>All caught up</h3><p>New family requests will appear here.</p></div>`;
  renderAllBookings();
}
function renderAdmin() {
  const pending=pendingProfiles.filter(profile=>!state.approved.includes(profile.id)&&!state.declined.includes(profile.id));
  $("#review-count").textContent=`${pending.length} pending`;
  $("#verified-count").textContent=186+state.approved.length;
  $("#admin-review-list").innerHTML=pending.length?pending.map(profile=>`<article class="review-card"><div class="booking-avatar portrait-${profile.color}">${profile.initials}</div><div class="review-person"><strong>${profile.name}</strong><small>${profile.service} · ${profile.experience} · ${profile.area}</small></div><span class="review-docs">▣ ID & background documents</span><div class="review-actions"><button class="small-button" data-review="reject" data-profile-id="${profile.id}">Decline</button><button class="small-button primary" data-review="approve" data-profile-id="${profile.id}">Approve</button></div></article>`).join(""):`<div class="bookings-empty"><span>✓</span><h3>You’re all caught up</h3><p>There are no profiles waiting for review.</p></div>`;
  renderAllBookings();
}
function switchPage(page) {
  $$(".page").forEach(section=>section.classList.toggle("active",section.id===`${page}-page`));
  $$(".nav-link").forEach(button=>button.classList.toggle("active",button.dataset.page===page));
  if(page==="browse")renderHelpers();
  if(page==="bookings")renderAllBookings();
  if(page==="helper"){renderHelperRequests();$("#availability-switch").checked=state.availability;}
  if(page==="admin")renderAdmin();
  window.scrollTo({top:0,behavior:"smooth"});
}
document.addEventListener("click",event=>{
  const pageButton=event.target.closest("[data-page]");
  if(pageButton){event.preventDefault();switchPage(pageButton.dataset.page);return;}
  const serviceButton=event.target.closest(".service-chip");
  if(serviceButton){state.service=serviceButton.dataset.service;renderHelpers();return;}
  const saveButton=event.target.closest("[data-save]");
  if(saveButton){const id=Number(saveButton.dataset.save);state.saved=state.saved.includes(id)?state.saved.filter(value=>value!==id):[...state.saved,id];save("hearthly-saved",state.saved);renderHelpers();return;}
  const profileButton=event.target.closest("[data-profile]");
  if(profileButton){profileModal(profileButton.dataset.profile);return;}
  const bookButton=event.target.closest("[data-book]");
  if(bookButton){bookingModal(bookButton.dataset.book);return;}
  const cancelButton=event.target.closest("[data-cancel]");
  if(cancelButton){const booking=state.bookings.find(item=>item.id===cancelButton.dataset.cancel);if(booking){booking.status="cancelled";save("hearthly-bookings",state.bookings);renderAllBookings();showToast("Booking request cancelled.");}return;}
  const acceptButton=event.target.closest("[data-accept]");
  if(acceptButton){const booking=state.bookings.find(item=>item.id===acceptButton.dataset.accept);if(booking){booking.status="confirmed";save("hearthly-bookings",state.bookings);renderHelperRequests();showToast("Request accepted. The household has been notified.");}return;}
  const declineButton=event.target.closest("[data-decline]");
  if(declineButton){const booking=state.bookings.find(item=>item.id===declineButton.dataset.decline);if(booking){booking.status="rejected";save("hearthly-bookings",state.bookings);renderHelperRequests();showToast("Request declined.");}return;}
  const reviewButton=event.target.closest("[data-review]");
  if(reviewButton){const id=reviewButton.dataset.profileId;if(reviewButton.dataset.review==="approve"){state.approved.push(id);save("hearthly-approved",state.approved);}else{state.declined.push(id);save("hearthly-declined",state.declined);}renderAdmin();showToast(reviewButton.dataset.review==="approve"?"Helper profile approved.":"Profile review closed.");return;}
  const tab=event.target.closest(".booking-tab");
  if(tab){state.bookingFilter=tab.dataset.bookingFilter;$$(".booking-tab").forEach(button=>button.classList.toggle("active",button===tab));renderAllBookings();return;}
});
$("#search-button").addEventListener("click",()=>{state.search=$("#search-input").value.trim();renderHelpers();$(".discover-section").scrollIntoView({behavior:"smooth",block:"start"});});
$("#search-input").addEventListener("keydown",event=>{if(event.key==="Enter")$("#search-button").click();});
$("#search-input").addEventListener("input",()=>{state.search=$("#search-input").value.trim();renderHelpers();});
$("#location-input").addEventListener("input",()=>renderHelpers());
$("#plan-filter").addEventListener("change",event=>{state.plan=event.target.value;renderHelpers();});
$("#experience-filter").addEventListener("change",event=>{state.experience=event.target.value;renderHelpers();});
$("#available-filter").addEventListener("change",event=>{state.availableOnly=event.target.checked;renderHelpers();});
$("#filter-toggle").addEventListener("click",()=>$("#filter-row").classList.toggle("hidden"));
$("#clear-filters").addEventListener("click",clearFilters);
$("#empty-clear").addEventListener("click",clearFilters);
function clearFilters(){state.service="all";state.search="";state.plan="all";state.experience="all";state.availableOnly=false;$("#search-input").value="";$("#plan-filter").value="all";$("#experience-filter").value="all";$("#available-filter").checked=false;renderHelpers();}
$("#sort-button").addEventListener("click",()=>{state.sort=state.sort==="recommended"?"rating":state.sort==="rating"?"price":"recommended";$("#sort-button").innerHTML=`${titleCase(state.sort)} <span>⌄</span>`;renderHelpers();});
$("#modal-close").addEventListener("click",closeModal);
$("#modal-backdrop").addEventListener("click",event=>{if(event.target===$("#modal-backdrop"))closeModal();});
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeModal();});
document.addEventListener("submit",event=>{
  if(event.target.id==="booking-form"){
    event.preventDefault();
    const form=new FormData(event.target),helper=helperById(event.target.dataset.helperId);
    if(!helper)return;
    const chosenPlan=String(form.get("plan"));
    const price=chosenPlan==="hourly"?helper.price:chosenPlan==="monthly"?helper.price*55:helper.price*600;
    state.bookings.push({id:`b-${Date.now()}`,helperId:helper.id,service:helper.service,plan:chosenPlan,date:String(form.get("date")),area:String(form.get("area")).trim(),note:String(form.get("note")).trim(),status:"pending",price,household:state.auth?.name||"Guest household",createdAt:new Date().toISOString()});
    save("hearthly-bookings",state.bookings);closeModal();renderAllBookings();showToast("Request sent! You can follow its status in My bookings.");switchPage("bookings");
  }
});
$("#account-button").addEventListener("click",()=>{
  if(state.auth){openModal(`<div class="eyebrow muted-eyebrow">YOUR HEARTHLY ACCOUNT</div><h2 id="modal-title">Hello, ${safe(state.auth.name)}.</h2><p class="modal-intro">${safe(state.auth.email)}<br>This demo keeps account details only in this browser.</p><button class="modal-submit" id="signout-button">Sign out</button>`);return;}
  openModal(`<div class="eyebrow muted-eyebrow">WELCOME TO HEARTHLY</div><h2 id="modal-title">Let’s make home easier.</h2><p class="modal-intro">Create a local demo profile to personalise your booking requests.</p><form id="account-form"><label class="modal-field"><span>Your name</span><input name="name" required maxlength="70" placeholder="e.g. Aanya Sharma"></label><label class="modal-field"><span>Email address</span><input name="email" type="email" required maxlength="120" placeholder="you@example.com"></label><button class="modal-submit">Continue</button><p class="modal-note">Demo only — no password or real authentication.</p></form>`);
});
document.addEventListener("submit",event=>{
  if(event.target.id==="account-form"){event.preventDefault();const data=new FormData(event.target);state.auth={name:String(data.get("name")).trim(),email:String(data.get("email")).trim()};save("hearthly-user",state.auth);$("#account-button").textContent=state.auth.name.trim()[0].toUpperCase();closeModal();showToast(`Welcome, ${state.auth.name.split(" ")[0]}!`);}
});
document.addEventListener("click",event=>{
  if(event.target.id==="signout-button"){state.auth=null;save("hearthly-user",null);$("#account-button").textContent="G";closeModal();showToast("You’ve signed out of this demo.");}
});
$("#admin-link").addEventListener("click",()=>switchPage("admin"));
$("#availability-switch").addEventListener("change",event=>{state.availability=event.target.checked;save("hearthly-availability",state.availability);showToast(state.availability?"You’re available for requests.":"You’re not taking new requests.");});
$("#edit-profile").addEventListener("click",()=>showToast("Profile editing will be available when helper accounts are connected."));
function boot(){renderHelpers();renderAllBookings();$("#booking-count").textContent=state.bookings.filter(item=>item.status==="pending").length;if(state.auth)$("#account-button").textContent=state.auth.name.trim()[0].toUpperCase();}
boot();
