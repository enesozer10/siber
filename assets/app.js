// Yeni ders ekleyince sadece bu listeye bir satır ekle.
const dersler = [
  { ad: "Siber Güvenliğe Giriş", dosya: "siber-guvenlige-giris.html" },
  { ad: "Ağ Temelleri", dosya: "ag-temelleri.html" },
  { ad: "Web Temelleri", dosya: "web-temelleri.html" },
];

// Sayfa dersler/ içindeyse bir üst klasöre çık, ana sayfadaysa çıkma
const kok = location.pathname.includes("/dersler/") ? "../" : "";

const menu = document.getElementById("menu");
if (menu) {
  menu.innerHTML =
    `<a href="${kok}index.html">Ana Sayfa</a>` +
    dersler.map(d => `<a href="${kok}dersler/${d.dosya}">${d.ad}</a>`).join("");
}
