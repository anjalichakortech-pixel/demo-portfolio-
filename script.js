const $ = s => document.querySelector(s), $$ = s => document.querySelectorAll(s);
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

$$("[data-name]").forEach(e => e.textContent = DATA.name);
document.title = "Portfolio | " + DATA.name;
$("#mail").href = "mailto:" + DATA.email;
$("#mailText").textContent = DATA.email;
$("#linkedin").href = DATA.linkedin;
$("#github").href = DATA.github;

$("#skillGrid").innerHTML = DATA.skills.map(([t,d]) => `<article class="card glass tilt reveal"><h3>${t}</h3><p>${d}</p></article>`).join("");
$("#awards").innerHTML = DATA.achievements.map(([t,d]) => `<li class="glass reveal"><h3>${t}</h3><p>${d}</p></li>`).join("");

function showProjects(cat){
  $("#projectGrid").innerHTML = DATA.projects.filter(p => cat==="All" || p.category===cat).map(p => `
  <article class="project glass tilt">
   <div class="shot ${p.category}">${p.image ? `<img src="${p.image}" alt="${p.title} screenshot" loading="lazy">` : "<span>Your screenshot</span>"}</div>
   <h3>${p.title}</h3><p>${p.text}</p>
   <a class="btn ghost" href="${p.link}" ${p.link!=="#" ? 'target="_blank" rel="noopener"' : ""}>View live project</a>
  </article>`).join("");
  $$("#filters button").forEach(b => b.classList.toggle("on", b.dataset.c===cat));
}
const cats = {All:"All",Web:"Web Development",AI:"AI Projects",Design:"Creative Designs",Video:"Video Editing"};
$("#filters").innerHTML = Object.entries(cats).map(([k,v]) => `<button data-c="${k}">${v}</button>`).join("");
$("#filters").onclick = e => e.target.dataset.c && showProjects(e.target.dataset.c);
showProjects("All");

function step(i){
  const [t,d] = DATA.journey[i];
  $("#stage").innerHTML = `<h3>${t}</h3><p>${d}</p>`;
  $$("#tabs button").forEach((b,n) => { b.classList.toggle("on", n<=i); b.setAttribute("aria-selected", n===i); });
}
$("#tabs").innerHTML = DATA.journey.map(([t],i) => `<button role="tab" data-i="${i}">${t}</button>`).join("");
$("#tabs").onclick = e => e.target.dataset.i && step(+e.target.dataset.i);
step(0);

// typing
const words = DATA.skills.map(s => s[0]);
let w = 0, c = 0, del = false;
(function type(){
  c += del ? -1 : 1;
  $("#typed").textContent = words[w].slice(0,c);
  let wait = del ? 35 : 75;
  if(!del && c===words[w].length){ del = true; wait = 1400; }
  else if(del && c===0){ del = false; w = (w+1) % words.length; }
  setTimeout(type, wait);
})();

// reveal, menu, progress, loader
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))), {threshold:.12});
$$(".reveal, h2").forEach(e => io.observe(e));
$("#menu").onclick = () => $("#menu").setAttribute("aria-expanded", $("header").classList.toggle("open"));
$("nav").onclick = () => $("header").classList.remove("open");
addEventListener("scroll", () => $("#bar").style.transform = `scaleX(${scrollY/(document.body.scrollHeight-innerHeight)})`, {passive:true});
setTimeout(() => $("#loader").classList.add("done"), 700);

// cursor + 3D tilt (mouse only)
let mx = 0, my = 0;
if(matchMedia("(pointer:fine)").matches && !still){
  document.body.classList.add("fine");
  addEventListener("pointermove", e => {
    mx = e.clientX/innerWidth - .5; my = e.clientY/innerHeight - .5;
    $("#cursor").style.translate = `${e.clientX}px ${e.clientY}px`;
    $("#cursor").classList.toggle("big", !!e.target.closest("a,button"));
    $$(".tilt").forEach(el => el.style.transform = "");
    const t = e.target.closest(".tilt");
    if(t){ const r = t.getBoundingClientRect();
      t.style.transform = `perspective(800px) rotateX(${-((e.clientY-r.top)/r.height-.5)*10}deg) rotateY(${((e.clientX-r.left)/r.width-.5)*10}deg)`; }
  });
}

// 3D background: a rotating torus of points that unwinds into a wave as you scroll
const cv = $("#bg"), x = cv.getContext("2d");
let W, H;
function size(){ W = cv.width = innerWidth; H = cv.height = innerHeight; }
addEventListener("resize", size); size();
const N = innerWidth < 700 ? 420 : 900;
const pts = Array.from({length:N}, (_,i) => [i/N*Math.PI*2*23, i/N*Math.PI*2]);
function draw(time){
  const t = still ? 0 : time/4000, m = Math.min(scrollY/H, 1), R = Math.min(W,H)*.38;
  x.clearRect(0,0,W,H);
  pts.forEach(([a,b],i) => {
    let px = (1+.38*Math.cos(a))*Math.cos(b), py = .38*Math.sin(a), pz = (1+.38*Math.cos(a))*Math.sin(b);
    px += ((i/N*4-2) - px)*m;
    py += (Math.sin(i/30+t*3)*.35 + .7 - py)*m;
    const ry = t + mx, rx = .9*(1-m) + my;
    const X = px*Math.cos(ry) - pz*Math.sin(ry)*(1-m), Z = px*Math.sin(ry)*(1-m) + pz*Math.cos(ry);
    const Y = py*Math.cos(rx) - Z*Math.sin(rx), d = 3/(3 + py*Math.sin(rx) + Z*Math.cos(rx));
    x.fillStyle = `hsla(${225 + (i/N)*60},90%,70%,${(.55-.3*m)*d})`;
    x.fillRect(W*(.5+.18*(1-m)) + X*R*d, H/2 + Y*R*d, 2*d, 2*d);
  });
  if(!still) requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
