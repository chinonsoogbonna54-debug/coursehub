const {useState,useMemo}=React;
const html=htm.bind(React.createElement);
const SEED=[
["CSC 201","Data Structures",200,1,"Lecture Notes",2025,"Dr. Eze"],
["CSC 201","Data Structures",200,1,"Past Question",2024,"Course Rep"],
["CSC 201","Data Structures",200,1,"Slides",2025,"Dr. Eze"],
["CSC 202","Computer Programming II",200,2,"Lecture Notes",2025,"Mrs. Okafor"],
["CSC 202","Computer Programming II",200,2,"Past Question",2023,"Course Rep"],
["MTH 201","Linear Algebra",200,1,"Past Question",2024,"Senior Student"],
["MTH 201","Linear Algebra",200,1,"Slides",2025,"Dr. Ade"],
["CSC 301","Operating Systems",300,1,"Lecture Notes",2025,"Prof. Umeh"],
["CSC 301","Operating Systems",300,1,"Past Question",2023,"Course Rep"],
["CSC 302","Database Systems",300,2,"Slides",2025,"Dr. Obi"],
["CSC 302","Database Systems",300,2,"Past Question",2024,"Course Rep"],
["CSC 401","Software Engineering",400,1,"Lecture Notes",2024,"Dr. Eze"],
].map((r,i)=>({id:i+1,code:r[0],title:r[1],level:r[2],sem:r[3],type:r[4],year:r[5],by:r[6],status:"approved"}));
const COURSES=[...new Map(SEED.map(m=>[m.code,m])).values()].map(m=>({code:m.code,title:m.title,level:m.level,sem:m.sem}));

function Card({m,onOpen}){
  return html`<div class="card item" onClick=${()=>onOpen(m)}>
    <div class="row sp"><span class="t">${m.code} · ${m.title}</span><span class="sub">${m.year}</span></div>
    <div style=${{marginTop:6}}>
      <span class=${"badge "+(m.type==="Past Question"?"pq":"")}>${m.type}</span>
      <span class="badge">${m.level}L</span><span class="badge">Sem ${m.sem}</span>
      ${m.status==="pending"&&html`<span class="badge pend">Pending</span>`}
    </div>
  </div>`;
}

function Home({items,go,setQ,setF}){
  const [s,setS]=useState("");
  const recent=items.filter(m=>m.status==="approved").slice(-3).reverse();
  const submit=e=>{e.preventDefault();setQ(s);setF({level:"",sem:"",type:""});go("browse")};
  return html`<main>
    <div class="hero"><h1>Find any course material fast</h1>
      <div style=${{opacity:.9,fontSize:14}}>Notes, slides and past questions in one place.</div>
      <form onSubmit=${submit}><input value=${s} onInput=${e=>setS(e.target.value)} placeholder="Try “CSC 201” or “database”"/></form>
    </div>
    <div class="chips">
      ${["CSC 201","CSC 301","MTH 201","Database"].map(c=>html`<span class="chip" key=${c} onClick=${()=>{setQ(c);setF({level:"",sem:"",type:""});go("browse")}}>${c}</span>`)}
    </div>
    <h2>Quick access</h2>
    <div class="row">
      <button class="btn g w" style=${{marginTop:0}} onClick=${()=>{setQ("");setF({level:"",sem:"",type:"Past Question"});go("browse")}}>Past questions</button>
      <button class="btn g w" style=${{marginTop:0}} onClick=${()=>{setQ("");setF({level:"",sem:"",type:""});go("browse")}}>Browse all</button>
    </div>
    <h2>Recently added</h2>
    ${recent.map(m=>html`<${Card} key=${m.id} m=${m} onOpen=${x=>go("detail",x)}/>`)}
  </main>`;
}

function Browse({items,q,setQ,f,setF,go}){
  const list=useMemo(()=>items.filter(m=>m.status==="approved"
    &&(!q||(m.code+" "+m.title+" "+m.type).toLowerCase().includes(q.toLowerCase()))
    &&(!f.level||m.level==f.level)&&(!f.sem||m.sem==f.sem)&&(!f.type||m.type===f.type)),[items,q,f]);
  const set=k=>e=>setF({...f,[k]:e.target.value});
  return html`<main>
    <h2 style=${{marginTop:8}}>Browse materials</h2>
    <input value=${q} onInput=${e=>setQ(e.target.value)} placeholder="Search course code, title or topic"/>
    <div class="filters">
      <select value=${f.level} onChange=${set("level")}><option value="">Level</option>${[200,300,400].map(l=>html`<option key=${l} value=${l}>${l}L</option>`)}</select>
      <select value=${f.sem} onChange=${set("sem")}><option value="">Semester</option><option value="1">First</option><option value="2">Second</option></select>
      <select value=${f.type} onChange=${set("type")}><option value="">Type</option>${["Lecture Notes","Slides","Past Question"].map(t=>html`<option key=${t}>${t}</option>`)}</select>
    </div>
    <div class="sub" style=${{marginBottom:8}}>${list.length} result${list.length===1?"":"s"}</div>
    ${list.length?list.map(m=>html`<${Card} key=${m.id} m=${m} onOpen=${x=>go("detail",x)}/>`):html`<div class="empty">No materials found.<br/>Try another search, or upload one to help others.</div>`}
  </main>`;
}

function Detail({m,back,toast}){
  return html`<main>
    <button class="back" onClick=${back}>← Back</button>
    <div class="card">
      <div class="t" style=${{fontSize:18}}>${m.code} · ${m.title}</div>
      <div style=${{margin:"8px 0"}}><span class=${"badge "+(m.type==="Past Question"?"pq":"")}>${m.type}</span><span class="badge">${m.level} Level</span><span class="badge">Semester ${m.sem}</span><span class="badge">${m.year}</span></div>
      <div class="sub">Shared by ${m.by}</div>
      <div class="card" style=${{marginTop:12,textAlign:"center",color:"var(--mu)"}}>PDF preview (demo)<br/><span style=${{fontSize:34}}>📄</span></div>
      <button class="btn w" onClick=${()=>toast("Download started (demo file)")}>Download</button>
    </div>
  </main>`;
}

function Upload({items,setItems,toast,go}){
  const [d,setD]=useState({code:COURSES[0].code,type:"Lecture Notes",year:2025,file:""});
  const [done,setDone]=useState(false);
  const submit=e=>{e.preventDefault();
    if(!d.file){toast("Please choose a file first");return}
    const c=COURSES.find(x=>x.code===d.code);
    setItems([...items,{id:Date.now(),code:c.code,title:c.title,level:c.level,sem:c.sem,type:d.type,year:+d.year,by:"You (student)",status:"pending"}]);
    setDone(true)};
  if(done)return html`<main><div class="card empty"><div style=${{fontSize:40}}>✅</div><div class="t">Upload received</div><div class="sub" style=${{margin:"6px 0 14px"}}>An admin will check it before it goes live.</div>
    <button class="btn" onClick=${()=>go("admin")}>Open Admin to approve it</button>
    <div style=${{marginTop:10}}><button class="back" onClick=${()=>{setDone(false);setD({...d,file:""})}}>Upload another</button></div></div></main>`;
  return html`<main><h2 style=${{marginTop:8}}>Upload material</h2>
    <form class="card" onSubmit=${submit}>
      <label>Course</label>
      <select value=${d.code} onChange=${e=>setD({...d,code:e.target.value})}>${COURSES.map(c=>html`<option key=${c.code} value=${c.code}>${c.code} – ${c.title}</option>`)}</select>
      <label>Type</label>
      <select value=${d.type} onChange=${e=>setD({...d,type:e.target.value})}>${["Lecture Notes","Slides","Past Question"].map(t=>html`<option key=${t}>${t}</option>`)}</select>
      <label>Year</label>
      <input type="number" value=${d.year} onInput=${e=>setD({...d,year:e.target.value})}/>
      <label>File (PDF or document)</label>
      <input type="file" onChange=${e=>setD({...d,file:e.target.files[0]?e.target.files[0].name:""})}/>
      <button class="btn w" type="submit">Submit for review</button>
    </form></main>`;
}

function Admin({items,setItems,isAdmin,setAdmin,toast}){
  const [tab,setTab]=useState("pending");
  if(!isAdmin)return html`<main><div class="card empty"><div style=${{fontSize:36}}>🔒</div><div class="t">Admin area</div>
    <div class="sub" style=${{margin:"6px 0 14px"}}>Demo only: no password needed.</div>
    <button class="btn" onClick=${()=>setAdmin(true)}>Continue as demo admin</button></div></main>`;
  const pend=items.filter(m=>m.status==="pending"),live=items.filter(m=>m.status==="approved");
  const act=(id,a)=>{setItems(a==="ok"?items.map(m=>m.id===id?{...m,status:"approved"}:m):items.filter(m=>m.id!==id));toast(a==="ok"?"Approved. Now live.":"Removed")};
  const list=tab==="pending"?pend:live;
  return html`<main>
    <div class="row sp"><h2>Admin dashboard</h2><button class="btn g s" onClick=${()=>setAdmin(false)}>Sign out</button></div>
    <div class="card row"><div class="stat"><b>${live.length}</b><span class="sub">Live</span></div><div class="stat"><b>${pend.length}</b><span class="sub">Pending</span></div><div class="stat"><b>${COURSES.length}</b><span class="sub">Courses</span></div></div>
    <div class="row" style=${{marginBottom:10}}>
      <button class=${"btn s "+(tab==="pending"?"":"g")} onClick=${()=>setTab("pending")}>Pending (${pend.length})</button>
      <button class=${"btn s "+(tab==="live"?"":"g")} onClick=${()=>setTab("live")}>All materials</button>
    </div>
    ${list.length?list.map(m=>html`<div class="card" key=${m.id}>
      <div class="t">${m.code} · ${m.type} (${m.year})</div><div class="sub">${m.title} · by ${m.by}</div>
      <div class="row" style=${{marginTop:10}}>
        ${m.status==="pending"&&html`<button class="btn s" onClick=${()=>act(m.id,"ok")}>Approve</button>`}
        <button class="btn r s" onClick=${()=>act(m.id,"rm")}>${m.status==="pending"?"Reject":"Remove"}</button>
      </div></div>`):html`<div class="empty">Nothing here.</div>`}
  </main>`;
}

function App(){
  const [view,setView]=useState("home");
  const [sel,setSel]=useState(null);
  const [items,setItems]=useState(SEED);
  const [q,setQ]=useState("");
  const [f,setF]=useState({level:"",sem:"",type:""});
  const [isAdmin,setAdmin]=useState(false);
  const [msg,setMsg]=useState("");
  const toast=t=>{setMsg(t);setTimeout(()=>setMsg(""),2200)};
  const go=(v,m)=>{if(m)setSel(m);setView(v);window.scrollTo(0,0)};
  const tabs=[["home","🏠","Home"],["browse","🔎","Browse"],["upload","⬆️","Upload"],["admin","🛠️","Admin"]];
  const active=view==="detail"?"browse":view;
  return html`<div>
    <header><div><div class="logo">CourseHub</div><div class="sub">UNIDEL · Faculty of Computing</div></div></header>
    ${view==="home"&&html`<${Home} items=${items} go=${go} setQ=${setQ} setF=${setF}/>`}
    ${view==="browse"&&html`<${Browse} items=${items} q=${q} setQ=${setQ} f=${f} setF=${setF} go=${go}/>`}
    ${view==="detail"&&sel&&html`<${Detail} m=${sel} back=${()=>go("browse")} toast=${toast}/>`}
    ${view==="upload"&&html`<${Upload} items=${items} setItems=${setItems} toast=${toast} go=${go}/>`}
    ${view==="admin"&&html`<${Admin} items=${items} setItems=${setItems} isAdmin=${isAdmin} setAdmin=${setAdmin} toast=${toast}/>`}
    ${msg&&html`<div class="toast">${msg}</div>`}
    <nav><div>${tabs.map(([k,i,l])=>html`<button key=${k} class=${active===k?"on":""} onClick=${()=>go(k)}><b>${i}</b>${l}</button>`)}</div></nav>
  </div>`;
}
ReactDOM.createRoot(document.getElementById("root")).render(html`<${App}/>`);
