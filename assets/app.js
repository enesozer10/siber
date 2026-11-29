// Yeni ders ekleyince sadece bu listeye bir satır ekle.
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

// Sayfa dersler/ içindeyse bir üst klasöre çık, ana sayfadaysa çıkma
const kok = location.pathname.includes("/dersler/") ? "../" : "";

const menu = document.getElementById("menu");
if (menu) {
  menu.innerHTML =
    `<a href="${kok}index.html">Ana Sayfa</a>` +
    dersler.map(d => `<a href="${kok}dersler/${d.dosya}">${d.ad}</a>`).join("");
}
