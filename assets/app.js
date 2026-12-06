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
  `<a class="ust-link ara-link" href="${kok}index.html#ara">Ara</a>` +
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

/* =====================================================================
   ARAMA
   ===================================================================== */

/* Türkçe harfleri sadeleştir (ağ = ag, IP = ip). Uzunluğu değiştirmez. */
const KATLA = { "İ": "i", "I": "i", "ı": "i", "Ş": "s", "ş": "s", "Ğ": "g", "ğ": "g",
                "Ü": "u", "ü": "u", "Ö": "o", "ö": "o", "Ç": "c", "ç": "c", "â": "a", "î": "i", "û": "u" };
const fold = t => t.replace(/[İIıŞşĞğÜüÖöÇçâîû]/g, c => KATLA[c]).toLowerCase();

/* Tam kelime: kelimenin önünde ve arkasında harf/rakam olmamalı */
const kelimeRe = k => new RegExp("(?<![a-z0-9])" + k + "(?![a-z0-9])", "g");

function aralikBul(f, res) {
  const r = [];
  res.forEach(re => {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(f))) r.push([m.index, m.index + m[0].length]);
  });
  r.sort((x, y) => x[0] - y[0]);
  const out = [];
  r.forEach(x => {
    const son = out[out.length - 1];
    if (son && x[0] <= son[1]) son[1] = Math.max(son[1], x[1]);
    else out.push(x);
  });
  return out;
}

function isaretliHtml(metin, res) {
  const f = fold(metin);
  if (f.length !== metin.length) return esc(metin);
  let html = "", son = 0;
  aralikBul(f, res).forEach(([a, b]) => {
    html += esc(metin.slice(son, a)) + "<mark>" + esc(metin.slice(a, b)) + "</mark>";
    son = b;
  });
  return html + esc(metin.slice(son));
}

/* Bir dersin dosyasını okuyup bölümlerine ayır */
async function dersYukle(klasor, d) {
  try {
    const r = await fetch(kok + klasor + "/" + d.dosya);
    if (!r.ok) return null;
    const doc = new DOMParser().parseFromString(await r.text(), "text/html");
    // Blok etiketlerin arasına boşluk koy ki kelimeler birbirine yapışmasın
    doc.querySelectorAll("p,li,h1,h2,h3,h4,h5,h6,div,td,th,tr,pre,br,header,ul,ol,table").forEach(e => {
      e.prepend(" ");
      e.append(" ");
    });
    return [...doc.querySelectorAll("article.lesson-article")].map(a => {
      const h1 = a.querySelector("h1");
      const metin = a.textContent.replace(/\s+/g, " ").trim();
      const g = a.querySelector(".training-markdown");
      const govde = (g ? g.textContent : a.textContent).replace(/\s+/g, " ").trim();
      return {
        govde,
        gf: fold(govde),
        baslik: h1 ? h1.textContent.trim() : "Bölüm",
        basliklar: [...a.querySelectorAll("h1,h2,h3,h4,h5")].map(h => h.textContent.replace(/\s+/g, " ").trim()),
        metin,
        f: fold(metin),
      };
    });
  } catch (e) {
    return null;
  }
}

let indeks = [];
let indeksHazir = false;
const yuklenecekler = [
  ...dersler.map(d => ["dersler", d]),
  ...notlar.map(d => ["notlarim", d]),
];
const indeksSoz = Promise.all(yuklenecekler.map(async ([klasor, d]) => {
  const bolumler = await dersYukle(klasor, d);
  sayilar[klasor + d.dosya] = bolumler ? bolumler.length : null;
  return bolumler ? { klasor, d, bolumler } : null;
})).then(liste => {
  indeks = liste.filter(Boolean);
  indeksHazir = true;
  yanMenuCiz();
  anaListeCiz();
});

function aramaYap(q) {
  const kelimeler = fold(q).split(/[^a-z0-9]+/).filter(Boolean);
  if (!kelimeler.length || kelimeler.join("").length < 2) return null;
  const res = kelimeler.map(kelimeRe);
  const hepsi = f => res.every(re => { re.lastIndex = 0; return re.test(f); });
  const sonuc = [];

  indeks.forEach(({ klasor, d, bolumler }) => {
    if (hepsi(fold(d.ad))) sonuc.push({ tur: "ders", puan: 200, klasor, d, n: 0, say: bolumler.length });
    bolumler.forEach((b, i) => {
      if (!hepsi(b.f)) return;
      const bas = b.basliklar.find(h => hepsi(fold(h)));
      let adet = 0;
      res.forEach(re => { re.lastIndex = 0; adet += (b.f.match(re) || []).length; });
      sonuc.push({ tur: "bolum", puan: (bas ? 100 : 0) + Math.min(adet, 50), klasor, d, n: i, b, bas });
    });
  });
  sonuc.sort((x, y) => y.puan - x.puan);
  return { kelimeler, res, sonuc };
}

function parcaHtml(o, res) {
  if (o.tur === "ders") return `${o.say} bölümlü ders`;
  if (o.bas) return `<span class="ara-etiket">Başlık</span> ${isaretliHtml(o.bas, res)}`;
  const ilk = o.b.gf.length === o.b.govde.length ? aralikBul(o.b.gf, res)[0] : null;
  if (!ilk) return isaretliHtml(o.b.baslik, res);
  const bas = Math.max(0, ilk[0] - 60);
  const son = Math.min(o.b.govde.length, ilk[1] + 110);
  const parca = o.b.govde.slice(bas, son);
  return (bas > 0 ? "… " : "") + isaretliHtml(parca, res) + (son < o.b.govde.length ? " …" : "");
}

const araKutu = document.getElementById("ara-kutu");
if (araKutu) {
  const araSonuc = document.getElementById("ara-sonuc");
  const listeAlani = document.getElementById("liste-alani");
  let sonKelimeler = [];
  let zamanlayici;

  async function araCalistir() {
    const q = araKutu.value.trim();
    if (!q) {
      araSonuc.hidden = true;
      araSonuc.innerHTML = "";
      listeAlani.hidden = false;
      return;
    }
    araSonuc.hidden = false;
    listeAlani.hidden = true;
    if (!indeksHazir) {
      araSonuc.innerHTML = `<div class="ara-bilgi">Dersler taranıyor…</div>`;
      await indeksSoz;
      if (araKutu.value.trim() !== q) return;
    }
    if (!indeks.length) {
      araSonuc.innerHTML = `<div class="ara-bilgi">Arama için siteyi Live Server ile aç (dosyaya çift tıklayarak açınca çalışmaz).</div>`;
      return;
    }
    const a = aramaYap(q);
    if (!a) {
      araSonuc.innerHTML = `<div class="ara-bilgi">En az 2 harf yaz.</div>`;
      return;
    }
    sonKelimeler = a.kelimeler;
    if (!a.sonuc.length) {
      araSonuc.innerHTML = `<div class="ara-bilgi">Sonuç bulunamadı. (Tam kelime aranır: "tc" yazınca "tcp" çıkmaz.)</div>`;
      return;
    }
    const goster = a.sonuc.slice(0, 60);
    araSonuc.innerHTML =
      `<div class="ara-ozet">${a.sonuc.length} sonuç${a.sonuc.length > 60 ? " (ilk 60 gösteriliyor)" : ""}</div>` +
      goster.map(o => {
        const yol = o.tur === "ders"
          ? `${esc(o.d.ad)}<span class="ara-etiket">Ders</span>`
          : `${esc(o.d.ad)} › ${o.n + 1}. ${esc(o.b.baslik)}`;
        const href = `${kok}${o.klasor}/${o.d.dosya}` + (o.tur === "bolum" ? `#bolum-${o.n + 1}` : "");
        return `<a class="ara-oge" href="${href}" data-dosya="${esc(o.d.dosya)}" data-n="${o.n}">` +
               `<div class="ara-yol">${yol}</div><div class="ara-parca">${parcaHtml(o, a.res)}</div></a>`;
      }).join("");
  }

  araKutu.addEventListener("input", () => {
    clearTimeout(zamanlayici);
    zamanlayici = setTimeout(araCalistir, 200);
  });
  araKutu.addEventListener("keydown", e => {
    if (e.key === "Escape") { araKutu.value = ""; araCalistir(); }
  });
  araSonuc.addEventListener("click", e => {
    const a = e.target.closest(".ara-oge");
    if (!a) return;
    try {
      sessionStorage.setItem("siber-ara", JSON.stringify({ k: sonKelimeler, d: a.dataset.dosya, b: +a.dataset.n + 1 }));
    } catch (err) {}
  });

  const araLink = document.querySelector(".ara-link");
  if (araLink) araLink.addEventListener("click", e => {
    e.preventDefault();
    document.getElementById("ara").scrollIntoView();
    araKutu.focus();
  });
  if (location.hash === "#ara") araKutu.focus();
}

/* Arama sonucundan gelince bulunan kelimeleri sayfada işaretle ve oraya kaydır */
function aramaIsaretiUygula() {
  let v = null;
  try {
    v = JSON.parse(sessionStorage.getItem("siber-ara"));
    sessionStorage.removeItem("siber-ara");
  } catch (e) { return; }
  if (!v || v.d !== suAnDosya || v.b !== aktif + 1) return;

  const res = v.k.map(kelimeRe);
  const kap = makaleler[aktif];
  const gezgin = document.createTreeWalker(kap, NodeFilter.SHOW_TEXT);
  const dugumler = [];
  while (gezgin.nextNode()) dugumler.push(gezgin.currentNode);

  dugumler.forEach(n => {
    const s = n.nodeValue;
    const f = fold(s);
    if (f.length !== s.length) return;
    const ar = aralikBul(f, res);
    if (!ar.length) return;
    const parca = document.createDocumentFragment();
    let son = 0;
    ar.forEach(([a, b]) => {
      if (a > son) parca.append(s.slice(son, a));
      const m = document.createElement("mark");
      m.className = "ara-isaret";
      m.textContent = s.slice(a, b);
      parca.append(m);
      son = b;
    });
    if (son < s.length) parca.append(s.slice(son));
    n.replaceWith(parca);
  });
  const ilk = kap.querySelector(".ara-isaret");
  if (ilk) ilk.scrollIntoView({ block: "center" });
}
if (makaleler.length) aramaIsaretiUygula();
