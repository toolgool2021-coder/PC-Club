const $ = id => document.getElementById(id);

function safeText(s) {
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function linkItem([name, url]) {
  const a = document.createElement("a");
  a.className = "item";
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.innerHTML = `<span>${safeText(name)}</span><span class="arrow">↗</span>`;
  return a;
}

function copyItem(value) {
  const b = document.createElement("button");
  b.className = "item";
  b.type = "button";
  b.innerHTML = `<span>${safeText(value)}</span><span class="copy">COPY</span>`;
  b.addEventListener("click", () => copy(value));
  return b;
}

links.forEach(x => $("links").appendChild(linkItem(x)));
emails.forEach(x => $("emails").appendChild(copyItem(x)));
phrases.forEach(x => $("phrases").appendChild(copyItem(x)));

async function copy(value) {
  try {
    await navigator.clipboard.writeText(value);
  } catch (e) {
    const t = document.createElement("textarea");
    t.value = value;
    document.body.appendChild(t);
    t.select();
    document.execCommand("copy");
    t.remove();
  }

  const toast = $("toast");
  toast.textContent = "COPIED  •  " + value;
  toast.classList.add("show");

  clearTimeout(window._toast);
  window._toast = setTimeout(
    () => toast.classList.remove("show"),
    1800
  );
}

// Animated starfield with subtle connecting lines
const c = $("stars");
const g = c.getContext("2d");

let W, H, stars = [];

function resize() {
  W = c.width = innerWidth;
  H = c.height = innerHeight;

  stars = Array.from({
    length: Math.min(105, Math.floor(W / 9))
  }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: Math.random() * 1.35 + .25,
    vx: (Math.random() - .5) * .22,
    vy: Math.random() * .22 + .035,
    a: Math.random() * .55 + .12,
    tw: Math.random() * 6.28
  }));
}

function frame() {
  g.clearRect(0, 0, W, H);

  for (let i = 0; i < stars.length; i++) {
    let p = stars[i];

    p.x += p.vx;
    p.y += p.vy;
    p.tw += .018;

    if (p.y > H + 3) {
      p.y = -3;
      p.x = Math.random() * W;
    }

    if (p.x < 0) p.x = W;
    if (p.x > W) p.x = 0;

    let alpha = p.a * (.7 + .3 * Math.sin(p.tw));

    g.beginPath();
    g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    g.fillStyle = `rgba(157,194,255,${alpha})`;
    g.shadowBlur = 8;
    g.shadowColor = "#609cff";
    g.fill();

    for (let j = i + 1; j < stars.length; j++) {
      let q = stars[j];
      let dx = p.x - q.x;
      let dy = p.y - q.y;
      let dist = Math.hypot(dx, dy);

      if (dist < 105) {
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(q.x, q.y);
        g.strokeStyle =
          `rgba(100,150,255,${(1 - dist / 105) * .075})`;
        g.lineWidth = .6;
        g.stroke();
      }
    }
  }

  requestAnimationFrame(frame);
}

addEventListener("resize", resize);
resize();
frame();

// Pointer glow and short-lived click ripples
const glow = $("cursorGlow");

addEventListener("pointermove", e => {
  glow.style.left = e.clientX + "px";
  glow.style.top = e.clientY + "px";
});

addEventListener("pointerdown", e => {
  const r = document.createElement("span");

  r.style.cssText = `
    position:fixed;
    left:${e.clientX}px;
    top:${e.clientY}px;
    width:8px;
    height:8px;
    border:1px solid rgba(143,194,255,.8);
    border-radius:50%;
    transform:translate(-50%,-50%);
    pointer-events:none;
    z-index:30;
    animation:ripple .65s ease-out forwards
  `;

  document.body.appendChild(r);
  setTimeout(() => r.remove(), 700);
});

const style = document.createElement("style");
style.textContent = `
  @keyframes ripple {
    to {
      width:75px;
      height:75px;
      opacity:0;
      border-color:rgba(143,194,255,0)
    }
  }
`;

document.head.appendChild(style);

(() => {
 const key="tl-hub-folders-v1", status=$("folderStatus");
 let folders=[], favorites=[];
 try {folders=JSON.parse(localStorage.getItem(key)||"[]");favorites=JSON.parse(localStorage.getItem(key+"-fav")||"[]");} catch {}
 if(!Array.isArray(folders)) folders=[]; if(!Array.isArray(favorites)) favorites=[];
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(folders));localStorage.setItem(key+"-fav",JSON.stringify(favorites));}catch{status.textContent="Storage unavailable";}};
 const button=(label,fn)=>{const b=document.createElement("button");b.type="button";b.className="hubBtn";b.textContent=label;b.onclick=fn;return b;};
 const panels=[...document.querySelectorAll(".grid>.panel")];let tab="Home";
 function sites(){const root=$("links");root.replaceChildren();const q=$("hubSearch").value.toLowerCase();for(const item of links){if(!item.join(" ").toLowerCase().includes(q)||(tab==="Favorites"&&!favorites.includes(item[1])))continue;const row=document.createElement("div");row.style.display="flex";const a=linkItem(item);a.style.flex="1";row.append(a,button(favorites.includes(item[1])?"★":"☆",()=>{favorites=favorites.includes(item[1])?favorites.filter(x=>x!==item[1]):[...favorites,item[1]];save();sites();}));root.append(row);}}
 function navigate(t){tab=t;panels.forEach((p,i)=>p.hidden=!(t==="Home"||((t==="Sites"||t==="Favorites")&&i===0)||(t==="Mail"&&i===1)||(t==="Folders"&&i===2)||(t==="Phrases"&&i===3)));$("hubSearch").hidden=!["Home","Sites","Favorites"].includes(t);for(const b of $("hubNav").children)b.setAttribute("aria-pressed",String(b.textContent===t));sites();}
 for(const t of ["Home","Sites","Folders","Favorites","Mail","Phrases"])$("hubNav").append(button(t,()=>navigate(t)));
 $("hubSearch").oninput=sites;
 function valid(url){try{return ["https:","http:"].includes(new URL(url).protocol);}catch{return false;}}
 function render(){const root=$("folderList");root.replaceChildren();folders.forEach((f,i)=>{const card=document.createElement("div");card.className="folderCard";const title=document.createElement("h3");title.textContent=f.name;card.append(title,button("Open all",()=>{let blocked=0;for(const s of f.sites){if(!valid(s[1]))continue;const w=window.open("about:blank","_blank");if(w){w.opener=null;w.location.replace(s[1]);}else blocked++;}status.textContent=blocked?blocked+" tabs blocked. Allow pop-ups and open missing sites manually.":"Tabs requested in saved order.";}),button("Rename",()=>{const n=prompt("Folder name",f.name);if(n?.trim()){f.name=n.trim();save();render();}}),button("Duplicate",()=>{folders.push({name:f.name+" copy",sites:f.sites.map(s=>[...s])});save();render();}),button("Delete",()=>{if(confirm("Delete folder?")){folders.splice(i,1);save();render();}}));const list=document.createElement("ol");f.sites.forEach((s,j)=>{const li=document.createElement("li");li.draggable=true;li.ondragstart=e=>e.dataTransfer.setData("text/plain",String(j));li.ondragover=e=>e.preventDefault();li.ondrop=e=>{e.preventDefault();const from=Number(e.dataTransfer.getData("text/plain"));if(Number.isInteger(from)&&from>=0&&from<f.sites.length){f.sites.splice(j,0,f.sites.splice(from,1)[0]);save();render();}};li.append(linkItem(s),button("↑",()=>{if(j>0){[f.sites[j-1],f.sites[j]]=[f.sites[j],f.sites[j-1]];save();render();}}),button("↓",()=>{if(j<f.sites.length-1){[f.sites[j+1],f.sites[j]]=[f.sites[j],f.sites[j+1]];save();render();}}),button("Remove",()=>{f.sites.splice(j,1);save();render();}));list.append(li);});card.append(list);const select=document.createElement("select");select.className="hubInput";links.forEach((s,j)=>{const o=document.createElement("option");o.value=j;o.textContent=s[0];select.append(o);});card.append(select,button("Add site",()=>{f.sites.push([...links[Number(select.value)]]);save();render();}),button("Custom URL",()=>{const u=prompt("Site URL (https://...)");if(!valid(u)){if(u)status.textContent="Invalid URL";return;}const n=prompt("Site name",new URL(u).hostname);if(n?.trim()){f.sites.push([n.trim(),u]);save();render();}}));root.append(card);});}
 $("newFolder").onclick=()=>{const n=prompt("Folder name");if(n?.trim()){folders.push({name:n.trim(),sites:[]});save();render();}};
 render();navigate("Home");
})();
