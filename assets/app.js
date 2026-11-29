/* =====================================================================
   DERS LİSTESİ: yeni ders eklerken SADECE buraya bir satır ekle.
   ad    -> menüde görünen isim
   dosya -> dersler/ klasöründeki dosya adı (harfi harfine aynı)
   ===================================================================== */
const dersler = [
  { ad: "Siber Güvenliğe Giriş", dosya: "siber-guvenlige-giris.html" },
  { ad: "Cyber Kill Chain", dosya: "cyber-kill-chain.html"},
  { ad: "Olay Müdahale Yaşam Döngüsü", dosya: "olay-mudahale-yasam-dongusu.html"},
  { ad: "Ağ Temelleri", dosya: "ag-temelleri.html" },
  { ad: "Web Temelleri", dosya: "web-temelleri.html" },
  { ad: "LLM Güvenliği Temelleri", dosya: "llm-guvenligi-temelleri.html" },
  { ad: "OSINT ile Bilgi Toplama", dosya: "osint-ile-bilgi-toplama.html" },
  { ad: "Kriptoloji Temelleri", dosya: "kriptoloji-temelleri.html" },
  { ad: "Linux Temelleri", dosya: "linux-temelleri.html" },
  { ad: "Ağ Trafiği Analizi", dosya: "ag-trafigi-analizi.html" },
  { ad: "Nmap ile Ağ Tarama", dosya: "nmap-ile-ag-tarama.html" },
  { ad: "Metasploit ile Framework Kullanımı", dosya: "metasploit-ile-framework-kullanimi.html" }
];

// Kendi notların için (notlarim/ klasörüne koy). Boşsa hiç görünmez.
const notlar = [
  // { ad: "Komut Listem", dosya: "komutlar.html" },
];

/* ===================== Buradan aşağısına dokunma ===================== */

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const altKlasor = /\/(dersler|notlarim)\//.test(location.pathname);
const kok = altKlasor ? "../" : "";
const suAnDosya = decodeURIComponent(location.pathname.split("/").pop());

const makaleler = [...document.querySelectorAll("article.lesson-article")];
let aktif = 0;
let sayilar = {};

const bolumBasligi = a => {
  const h = a.querySelector("h1");
  return h ? h.textContent.trim() : "Bölüm";
};

/* ---------- Üst çubuk ---------- */
let menu = document.getElementById("menu");
if (!menu) {
  menu = document.createElement("nav");
  menu.id = "menu";
  document.body.prepend(menu);
}
menu.innerHTML =
  `<button id="sb-ac" aria-label="Menüyü aç">☰</button>` +
  `<a class="marka" href="${kok}index.html">Siber Güvenlik</a>` +
  `<a class="ust-link" href="${kok}index.html#dersler">Dersler</a>` +
  (notlar.length ? `<a class="ust-link" href="${kok}index.html#notlar">Notlarım</a>` : "");

/* ---------- Yan menü ---------- */
const yan = document.createElement("aside");
yan.id = "yan-menu";
const perde = document.createElement("div");
perde.id = "perde";
document.body.append(yan, perde);

const yanAc = () => {
  document.body.classList.add("yan-acik");
  const a = yan.querySelector(".sb-bolum .aktif");
  if (a) a.scrollIntoView({ block: "center" });
};
const yanKapat = () => document.body.classList.remove("yan-acik");

document.getElementById("sb-ac").onclick = () =>
  document.body.classList.contains("yan-acik") ? yanKapat() : yanAc();
perde.onclick = yanKapat;
document.addEventListener("keydown", e => { if (e.key === "Escape") yanKapat(); });

yan.addEventListener("click", e => {
  if (e.target.id === "sb-kapat") return yanKapat();
  const a = e.target.closest(".sb-bolum a");
  if (a) {
    e.preventDefault();
    git(+a.dataset.k);
    yanKapat();
  }
});

function yanMenuCiz() {
  const grup = (baslik, liste, klasor) => {
    if (!liste.length) return "";
    const maddeler = liste.map(d => {
      const buAktif = d.dosya === suAnDosya && location.pathname.includes("/" + klasor + "/");
      const sayi = buAktif && makaleler.length ? makaleler.length : sayilar[klasor + d.dosya];
      let s = `<li><a class="sb-ders${buAktif ? " aktif" : ""}" href="${kok}${klasor}/${d.dosya}">` +
              `<span>${esc(d.ad)}</span>${sayi ? `<small>${sayi} bölüm</small>` : ""}</a>`;
      if (buAktif && makaleler.length) {
        s += `<ol class="sb-bolum">` +
          makaleler.map((m, k) =>
            `<li><a href="#bolum-${k + 1}" data-k="${k}" class="${k === aktif ? "aktif" : ""}">${k + 1}. ${esc(bolumBasligi(m))}</a></li>`
          ).join("") + `</ol>`;
      }
      return s + "</li>";
    }).join("");
    return `<h3>${baslik}</h3><ul>${maddeler}</ul>`;
  };
  yan.innerHTML =
    `<div class="sb-ust"><strong>Siber Güvenlik</strong><button id="sb-kapat" aria-label="Kapat">✕</button></div>` +
    grup("Dersler", dersler, "dersler") +
    grup("Notlarım", notlar, "notlarim");
}

/* ---------- Bölüm bölüm ilerleme (ders sayfaları) ---------- */
let pager = null;
if (makaleler.length) {
  pager = document.createElement("div");
  pager.className = "pager";
  makaleler[makaleler.length - 1].after(pager);
}

function pagerCiz() {
  if (!pager) return;
  const n = makaleler.length;
  pager.innerHTML =
    `<button class="pg-onceki"${aktif === 0 ? " disabled" : ""}>← Önceki</button>` +
    `<span class="pg-sayac">${aktif + 1} / ${n}</span>` +
    `<button class="pg-sonraki"${aktif === n - 1 ? " disabled" : ""}>Sonraki →</button>`;
  pager.querySelector(".pg-onceki").onclick = () => git(aktif - 1);
  pager.querySelector(".pg-sonraki").onclick = () => git(aktif + 1);
}

function git(i, kaydir = true) {
  if (i < 0 || i >= makaleler.length) return;
  aktif = i;
  makaleler.forEach((m, k) => m.classList.toggle("gizli", k !== i));
  try { history.replaceState(null, "", "#bolum-" + (i + 1)); } catch (e) {}
  pagerCiz();
  yanMenuCiz();
  if (kaydir) window.scrollTo({ top: 0 });
}

/* ---------- Ana sayfadaki ders listesi ---------- */
function anaListeCiz() {
  const doldur = (id, liste, klasor) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = liste.map((d, i) => {
      const n = sayilar[klasor + d.dosya];
      return `<li><a href="${kok}${klasor}/${d.dosya}"><span class="no">${i + 1}</span>` +
             `<span class="ad">${esc(d.ad)}</span><small>${n ? n + " bölüm" : ""}</small></a></li>`;
    }).join("");
  };
  doldur("ders-listesi", dersler, "dersler");
  doldur("not-listesi", notlar, "notlarim");
  const nb = document.getElementById("notlar-bolumu");
  if (nb) nb.hidden = notlar.length === 0;
}

/* ---------- Her dersin kaç bölümlü olduğunu dosyadan say ---------- */
async function bolumSayisi(klasor, dosya) {
  try {
    const r = await fetch(kok + klasor + "/" + dosya);
    if (!r.ok) return null;
    const t = await r.text();
    return (t.match(/<article[^>]*lesson-article/g) || []).length;
  } catch (e) {
    return null;
  }
}

/* ---------- En üste dön ---------- */
const yukari = document.createElement("button");
yukari.id = "yukari";
yukari.textContent = "↑";
yukari.title = "En üste dön";
yukari.setAttribute("aria-label", "En üste dön");
yukari.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
document.body.append(yukari);
window.addEventListener("scroll", () => yukari.classList.toggle("goster", window.scrollY > 400));

/* ---------- Başlat ---------- */
if (makaleler.length) {
  const m = location.hash.match(/^#bolum-(\d+)$/);
  git(m ? Math.min(Math.max(+m[1] - 1, 0), makaleler.length - 1) : 0, false);
} else {
  yanMenuCiz();
}
anaListeCiz();

Promise.all([
  ...dersler.map(d => ["dersler", d]),
  ...notlar.map(d => ["notlarim", d]),
].map(async ([klasor, d]) => {
  sayilar[klasor + d.dosya] = await bolumSayisi(klasor, d.dosya);
})).then(() => { yanMenuCiz(); anaListeCiz(); });
