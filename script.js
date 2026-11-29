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
  a.innerHTML = `<span>${safeText(name)}</span><span class="arrow">↗</span>`; const img=document.createElement("img");img.className="siteIcon";img.alt="";img.src="https://www.google.com/s2/favicons?sz=64&domain="+encodeURIComponent(new URL(url).hostname);img.onerror=()=>img.remove();a.prepend(img);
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

(() => {
 const key="tl-hub-folders-v1", status=$("folderStatus");
 let folders=[], favorites=[];
 try {folders=JSON.parse(localStorage.getItem(key)||"null");favorites=JSON.parse(localStorage.getItem(key+"-fav")||"[]");} catch {}
 if(!Array.isArray(folders)||(!folders.length&&!localStorage.getItem(key+"-seed"))){folders=[{name:"Мой ПК",sites:[["MooMoo.io","https://moomoo.io/"],["YouTube","https://youtube.com/"],["Toolgool","https://toolgool.site/"],["Chess.com","https://chess.com/"],["Telegram","https://web.telegram.org/"],["WhatsApp","https://web.whatsapp.com/"],["Discord","https://discord.com/app"],["ChatGPT","https://chatgpt.com/"],["GitHub","https://github.com/"],["Gmail","https://gmail.com/"]]}];} if(!Array.isArray(favorites)) favorites=[];
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(folders));localStorage.setItem(key+"-seed","1");localStorage.setItem(key+"-fav",JSON.stringify(favorites));}catch{status.textContent="Storage unavailable";}};
 const button=(label,fn)=>{const b=document.createElement("button");b.type="button";b.className="hubBtn";b.textContent=label;b.onclick=fn;return b;};
 const panels=[...document.querySelectorAll(".grid>.panel")];let tab="Home";
 function sites(){const root=$("links");root.replaceChildren();const q=$("hubSearch").value.toLowerCase();for(const item of links){if(!item.join(" ").toLowerCase().includes(q)||(tab==="Favorites"&&!favorites.includes(item[1])))continue;const row=document.createElement("div");row.style.display="flex";const a=linkItem(item);a.style.flex="1";row.append(a,button(favorites.includes(item[1])?"★":"☆",()=>{favorites=favorites.includes(item[1])?favorites.filter(x=>x!==item[1]):[...favorites,item[1]];save();sites();}));root.append(row);}}
 function navigate(t){tab=t;panels.forEach((p,i)=>p.hidden=!(t==="Home"||((t==="Sites"||t==="Favorites")&&i===0)||(t==="Mail"&&i===1)||(t==="Folders"&&i===2)||(t==="Phrases"&&i===3)));$("hubSearch").hidden=!["Home","Sites","Favorites"].includes(t);for(const b of $("hubNav").children)b.setAttribute("aria-pressed",String(b.dataset.tab===t));sites();}
 for(const [t,label] of Object.entries({Home:"Главная",Sites:"Сайты",Folders:"Папки",Favorites:"Избранное",Mail:"Почта",Phrases:"Фразы"})){const b=button(label,()=>navigate(t));b.dataset.tab=t;$("hubNav").append(b);}
 $("hubSearch").oninput=sites;
 function valid(url){try{return ["https:","http:"].includes(new URL(url).protocol);}catch{return false;}}
 function render(){const root=$("folderList");root.replaceChildren();folders.forEach((f,i)=>{const card=document.createElement("div");card.className="folderCard";const title=document.createElement("h3");title.textContent=f.name;card.append(title,button("Открыть все",()=>{let blocked=0;for(const s of f.sites){if(!valid(s[1]))continue;const w=window.open("about:blank","_blank");if(w){w.opener=null;w.location.replace(s[1]);}else blocked++;}status.textContent=blocked?blocked+" tabs blocked. Allow pop-ups and open missing sites manually.":"Tabs requested in saved order.";}),button("Переименовать",()=>{const n=prompt("Название папки",f.name);if(n?.trim()){f.name=n.trim();save();render();}}),button("Копировать",()=>{folders.push({name:f.name+" copy",sites:f.sites.map(s=>[...s])});save();render();}),button("Удалить",()=>{if(confirm("Удалить папку?")){folders.splice(i,1);save();render();}}));const list=document.createElement("ol");f.sites.forEach((s,j)=>{const li=document.createElement("li");li.draggable=true;li.ondragstart=e=>e.dataTransfer.setData("text/plain",String(j));li.ondragover=e=>e.preventDefault();li.ondrop=e=>{e.preventDefault();const from=Number(e.dataTransfer.getData("text/plain"));if(Number.isInteger(from)&&from>=0&&from<f.sites.length){f.sites.splice(j,0,f.sites.splice(from,1)[0]);save();render();}};li.append(linkItem(s),button("↑",()=>{if(j>0){[f.sites[j-1],f.sites[j]]=[f.sites[j],f.sites[j-1]];save();render();}}),button("↓",()=>{if(j<f.sites.length-1){[f.sites[j+1],f.sites[j]]=[f.sites[j],f.sites[j+1]];save();render();}}),button("Убрать",()=>{f.sites.splice(j,1);save();render();}));list.append(li);});card.append(list);const select=document.createElement("select");select.className="hubInput";links.forEach((s,j)=>{const o=document.createElement("option");o.value=j;o.textContent=s[0];select.append(o);});card.append(select,button("Добавить сайт",()=>{f.sites.push([...links[Number(select.value)]]);save();render();}),button("Своя ссылка",()=>{const u=prompt("Site URL (https://...)");if(!valid(u)){if(u)status.textContent="Invalid URL";return;}const n=prompt("Название сайта",new URL(u).hostname);if(n?.trim()){f.sites.push([n.trim(),u]);save();render();}}));root.append(card);});}
 $("newFolder").onclick=()=>{const n=prompt("Название папки");if(n?.trim()){folders.push({name:n.trim(),sites:[]});save();render();}};
 save();render();navigate("Home");
})();
