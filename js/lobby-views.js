// 4 Özgün Lobi Tasarımı:
// 1. park     -> 🎪 Büyük Oyun Kapıları (Merkez Odaklı 3 Dev Kapı)
// 2. notebook -> 📓 Kareli Defter (Okul Defteri + Sarı Post-it Oda Kodu)
// 3. space    -> 🚀 Uzay & Kahoot Arenası (Koyu Galaksi + Altın Kapsül)
// 4. wizard   -> 🧭 3 Adımlı Sihirbaz (1 Sen Kimsin? -> 2 Nasıl? -> 3 Başla!)
(function (global) {
  const ISH = (global.ISH = global.ISH || {});

  function esc(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function renderPlayersRows(ctx, dark = false) {
    const { state } = ctx;
    return state.players.map((p) => {
      const isMe = p.id === state.myId;
      const canKick = state.isHost && !isMe;
      const badge = p.isBot ? 'Bot ✓' : (p.isHost ? '👑' : 'Hazır ✓');
      return `
        <div class="lv-player-row ${isMe ? 'me' : ''} ${dark ? 'dark' : ''}">
          <div class="lv-player-left">
            <span class="lv-av" style="background:${p.color};">${p.avatar}</span>
            <div style="min-width:0;">
              <div class="lv-pname">${esc(p.name)}${isMe ? ' (Sen)' : ''}</div>
              <div class="lv-pstatus">${esc(p.status || 'Hazır ✓')}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="lv-pbadge">${badge}</span>
            ${canKick ? `<button type="button" class="lv-kick-btn" data-lv-kick="${esc(p.id)}" title="${esc(p.name)} çıkar">✕</button>` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  function settingsSummaryText(state) {
    const dur = state.durationSec === 0 ? '♾️ Süresiz' : `${state.durationSec}sn`;
    return `${state.totalRounds} Tur · ${dur} · ${state.categories.length} Kat.`;
  }

  // ==================== 1. 🎪 BÜYÜK OYUN KAPILARI ====================
  function renderPark(ctx) {
    const { state, myAvatar } = ctx;
    const isGuestConnected = state.mode === 'join' && ctx.netRole === 'guest';

    // Eğer Oda Kur veya Odaya Katıl kapısına tıklandıysa kompakt alt panel göster
    let subPanel = '';
    if (ctx.parkDoorOpen === 'host') {
      subPanel = `
        <div class="lv-park-subcard">
          <div class="lv-park-subhead">
            <div>
              <span class="pill pill-amber">👑 ODA KURUCUSUSUN</span>
              <span class="lv-park-code">${esc(state.roomCode)}</span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn-soft lv-sm-btn" data-lv-action="copy">📋 Kopyala</button>
              <button type="button" class="btn-3d btn-amber" data-lv-action="share">🔗 Link</button>
              <button type="button" class="btn-soft lv-sm-btn" data-lv-action="reset">🔄 Sıfırla</button>
              <button type="button" class="btn-soft lv-sm-btn" data-lv-action="settings">⚙️ Ayarlar</button>
              <button type="button" class="btn-soft lv-sm-btn" data-lv-action="park-close">✕</button>
            </div>
          </div>
          <div class="lv-park-subbody">
            <div class="lv-park-players">
              ${renderPlayersRows(ctx)}
              ${state.isHost ? `<button type="button" class="btn-dashed" data-lv-action="add-bot">➕ Bot Arkadaş Ekle</button>` : ''}
            </div>
            <button type="button" class="btn-3d btn-mint" style="min-width:210px;" data-lv-action="start">🚀 OYUNU BAŞLAT!</button>
          </div>
        </div>
      `;
    } else if (ctx.parkDoorOpen === 'join') {
      subPanel = `
        <div class="lv-park-subcard join">
          ${isGuestConnected ? `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div>
                <div style="font-weight:800;font-size:16px;color:#15803D;">✅ ${esc(state.roomCode)} Odasına Katıldın!</div>
                <div style="font-size:12px;font-weight:700;color:#166534;">Kurucu oyunu başlattığında ekranın otomatik açılacak.</div>
              </div>
              <button type="button" class="btn-soft" data-lv-action="leave">← Odadan Ayrıl</button>
            </div>
            <div class="lv-park-players" style="margin-top:8px;">${renderPlayersRows(ctx)}</div>
          ` : `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
              <div>
                <div style="font-weight:800;font-size:15px;color:#0369A1;">🎟️ Arkadaşının 4 Haneli Oda Kodunu Yaz</div>
                <div style="font-size:12px;font-weight:700;color:#475569;">${esc(ctx.netStatus)}</div>
              </div>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                <input type="text" class="code-mini-input js-lv-join-input" maxlength="4" value="${esc(ctx.joinInputVal)}" placeholder="ÖRN: K7M2" />
                <button type="button" class="btn-3d btn-sky" style="padding:9px 18px;font-size:14px;" data-lv-action="join-submit">🚪 Odaya Katıl!</button>
                <button type="button" class="btn-soft lv-sm-btn" data-lv-action="park-close">✕</button>
              </div>
            </div>
          `}
        </div>
      `;
    }

    return `
      <div class="lv-frame lv-park-frame">
        <header class="lv-park-top">
          <div class="brand-group">
            <div class="logo-badge">⭐</div>
            <span class="brand-title">İsim Şehir Hayvan</span>
          </div>
          <div class="top-right">
            <button type="button" class="btn-soft lv-sm-btn" data-lv-action="settings">⚙️ Ayarlar: ${settingsSummaryText(state)}</button>
            <button type="button" class="btn-soft lv-sm-btn" data-lv-action="change-world">🎨 Dünya</button>
            <button type="button" class="icon-btn js-sound-btn" title="Sesi Aç/Kapat">${ctx.muted ? '🔇' : '🔊'}</button>
            <button type="button" class="icon-btn js-rules-btn" title="Oyun Kuralları">❓</button>
          </div>
        </header>

        <div class="lv-park-center">
          <button type="button" class="lv-park-profile-pill" data-lv-action="profile">
            <span class="lv-park-av" style="background:${myAvatar.bg};">${myAvatar.emoji}</span>
            <span class="lv-park-name">${esc(state.myName)}</span>
            <span class="lv-park-edit">Değiştir ✎</span>
          </button>

          <div class="lv-park-hero-text">
            <h2>Bugün Nasıl Oynamak İstersin?</h2>
            <p>Bir kapı seç, ayarlar sadece gerektiğinde açılır — sıfır kalabalık!</p>
          </div>

          <div class="lv-park-doors">
            <button type="button" class="lv-door lv-door-host" data-lv-action="park-host">
              <div class="lv-door-icon">👑</div>
              <div class="lv-door-title">Oda Kur</div>
              <div class="lv-door-desc">Kurucu ol, kodunu paylaş ve arkadaşlarını davet et!</div>
              <span class="lv-door-cta">Oda Kodu: ${esc(state.roomCode)} →</span>
            </button>

            <button type="button" class="lv-door lv-door-join" data-lv-action="park-join">
              <div class="lv-door-icon">🎟️</div>
              <div class="lv-door-title">Odaya Katıl</div>
              <div class="lv-door-desc">Arkadaşının verdiği 4 haneli kodu yazıp hemen gir!</div>
              <span class="lv-door-cta">Kod Gir &amp; Katıl →</span>
            </button>

            <button type="button" class="lv-door lv-door-solo" data-lv-action="park-solo">
              <div class="lv-door-icon">🤖</div>
              <div class="lv-door-title">Bota Karşı</div>
              <div class="lv-door-desc">Tek başına Robo-Bot'a karşı anında yarışmaya başla!</div>
              <span class="lv-door-cta">Hemen Başla 🚀</span>
            </button>
          </div>

          ${subPanel}
        </div>
      </div>
    `;
  }

  // ==================== 2. 📓 KARELİ DEFTER ====================
  function renderNotebook(ctx) {
    const { state, myAvatar, CATEGORY_META } = ctx;
    const isGuestConnected = state.mode === 'join' && ctx.netRole === 'guest';
    const showSettings = state.mode === 'host';

    return `
      <div class="lv-frame lv-notebook-frame">
        <div class="lv-nb-margin" aria-hidden="true"></div>
        <div class="lv-nb-inner">
          <header class="lv-nb-header">
            <div style="display:flex;align-items:center;gap:12px;">
              <span style="font-size:32px;">✏️</span>
              <div>
                <h2 class="lv-nb-title">İSİM · ŞEHİR · HAYVAN DEFTERİ</h2>
                <p class="lv-nb-sub">Klasik kağıt-kalem oyunu, şimdi ekranlarda!</p>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
              ${state.mode === 'host' ? `
                <button type="button" class="lv-postit" data-lv-action="copy" title="Oda kodunu kopyala">
                  <div class="lv-postit-lbl">📌 ODA KODU (Kopyala)</div>
                  <div class="lv-postit-code">${esc(state.roomCode.split('').join(' '))}</div>
                </button>
              ` : ''}
              <button type="button" class="btn-soft lv-sm-btn" data-lv-action="change-world">🎨 Dünya</button>
              <button type="button" class="icon-btn js-sound-btn">${ctx.muted ? '🔇' : '🔊'}</button>
              <button type="button" class="icon-btn js-rules-btn">❓</button>
            </div>
          </header>

          <div class="lv-nb-grid">
            <div class="lv-nb-left">
              <div class="lv-nb-card blue">
                <div class="lv-nb-label">1. ÖĞRENCİ / OYUNCU KARTIN</div>
                <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                  <button type="button" class="lv-park-av" style="background:${myAvatar.bg};cursor:pointer;" data-lv-action="profile" title="Karakteri değiştir">${myAvatar.emoji}</button>
                  <input type="text" class="lv-nb-name-input js-lv-name-input" maxlength="16" value="${esc(state.myName)}" placeholder="Adını yaz..." />
                  <button type="button" class="btn-soft lv-sm-btn" data-lv-action="profile">Karakter ✎</button>
                </div>
              </div>

              <div class="lv-nb-card">
                <div class="lv-nb-tabs">
                  <button type="button" class="lv-nb-tab ${state.mode === 'host' ? 'active' : ''}" data-lv-mode="host">👑 Oda Kur</button>
                  <button type="button" class="lv-nb-tab ${state.mode === 'join' ? 'active' : ''}" data-lv-mode="join">🎟️ Odaya Katıl</button>
                  <button type="button" class="lv-nb-tab ${state.mode === 'solo' ? 'active' : ''}" data-lv-mode="solo">🤖 Bota Karşı</button>
                </div>

                ${state.mode === 'host' ? `
                  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between;">
                    <span style="font-size:12px;font-weight:800;color:#1D4ED8;">${esc(ctx.netStatus)}</span>
                    <div style="display:flex;gap:6px;">
                      <button type="button" class="btn-soft lv-sm-btn" data-lv-action="share">🔗 Link</button>
                      <button type="button" class="btn-soft lv-sm-btn" data-lv-action="reset">🔄 Sıfırla</button>
                    </div>
                  </div>
                ` : ''}

                ${state.mode === 'join' ? (isGuestConnected ? `
                  <div class="joined-banner">
                    <span style="font-weight:800;font-size:13px;color:#15803D;">✅ ${esc(state.roomCode)} Odasına Katıldın!</span>
                    <button type="button" class="btn-soft lv-sm-btn" data-lv-action="leave">← Ayrıl</button>
                  </div>
                ` : `
                  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                    <input type="text" class="code-mini-input js-lv-join-input" maxlength="4" value="${esc(ctx.joinInputVal)}" placeholder="ÖRN: K7M2" />
                    <button type="button" class="btn-3d btn-sky" style="padding:8px 16px;font-size:14px;" data-lv-action="join-submit">🚪 Odaya Katıl!</button>
                  </div>
                `) : ''}

                ${showSettings ? `
                  <div class="lv-nb-settings-row">
                    <button type="button" class="lv-nb-pill blue" data-lv-action="settings">🎯 Tur: <strong>${state.totalRounds} Tur</strong> ✎</button>
                    <button type="button" class="lv-nb-pill green" data-lv-action="settings">⏱ Süre: <strong>${state.durationSec === 0 ? '♾️ Süresiz' : state.durationSec + ' sn'}</strong> ✎</button>
                  </div>
                  <div style="display:flex;flex-wrap:wrap;gap:6px;">
                    ${state.categories.map((cat) => {
                      const m = CATEGORY_META[cat];
                      return `<span class="pill" style="background:${m.light};color:${m.dark};">✓ ${cat}</span>`;
                    }).join('')}
                    <button type="button" class="mini-preset-btn" data-lv-action="settings">⚙️ Düzenle</button>
                  </div>
                ` : ''}
              </div>
            </div>

            <div class="lv-nb-right">
              <div class="lv-nb-card" style="flex:1;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                  <span style="font-weight:900;font-size:14px;">📝 Sınıf / Oda Listesi (${state.players.length}/6)</span>
                  <span class="pill pill-amber">${state.isHost ? '👑 Kurucu' : '🎟️ Katılımcı'}</span>
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                  ${renderPlayersRows(ctx)}
                  ${state.isHost ? `<button type="button" class="btn-dashed" data-lv-action="add-bot">➕ Bot Arkadaş Ekle</button>` : ''}
                </div>
              </div>
              <button type="button" class="btn-3d btn-mint" style="width:100%;padding:14px;" data-lv-action="start" ${!state.isHost ? 'disabled' : ''}>
                ${state.isHost ? '✏️ KALEMLERİ HAZIRLA · BAŞLA!' : '⏳ Kurucu Başlatmayı Bekliyor...'}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== 3. 🚀 UZAY & KAHOOT ARENASI ====================
  function renderSpace(ctx) {
    const { state, myAvatar } = ctx;
    const isGuestConnected = state.mode === 'join' && ctx.netRole === 'guest';
    const showSettings = state.mode === 'host';

    return `
      <div class="lv-frame lv-space-frame">
        <header class="lv-space-top">
          <div style="display:flex;align-items:center;gap:12px;">
            <div class="logo-badge" style="font-size:22px;">🚀</div>
            <div>
              <div class="font-display" style="font-weight:700;font-size:22px;color:#FFF;">İSİM ŞEHİR HAYVAN</div>
              <div style="font-size:12px;font-weight:700;color:#C4B5FD;">Canlı Kelime Arenası</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <button type="button" class="lv-space-chip" data-lv-action="profile">${myAvatar.emoji} ${esc(state.myName)} ✎</button>
            <span class="lv-space-chip gold">${state.isHost ? '👑 Kurucu' : '🎟️ Katılımcı'}</span>
            <button type="button" class="lv-space-chip" data-lv-action="change-world">🎨 Dünya</button>
            <button type="button" class="icon-btn js-sound-btn">${ctx.muted ? '🔇' : '🔊'}</button>
            <button type="button" class="icon-btn js-rules-btn">❓</button>
          </div>
        </header>

        <div class="lv-space-grid">
          <div class="lv-space-panel">
            <div class="lv-space-tabs">
              <button type="button" class="lv-space-tab ${state.mode === 'host' ? 'active' : ''}" data-lv-mode="host">👑 Oda Kur</button>
              <button type="button" class="lv-space-tab ${state.mode === 'join' ? 'active' : ''}" data-lv-mode="join">🎟️ Odaya Katıl</button>
              <button type="button" class="lv-space-tab ${state.mode === 'solo' ? 'active' : ''}" data-lv-mode="solo">🤖 Bota Karşı</button>
            </div>

            ${state.mode === 'host' ? `
              <div class="lv-space-codebox">
                <div>
                  <div style="font-size:11px;font-weight:800;color:#FEF08A;">ARENA ODA KODUN</div>
                  <div class="lv-space-code">${esc(state.roomCode)}</div>
                  <div style="font-size:11px;font-weight:700;color:#DDD6FE;">${esc(ctx.netStatus)}</div>
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="lv-space-btn white" data-lv-action="copy">📋 Kopyala</button>
                  <button type="button" class="lv-space-btn gold" data-lv-action="share">🔗 Link</button>
                  <button type="button" class="lv-space-btn glass" data-lv-action="reset">🔄 Sıfırla</button>
                </div>
              </div>
            ` : ''}

            ${state.mode === 'join' ? (isGuestConnected ? `
              <div class="lv-space-codebox" style="border-color:#4ADE80;background:rgba(46,204,113,0.18);">
                <div>
                  <div style="font-weight:800;color:#DCFCE7;">✅ ${esc(state.roomCode)} Arenasına Bağlandın!</div>
                  <div style="font-size:12px;color:#BBF7D0;">Kurucu oyunu başlattığında sahne otomatik açılır.</div>
                </div>
                <button type="button" class="lv-space-btn glass" data-lv-action="leave">← Ayrıl</button>
              </div>
            ` : `
              <div class="lv-space-codebox" style="border-color:#38BDF8;background:rgba(56,189,248,0.14);">
                <div style="font-size:13px;font-weight:800;color:#E0F2FE;">🎟️ Kurucudan aldığın 4 haneli kodu yaz:</div>
                <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                  <input type="text" class="code-mini-input js-lv-join-input" maxlength="4" value="${esc(ctx.joinInputVal)}" placeholder="ÖRN: K7M2" />
                  <button type="button" class="btn-3d btn-sky" style="padding:8px 16px;font-size:14px;" data-lv-action="join-submit">🚪 Katıl!</button>
                </div>
              </div>
            `) : ''}

            ${showSettings ? `
              <div class="lv-space-stats">
                <button type="button" class="lv-space-stat" data-lv-action="settings">🎯 ${state.totalRounds} Tur</button>
                <button type="button" class="lv-space-stat" data-lv-action="settings">⏱ ${state.durationSec === 0 ? '♾️ Süresiz' : state.durationSec + ' sn'}</button>
                <button type="button" class="lv-space-stat" data-lv-action="settings">📚 ${state.categories.length} Kategori ✎</button>
              </div>
            ` : ''}
          </div>

          <div class="lv-space-panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:12px;">
            <div style="display:flex;flex-direction:column;gap:8px;">
              <div style="font-size:12px;font-weight:900;color:#DDD6FE;letter-spacing:0.5px;">OYUNCULAR (${state.players.length} / 6)</div>
              ${renderPlayersRows(ctx, true)}
              ${state.isHost ? `<button type="button" class="btn-dashed" data-lv-action="add-bot">➕ Bot Arkadaş Ekle</button>` : ''}
            </div>
            <button type="button" class="btn-3d btn-mint" style="width:100%;padding:14px;" data-lv-action="start" ${!state.isHost ? 'disabled' : ''}>
              ${state.isHost ? '🚀 ARENAYI BAŞLAT!' : '⏳ Kurucu Başlatmayı Bekliyor...'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // ==================== 4. 🧭 3 ADIMLI SİHİRBAZ ====================
  function renderWizard(ctx) {
    const { state, AVATAR_OPTIONS } = ctx;
    const isGuestConnected = state.mode === 'join' && ctx.netRole === 'guest';

    return `
      <div class="lv-frame lv-wizard-frame">
        <header class="lv-wiz-top">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span class="font-display" style="font-weight:700;font-size:21px;">⭐ İsim Şehir Hayvan</span>
            <span class="pill pill-mint">3 Adımda Başla!</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:12px;font-weight:800;color:#64748B;">Soldan sağa 1 → 2 → 3</span>
            <button type="button" class="btn-soft lv-sm-btn" data-lv-action="change-world">🎨 Dünya</button>
            <button type="button" class="icon-btn js-sound-btn">${ctx.muted ? '🔇' : '🔊'}</button>
            <button type="button" class="icon-btn js-rules-btn">❓</button>
          </div>
        </header>

        <div class="lv-wiz-grid">
          <!-- ADIM 1 -->
          <div class="lv-wiz-col c1">
            <div class="lv-wiz-head"><span class="lv-wiz-num n1">1</span><span>Sen Kimsin?</span></div>
            <div class="lv-wiz-avatars">
              ${AVATAR_OPTIONS.map((av, idx) => `
                <button type="button" class="avatar-opt ${idx === state.myAvatarIdx ? 'selected' : ''}" style="background:${av.bg};" data-lv-avatar="${idx}">${av.emoji}</button>
              `).join('')}
            </div>
            <input type="text" class="text-input js-lv-name-input" style="flex:none;" maxlength="16" value="${esc(state.myName)}" placeholder="Adını yaz..." />
            <div style="font-size:12px;font-weight:700;color:#64748B;">Karakterini seç, adını yaz — hazırsın!</div>
          </div>

          <!-- ADIM 2 -->
          <div class="lv-wiz-col c2">
            <div class="lv-wiz-head"><span class="lv-wiz-num n2">2</span><span>Nasıl Oynayalım?</span></div>
            <div class="lv-wiz-modes">
              <button type="button" class="lv-wiz-mode ${state.mode === 'host' ? 'active' : ''}" data-lv-mode="host">
                <span>👑 Oda Kur (${esc(state.roomCode)})</span>
                <span>${state.mode === 'host' ? '✓' : ''}</span>
              </button>
              <button type="button" class="lv-wiz-mode ${state.mode === 'join' ? 'active' : ''}" data-lv-mode="join">
                <span>🎟️ Odaya Katıl</span>
                <span>${state.mode === 'join' ? '✓' : ''}</span>
              </button>
              <button type="button" class="lv-wiz-mode ${state.mode === 'solo' ? 'active' : ''}" data-lv-mode="solo">
                <span>🤖 Bota Karşı</span>
                <span>${state.mode === 'solo' ? '✓' : ''}</span>
              </button>
            </div>

            ${state.mode === 'host' ? `
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                <button type="button" class="btn-soft lv-sm-btn" style="flex:1;" data-lv-action="copy">📋 Kopyala</button>
                <button type="button" class="btn-3d btn-amber" style="flex:1;" data-lv-action="share">🔗 Link</button>
                <button type="button" class="btn-soft lv-sm-btn" data-lv-action="reset">🔄</button>
              </div>
              <button type="button" class="lv-wiz-settings-bar" data-lv-action="settings">
                <span>⚙️ ${settingsSummaryText(state)}</span>
                <span style="text-decoration:underline;">Düzenle</span>
              </button>
            ` : ''}

            ${state.mode === 'join' ? (isGuestConnected ? `
              <div class="joined-banner" style="padding:8px 10px;">
                <span style="font-size:12px;font-weight:800;color:#15803D;">✅ ${esc(state.roomCode)} Odasındasın!</span>
                <button type="button" class="btn-soft lv-sm-btn" data-lv-action="leave">Ayrıl</button>
              </div>
            ` : `
              <div style="display:flex;gap:6px;">
                <input type="text" class="code-mini-input js-lv-join-input" style="flex:1;width:auto;" maxlength="4" value="${esc(ctx.joinInputVal)}" placeholder="ÖRN: K7M2" />
                <button type="button" class="btn-3d btn-sky" style="padding:8px 14px;font-size:13px;" data-lv-action="join-submit">Katıl →</button>
              </div>
            `) : ''}
          </div>

          <!-- ADIM 3 -->
          <div class="lv-wiz-col c3">
            <div style="display:flex;flex-direction:column;gap:10px;">
              <div class="lv-wiz-head"><span class="lv-wiz-num n3">3</span><span>Herkes Hazır mı?</span></div>
              <div style="display:flex;flex-direction:column;gap:7px;">
                ${renderPlayersRows(ctx)}
                ${state.isHost ? `<button type="button" class="btn-dashed" data-lv-action="add-bot">➕ Bot Ekle</button>` : ''}
              </div>
            </div>
            <button type="button" class="btn-3d btn-mint" style="width:100%;padding:13px;" data-lv-action="start" ${!state.isHost ? 'disabled' : ''}>
              ${state.isHost ? '🚀 OYUNU BAŞLAT!' : '⏳ Kurucu Bekleniyor...'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  ISH.renderThemedLobby = function (container, ctx) {
    const theme = ctx.state.theme || 'park';
    if (theme === 'notebook') {
      container.innerHTML = renderNotebook(ctx);
    } else if (theme === 'space') {
      container.innerHTML = renderSpace(ctx);
    } else if (theme === 'wizard') {
      container.innerHTML = renderWizard(ctx);
    } else {
      container.innerHTML = renderPark(ctx);
    }
  };
})(window);
