// VIP 35: Formgong üzerinden isimsiz yorum toplama ve gösterme
(function () {
  const alan = document.getElementById("yorumlar");
  if (!alan) return;
  const anahtar = "fk_74q24uiXHqzRMEQZf9dsJ6BW";
  const stil = document.createElement("style");
  stil.textContent = [
    "#yorumlar .yorum-yildizlar{display:flex;flex-wrap:wrap;gap:8px;border:0;padding:0;margin:0}",
    "#yorumlar .yorum-yildizlar legend{font-weight:700;margin-bottom:10px}",
    "#yorumlar .yorum-yildizlar label{display:flex;align-items:center;gap:4px;border:1px solid #ccd5e2;border-radius:10px;padding:8px;cursor:pointer}",
    "#yorumlar .yorum-yildizlar input{width:auto;margin:0}",
    "#yorumlar .yorum-kart{background:white;border:1px solid #dce4ee;border-radius:14px;padding:16px;margin:12px 0}",
    "#yorumlar .yorum-kart p{white-space:pre-wrap;overflow-wrap:anywhere}",
    "#yorumlar .yorum-puan{color:#855900;font-weight:800}"
  ].join("\n");
  document.head.appendChild(stil);
  alan.innerHTML = [
    '<div class="wrap">',
    '<span class="eyebrow" style="color:#87600a">Müşteri deneyimleri</span>',
    '<h2>⭐ Müşteri Yorumları</h2>',
    '<p class="intro">Taşınma deneyiminizi puanlayın. Yorumunuz isimsiz yayımlanır.</p>',
    '<div class="card"><form id="vipYorumFormu">',
    '<fieldset class="yorum-yildizlar"><legend>Puanınız</legend>',
    [5,4,3,2,1].map(function (n) {
      return '<label><input type="radio" name="rating" value="' + n +
        '" required> ' + "★".repeat(n) + ' (' + n + ')</label>';
    }).join(""),
    '</fieldset>',
    '<label>Yorumunuz<textarea name="testimonial" rows="4" maxlength="2000" required placeholder="İsim, telefon veya adres yazmayın."></textarea></label>',
    '<input name="botcheck" type="text" hidden tabindex="-1" autocomplete="off">',
    '<button class="cta send" type="submit">Yorumu Gönder</button>',
    '<p class="hint">Yorumunuz kontrol edildikten sonra burada görünebilir. Gönderim Formgong üzerinden yapılır.</p>',
    '<p id="vipYorumDurum" role="status" class="hint"></p>',
    '</form></div>',
    '<h3>Yayımlanan yorumlar</h3>',
    '<p id="vipYorumOzet" class="intro"></p>',
    '<div id="vipYorumListesi" aria-live="polite"></div>',
    '</div>'
  ].join("");
  const form = document.getElementById("vipYorumFormu");
  const durum = document.getElementById("vipYorumDurum");
  const liste = document.getElementById("vipYorumListesi");
  const ozet = document.getElementById("vipYorumOzet");
  async function yorumlariGetir() {
    try {
      const cevap = await fetch("https://formgong.com/reviews/" + anahtar + ".json");
      if (cevap.status === 404) {
        ozet.textContent = "Henüz yayımlanan yorum yok.";
        return;
      }
      if (!cevap.ok) throw new Error("Yorumlar yüklenemedi.");
      const veri = await cevap.json();
      liste.replaceChildren();
      if (!Array.isArray(veri.reviews) || !veri.reviews.length) {
        ozet.textContent = "Henüz yayımlanan yorum yok.";
        return;
      }
      ozet.textContent = "Ortalama " + Number(veri.average).toFixed(1) +
        " / 5 · " + Number(veri.count) + " yorum";
      veri.reviews.forEach(function (yorum) {
        const puan = Number(yorum.rating);
        if (!Number.isInteger(puan) || puan < 1 || puan > 5) return;
        const kart = document.createElement("article");
        kart.className = "yorum-kart";
        const yildiz = document.createElement("div");
        yildiz.className = "yorum-puan";
        yildiz.textContent = "★".repeat(puan) + " · İsimsiz müşteri";
        const metin = document.createElement("p");
        metin.textContent = String(yorum.body || "");
        kart.append(yildiz, metin);
        liste.appendChild(kart);
      });
    } catch (_) {
      ozet.textContent = "Yorumlar şu anda yüklenemedi. Lütfen sayfayı yenileyin.";
    }
  }
  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const dugme = form.querySelector("button[type=submit]");
    const alanlar = new FormData(form);
    alanlar.set("access_key", anahtar);
    alanlar.set("_lang", "tr");
    dugme.disabled = true;
    durum.textContent = "Gönderiliyor…";
    try {
      const cevap = await fetch("https://formgong.com/submit", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: alanlar
      });
      const sonuc = await cevap.json();
      if (!cevap.ok || sonuc.success !== true) throw new Error("Gönderilemedi.");
      form.reset();
      durum.textContent = "Teşekkürler. Yorumunuz onay için alındı.";
    } catch (_) {
      durum.textContent = "Yorum gönderilemedi. Lütfen tekrar deneyin.";
    } finally {
      dugme.disabled = false;
    }
  });
  yorumlariGetir();
})();
