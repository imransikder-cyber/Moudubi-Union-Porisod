// --- Big JS: theme, lightbox, lazy gallery, search, notices filter, smooth scroll --- //
const themeSelect = document.getElementById("themeSelect");
const body = document.body;

try {
  // Load saved theme
  const saved = localStorage.getItem("moudubi_theme") || "blue";
  themeSelect.value = saved;
  if (saved === "green") body.classList.add("theme-green");
} catch(e){/* ignore */}

themeSelect.addEventListener("change", ()=>{
  if(themeSelect.value === "green"){
    body.classList.add("theme-green");
    localStorage.setItem("moudubi_theme","green");
  } else {
    body.classList.remove("theme-green");
    localStorage.setItem("moudubi_theme","blue");
  }
});

// smooth scroll for internal links
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click', function(e){
    const target = document.querySelector(this.getAttribute('href'));
    if(target){
      e.preventDefault();
      target.scrollIntoView({behavior:'smooth', block:'start'});
    }
  });
});

// Lazy load gallery images
const galleryImgs = document.querySelectorAll('#galleryGrid img');
const io = new IntersectionObserver((entries, obs)=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      const img = entry.target;
      const src = img.getAttribute('data-src');
      if(src){ img.src = src; img.removeAttribute('data-src'); }
      obs.unobserve(img);
    }
  });
},{rootMargin:'200px'});
galleryImgs.forEach(img => io.observe(img));

// Create accessible lightbox
const lightbox = document.createElement('div');
lightbox.id = 'bigLightbox';
lightbox.style.cssText = 'position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,0.85);z-index:9999';
const lbImg = document.createElement('img');
lbImg.style.maxWidth = '92%';
lbImg.style.maxHeight = '86%';
lbImg.style.borderRadius = '10px';
lbImg.style.boxShadow = '0 20px 60px rgba(0,0,0,0.7)';
lightbox.appendChild(lbImg);
document.body.appendChild(lightbox);

// Open lightbox on click, and enable keyboard nav
let currentIndex = -1;
function openLightboxAt(i){
  const imgs = Array.from(document.querySelectorAll('#galleryGrid img'));
  if(i<0||i>=imgs.length) return;
  const src = imgs[i].src || imgs[i].getAttribute('data-src');
  if(!src) return;
  lbImg.src = src;
  lightbox.style.display = 'flex';
  currentIndex = i;
  document.body.style.overflow = 'hidden';
}
document.addEventListener('click', (e)=>{
  if(e.target.matches('#galleryGrid img')){
    const imgs = Array.from(document.querySelectorAll('#galleryGrid img'));
    openLightboxAt(imgs.indexOf(e.target));
  }
});
lightbox.addEventListener('click', (e)=>{
  if(e.target === lightbox) closeLightbox();
});
function closeLightbox(){ lightbox.style.display='none'; document.body.style.overflow=''; lbImg.src=''; }
document.addEventListener('keydown', (e)=>{
  if(lightbox.style.display === 'flex'){
    if(e.key === 'Escape') closeLightbox();
    if(e.key === 'ArrowRight'){ openLightboxAt(currentIndex+1); }
    if(e.key === 'ArrowLeft'){ openLightboxAt(currentIndex-1); }
  }
});

// Search system: counts matches and highlights first match
const searchBox = document.getElementById('searchBox');
searchBox.addEventListener('keydown', (e)=>{
  if(e.key === 'Enter'){
    e.preventDefault();
    const q = searchBox.value.trim().toLowerCase();
    if(!q) return alert('Type something to search.');
    let foundEls = [];
    document.querySelectorAll('h1,h2,h3,h4,p,div').forEach(el=>{
      if(el.innerText && el.innerText.toLowerCase().includes(q)) foundEls.push(el);
    });
    if(foundEls.length){
      foundEls[0].scrollIntoView({behavior:'smooth', block:'center'});
      foundEls[0].style.transition = 'box-shadow .6s';
      foundEls[0].style.boxShadow = '0 8px 30px rgba(255,200,0,0.3)';
      setTimeout(()=> foundEls[0].style.boxShadow = '', 1800);
      alert(`Found ${foundEls.length} matches — jumped to the first one.`);
    } else alert('No matches found.');
  }
});

// Notice filter (very small): allow filtering by year keyword
function filterNotices(keyword){
  document.querySelectorAll('.notice').forEach(n=>{
    n.style.display = (keyword==='' || n.innerText.toLowerCase().includes(keyword.toLowerCase())) ? '' : 'none';
  });
}
// Quick example: expose to global for manual testing
window.filterNotices = filterNotices;

// Footer year
try{ document.getElementById('year').textContent = new Date().getFullYear(); }catch(e){}