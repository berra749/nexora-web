// NEXORA eğitim projesi — etkileşimli bölümler
(function () {
  "use strict";

  // Mobil menü
  var toggle = document.querySelector(".navtoggle");
  var nav = document.getElementById("nav");
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); }
  });

  // Yıl
  document.getElementById("year").textContent = new Date().getFullYear();

  // Cuma Güvenlik Kontrolü (işaretler tarayıcıda saklanır)
  var KEY = "nexora-cuma-kontrolu";
  var boxes = Array.prototype.slice.call(document.querySelectorAll("#checklist input"));
  var bar = document.querySelector("#progress span");
  var progress = document.getElementById("progress");
  var label = document.getElementById("progressLabel");

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save(state) {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* gizli modda saklanamayabilir */ }
  }
  function render() {
    var done = boxes.filter(function (b) { return b.checked; }).length;
    bar.style.width = (done / boxes.length * 100) + "%";
    progress.setAttribute("aria-valuenow", String(done));
    label.textContent = done === boxes.length
      ? "Hepsi tamam. Hafta sonuna huzurla girebilirsiniz."
      : done + " / " + boxes.length + " tamamlandı";
  }
  var state = load();
  boxes.forEach(function (b) {
    b.checked = !!state[b.dataset.id];
    b.addEventListener("change", function () { state[b.dataset.id] = b.checked; save(state); render(); });
  });
  document.getElementById("resetCheck").addEventListener("click", function () {
    state = {}; save(state); boxes.forEach(function (b) { b.checked = false; }); render();
  });
  render();

  // Oltalama mini testi (tüm adresler örnek amaçlıdır)
  var mails = [
    { from: "destek@bankaniz-guvenlik.xyz", subject: "ACİL: Hesabınız 24 saat içinde kapatılacak, şifrenizi doğrulayın", phishing: true,
      why: "Acele ettiriyor, alan adı tuhaf ve şifre istiyor. Gerçek bankalar şifrenizi e-postayla sormaz." },
    { from: "muhasebe@sirketiniz.com.tr", subject: "Aralık ayı toplantı notları (ekte değil, ortak klasörde)", phishing: false,
      why: "Tanıdık iç adres, beklenmedik ek ya da bağlantı yok, sizden bir şey istemiyor." },
    { from: "kargo-takip@kargo-teslimat-tr.top", subject: "Paketiniz teslim edilemedi, 4,90 TL gümrük ücretini ödeyin", phishing: true,
      why: "Beklemediğiniz bir kargo, küçük bir ödeme talebi ve şüpheli alan adı: klasik oltalama kalıbı." },
    { from: "it@sirketiniz.com.tr", subject: "Bu akşam 22:00'de planlı sistem güncellemesi yapılacaktır", phishing: false,
      why: "Bilgilendirme amaçlı, link ya da şifre istemiyor. Yine de emin değilseniz BT ekibini arayın." }
  ];
  var quiz = document.getElementById("quiz");
  var scoreEl = document.getElementById("quizScore");
  var answered = 0, correct = 0;

  mails.forEach(function (m) {
    var card = document.createElement("article");
    card.className = "mail";
    card.innerHTML =
      '<p class="mail__from"></p><p class="mail__subject"></p>' +
      '<div class="mail__actions"><button type="button" data-guess="safe">Güvenli</button><button type="button" data-guess="phish">Şüpheli</button></div>' +
      '<p class="mail__result" aria-live="polite"></p>';
    card.querySelector(".mail__from").textContent = "Kimden: " + m.from;
    card.querySelector(".mail__subject").textContent = m.subject;
    card.querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var right = (btn.dataset.guess === "phish") === m.phishing;
        answered++; if (right) correct++;
        card.classList.add("is-done", right ? "is-right" : "is-wrong");
        card.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
        var res = card.querySelector(".mail__result");
        res.innerHTML = "<b></b> ";
        res.querySelector("b").textContent = (right ? "Doğru. " : "Tekrar bakın. ") + (m.phishing ? "Bu bir oltalama e-postası." : "Bu e-posta güvenli görünüyor.");
        res.appendChild(document.createTextNode(m.why));
        if (answered === mails.length) {
          scoreEl.textContent = "Sonuç: " + correct + " / " + mails.length + ". " +
            (correct === mails.length ? "Harika, ekibinize de gösterin." : "Dört işareti hatırlayın: acele, tuhaf adres, beklenmedik ek, şifre talebi.");
        }
      });
    });
    quiz.appendChild(card);
  });
})();
