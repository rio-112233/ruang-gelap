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

  // D-pad sentuh: menggantikan tombol panah keyboard untuk eksplorasi
  // peta (World) dan kapal (Space). Mengirim aksi yang sama persis
  // seperti tombol panah lewat Engine.keyDown/keyUp.
  var DPAD_KEYS = { up: 38, down: 40, left: 37, right: 39 };

  function sendArrow(code) {
    if (!window.Engine) return;
    var down = { which: code, keyCode: code, preventDefault: function () {} };
    var up = { which: code, keyCode: code, preventDefault: function () {} };
    if (Engine.keyDown) Engine.keyDown(down);
    if (Engine.keyUp) Engine.keyUp(up);
  }

  function buildDpad() {
    var pad = el('div'); pad.id = 'beniDpad';
    pad.setAttribute('aria-label', 'Kontrol arah sentuh');
    // grid 3 kolom: kosong, atas, kosong / kiri, kosong, kanan / kosong, bawah, kosong
    var cells = [null, ['up', '▲'], null,
                 ['left', '◀'], null, ['right', '▶'],
                 null, ['down', '▼'], null];
    cells.forEach(function (cell) {
      if (!cell) { pad.appendChild(el('span')); return; }
      var dir = cell[0];
      var btn = el('button', cell[1]);
      btn.type = 'button';
      btn.className = 'beniDpadBtn';
      btn.dataset.dir = dir;
      btn.setAttribute('aria-label', 'Gerak ' + dir);
      var repeat = null;
      function press(e) {
        e.preventDefault();
        sendArrow(DPAD_KEYS[dir]);
        clearInterval(repeat);
        repeat = setInterval(function () { sendArrow(DPAD_KEYS[dir]); }, 240);
      }
      function release(e) {
        if (e) e.preventDefault();
        clearInterval(repeat); repeat = null;
      }
      btn.addEventListener('touchstart', press, { passive: false });
      btn.addEventListener('touchend', release, { passive: false });
      btn.addEventListener('touchcancel', release, { passive: false });
      btn.addEventListener('mousedown', press);
      btn.addEventListener('mouseup', release);
      btn.addEventListener('mouseleave', release);
      pad.appendChild(btn);
    });
    document.body.appendChild(pad);
    return pad;
  }

  function syncDpad(pad) {
    // D-pad HANYA saat eksplorasi peta/kapal aktif; di awal permainan
    // dan di ruangan/desa tidak tampil.
    var exploring = window.Engine &&
      ((window.World && Engine.activeModule === World) ||
       (window.Space && Engine.activeModule === Space));
    pad.classList.toggle('show', !!exploring);
    document.body.classList.toggle('beni-dpad-on', !!exploring);
    document.body.classList.toggle('beni-world',
      !!(window.Engine && window.World && Engine.activeModule === World));
    document.body.classList.toggle('beni-space',
      !!(window.Engine && window.Space && Engine.activeModule === Space));
  }

  // Layout mobile: panel lokasi selebar layar, jadi geser antar panel
  // harus memakai lebar panel sebenarnya, bukan 700px bawaan desktop.
  function isMobileLayout() {
    return window.matchMedia &&
      window.matchMedia('(max-width: 820px)').matches;
  }

  function panelWidth() {
    var c = document.getElementById('content');
    return c ? c.clientWidth : window.innerWidth;
  }

  function repositionSlider() {
    if (!isMobileLayout() || !window.Engine || !Engine.activeModule) return;
    var idx = $('.location').index(Engine.activeModule.panel);
    if (idx < 0) idx = 0;
    $('#locationSlider').css('left', -(idx * panelWidth()) + 'px');
  }

  function patchMobileSlider() {
    if (!window.Engine || Engine._beniSliderPatched) return;
    Engine._beniSliderPatched = true;
    var origTravelTo = Engine.travelTo;
    Engine.travelTo = function (module) {
      if (!isMobileLayout()) { origTravelTo.call(Engine, module); return; }
      if (Engine.activeModule === module) return;
      var currentIndex = Engine.activeModule ?
        $('.location').index(Engine.activeModule.panel) : 1;
      $('div.headerButton').removeClass('selected');
      module.tab.addClass('selected');
      var panelIndex = $('.location').index(module.panel);
      var diff = Math.abs(panelIndex - currentIndex);
      $('#locationSlider').animate(
        { left: -(panelIndex * panelWidth()) + 'px' }, 300 * diff);
      if (Engine.activeModule == Room || Engine.activeModule == Path ||
          Engine.activeModule == Fabricator) {
        if (module != Room && module != Path && module != Fabricator) {
          $('div#weapons').animate({ opacity: 0 }, 300);
        }
      }
      if (module == Room || module == Path || module == Fabricator) {
        $('div#weapons').animate({ opacity: 1 }, 300);
      }
      Engine.activeModule = module;
      module.onArrival(diff);
      Notifications.printQueue(module);
    };
    var origUpdateSlider = Engine.updateSlider;
    Engine.updateSlider = function () {
      if (isMobileLayout()) { repositionSlider(); return; }
      origUpdateSlider.call(Engine);
    };
    var origUpdateOuter = Engine.updateOuterSlider;
    Engine.updateOuterSlider = function () {
      if (isMobileLayout()) return;
      origUpdateOuter.call(Engine);
    };
    window.addEventListener('resize', repositionSlider);
    window.addEventListener('orientationchange', function () {
      setTimeout(repositionSlider, 250);
    });
    repositionSlider();
  }

  // ---- Panel adegan visual (pengembangan Beni) ----
  // Ilustrasi SVG buatan sendiri yang berubah mengikuti keadaan game:
  // ruangan dengan api unggun beranimasi, desa di luar, dan jalan.
  var sceneEl = null, sceneSig = '';

  function smGet(path) {
    try {
      if (!window.$SM) return 0;
      var v = $SM.get(path, true);
      return (typeof v === 'number' && isFinite(v)) ? v : 0;
    } catch (e) { return 0; }
  }

  function pine(x, y, s, color) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')" fill="' + color + '">' +
      '<rect x="-2" y="-14" width="4" height="14" fill="#3a2a1c"/>' +
      '<path d="M0,-64 L15,-34 L7,-34 L19,-12 L-19,-12 L-7,-34 L-15,-34 Z"/></g>';
  }

  function hut(x, y, s, lit) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<rect x="-24" y="-26" width="48" height="26" rx="2" fill="#4a3826"/>' +
      '<path d="M-30,-26 L0,-46 L30,-26 Z" fill="#2e2118"/>' +
      '<rect x="-6" y="-18" width="12" height="18" fill="#241a10"/>' +
      '<rect x="10" y="-20" width="9" height="9" fill="' + (lit ? '#ffb84d' : '#191410') + '"/>' +
      (lit ? '<circle cx="14" cy="-15" r="12" fill="url(#beniGlow)"/>' : '') +
      '</g>';
  }

  function figure(x, y, s, cloak, skin) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')">' +
      '<ellipse cx="0" cy="2" rx="14" ry="3" fill="rgba(0,0,0,0.35)"/>' +
      '<path d="M-9,0 C-10,-22 -6,-34 0,-36 C6,-34 10,-22 9,0 Z" fill="' + cloak + '"/>' +
      '<circle cx="0" cy="-40" r="7.5" fill="' + skin + '"/>' +
      '<path d="M-8,-42 C-7,-50 7,-50 8,-42 C4,-46 -4,-46 -8,-42 Z" fill="' + cloak + '"/>' +
      '</g>';
  }

  function flames(scale) {
    if (scale <= 0) {
      return '<g class="beniEmbers"><circle cx="-8" cy="-4" r="2.4" fill="#7a3a16"/>' +
        '<circle cx="3" cy="-3" r="2" fill="#5c2c10"/><circle cx="11" cy="-5" r="1.7" fill="#7a3a16"/></g>';
    }
    return '<g class="beniFlames" transform="translate(0,0) scale(' + scale + ')">' +
      '<path class="beniFlame f1" d="M0,-58 C14,-38 16,-18 8,-4 C4,2 -4,2 -8,-4 C-16,-18 -13,-40 0,-58 Z" fill="#e25822" opacity="0.9"/>' +
      '<path class="beniFlame f2" d="M0,-44 C10,-29 11,-15 5,-4 C2,1 -3,1 -5,-4 C-11,-15 -9,-31 0,-44 Z" fill="#f28c28" opacity="0.95"/>' +
      '<path class="beniFlame f3" d="M0,-30 C6,-20 6,-11 3,-4 C1,0 -2,0 -3,-4 C-6,-11 -5,-21 0,-30 Z" fill="#ffd23f"/>' +
      '</g>' +
      '<g class="beniSparks" fill="#ffcf6e">' +
      '<circle class="sp s1" cx="-6" cy="-34" r="1.8"/><circle class="sp s2" cx="5" cy="-40" r="1.5"/>' +
      '<circle class="sp s3" cx="0" cy="-48" r="1.3"/></g>';
  }

  function roomScene(st) {
    var fireScale = [0, 0.38, 0.62, 0.92, 1.28][st.fire] || 0;
    var glowR = [0, 55, 85, 125, 165][st.fire] || 0;
    var glowO = [0, 0.35, 0.55, 0.8, 1][st.fire] || 0;
    var cold = st.temp <= 1 ? 0.16 : st.temp === 2 ? 0.07 : 0;
    var s = '';
    s += '<rect width="400" height="220" fill="url(#beniWall)"/>';
    // papan dinding
    for (var i = 1; i < 8; i++) {
      s += '<line x1="' + (i * 50) + '" y1="0" x2="' + (i * 50) + '" y2="168" stroke="rgba(0,0,0,0.25)" stroke-width="2"/>';
    }
    // jendela + bulan
    s += '<g><rect x="34" y="26" width="58" height="74" rx="4" fill="#101826" stroke="#3a2a1c" stroke-width="5"/>' +
      '<circle cx="74" cy="48" r="9" fill="#e8e4d0"/><circle cx="70" cy="45" r="8" fill="#101826" opacity="0.35"/>' +
      '<circle class="beniStar" cx="46" cy="42" r="1.6" fill="#fff"/><circle class="beniStar" cx="56" cy="66" r="1.3" fill="#fff"/>' +
      '<circle class="beniStar" cx="82" cy="80" r="1.4" fill="#fff"/>' +
      '<line x1="63" y1="26" x2="63" y2="100" stroke="#3a2a1c" stroke-width="4"/>' +
      '<line x1="34" y1="63" x2="92" y2="63" stroke="#3a2a1c" stroke-width="4"/></g>';
    if (st.fire >= 3) {
      s += '<polygon points="92,40 150,168 60,168" fill="#ffb84d" opacity="0.07"/>';
    }
    // lantai
    s += '<rect y="168" width="400" height="52" fill="url(#beniFloor)"/>';
    for (var j = 0; j < 6; j++) {
      s += '<line x1="' + (j * 72) + '" y1="168" x2="' + (j * 72 - 26) + '" y2="220" stroke="rgba(0,0,0,0.3)" stroke-width="2"/>';
    }
    s += '<ellipse cx="200" cy="196" rx="86" ry="13" fill="#5c2e2e" opacity="0.85"/>' +
         '<ellipse cx="200" cy="196" rx="66" ry="9" fill="#6e3838" opacity="0.8"/>';
    // tumpukan kayu
    if (st.wood > 0) {
      var logs = Math.min(6, 2 + Math.floor(st.wood / 60));
      s += '<g transform="translate(116,196)">';
      for (var k = 0; k < logs; k++) {
        s += '<rect x="' + ((k % 3) * 17 - 24) + '" y="' + (-Math.floor(k / 3) * 11 - 9) +
          '" width="30" height="9" rx="4.5" fill="#6b4a2c" stroke="#4a3018"/>';
      }
      s += '</g>';
    }
    // meja kerja setelah pembangun menetap
    if (st.builder >= 4) {
      s += '<g transform="translate(322,168)"><rect x="-38" y="-34" width="76" height="7" fill="#5a4028"/>' +
        '<rect x="-34" y="-27" width="6" height="27" fill="#453019"/><rect x="28" y="-27" width="6" height="27" fill="#453019"/>' +
        '<rect x="-24" y="-46" width="16" height="12" fill="#7a5a36"/><circle cx="16" cy="-42" r="7" fill="#8a8f96"/>' +
        '<rect x="26" y="-58" width="4" height="24" fill="#6b4a2c" transform="rotate(18 28 -46)"/></g>';
    }
    // perapian batu
    s += '<g transform="translate(200,192)">' +
      '<path d="M-52,0 L-46,-58 Q0,-78 46,-58 L52,0 Z" fill="#4c4640"/>' +
      '<path d="M-52,0 L-46,-58 Q0,-78 46,-58 L52,0" fill="none" stroke="#332e29" stroke-width="3"/>' +
      '<ellipse cx="-30" cy="-34" rx="11" ry="8" fill="#5a544c"/><ellipse cx="30" cy="-30" rx="12" ry="8" fill="#5a544c"/>' +
      '<ellipse cx="0" cy="-62" rx="14" ry="8" fill="#5a544c"/>' +
      '<path d="M-30,0 L-26,-38 Q0,-50 26,-38 L30,0 Z" fill="#17110c"/>' +
      '<g transform="translate(0,-2)">' +
      '<rect x="-22" y="-9" width="44" height="9" rx="4.5" fill="#5a3d22" transform="rotate(-7)"/>' +
      '<rect x="-20" y="-7" width="40" height="9" rx="4.5" fill="#6b4a2c" transform="rotate(8)"/>' +
      flames(fireScale) +
      '</g></g>';
    // cahaya hangat
    if (glowR > 0) {
      s += '<circle class="beniGlowPulse" cx="200" cy="158" r="' + glowR +
        '" fill="url(#beniGlow)" opacity="' + glowO + '"/>';
    }
    // asap saat membara
    if (st.fire === 1) {
      s += '<g class="beniSmoke" fill="#9aa0a8"><circle cx="196" cy="118" r="6" opacity="0.5"/>' +
        '<circle cx="204" cy="100" r="8" opacity="0.35"/><circle cx="198" cy="80" r="10" opacity="0.22"/></g>';
    }
    // sosok pemain + pembangun
    s += figure(146, 198, 0.92, '#31435c', '#d9a877');
    if (st.builder >= 0) s += figure(258, 198, 0.92, '#5c3a4a', '#c98f5f');
    if (cold > 0) s += '<rect width="400" height="220" fill="#7fb2e5" opacity="' + cold + '"/>';
    return s;
  }

  function outsideScene(st) {
    var s = '<rect width="400" height="220" fill="url(#beniSky)"/>';
    s += '<circle cx="338" cy="40" r="17" fill="#e8e4d0"/><circle cx="331" cy="35" r="15" fill="#1b2440" opacity="0.3"/>';
    var stars = [[30, 30], [80, 18], [140, 38], [205, 22], [262, 44], [52, 62], [310, 74], [170, 60]];
    stars.forEach(function (p) {
      s += '<circle class="beniStar" cx="' + p[0] + '" cy="' + p[1] + '" r="1.6" fill="#fff"/>';
    });
    s += '<path d="M0,128 L70,92 L140,122 L215,86 L300,120 L400,94 L400,220 L0,220 Z" fill="#1d2b26"/>';
    s += pine(26, 150, 1.15, '#16241e') + pine(66, 142, 0.9, '#1a2c24') +
         pine(352, 148, 1.1, '#16241e') + pine(386, 140, 0.85, '#1a2c24') +
         pine(120, 136, 0.7, '#1a2c24') + pine(292, 134, 0.72, '#1a2c24');
    s += '<rect y="150" width="400" height="70" fill="url(#beniGround)"/>';
    s += '<path d="M186,220 L198,164 L210,164 L228,220 Z" fill="#4a3a28" opacity="0.8"/>';
    // gubuk bertambah sesuai jumlah
    var spots = [[86, 178, 0.95], [316, 178, 0.95], [140, 166, 0.72],
                 [266, 166, 0.72], [46, 196, 1.1], [358, 198, 1.1]];
    var n = Math.min(spots.length, st.huts);
    for (var i = 0; i < n; i++) s += hut(spots[i][0], spots[i][1], spots[i][2], st.fire >= 2);
    if (st.huts > spots.length) {
      s += '<text x="200" y="146" text-anchor="middle" fill="#e8dcc0" font-size="13" font-family="sans-serif">' +
        st.huts + ' gubuk</text>';
    }
    // api unggun desa
    s += '<g transform="translate(200,196)"><ellipse cx="0" cy="3" rx="30" ry="6" fill="rgba(0,0,0,0.35)"/>' +
      '<rect x="-18" y="-7" width="36" height="8" rx="4" fill="#5a3d22" transform="rotate(-6)"/>' +
      '<rect x="-16" y="-5" width="32" height="8" rx="4" fill="#6b4a2c" transform="rotate(7)"/>' +
      flames(st.fire === 0 ? 0 : 0.55 + st.fire * 0.1) + '</g>';
    if (st.fire > 0) {
      s += '<circle class="beniGlowPulse" cx="200" cy="182" r="72" fill="url(#beniGlow)" opacity="0.75"/>';
    }
    if (st.pop > 0) {
      s += figure(168, 202, 0.62, '#31435c', '#d9a877') + figure(236, 202, 0.62, '#4a5c31', '#c98f5f');
      if (st.pop >= 8) s += figure(120, 208, 0.58, '#5c3a4a', '#d9a877') +
                            figure(284, 208, 0.58, '#5c4a31', '#c98f5f');
    }
    s += pine(8, 214, 1.35, '#101c16') + pine(394, 216, 1.4, '#101c16');
    return s;
  }

  function pathScene(st) {
    var s = '<rect width="400" height="220" fill="url(#beniSky)"/>';
    s += '<circle cx="56" cy="42" r="15" fill="#e8e4d0"/>';
    var stars = [[120, 26], [190, 44], [255, 20], [330, 52], [370, 28], [150, 66]];
    stars.forEach(function (p) {
      s += '<circle class="beniStar" cx="' + p[0] + '" cy="' + p[1] + '" r="1.6" fill="#fff"/>';
    });
    s += '<path d="M0,140 L90,74 L160,126 L245,62 L330,124 L400,84 L400,220 L0,220 Z" fill="#1a2733"/>';
    s += '<path d="M245,62 L262,80 L245,88 L230,78 Z" fill="#dfe6ee" opacity="0.85"/>' +
         '<path d="M90,74 L102,88 L90,94 L79,86 Z" fill="#dfe6ee" opacity="0.8"/>';
    // reruntuhan jauh
    s += '<g fill="#141c24"><rect x="318" y="112" width="12" height="34"/><rect x="336" y="102" width="10" height="44"/>' +
      '<rect x="352" y="118" width="14" height="28"/></g>' +
      '<rect x="339" y="112" width="4" height="6" fill="#ffb84d"/>';
    s += '<rect y="146" width="400" height="74" fill="url(#beniGround)"/>';
    s += '<path d="M150,220 C185,196 205,182 232,162 C244,153 258,148 276,146 L282,152 C262,156 248,162 238,170 C214,188 196,204 178,220 Z" fill="#5a4630"/>';
    s += pine(36, 176, 1.25, '#14221b') + pine(84, 164, 0.95, '#182a20') +
         pine(120, 184, 1.05, '#14221b') + pine(300, 172, 0.9, '#182a20') +
         pine(366, 190, 1.3, '#101c16') + pine(16, 206, 1.5, '#0d1712');
    // penjelajah dengan ransel + lentera
    s += '<g class="beniBob">' + figure(196, 202, 0.95, '#31435c', '#d9a877') +
      '<rect x="182" y="168" width="13" height="18" rx="4" fill="#6e4a2a"/>' +
      '<circle cx="222" cy="182" r="16" fill="url(#beniGlow)"/>' +
      '<rect x="217" y="174" width="9" height="12" rx="2" fill="#2c2c2c"/>' +
      '<rect x="219" y="177" width="5" height="6" fill="#ffd23f"/></g>';
    // kompas
    s += '<g transform="translate(362,38)"><circle r="17" fill="rgba(16,22,34,0.75)" stroke="#c9b98a" stroke-width="2"/>' +
      '<path d="M0,-13 L4,0 L0,13 L-4,0 Z" fill="#e25822"/><path d="M-13,0 L0,-4 L13,0 L0,4 Z" fill="#c9b98a"/>' +
      '<circle r="2.4" fill="#e8dcc0"/></g>';
    return s;
  }

  var FIRE_TEXT = ['api mati', 'api membara', 'api berkelip', 'api menyala', 'api mengamuk'];

  function sceneState() {
    var mod = window.Engine && Engine.activeModule;
    var kind = 'room';
    if (window.Outside && mod === Outside) kind = 'outside';
    else if ((window.Path && mod === Path) || (window.World && mod === World) ||
             (window.Ship && mod === Ship)) kind = 'path';
    else if (window.Space && mod === Space) kind = 'path';
    return {
      kind: kind,
      fire: Math.max(0, Math.min(4, smGet('game.fire.value'))),
      temp: Math.max(0, Math.min(4, smGet('game.temperature.value'))),
      builder: (window.$SM && $SM.get('game.builder.level') !== undefined)
        ? $SM.get('game.builder.level') : -1,
      huts: smGet('game.buildings["hut"]'),
      pop: smGet('game.population'),
      wood: smGet('stores.wood')
    };
  }

  function buildScene() {
    var main = document.getElementById('main');
    var header = document.getElementById('header');
    if (!main || document.getElementById('beniScene')) return;
    sceneEl = el('div');
    sceneEl.id = 'beniScene';
    sceneEl.setAttribute('role', 'img');
    sceneEl.setAttribute('aria-label', 'Ilustrasi adegan permainan');
    if (header && header.parentNode === main) main.insertBefore(sceneEl, header);
    else main.insertBefore(sceneEl, main.firstChild);
    sceneSig = '';
    syncScene();
  }

  function syncScene() {
    if (!sceneEl) return;
    var st = sceneState();
    var sig = [st.kind, st.fire, st.temp, st.builder >= 0, st.builder >= 4,
               st.huts, Math.min(2, Math.floor(st.pop / 8)),
               st.wood > 0, Math.min(4, Math.floor(st.wood / 60))].join('|');
    if (sig === sceneSig) return;
    sceneSig = sig;
    var body = st.kind === 'outside' ? outsideScene(st)
             : st.kind === 'path' ? pathScene(st) : roomScene(st);
    var label = st.kind === 'outside' ? 'Di luar — desa'
              : st.kind === 'path' ? 'Jalan berdebu'
              : 'Ruangan — ' + (FIRE_TEXT[st.fire] || '');
    sceneEl.innerHTML =
      '<svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs>' +
      '<linearGradient id="beniWall" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#2b2119"/><stop offset="1" stop-color="#171008"/></linearGradient>' +
      '<linearGradient id="beniFloor" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#4a3520"/><stop offset="1" stop-color="#2a1c0e"/></linearGradient>' +
      '<linearGradient id="beniSky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#141d38"/><stop offset="0.62" stop-color="#2c3350"/>' +
      '<stop offset="1" stop-color="#5c4038"/></linearGradient>' +
      '<linearGradient id="beniGround" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#24382a"/><stop offset="1" stop-color="#131f16"/></linearGradient>' +
      '<radialGradient id="beniGlow">' +
      '<stop offset="0" stop-color="#ffb84d" stop-opacity="0.55"/>' +
      '<stop offset="0.55" stop-color="#ff8c3a" stop-opacity="0.22"/>' +
      '<stop offset="1" stop-color="#ff8c3a" stop-opacity="0"/></radialGradient>' +
      '</defs>' + body + '</svg>' +
      '<div class="beniSceneLabel">' + label + '</div>';
  }

  function init() {
    patchMobileSlider();
    buildBar();
    buildScene();
    setInterval(syncScene, 600);
    var pad = buildDpad();
    syncDpad(pad);
    setInterval(function () { syncDpad(pad); }, 600);
    applyTextSpeed();
    // Bawaan gelap pada kunjungan pertama (ruangan gelap, bukan blank putih);
    // pilihan pengguna sesudahnya dihormati lewat config.lightsOff bawaan game.
    try {
      if (!localStorage.getItem('beniThemeSet') && window.Engine &&
          Engine.turnLightsOff && !(Engine.isLightsOff && Engine.isLightsOff())) {
        Engine.turnLightsOff();
      }
      localStorage.setItem('beniThemeSet', '1');
    } catch (e) {}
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
