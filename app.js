/* =========================================================
   إعدادات وِجهة: عدّل بيانات التواصل والمنتجات من هذا الملف فقط
   رقم واتساب: اكتب كود الدولة ثم الرقم بدون + أو مسافات.
   مثال مصر: 201012345678
   ========================================================= */
const SITE_CONFIG = {
  whatsapp: "201000000000", // استبدل الرقم برقم واتساب الحقيقي
  email: "hello@wijha.com",
  facebook: "https://www.facebook.com/",
  instagram: "https://www.instagram.com/",
  tiktok: "https://www.tiktok.com/"
};

const CATEGORIES = [
  {id:"real-estate",name:"عقارات",icon:"⌂"},
  {id:"cars",name:"سيارات",icon:"▰"},
  {id:"men",name:"ملابس رجالي",icon:"♙"},
  {id:"women",name:"ملابس حريمي",icon:"♧"},
  {id:"electronics",name:"إلكترونيات",icon:"▣"},
  {id:"beauty",name:"الصحة والجمال",icon:"✧"},
  {id:"shoes",name:"أحذية",icon:"◒"}
];

let PRODUCTS = [];

const PAGE_SIZE = 30;
let activeCategory = "all";
let currentPage = 1;
let searchTerm = "";
let sortMode = "default";

const $ = (selector) => document.querySelector(selector);
const money = (value) => new Intl.NumberFormat("ar-EG").format(value) + " ج.م";
const categoryName = (id) => CATEGORIES.find(c => c.id === id)?.name || "منتجات";
const waLink = (message) => `https://wa.me/${SITE_CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;

function renderCategories(){
  const all = [{id:"all",name:"كل المنتجات",icon:"✦"}];
  $("#categoryGrid").innerHTML = [...all,...CATEGORIES].map(cat => {
    const count = cat.id === "all" ? PRODUCTS.length : PRODUCTS.filter(p=>p.category===cat.id).length;
    return `<button class="category-card ${activeCategory===cat.id?"selected":""}" data-category="${cat.id}">
      <span class="category-icon">${cat.icon}</span><strong>${cat.name}</strong><small>${count} منتجات</small>
    </button>`;
  }).join("");
  $("#categoryGrid").querySelectorAll("[data-category]").forEach(btn=>btn.addEventListener("click",()=>{
    activeCategory=btn.dataset.category;currentPage=1;renderCategories();renderProducts();
    $("#products").scrollIntoView({behavior:"smooth"});
  }));
}

function getVisibleProducts(){
  let list = PRODUCTS.filter(p => (activeCategory==="all" || p.category===activeCategory) &&
    (p.name.toLowerCase().includes(searchTerm) || p.description.toLowerCase().includes(searchTerm)));
  if(sortMode==="low") list.sort((a,b)=>a.price-b.price);
  if(sortMode==="high") list.sort((a,b)=>b.price-a.price);
  return list;
}

function renderProducts(){
  const list=getVisibleProducts();
  const pages=Math.max(1,Math.ceil(list.length/PAGE_SIZE));
  if(currentPage>pages) currentPage=pages;
  const shown=list.slice((currentPage-1)*PAGE_SIZE,currentPage*PAGE_SIZE);
  $("#productsTitle").textContent=activeCategory==="all"?"أحدث المنتجات":`منتجات ${categoryName(activeCategory)}`;
  $("#productsSubtitle").textContent=activeCategory==="all"?"تصفح مجموعة متنوعة من المنتجات المختارة.":`اكتشف منتجات فئة ${categoryName(activeCategory)} وتواصل مباشرة مع المعلن.`;
  $("#resultCount").textContent=`${list.length} منتج`;
  $("#productGrid").innerHTML=shown.map(p=>`
    <article class="product-card" data-product="${p.id}" tabindex="0" role="button" aria-label="عرض ${p.name}">
      <div class="product-photo"><img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=80'"><span class="product-tag">${categoryName(p.category)}</span></div>
      <div class="product-info"><span class="product-category">${categoryName(p.category)}</span><h3>${p.name}</h3><div class="product-bottom"><strong class="product-price">${money(p.price)}</strong><span class="view-product">←</span></div></div>
    </article>`).join("");
  $("#emptyState").hidden=shown.length!==0;
  $("#productGrid").querySelectorAll("[data-product]").forEach(card=>{
    const open=()=>openProduct(Number(card.dataset.product));
    card.addEventListener("click",open);
    card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}});
  });
  renderPagination(pages);
}

function renderPagination(pages){
  const el=$("#pagination");
  if(pages<=1){el.innerHTML="";return;}
  let html=`<button class="page-btn" data-page="${currentPage-1}" ${currentPage===1?"disabled":""}>السابق</button>`;
  for(let i=1;i<=pages;i++) html+=`<button class="page-btn ${i===currentPage?"active":""}" data-page="${i}">${i}</button>`;
  html+=`<button class="page-btn" data-page="${currentPage+1}" ${currentPage===pages?"disabled":""}>التالي</button>`;
  el.innerHTML=html;
  el.querySelectorAll("[data-page]").forEach(btn=>btn.addEventListener("click",()=>{
    const next=Number(btn.dataset.page);if(next<1||next>pages)return;
    currentPage=next;renderProducts();$("#products").scrollIntoView({behavior:"smooth"});
  }));
}

function openProduct(id){
  const p=PRODUCTS.find(item=>item.id===id);if(!p)return;
  $("#modalImage").src=p.image;$("#modalImage").alt=p.name;
  $("#modalCategory").textContent=categoryName(p.category);
  $("#modalName").textContent=p.name;$("#modalDescription").textContent=p.description;
  $("#modalPrice").textContent=money(p.price);
  $("#modalWhatsApp").href=waLink(`مرحباً، أريد معرفة المزيد من التفاصيل عن المنتج: ${p.name}\nالسعر المعروض: ${money(p.price)}\nهل المنتج متاح؟`);
  $("#productModal").classList.add("open");$("#productModal").setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
}
function closeModal(){
  $("#productModal").classList.remove("open");$("#productModal").setAttribute("aria-hidden","true");
  document.body.style.overflow="";
}

function setupContact(){
  $("#footerEmail").href=`mailto:${SITE_CONFIG.email}`;
  $("#footerEmail").textContent=SITE_CONFIG.email;
  $("#facebookLink").href=SITE_CONFIG.facebook;
  $("#instagramLink").href=SITE_CONFIG.instagram;
  $("#tiktokLink").href=SITE_CONFIG.tiktok;
  $("#whatsappLink").href=waLink("مرحباً، أريد الاستفسار عن منتجات وِجهة.");
  $("#footerPhone").href=waLink("مرحباً، أريد التواصل مع وِجهة.");
  $("#bannerWhatsApp").href=waLink("مرحباً، أريد المساعدة في العثور على منتج.");
  $("#year").textContent=new Date().getFullYear();
}

$("#searchInput").addEventListener("input",e=>{searchTerm=e.target.value.trim().toLowerCase();currentPage=1;renderProducts();});
$("#sortSelect").addEventListener("change",e=>{sortMode=e.target.value;currentPage=1;renderProducts();});
$("#clearFilter").addEventListener("click",()=>{activeCategory="all";searchTerm="";currentPage=1;$("#searchInput").value="";renderCategories();renderProducts();});
$("#modalClose").addEventListener("click",closeModal);
$("#productModal").addEventListener("click",e=>{if(e.target.id==="productModal")closeModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
$("#menuToggle").addEventListener("click",()=>$("#mainNav").classList.toggle("open"));
$("#mainNav").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>$("#mainNav").classList.remove("open")));

async function initializeStorefront(){
  setupContact();
  try {
    const response = await fetch("products.json", {cache:"no-store"});
    if(!response.ok) throw new Error("تعذر تحميل ملف المنتجات");
    const data = await response.json();
    if(!Array.isArray(data)) throw new Error("تنسيق ملف المنتجات غير صحيح");
    PRODUCTS = data;
    renderCategories();
    renderProducts();
  } catch(error) {
    console.error(error);
    $("#productGrid").innerHTML = '<p class="empty-state">تعذر تحميل المنتجات. تأكد من تشغيل الموقع عبر خادم محلي أو استضافة، ومن وجود ملف products.json بجوار index.html.</p>';
    $("#categoryGrid").innerHTML = "";
  }
}
initializeStorefront();
