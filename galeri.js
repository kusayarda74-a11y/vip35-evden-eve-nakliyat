// VIP 35 galeri alanı
(function () {
  const hedef = document.getElementById("fiyat-al") || document.getElementById("yorumlar");
  if (!hedef) return;
  const galeriler = [
    { ad: "Paketleme Galerisi", aciklama: "Eşyaların paketlenme aşamalarını inceleyin.",
      dosyalar: ["paketleme.jpg.jpg"].concat(
        Array.from({ length: 15 }, function (_, i) {
          return "paketleme/" + String(i + 1).padStart(2, "0") + ".jpg.jpg";
        })
      ) },
    { ad: "Nakliye Araçlarımız", aciklama: "Nakliye araçlarımızın fotoğraflarını görün.",
      dosyalar: Array.from({ length: 10 }, function (_, i) {
        const numara = String(i + 1).padStart(2, "0");
        if (["03", "06", "09", "10"].includes(numara)) return "kamyon-" + numara + ".jpg";
        return numara === "08" ? "08jpg.jpg" : numara + ".jpg.jpg";
      }) },
    { ad: "Asansör Kurulumu", aciklama: "Dış taşıma asansörünün kurulumunu inceleyin.",
      dosyalar: ["01.jpg.jpeg", "02.jpg.jpeg", "03.jpg.jpg", "04.jpg.jpeg", "05.jpg.jpeg",
        "06.jpg.jpg", "07.jpg.png", "08.jpg.png", "09.jpg.jpg", "10.jpg.jpg",
        "11.jpg.jpg", "12.jpg.jpg", "13.jpg.jpg", "15.jpg.jpg", "16.jpg.jpg"] }
  ];
  const stil = document.createElement("style");
  stil.textContent = [
    "#vipGaleri .gal-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}",
    "#vipGaleri .gal-kart{padding:0;overflow:hidden;background:#fff;border:1px solid #dce4ee;border-radius:17px;text-align:left;color:#18263c;cursor:pointer;font:inherit}",
    "#vipGaleri .gal-kart img,#vipGaleri .gal-bos{width:100%;height:180px;object-fit:cover;display:grid;place-items:center;background:#e6edf6;color:#53647b}",
    "#vipGaleri .gal-yazi{padding:16px;display:block}",
    "#vipGaleri .gal-yazi b,#vipGaleri .gal-yazi small{display:block;margin-bottom:6px}",
    "#vipGaleri .gal-yazi small{line-height:1.5;font-size:14px}",
    "#vipGaleri .gal-ac{font-weight:750;color:#234777}",
    "#vipGaleriDialog{width:min(900px,94vw);max-height:92vh;border:0;border-radius:18px;padding:16px;background:#101d35;color:white}",
    "#vipGaleriDialog::backdrop{background:rgba(0,0,0,.75)}",
    "#vipGaleriDialog img{display:block;width:100%;max-height:65vh;object-fit:contain;margin:8px auto}",
    "#vipGaleriDialog img[hidden]{display:none}",
    "#vipGaleriDialog .gal-bar{display:flex;align-items:center;justify-content:space-between;gap:8px}",
    "#vipGaleriDialog button{border:1px solid #8192a8;background:#253d60;color:white;padding:9px 14px;border-radius:9px;cursor:pointer;font:inherit}",
    "#vipGaleriDialog button:disabled{opacity:.45;cursor:default}",
    "@media(max-width:760px){#vipGaleri .gal-grid{grid-template-columns:1fr}}"
  ].join("\n");
  document.head.appendChild(stil);
  const bolum = document.createElement("section");
  bolum.id = "vipGaleri";
  bolum.className = "section";
  bolum.innerHTML = '<div class="wrap"><span class="eyebrow" style="color:#87600a">Fotoğraf galerisi</span>' +
    '<h2>Çalışmalarımızdan Kareler</h2><p class="intro">Bir galeri seçerek fotoğrafları büyütebilirsiniz.</p>' +
    '<div class="gal-grid"></div></div>';
  hedef.parentNode.insertBefore(bolum, hedef);
  const dialog = document.createElement("dialog");
  dialog.id = "vipGaleriDialog";
  dialog.setAttribute("aria-label", "Fotoğraf galerisi");
  dialog.innerHTML = '<div class="gal-bar"><strong id="vipGalBaslik"></strong>' +
    '<button type="button" data-kapat>Kapat ✕</button></div>' +
    '<img alt="" hidden><p data-bilgi role="status"></p>' +
    '<div class="gal-bar"><button type="button" data-once>← Önceki</button>' +
    '<span data-sayac></span><button type="button" data-sonra>Sonraki →</button></div>';
  document.body.appendChild(dialog);
  const buyuk = dialog.querySelector("img");
  const bilgi = dialog.querySelector("[data-bilgi]");
  const once = dialog.querySelector("[data-once]");
  const sonra = dialog.querySelector("[data-sonra]");
  let resimler = [], sira = 0, oturum = 0;
  function goster() {
    buyuk.hidden = !resimler.length;
    if (!resimler.length) return;
    buyuk.src = resimler[sira];
    buyuk.alt = dialog.querySelector("#vipGalBaslik").textContent + " " + (sira + 1);
    bilgi.textContent = "";
    dialog.querySelector("[data-sayac]").textContent = (sira + 1) + " / " + resimler.length;
    once.disabled = sonra.disabled = resimler.length < 2;
  }
  async function varMi(adres) {
    try {
      const cevap = await fetch(adres, { method: "HEAD" });
      return cevap.ok ? adres : null;
    } catch (_) {
      return null;
    }
  }
  async function ac(galeri) {
    const buOturum = ++oturum;
    dialog.querySelector("#vipGalBaslik").textContent = galeri.ad;
    resimler = [];
    sira = 0;
    buyuk.hidden = true;
    bilgi.textContent = "Fotoğraflar yükleniyor…";
    dialog.querySelector("[data-sayac]").textContent = "";
    once.disabled = sonra.disabled = true;
    if (!dialog.open) dialog.showModal();
    const bulunan = await Promise.all(galeri.dosyalar.map(varMi));
    if (buOturum !== oturum || !dialog.open) return;
    resimler = bulunan.filter(Boolean);
    if (!resimler.length) {
      bilgi.textContent = "Bu galeriye henüz fotoğraf eklenmedi.";
      return;
    }
    goster();
  }
  dialog.querySelector("[data-kapat]").addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("close", function () { oturum++; });
  dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  once.addEventListener("click", function () { if (sira > 0) { sira--; goster(); } });
  sonra.addEventListener("click", function () { if (sira < resimler.length - 1) { sira++; goster(); } });
  dialog.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft" && sira > 0) { sira--; goster(); }
    if (e.key === "ArrowRight" && sira < resimler.length - 1) { sira++; goster(); }
  });
  galeriler.forEach(function (galeri) {
    const kart = document.createElement("button");
    kart.type = "button";
    kart.className = "gal-kart";
    const resim = document.createElement("img");
    resim.alt = "";
    resim.loading = "lazy";
    resim.src = galeri.dosyalar[0];
    resim.addEventListener("error", function () {
      const bos = document.createElement("span");
      bos.className = "gal-bos";
      bos.textContent = "Fotoğraf bekleniyor";
      resim.replaceWith(bos);
    });
    const yazi = document.createElement("span");
    yazi.className = "gal-yazi";
    const ad = document.createElement("b");
    ad.textContent = galeri.ad;
    const aciklama = document.createElement("small");
    aciklama.textContent = galeri.aciklama;
    const bag = document.createElement("span");
    bag.className = "gal-ac";
    bag.textContent = "Galeriyi aç →";
    yazi.append(ad, aciklama, bag);
    kart.append(resim, yazi);
    kart.addEventListener("click", function () { ac(galeri); });
    bolum.querySelector(".gal-grid").appendChild(kart);
  });
})();
