const sections=[...document.querySelectorAll(".section[data-section]")];
const dots=[...document.querySelectorAll(".nav-dot")];
const currentLabel=document.querySelector(".nav-current");

function setActiveSection(id){
  const index=sections.findIndex(section=>section.id===id);
  if(index<0)return;
  dots.forEach((dot,i)=>dot.classList.toggle("is-active",i===index));
  if(currentLabel)currentLabel.textContent=String(index+1).padStart(2,"0");
}
dots.forEach(dot=>dot.addEventListener("click",()=>{
  document.getElementById(dot.dataset.target)?.scrollIntoView({behavior:"smooth",block:"start"});
}));
const sectionObserver=new IntersectionObserver(entries=>{
  const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
  if(visible)setActiveSection(visible.target.id);
},{threshold:[.2,.4,.6]});
sections.forEach(section=>sectionObserver.observe(section));

// Replace the IDs below with the 11-character IDs from your YouTube URLs.
document.querySelectorAll("[data-video]").forEach(placeholder=>{
  const id=placeholder.dataset.video;
  if(!id||id.includes("YOUTUBE_"))return;
  const iframe=document.createElement("iframe");
  iframe.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1`;
  iframe.title="Portfolio video";
  iframe.loading="lazy";
  iframe.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.allowFullscreen=true;
  iframe.referrerPolicy="strict-origin-when-cross-origin";
  iframe.className="youtube-frame";
  placeholder.replaceWith(iframe);
});
document.addEventListener("visibilitychange",()=>{
  document.body.dataset.pageVisibility=document.hidden?"hidden":"visible";
});
