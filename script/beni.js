/* Pengembangan Beni untuk A Dark Room versi Bahasa Indonesia.
   File baru (bukan kode asli Doublespeak Games): toolbar Cara Main,
   mode gelap/terang, kecepatan teks, ekspor/impor save ke file. */
(function () {
  'use strict';

  function el(tag, text) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    return e;
  }

  // Kecepatan teks: bungkus Notifications.printMessage, ubah durasi fade.
  function applyTextSpeed() {
    var speed = localStorage.getItem('beniTextSpeed') || 'normal';
    var dur = speed === 'cepat' ? 60 : speed === 'lambat' ? 1400 : 500;
    if (window.Notifications && !Notifications._beniWrapped) {
      Notifications._beniWrapped = true;
      Notifications.printMessage = function (t) {
        var text = $('<div>').addClass('notification').css('opacity', '0')
          .text(t).prependTo('div#notifications');
        text.animate({ opacity: 1 }, dur, 'linear', function () {
          Notifications.clearHidden();
        });
      };
    }
    return speed;
  }

  function exportSave() {
    var data = localStorage.getItem('gameState');
    if (!data) { alert('Belum ada save. Main dulu sebentar, progres tersimpan otomatis.'); return; }
    var blob = new Blob([data], { type: 'application/json' });
    var a = el('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'a-dark-room-save.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function importSave(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(reader.result);
        if (!parsed || typeof parsed !== 'object') throw new Error('bukan save');
        if (!confirm('Impor save ini? Progres sekarang akan ditimpa.')) return;
        localStorage.setItem('gameState', reader.result);
        location.reload();
      } catch (e) {
        alert('File save tidak valid.');
      }
    };
    reader.readAsText(file);
  }

  function buildBar() {
    var bar = el('div'); bar.id = 'beniBar';

    var helpBtn = el('button', '❓ Cara Main');
    var themeBtn = el('button', '🌙 Mode Gelap/Terang');
    themeBtn.onclick = function () {
      if (window.Engine && Engine.turnLightsOff) Engine.turnLightsOff();
      setTimeout(syncDark, 50);
    };

    var speedSel = el('select');
    [['cepat', 'Teks: Cepat'], ['normal', 'Teks: Normal'], ['lambat', 'Teks: Lambat']]
      .forEach(function (o) {
        var opt = el('option', o[1]); opt.value = o[0]; speedSel.appendChild(opt);
      });
    speedSel.value = localStorage.getItem('beniTextSpeed') || 'normal';
    speedSel.onchange = function () {
      localStorage.setItem('beniTextSpeed', speedSel.value);
      // muat ulang bungkus dengan durasi baru
      if (window.Notifications) Notifications._beniWrapped = false;
      applyTextSpeed();
    };

    var expBtn = el('button', '⬇ Ekspor Save');
    expBtn.onclick = exportSave;
    var impBtn = el('button', '⬆ Impor Save');
    var fileIn = el('input'); fileIn.type = 'file';
    fileIn.accept = '.json,application/json'; fileIn.style.display = 'none';
    fileIn.onchange = function () { if (fileIn.files[0]) importSave(fileIn.files[0]); };
    impBtn.onclick = function () { fileIn.click(); };

    bar.appendChild(helpBtn); bar.appendChild(themeBtn);
    bar.appendChild(speedSel); bar.appendChild(expBtn);
    bar.appendChild(impBtn); bar.appendChild(fileIn);
    document.body.appendChild(bar);

    var help = el('div'); help.id = 'beniHelp';
    help.innerHTML =
      '<div class="box"><h2>Cara Main — A Dark Room</h2>' +
      '<p>Kamu terbangun di ruangan gelap. Nyalakan api, jaga tetap menyala, ' +
      'dan kumpulkan kayu. Seorang pembangun akan datang dan membantumu ' +
      'membangun desa.</p>' +
      '<ol>' +
      '<li><b>Ruangan:</b> nyalakan dan rawat api, buat peralatan dan bangunan.</li>' +
      '<li><b>Luar:</b> kumpulkan kayu, pasang jebakan, atur pekerjaan penduduk desa.</li>' +
      '<li><b>Jalan:</b> siapkan perbekalan, lalu jelajahi peta. Bawa air dan makanan yang cukup — dunia di luar berbahaya.</li>' +
      '<li><b>Pertarungan:</b> serang dengan senjata, makan daging untuk memulihkan kesehatan, dan kabur bila kalah kuat.</li>' +
      '</ol>' +
      '<p>Progres tersimpan otomatis di browser ini. Gunakan <b>Ekspor Save</b> ' +
      'untuk mencadangkan atau memindahkan progres ke perangkat lain.</p>' +
      '<p><i>A Dark Room asli oleh Doublespeak Games (MPL-2.0). ' +
      'Versi Bahasa Indonesia dikembangkan oleh Beni.</i></p>' +
      '<button id="beniHelpClose">Tutup</button></div>';
    document.body.appendChild(help);
    helpBtn.onclick = function () { help.classList.add('open'); };
    help.querySelector('#beniHelpClose').onclick = function () {
      help.classList.remove('open');
    };
    help.onclick = function (e) { if (e.target === help) help.classList.remove('open'); };
  }

  function syncDark() {
    var dark = window.Engine && Engine.isLightsOff && Engine.isLightsOff();
    document.body.classList.toggle('beni-dark', !!dark);
  }

  function init() {
    buildBar();
    applyTextSpeed();
    syncDark();
    setInterval(syncDark, 2000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(init, 300);
    });
  } else {
    setTimeout(init, 300);
  }
})();
