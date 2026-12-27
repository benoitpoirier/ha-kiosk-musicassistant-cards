const Q = new URL(import.meta.url).search;
const { safeImageUrl, VOLUME_CSS, esc, svg, getLanguage, bindVolumeControl, volumeControlHtml, updateVolumeDisplay, autofillSimilar, getSharedSource, playbackPosition } = await import(`./shared.js${Q}`);
const { THEME_COLORS } = await import(`./kiosk-theme.js${Q}`);
const { listMaPlayers, isMaPlayer, maPlayerOptions, configuredPlayers, groupLeader, playerRef, resolvePlayer, resolveZone, isAmbiguousName } = await import(`./players.js${Q}`);

const DOMAIN = 'kiosk_musicassistant_cards';
const QUEUE_PAGE = 25;
const GROUPING = 524288;
// Default text sizes in px: [buttons shown, buttons hidden].
const TEXT_SIZES = { title: [54, 100], artist: [29, 50], album: [21, 36] };

const PLAYING_BARS = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>';
const NOW_PLAYING_STYLE = `
:host { display:block; width:100%; color:#fff; container-type:inline-size; container-name:np;
  --np-acc:#f6b26b; --np-acc2:#e5739b; }
:host([data-bare]) :is(.actions, .transport, .bottom, .st-chevron) { display:none !important; }
:host([data-bare]) .status { min-height:36px; }
:host([data-bare]) .mid { gap:0; }
:host([data-bare]) .progress { height:72px; }
:host([data-bare]) .track { top:16px; height:10px; }
:host([data-bare]) .thumb { top:21px; width:24px; height:24px; }
:host([data-bare]) .times { top:38px; font-size:20px; }
:host([data-no-progress]) .progress { display:none !important; }
:host([data-no-player]) .status { display:none; }
:host([data-no-player]) .top:not(:has(.actions:not(:empty))) { display:none; }
* { box-sizing:border-box; }
button { font:inherit; color:inherit; border:0; background:none; padding:0; margin:0; cursor:pointer;
  -webkit-tap-highlight-color:transparent;
  transition:transform .12s ease, background .2s ease, color .2s ease, opacity .2s ease, box-shadow .2s ease; }
button:active { transform:scale(.93); }
button:disabled { opacity:.35; cursor:default; }
ha-icon { pointer-events:none; }
.shell { position:relative; isolation:isolate; width:100%; height:var(--now-playing-height,560px);
  min-height:420px; max-height:var(--now-playing-max,780px); overflow:hidden; border-radius:28px;
  background:#0a141c; box-shadow:0 24px 60px rgba(0,0,0,.35); }
.background { position:absolute; z-index:-3; inset:-90px; background-size:cover; background-position:center;
  filter:blur(70px) saturate(1.6) brightness(.6); transform:scale(1.25); transition:background-image .8s ease; }
.shade { position:absolute; z-index:-2; inset:0;
  background:radial-gradient(90% 130% at 20% 50%,rgba(0,0,0,0) 0%,rgba(0,0,0,.22) 60%,rgba(0,0,0,.5) 100%),
    linear-gradient(90deg,rgba(0,0,0,0) 35%,rgba(0,0,0,.32) 100%); }
.layout { --pad:clamp(24px,3.6cqw,48px);
  --cov:min(calc(var(--now-playing-height,560px) - var(--pad) * 2), 46cqw);
  display:grid; grid-template-columns:var(--cov) minmax(0,1fr); gap:clamp(28px,4.5cqw,64px);
  align-items:center; height:100%; padding:var(--pad); }

/* left: cover, or the queue / lyrics in its place */
.cover-area { position:relative; width:var(--cov); aspect-ratio:1; }
.cover,.cover-empty,.pane { position:absolute; inset:0; width:100%; height:100%; border-radius:clamp(16px,2cqw,26px); }
.cover { object-fit:cover; box-shadow:0 40px 80px -24px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.08);
  animation:in .5s ease; }
@keyframes in { from { opacity:0; transform:scale(.97); } to { opacity:1; transform:none; } }
.cover-empty { display:grid; place-items:center; color:rgba(255,255,255,.45);
  background:linear-gradient(145deg,rgba(255,255,255,.1),rgba(255,255,255,.03));
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.08); }
.cover-empty ha-icon { --mdc-icon-size:96px; }
.pane { display:flex; flex-direction:column; overflow:hidden; background:rgba(10,14,20,.55);
  -webkit-backdrop-filter:blur(24px) saturate(1.3); backdrop-filter:blur(24px) saturate(1.3);
  box-shadow:0 40px 80px -24px rgba(0,0,0,.6),inset 0 0 0 1px rgba(255,255,255,.08); animation:in .3s ease; }
.lyrics-pane { display:block; overflow:auto; scrollbar-width:none;
  -webkit-mask-image:linear-gradient(transparent,#000 14%,#000 86%,transparent);
  mask-image:linear-gradient(transparent,#000 14%,#000 86%,transparent); }
.lyrics-pane::-webkit-scrollbar,.q-list::-webkit-scrollbar { display:none; }
.lyrics-lines { display:flex; flex-direction:column; align-items:flex-start; gap:18px; padding:45% 30px; }
.lyric-line { font-size:clamp(18px,2.1cqw,26px); font-weight:750; line-height:1.3; letter-spacing:-.01em;
  color:rgba(255,255,255,.3); overflow-wrap:anywhere; transform-origin:left center;
  transition:color .35s ease, transform .35s ease; }
.lyric-line.active { color:#fff; transform:scale(1.04); }
.pane-head { display:flex; align-items:center; gap:10px; padding:18px 16px 10px 22px; flex:none;
  font-size:12.5px; font-weight:800; letter-spacing:.9px; color:rgba(255,255,255,.75); }
.pane-head ha-icon { --mdc-icon-size:20px; color:var(--np-acc); }
.pane-head .close { margin-left:auto; width:40px; height:40px; border-radius:50%; display:grid; place-items:center;
  background:rgba(255,255,255,.1); }
.pane-head .close ha-icon { color:#fff; }
.q-list { flex:1; overflow:auto; scrollbar-width:none; padding:0 12px 12px; overscroll-behavior:contain; }
.q-row { display:grid; grid-template-columns:56px minmax(0,1fr) auto 40px; gap:12px; align-items:center;
  transition:opacity .2s ease, transform .2s ease, max-height .25s ease .15s, padding .25s ease .15s; max-height:120px; overflow:hidden;
  padding:10px; border-radius:16px; }
.q-row.now { background:rgba(255,255,255,.09); }
.q-row img,.q-ph { width:56px; height:56px; border-radius:10px; object-fit:cover; }
.q-row.played { opacity:.5; }
.q-dur { font-size:13px; color:rgba(255,255,255,.55); font-variant-numeric:tabular-nums; padding-right:4px; }
.q-more[hidden] { display:none; }
.q-del,.q-del-ph { width:40px; height:40px; }
.q-del { display:grid; place-items:center; border-radius:50%; color:rgba(255,255,255,.55);
  background:rgba(255,255,255,.06); }
.q-del ha-icon { --mdc-icon-size:20px; }
.q-del:active { background:rgba(239,68,68,.35); color:#fff; }
@media (hover:hover) { .q-del { opacity:0; } .q-row:hover .q-del { opacity:1; } .q-del:hover { color:#fff; background:rgba(239,68,68,.35); } }
.q-row.removing { opacity:0; transform:translateX(24px); max-height:0; padding-top:0; padding-bottom:0; pointer-events:none; }
.q-ph { display:grid; place-items:center; background:rgba(255,255,255,.08); color:rgba(255,255,255,.5); }
.q-tx { min-width:0; }
.q-label { font-size:11px; font-weight:800; letter-spacing:.8px; color:var(--np-acc); }
.q-name { font-size:17px; font-weight:700; margin-top:2px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.q-art { font-size:14px; color:rgba(255,255,255,.6); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.q-more,.pane-empty { padding:12px 14px; font-size:14px; color:rgba(255,255,255,.6); }

/* right: one column as tall as the cover - status on top, controls at the bottom */
.side { display:flex; flex-direction:column; gap:16px; min-width:0; min-height:0;
  height:var(--cov); max-height:100%; }
.top { display:flex; flex:none; align-items:center; gap:8px; flex-wrap:wrap; min-width:0; min-height:44px; }
.status { display:inline-flex; align-items:center; gap:9px; min-height:44px; max-width:100%; padding:0 14px 0 12px;
  border-radius:999px; background:rgba(255,255,255,.1); box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);
  font-size:13px; font-weight:700; white-space:nowrap; overflow:hidden; }
.status:disabled { opacity:1; cursor:default; }
.status:disabled .st-chevron { display:none; }
.st-player { display:inline-flex; align-items:center; gap:5px; min-width:0; overflow:hidden; text-overflow:ellipsis;
  color:rgba(255,255,255,.85); }
.st-player span { min-width:0; overflow:hidden; text-overflow:ellipsis; }
.st-player ha-icon { --mdc-icon-size:16px; flex:none; }
.st-chevron { width:0; height:0; flex:none; border:5px solid transparent; border-bottom:0;
  border-top-color:var(--np-acc); }
.eq { display:inline-flex; align-items:flex-end; gap:2px; height:14px; flex:none; }
.eq i { width:3px; height:4px; border-radius:2px; background:var(--np-acc); opacity:.6; }
.playing .eq i { opacity:1; animation:eq 1s ease-in-out infinite; }
.playing .eq i:nth-child(2) { animation-delay:-.45s; }
.playing .eq i:nth-child(3) { animation-delay:-.7s; }
@keyframes eq { 0%,100% { height:4px; } 50% { height:14px; } }
.player-dialog { --player-pad:clamp(16px,2.7vh,28px); --player-gap:clamp(10px,1.6vh,16px); --player-control:clamp(44px,5.8vh,50px);
  width:min(1120px,calc(100vw - 40px)); height:min(840px,calc(100vh - 24px));
  height:min(840px,calc(100dvh - 24px)); max-width:none; max-height:none; margin:auto; padding:0; line-height:1.2;
  isolation:isolate; overflow:hidden; border:1px solid rgba(255,255,255,.12); border-radius:28px; color:#fff;
  background:linear-gradient(145deg,#182630,#0a141c); box-shadow:0 24px 80px rgba(0,0,0,.55); }
.player-dialog::before { content:''; position:absolute; z-index:-1; inset:-80px; pointer-events:none;
  background-image:var(--np-player-art,none); background-size:cover; background-position:center;
  filter:blur(70px) saturate(1.6) brightness(.6); transform:scale(1.25); }
.player-dialog::after { content:''; position:absolute; z-index:-1; inset:0; pointer-events:none;
  background:linear-gradient(135deg,rgba(0,0,0,.26),rgba(0,0,0,.48)); }
.player-dialog[open] { display:flex; flex-direction:column; animation:in .2s ease; }
.player-dialog::backdrop { background:rgba(4,9,14,.58); -webkit-backdrop-filter:blur(16px); backdrop-filter:blur(16px); }
.player-dialog-head { display:flex; flex-wrap:wrap; align-items:center; gap:var(--player-gap);
  padding:var(--player-pad) var(--player-pad) var(--player-gap); flex:none; }
.player-dialog-head h2 { flex:1; margin:0; font-size:clamp(24px,min(3.4vw,4.2vh),36px); font-weight:800; letter-spacing:-.03em; line-height:1.15; }
.player-dialog-head .close { display:grid; place-items:center; width:var(--player-control); height:var(--player-control); border-radius:50%;
  background:rgba(255,255,255,.1); box-shadow:inset 0 0 0 1px rgba(255,255,255,.08); flex:none; }
.auto-player { display:flex; align-items:center; justify-content:center; gap:8px; min-height:var(--player-control); padding:0 16px;
  border-radius:999px; background:rgba(255,255,255,.1); color:rgba(255,255,255,.85); font-size:clamp(14px,1.9vh,16px); font-weight:750; }
.auto-player[hidden], .player-mode[hidden] { display:none; }
.auto-player:disabled, .player-option:disabled { opacity:.55; }
.player-option .eq { position:absolute; top:17px; left:16px; }
.auto-player[aria-pressed="true"] { color:var(--np-acc); box-shadow:inset 0 0 0 1px currentColor; }
.player-mode { display:flex; flex:1 0 100%; gap:6px; padding:4px; border-radius:999px;
  background:rgba(255,255,255,.08); box-shadow:inset 0 0 0 1px rgba(255,255,255,.08); }
.player-mode button { display:flex; flex:1; align-items:center; justify-content:center; gap:8px; min-height:var(--player-control);
  border-radius:999px; color:rgba(255,255,255,.75); font-size:clamp(15px,2vh,17px); font-weight:750; }
.player-mode button[aria-pressed="true"] { background:#fff; color:#0a141c; }
.player-options { display:flex; flex-wrap:wrap; flex:1; align-content:stretch; align-items:stretch;
  gap:var(--player-gap); padding:0 var(--player-pad) var(--player-pad); overflow:auto; overscroll-behavior:contain; min-height:0;
  scrollbar-width:thin; scrollbar-color:rgba(255,255,255,.3) transparent; }
.player-option { position:relative; display:flex; flex:1 1 30%; flex-direction:column; align-items:center;
  justify-content:center; gap:10px; text-align:center; min-width:min(100%,220px); min-height:140px; padding:14px;
  border-radius:24px; background:rgba(255,255,255,.08); box-shadow:inset 0 0 0 1px rgba(255,255,255,.1); }
.player-options:has(> :nth-child(4):last-child) .player-option { flex-basis:45%; }
.player-option:active { transform:scale(.98); }
.player-option:is([aria-pressed="true"],[aria-checked="true"]) { background:rgba(255,255,255,.14); box-shadow:inset 0 0 0 2px var(--np-acc); }
.player-option-icon { display:grid; place-items:center; flex:none; width:58px; height:58px; border-radius:50%;
  background:rgba(255,255,255,.1); color:rgba(255,255,255,.92); }
.player-option-icon ha-icon { --mdc-icon-size:29px; }
.player-option:is([aria-pressed="true"],[aria-checked="true"]) .player-option-icon { background:#fff; color:#0a141c;
  box-shadow:0 12px 30px -10px rgba(0,0,0,.55),0 0 0 6px rgba(255,255,255,.08); }
.player-option-check { position:absolute; top:12px; right:12px; color:var(--np-acc); --mdc-icon-size:24px; }
.player-option[aria-checked="false"] .player-option-check { color:rgba(255,255,255,.46); }
.player-dialog[data-footer] .player-options { padding-bottom:var(--player-gap); }
.player-dialog-footer { flex:none; display:grid; gap:6px; padding:0 var(--player-pad) var(--player-pad); }
.player-dialog-footer[hidden], .player-done[hidden] { display:none; }
.player-done { min-height:max(48px,var(--player-control)); width:100%; padding:8px 16px; border-radius:999px; background:#fff;
  color:#0a141c; font-size:clamp(17px,2.2vh,19px); font-weight:800; }
.player-done:active { transform:scale(.98); }
.player-feedback { margin:0; text-align:center; font-size:14px; color:rgba(255,255,255,.75); overflow-wrap:anywhere; }
.player-feedback:empty { display:none; }
.player-feedback.error { color:#fca5a5; }
.player-option-text { display:grid; gap:4px; min-width:0; max-width:100%; }
.player-option-name { font-size:clamp(19px,2.1vw,24px); font-weight:800; letter-spacing:-.02em; line-height:1.2; }
.player-option-detail { font-size:14px; color:rgba(255,255,255,.7); line-height:1.25; }
.player-option-name, .player-option-detail { display:-webkit-box; -webkit-box-orient:vertical; -webkit-line-clamp:2;
  overflow:hidden; overflow-wrap:anywhere; }
.player-option-detail:not(:last-child) { -webkit-line-clamp:1; }
/* Size the tiles against the space left over after the header and footer,
   including any error text. A two-row layout can shrink as those grow. */
@media (min-width:521px) {
  .player-options { container-type:size; }
  .player-option { min-height:clamp(120px,36cqh,172px); padding:clamp(10px,2.5cqh,18px);
    gap:clamp(8px,2.2cqh,14px); }
  .player-option-icon { width:clamp(44px,12.5cqh,76px); height:clamp(44px,12.5cqh,76px); }
  .player-option-icon ha-icon { --mdc-icon-size:clamp(24px,6.5cqh,38px); }
  .player-option-name { font-size:clamp(19px,min(2.3vw,5.1cqh),28px); }
  .player-option-detail { font-size:clamp(13px,3.2cqh,16px); }
}
@media (min-width:950px) and (min-height:761px) {
  .player-options:not(:has(> :nth-child(4))) .player-option { gap:clamp(12px,3cqh,20px); }
  .player-options:not(:has(> :nth-child(4))) .player-option-icon { width:clamp(64px,18cqh,104px); height:clamp(64px,18cqh,104px); }
  .player-options:not(:has(> :nth-child(4))) .player-option-icon ha-icon { --mdc-icon-size:clamp(32px,9cqh,50px); }
  .player-options:not(:has(> :nth-child(4))) .player-option-name { font-size:clamp(24px,min(3vw,6.8cqh),36px); }
  .player-options:not(:has(> :nth-child(4))) .player-option-detail { font-size:clamp(14px,3.5cqh,18px); }
}
@media (max-width:520px) {
  .player-dialog { width:calc(100vw - 24px); height:auto; max-height:calc(100vh - 24px); max-height:calc(100dvh - 24px); }
  .player-dialog-head { padding:16px; }
  .player-dialog-head .auto-player { order:1; flex:1 1 auto; padding:0 10px; }
  .player-mode { order:2; }
  .player-dialog-footer { padding:0 16px 16px; }
  .player-options { gap:12px; padding:0 16px 16px; }
  .player-dialog .player-options .player-option { flex:1 1 100%; flex-direction:row; justify-content:flex-start; gap:14px;
    text-align:left; min-height:100px; padding:16px 44px 16px 16px; border-radius:18px; }
  .player-option-icon { width:52px; height:52px; }
  .player-option-icon ha-icon { --mdc-icon-size:27px; }
  .player-option-name { font-size:19px; }
  .player-option-detail { font-size:14px; }
  .player-option .eq { left:auto; right:17px; top:auto; bottom:16px; }
  .player-option-check { right:12px; top:16px; --mdc-icon-size:22px; }
}
.mid { display:flex; flex:1; flex-direction:column; gap:clamp(10px,1.6cqw,20px); min-width:0; min-height:0; }
.meta { display:flex; flex-direction:column; justify-content:center; min-width:0; min-height:0;
  --title-size:var(--np-title,54px); --artist-size:var(--np-artist,29px); --album-size:var(--np-album,21px); }
.title { font-size:var(--title-size); font-weight:800; letter-spacing:-.03em; line-height:1.2;
  display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; overflow-wrap:anywhere; }
.artist { margin-top:8px; font-size:var(--artist-size); line-height:1.2; font-weight:650; color:rgba(255,255,255,.9);
  white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.album { margin-top:2px; font-size:var(--album-size); line-height:1.2; color:rgba(255,255,255,.58);
  white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.meta > div { flex:none; }
/* Keep the metadata between the fixed controls, sized for up to two title lines. */
@container np (width > 760px) {
  .meta { flex:1; container-type:size; }
  .title { font-size:min(var(--title-size),26.5cqh); }
  .artist { font-size:min(var(--artist-size),14.5cqh); margin-top:min(8px,3cqh); }
  .album { font-size:min(var(--album-size),10.5cqh); margin-top:min(2px,1cqh); }
}
.progress { position:relative; display:block; flex:none; width:100%; height:46px; }
.progress:active { transform:none; }
.progress[hidden] { display:none; }
.track { position:absolute; top:14px; left:0; right:0; height:6px; overflow:hidden; border-radius:99px;
  background:rgba(255,255,255,.2); }
.fill { display:block; width:0; height:100%; border-radius:inherit;
  background:linear-gradient(90deg,var(--np-acc),var(--np-acc2)); transition:width .25s linear; }
.thumb { position:absolute; top:17px; left:0; width:16px; height:16px; border-radius:50%; background:#fff;
  transform:translate(-50%,-50%); box-shadow:0 0 0 5px rgba(255,255,255,.14),0 2px 8px rgba(0,0,0,.4); }
.times { position:absolute; top:28px; left:0; right:0; display:flex; justify-content:space-between;
  font-size:12.5px; font-weight:650; color:rgba(255,255,255,.62); font-variant-numeric:tabular-nums; }
.transport { display:flex; flex:none; align-items:center; justify-content:space-between; width:100%; padding:0 2px; }
.btn { position:relative; display:grid; place-items:center; flex:none; border-radius:50%; color:rgba(255,255,255,.92); }
.btn.sm { width:52px; height:52px; color:rgba(255,255,255,.62); }
.btn.sm ha-icon { --mdc-icon-size:24px; }
.btn.sm.on { color:var(--np-acc); }
.btn.sm.on::after { content:''; position:absolute; bottom:6px; width:5px; height:5px; border-radius:50%; background:var(--np-acc); }
.btn.md { width:clamp(56px,5.6cqw,70px); height:clamp(56px,5.6cqw,70px); background:rgba(255,255,255,.1); }
.btn.md ha-icon { --mdc-icon-size:34px; }
.btn.play { width:clamp(76px,7.4cqw,94px); height:clamp(76px,7.4cqw,94px); background:#fff; color:#0a141c;
  box-shadow:0 18px 40px -10px rgba(0,0,0,.55),0 0 0 8px rgba(255,255,255,.08); }
.btn.play ha-icon { --mdc-icon-size:46px; }
/* volume: the whole bottom bar, as wide as the column */
.bottom { display:flex; flex:none; align-items:center; min-height:64px; padding:8px 10px; border-radius:999px;
  background:rgba(255,255,255,.08); box-shadow:inset 0 0 0 1px rgba(255,255,255,.08);
  -webkit-backdrop-filter:blur(16px); backdrop-filter:blur(16px); }
.bottom[hidden] { display:none; }
.volume-row { display:flex; flex:1; align-items:center; gap:6px; min-width:0; }
.volume-row:empty { display:none; }
.volume-row .btn { width:48px; height:48px; color:rgba(255,255,255,.85); background:rgba(255,255,255,.08); }
.volume-row .btn ha-icon { --mdc-icon-size:24px; }
/* favourite, queue, lyrics: small round buttons at the end of the top row */
.actions { display:flex; gap:6px; flex:none; margin-left:auto; }
.actions:empty { display:none; }
.actions .btn { width:44px; height:44px; color:rgba(255,255,255,.85); background:rgba(255,255,255,.1);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.08); }
.actions .btn ha-icon { --mdc-icon-size:22px; }
.actions .btn.on { background:#fff; color:#0a141c; }
.actions .btn.fav.on { background:rgba(255,255,255,.1); color:var(--np-acc); }
.volume-row .vol-box { --vr-fill:#fff; --vr-rest:rgba(255,255,255,.22); --vr-on:#0a141c; margin:0 8px; height:52px; }
.vol-label { min-width:52px; padding-right:10px; text-align:right; font-size:15px; font-weight:750;
  color:rgba(255,255,255,.8); font-variant-numeric:tabular-nums; }
.notice { position:absolute; left:50%; bottom:16px; z-index:2; max-width:80%; transform:translateX(-50%);
  padding:9px 16px; border-radius:14px; background:rgba(127,29,29,.85); color:#ffe4e0; font-size:13px; }
.notice:empty { display:none; }

/* phone, narrow column: stack everything */
@container np (max-width:760px) {
  .shell { height:auto; max-height:none; }
  .layout { grid-template-columns:minmax(0,1fr); --cov:min(74cqw,380px); justify-items:center; height:auto;
    gap:22px; padding:24px 20px 24px; }
  .side { width:100%; height:auto; gap:18px; }
  .top { justify-content:center; }
  .meta { align-items:center; text-align:center;
    min-height:calc(2.4 * var(--title-size) + 1.2 * var(--artist-size) + 1.2 * var(--album-size) + 10px); }
  .btn.sm { width:46px; height:46px; }
}
/* portrait phone */
@container np (max-width:480px) {
  .layout { --cov:min(78cqw,340px); gap:18px; padding:18px 16px 20px; }
  .cover-area:has(.pane) { width:100%; aspect-ratio:auto; height:min(64vh,460px); }
  .top { gap:8px; }
  .actions { margin-left:0; }
  .meta { --title-size:min(var(--np-title,54px),9cqw); --artist-size:min(var(--np-artist,29px),5.4cqw);
    --album-size:min(var(--np-album,21px),4.4cqw); }
  .btn.md { width:52px; height:52px; }
  .btn.play { width:76px; height:76px; }
  .volume-row .btn { width:42px; height:42px; }
  .volume-row .vol-box { margin:0 4px; }
  .vol-label { min-width:42px; padding-right:6px; font-size:14px; }
}
`;

const findHideSwitch = (states) => Object.values(states || {})
  .find((s) => s.entity_id.startsWith('switch.') && (s.attributes || {}).kiosk_card_role === 'hide_controls');

// "Show buttons" mirrors the live hide switch (not the saved config) and drives it.
export class KioskNowPlayingEditor extends HTMLElement {
  setConfig(config) { this._config = config || {}; this._render(); }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  // Music Assistant name of each configured player; a legacy entity id that
  // matches no Music Assistant player is kept as it is, and flagged.
  _playerValues() {
    return configuredPlayers(this._config).filter(Boolean)
      .map((player) => playerRef(this._hass, player) || player.entity).filter(Boolean);
  }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.addEventListener('value-changed', (event) => this._changed(event));
      this.appendChild(this._form);
    }
    const labels = getLanguage(this._hass.language).npEd;
    const values = this._playerValues();
    const playerOptions = maPlayerOptions(this._hass, values, labels.groep);
    const missing = values.filter((value) => !isMaPlayer(this._hass.states[resolvePlayer(this._hass, value)]));
    const doubles = values.filter((value) => !missing.includes(value) && isAmbiguousName(this._hass, value));
    const noticeKey = JSON.stringify({ missing, doubles });
    if (this._noticeKey !== noticeKey) {
      this._noticeKey = noticeKey;
      if (this._playersNotice) this._playersNotice.remove();
      this._playersNotice = null;
      const alerts = [];
      if (missing.length) alerts.push(['warning', `${labels.nietMa} ${missing.join(', ')}`]);
      for (const name of doubles) alerts.push(['info', labels.dubbelMa.replace('{name}', name)]);
      if (alerts.length) {
        this._playersNotice = document.createElement('div');
        this._playersNotice.replaceChildren(...alerts.map(([type, text]) => {
          const alert = document.createElement('ha-alert');
          alert.setAttribute('alert-type', type);
          alert.textContent = text;
          return alert;
        }));
        this.insertBefore(this._playersNotice, this._form);
      }
    }
    const hide = findHideSwitch(this._hass.states);
    const data = Object.assign({}, this._config, hide ? { show_buttons: hide.state !== 'on' } : {}, { players: values });
    const key = JSON.stringify({ data, playerOptions });
    if (this._key === key && this._form.hass === this._hass) return;
    this._key = key;
    const form = KioskNowPlayingCard.getConfigForm();
    form.schema.splice(2, 0, { name: 'players', selector: { select: {
      multiple: true, mode: 'dropdown', reorder: true, options: playerOptions,
    } } });
    this._form.hass = this._hass;
    this._form.schema = form.schema;
    this._form.computeLabel = (schema) => labels[schema.name] || schema.name;
    this._form.computeHelper = (schema) => labels[`${schema.name}_help`] || '';
    this._form.data = data;
  }

  _changed(event) {
    event.stopPropagation();
    const value = Object.assign({}, event.detail.value);
    const hide = findHideSwitch(this._hass.states);
    if (hide) {
      const wantHidden = value.show_buttons === false;
      if ((hide.state === 'on') !== wantHidden) {
        this._hass.callService('switch', wantHidden ? 'turn_on' : 'turn_off', { entity_id: hide.entity_id });
      }
      delete value.show_buttons;
    }
    const existing = configuredPlayers(this._config).filter(Boolean);
    const names = [].concat(value.players || []).filter(Boolean);
    if (names.length) {
      value.players = names.map((name) => {
        const player = Object.assign({}, existing.find((item) => (playerRef(this._hass, item) || item.entity) === name));
        if (name.startsWith('media_player.')) return Object.assign(player, { entity: name });
        delete player.entity;
        return Object.assign(player, { ma_player: name });
      });
    } else delete value.players;
    delete value.zones;
    this._config = value;
    this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: value }, bubbles: true, composed: true }));
  }
}

export class KioskNowPlayingCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._selected = null;
    this._signature = '';
    this._qs = null;
    this._queueContextKey = '';
    this._queueContext = null;
    this._queueOpen = false;
    this._notice = '';
    this._lyricsLines = [];
    this._lyricsAvailable = false;
    this._lyricsVisible = false;
    this._activeLyricIndex = -1;
  }

  static async getStubConfig(hass) {
    const stub = { config_entry_id: '', height: 560 };
    try {
      const entries = await hass.callWS({ type: 'config_entries/get', domain: 'music_assistant' });
      const loaded = (entries || []).filter((entry) => entry.state === 'loaded');
      if (loaded.length === 1) stub.config_entry_id = loaded[0].entry_id;
    } catch (error) { /* No admin rights or no Music Assistant: set it in YAML. */ }
    return stub;
  }

  static getConfigElement() { return document.createElement('kiosk-musicassistant-now-playing-editor'); }

  static getConfigForm() {
    const labels = getLanguage(document.querySelector('home-assistant')?.hass?.language).npEd;
    const bool = (name) => ({ name, selector: { boolean: {} }, default: true });
    const scale = (name, def) => ({ name, default: def, selector: { number: { min: 10, max: 200, step: 1, mode: 'box', unit_of_measurement: 'px' } } });
    return {
      schema: [
        { name: 'config_entry_id', selector: { config_entry: { integration: 'music_assistant' } } },
        { name: 'height', selector: { number: { min: 0, max: 780, step: 10, mode: 'box', unit_of_measurement: 'px' } } },
        { type: 'expandable', name: '', title: labels.display, expanded: true, schema: [
          bool('show_buttons'), bool('show_progress'), bool('show_player'), bool('show_favorite'), bool('show_queue'), bool('show_lyrics'),
        ] },
        { type: 'expandable', name: '', title: labels.textWith, expanded: true, schema: [
          scale('title_size', TEXT_SIZES.title[0]), scale('artist_size', TEXT_SIZES.artist[0]), scale('album_size', TEXT_SIZES.album[0]),
        ] },
        { type: 'expandable', name: '', title: labels.textWithout, expanded: true, schema: [
          scale('title_size_no_buttons', TEXT_SIZES.title[1]), scale('artist_size_no_buttons', TEXT_SIZES.artist[1]),
          scale('album_size_no_buttons', TEXT_SIZES.album[1]),
        ] },
        { type: 'expandable', name: '', title: labels.advanced, schema: [
          { name: 'username', selector: { text: {} } },
          bool('follow_source'),
          { name: 'autofill_similar', selector: { boolean: {} }, default: true },
          { name: 'volume_step', selector: { number: { min: 1, max: 20, step: 1, mode: 'box' } } },
        ] },
      ],
      computeLabel: (schema) => labels[schema.name] || schema.name,
      computeHelper: (schema) => labels[`${schema.name}_help`] || '',
    };
  }

  setConfig(config) {
    this._cfg = Object.assign({ height: 560 }, config || {});
    this._signature = '';
    const shell = this.shadowRoot && this.shadowRoot.querySelector('.shell');
    if (shell) shell._sizes = {};
    this._configuredPlayers = configuredPlayers(this._cfg)
      .filter((player) => player && (player.ma_player || String(player.entity || '').startsWith('media_player.')));
    this._playersMemo = null;
    this._selected = null;
    this._manualPlayer = null;
    this.shadowRoot.getElementById('player-dialog')?.close();
  }

  // Configured players (in priority order) or every Music Assistant player,
  // resolved to their current entity ids on each state update.
  get _players() {
    const memo = this._playersMemo;
    if (memo && memo.hass === this._hass) return memo.players;
    const players = this._configuredPlayers.length
      ? this._configuredPlayers.map((player) => resolveZone(this._hass, player)).filter((player) => player.entity)
      : listMaPlayers(this._hass).map((player) => ({ name: player.name, entity: player.entity }));
    const seen = new Set();
    const unique = players.filter((player) => {
      if (seen.has(player.entity)) return false;
      seen.add(player.entity);
      return true;
    });
    this._playersMemo = { hass: this._hass, players: unique };
    return unique;
  }

  // A synced member and its configured leader share playback controls. Keep
  // named Music Assistant groups as their own targets, too.
  get _controlPlayers() {
    const players = this._players;
    return players.filter((player) => {
      const state = this._state(player.entity);
      const leader = groupLeader(state);
      return ['group', 'stereo_pair'].includes(state?.attributes?.mass_player_type) || !leader
        || !players.some((item) => item.entity === leader);
    });
  }

  _getEffectiveUsername() {
    if (this._cfg.username) return this._cfg.username;
    return this._cfg.follow_source === false ? undefined : getSharedSource(this._cfg.config_entry_id);
  }

  _getTranslations() {
    const lang = getLanguage(this._cfg.language, this._hass && this._hass.language);
    return Object.assign({}, lang.np, {
      stil: lang.stil, shuffle: lang.shuffleTitel, repeat: lang.herhaalTitel, tracks: lang.nummers, track1: lang.nummer,
    });
  }

  _volumeStep() {
    const step = parseFloat(this._cfg.volume_step);
    return Number.isFinite(step) && step > 0 && step <= 100 ? step : 1;
  }

  connectedCallback() {
    if (!this._sourceListener) {
      this._sourceListener = (event) => {
        const detail = event.detail || {};
        if (detail.config_entry_id !== this._cfg.config_entry_id || this._cfg.username
          || this._cfg.follow_source === false) return;
        const username = detail.username || getSharedSource(this._cfg.config_entry_id);
        if (username !== this._effectiveUsername) {
          this._effectiveUsername = username;
          this._autofillKey = null;
          this._sync();
        }
      };
      window.addEventListener('kiosk-musicassistant-source', this._sourceListener);
    }
    this._effectiveUsername = this._getEffectiveUsername();
    this._startProgressTimer();
    if (this._auto && !this._resizeListener && this.shadowRoot.firstChild) {
      this._resizeListener = () => this._fillHeight();
      window.addEventListener('resize', this._resizeListener);
      this._filledHeight = null;
      requestAnimationFrame(() => this._fillHeight());
    }
  }

  set hass(hass) {
    this._hass = hass;
    if (!this.shadowRoot.firstChild) this._build();
    this._startProgressTimer();
    this._sync();
  }

  _startProgressTimer() {
    if (this._timer) return;
    this._timer = setInterval(() => { this._updateProgress(); this._fillHeight(); }, 1000);
  }

  getCardSize() { return 5; }

  _build() {
    const height = Math.max(420, Math.min(780, Number(this._cfg.height) || 560));
    const t = this._getTranslations();
    this.shadowRoot.innerHTML = `<style>${NOW_PLAYING_STYLE}${VOLUME_CSS}</style>
      <section class="shell" style="--now-playing-height:${height}px;${this._themeStyle()}">
        <div class="background" id="background"></div><div class="shade"></div>
        <div class="layout">
          <div class="cover-area" id="cover"></div>
          <div class="side">
            <div class="top"><button class="status" id="status" data-act="players" aria-haspopup="dialog" aria-expanded="false"></button><div class="actions" id="actions"></div></div>
            <div class="mid">
              <div class="meta">
                <div class="title" id="title"></div>
                <div class="artist" id="artist"></div>
                <div class="album" id="album"></div>
              </div>
              <button class="progress" data-act="seek" id="progress" aria-label="${esc(t.seek)}">
                <span class="track"><span class="fill" id="fill"></span></span><span class="thumb" id="thumb"></span>
                <span class="times"><span id="position">0:00</span><span id="duration">0:00</span></span>
              </button>
              <div class="transport" id="transport"></div>
            </div>
            <div class="bottom" id="bottom"><div class="volume-row" id="volume-row"></div></div>
          </div>
        </div>
        <dialog class="player-dialog" id="player-dialog" aria-labelledby="player-dialog-title">
          <div class="player-dialog-head">
            <h2 id="player-dialog-title">${esc(t.choosePlayer)}</h2>
            <button class="auto-player" data-act="player-move">${svg('mdi:arrow-right-bold')}${esc(t.moveQueue)}</button>
            <button class="auto-player" data-act="player-auto">${svg('mdi:autorenew')}${esc(t.followPlayback)}</button>
            <button class="close" data-act="players-close" aria-label="${esc(t.close)}" autofocus>${svg('mdi:close')}</button>
            <div class="player-mode" role="group" aria-label="${esc(t.playerMode)}">
              <button data-act="player-single" aria-pressed="true">${svg('mdi:speaker')}${esc(t.single)}</button>
              <button data-act="player-grouped" aria-pressed="false">${svg('mdi:speaker-multiple')}${esc(t.grouped)}</button>
            </div>
          </div>
          <div class="player-options" id="player-options"></div>
          <div class="player-dialog-footer" id="player-footer" hidden>
            <p class="player-feedback" id="player-feedback" aria-live="polite"></p>
            <button class="player-done" data-act="player-done" hidden>${esc(t.done)}</button>
          </div>
        </dialog>
        <div class="notice" id="notice"></div>
      </section>`;
    this.shadowRoot.addEventListener('click', (event) => this._click(event));
    const dialog = this.shadowRoot.getElementById('player-dialog');
    dialog.addEventListener('close', () => {
      this.shadowRoot.getElementById('status').setAttribute('aria-expanded', String(dialog.open));
      if (!dialog.open) this._playerPicker = null;
    });
    dialog.addEventListener('cancel', (event) => { if (this._pickerBusy) event.preventDefault(); });
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog || this._pickerBusy) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    this.shadowRoot.addEventListener('error', (event) => {
      const img = event.target;
      if (!img || !img.classList || !img.classList.contains('cover')) return;
      const cover = this.shadowRoot.getElementById('cover');
      if (!cover || cover._retried === cover._key) return;
      cover._retried = cover._key;
      cover._key = null;
      this._signature = '';
      this._sync();
    }, true);
    this.shadowRoot.addEventListener('scroll', (event) => {
      if (event.target && event.target.id === 'q-list') this._queueScroll();
    }, true);
    bindVolumeControl(this.shadowRoot, {
      step: () => this._volumeStep(),
      send: (percent) => {
        if (!this._entity || !this._hass) return;
        this._hass.callService('media_player', 'volume_set',
          { volume_level: Math.max(0, Math.min(1, percent / 100)) }, { entity_id: this._entity })
          .catch((error) => { this._notice = error && error.message ? error.message : String(error); this._sync(); });
      },
    });
    this._startProgressTimer();
    if (this._auto) {
      requestAnimationFrame(() => this._fillHeight());
      if (!this._resizeListener) {
        this._resizeListener = () => this._fillHeight();
        window.addEventListener('resize', this._resizeListener);
      }
    }
  }

  // Auto height: `height: 0` (or the legacy `fill: true`) uses the screen height left below the card, so a
  // panel view on a 1280x800 kiosk gets a full-screen player.
  get _auto() {
    const cfg = this._cfg || {};
    return cfg.fill === true || cfg.height === 0 || cfg.height === '0' || cfg.height === 'auto';
  }

  _fillHeight() {
    if (!this._auto || !this.isConnected) return;
    const shell = this.shadowRoot && this.shadowRoot.querySelector('.shell');
    if (!shell) return;
    const margin = this._cfg.fill_margin == null ? 8 : Number(this._cfg.fill_margin) || 0;
    // The dashboard editor puts its Edit bar under the card: keep it reachable.
    const height = Math.max(420, Math.round(window.innerHeight - this.getBoundingClientRect().top - margin - (this._inEditMode() ? 72 : 0)));
    if (height === this._filledHeight) return;
    this._filledHeight = height;
    shell.style.setProperty('--now-playing-height', `${height}px`);
    shell.style.setProperty('--now-playing-max', 'none');
  }

  _state(entity) { return this._hass && this._hass.states ? this._hass.states[entity] : null; }

  // Looked up by attribute and cached; states are only rescanned every 30 s while it is missing.
  _hideSwitchState() {
    const states = this._hass && this._hass.states;
    if (!states) return null;
    if (this._hideSwitchId && states[this._hideSwitchId]) return states[this._hideSwitchId];
    const now = Date.now();
    if (this._hideSwitchScan && now - this._hideSwitchScan < 30000) return null;
    this._hideSwitchScan = now;
    this._hideSwitchId = Object.keys(states).find((id) => id.startsWith('switch.')
      && (states[id].attributes || {}).kiosk_card_role === 'hide_controls') || null;
    return this._hideSwitchId ? states[this._hideSwitchId] : null;
  }

  _inEditMode() {
    let node = this;
    while (node) {
      if (node.tagName === 'HUI-CARD-OPTIONS') return true;
      const root = node.getRootNode && node.getRootNode();
      node = node.parentElement || (root && root.host);
    }
    return false;
  }

  // Follow the configured playback priority until a player is picked by hand.
  _activeEntity() {
    const players = this._controlPlayers;
    const leader = groupLeader(this._state(this._manualPlayer));
    const manual = players.find((player) => player.entity === this._manualPlayer)
      || (this._manualPlayer && this._players.some((player) => player.entity === this._manualPlayer)
        && players.find((player) => player.entity === leader));
    if (manual) {
      this._manualPlayer = manual.entity;
      this._selected = manual.entity;
      return manual.entity;
    }
    this._manualPlayer = null;
    const playing = players.filter((player) => {
      const state = this._state(player.entity);
      return state && ['playing', 'buffering'].includes(state.state);
    });
    if (playing.length) {
      this._selected = playing[0].entity;
      return this._selected;
    }
    const paused = players.filter((player) => {
      const state = this._state(player.entity);
      return state && state.state === 'paused';
    }).sort((left, right) => {
      const a = Date.parse((this._state(left.entity) || {}).last_changed || '') || 0;
      const b = Date.parse((this._state(right.entity) || {}).last_changed || '') || 0;
      return b - a;
    });
    if (paused.length) {
      const selected = paused.find((player) => player.entity === this._selected);
      this._selected = (selected || paused[0]).entity;
      return this._selected;
    }
    const current = players.find((player) => player.entity === this._selected) || players[0];
    return current ? current.entity : null;
  }

  _favoriteAccount(provider) {
    const accounts = this._cfg.favorite_accounts || {};
    const key = Object.keys(accounts).find((name) =>
      name.toLowerCase() === String(provider || '').toLowerCase());
    const entity = key && accounts[key];
    const state = entity && this._state(entity);
    return state && !['unknown', 'unavailable'].includes(state.state) ? entity : null;
  }

  _supports(attributes, feature) {
    if (attributes.supported_features == null) return true;
    return (Number(attributes.supported_features) & feature) !== 0;
  }

  _sync() {
    if (!this.shadowRoot || !this.shadowRoot.getElementById('title')) return;
    const entity = this._activeEntity();
    if (entity !== this._entity) {
      this._queueOpen = this._queueOpen && !!this._state(entity)?.attributes?.active_queue;
      this._qs = null;
      this._notice = '';
      // Discard the previous player's slider value and its touch hold-off.
      this.shadowRoot.getElementById('volume-row')._html = null;
    }
    this._entity = entity;
    // The integration's switch (driven by an HA automation) hides every button.
    const hideState = this._hideSwitchState();
    const bare = hideState ? hideState.state === 'on' : this._cfg.show_buttons === false;
    this.toggleAttribute('data-bare', bare);
    this.toggleAttribute('data-no-player', this._cfg.show_player === false);
    this.toggleAttribute('data-no-progress', this._cfg.show_progress === false);
    const status = this.shadowRoot.getElementById('status');
    status.disabled = bare || this._cfg.show_player === false || !this._players.length || !!this._pickerBusy;
    if (bare || this._cfg.show_player === false || !this._players.length) this.shadowRoot.getElementById('player-dialog').close();
    const shell = this.shadowRoot.querySelector('.shell');
    if (shell) {
      shell._sizes = shell._sizes || {};
      for (const key of Object.keys(TEXT_SIZES)) {
        const px = Number(this._cfg[`${key}_size${bare ? '_no_buttons' : ''}`]);
        const size = Number.isFinite(px) && px > 0 ? px : TEXT_SIZES[key][bare ? 1 : 0];
        if (shell._sizes[key] !== size) { shell._sizes[key] = size; shell.style.setProperty(`--np-${key}`, `${size}px`); }
      }
    }
    if (this._cfg.autofill_similar !== false) {
      this._effectiveUsername = this._getEffectiveUsername();
      autofillSimilar(this, this._hass, entity, this._effectiveUsername);
    }
    const state = this._state(entity);
    const attributes = (state && state.attributes) || {};
    const queueContextKey = attributes.active_queue
      ? `${entity}|${attributes.active_queue}|${attributes.media_content_id || ''}` : '';
    if (queueContextKey !== this._queueContextKey) {
      this._queueContextKey = queueContextKey;
      this._queueContext = null;
      this._lyricsLines = [];
      this._lyricsAvailable = false;
      this._lyricsVisible = false;
      this._activeLyricIndex = -1;
      if (queueContextKey) this._loadQueueContext(entity, queueContextKey);
      // A new track: reopen the list on it.
      if (this._queueOpen && queueContextKey) Promise.resolve().then(() => { if (this._queueOpen) this._refreshQueue(); });
    }
    const picture = safeImageUrl(attributes.entity_picture_local || attributes.entity_picture || '');
    const signature = [entity, state && state.state, attributes.media_title, attributes.media_artist,
      attributes.media_album_name, attributes.media_content_id,
      picture.replace(/([?&])token=[^&]*/g, '$1'), attributes.active_queue,
      attributes.shuffle, attributes.repeat, attributes.supported_features,
      Number.isFinite(Number(attributes.volume_level)), this._selected, this._manualPlayer,
      this._queueContext && this._queueContext.provider,
      this._queueContext && this._queueContext.itemId,
      this._queueContext && this._queueContext.favorite,
      this._lyricsAvailable, this._lyricsVisible, this._lyricsLines.length,
      this._players.map((player) => {
        const current = this._state(player.entity);
        const a = current?.attributes || {};
        return JSON.stringify([player.entity, player.name, current?.state, a.friendly_name, a.mass_player_type,
          a.group_members, a.media_title]);
      }).join(','),
      this._queueOpen, this._qs && this._qs.generation, this._qs && this._qs.loading === 'all',
      this._qs && this._qs.items.length > 0, this._notice].join('|');
    if (signature !== this._signature) {
      this._signature = signature;
      this._render(state, attributes, picture);
    }
    if (this.shadowRoot.getElementById('player-dialog').open) this._renderPlayerOptions();
    this._syncVolume(attributes);
    this._updateProgress();
  }

  // Accent colours from the same palettes as the browser card (theme: ocean...).
  _themeStyle() {
    const colors = THEME_COLORS[this._cfg.theme] || THEME_COLORS.sunset;
    return `--np-acc:${colors.acc};--np-acc2:${colors.acc2};`;
  }

  // ---------- queue ----------
  // The list opens on the current track with two pages (50 items) loaded; the
  // rest is fetched a page at a time when the list is scrolled near either end.
  // Rows are added to the DOM in place, so the scroll position never jumps.
  _queueRowHtml(item, t) {
    const current = this._qs && item.index === this._qs.current;
    const played = this._qs && this._qs.current != null && item.index < this._qs.current;
    const image = safeImageUrl(item.image || '');
    return `<div class="q-row${current ? ' now' : ''}${played ? ' played' : ''}" data-q="${item.index}">
      ${image ? `<img alt="" loading="lazy" src="${esc(image)}">` : `<span class="q-ph">${svg('mdi:music')}</span>`}
      <div class="q-tx">${current ? `<div class="q-label">${esc(t.nowLabel)}</div>` : ''}
        <div class="q-name">${esc(item.name || t.track)}</div>${item.artist ? `<div class="q-art">${esc(item.artist)}</div>` : ''}</div>
      <span class="q-dur">${item.duration ? this._time(item.duration) : ''}</span>
      ${current || !item.queue_item_id ? '<span class="q-del-ph"></span>' : `<button class="q-del" data-act="q-del"
        data-id="${esc(item.queue_item_id)}" title="${esc(t.remove)}" aria-label="${esc(t.remove)} ${esc(item.name || '')}">${svg('mdi:close')}</button>`}</div>`;
  }

  _queueHtml(t) {
    const qs = this._qs;
    const head = `<div class="pane-head">${svg('mdi:playlist-music')}<span id="q-head">${esc(this._queueCountText(t))}</span>
      <button class="close" data-act="queue" aria-label="${esc(t.queue)}">${svg('mdi:close')}</button></div>`;
    if (!qs || qs.loading === 'all') return `<div class="pane">${head}<div class="pane-empty">${esc(t.queueLoading)}</div></div>`;
    if (!qs.items.length) return `<div class="pane">${head}<div class="pane-empty">${esc(t.queueEmpty)}</div></div>`;
    return `<div class="pane">${head}<div class="q-list" id="q-list">
      <div class="q-more" id="q-top"${qs.start > this._queueFloor() ? '' : ' hidden'}>${esc(t.queueLoading)}</div>
      <div id="q-rows">${qs.items.filter((item) => item.index >= this._queueFloor()).map((item) => this._queueRowHtml(item, t)).join('')}</div>
      <div class="q-more" id="q-bottom"${qs.start + qs.items.length < qs.total ? '' : ' hidden'}>${esc(t.queueLoading)}</div>
    </div></div>`;
  }

  // Played tracks are not listed: the list starts at the track playing.
  _queueFloor() {
    const current = this._qs && Number(this._qs.current);
    return Number.isFinite(current) && current > 0 ? current : 0;
  }

  // Tracks still to come, the one playing included.
  _queueCountText(t) {
    const qs = this._qs;
    const left = qs ? Math.max(0, qs.total - this._queueFloor()) : 0;
    return `${t.queue}${left ? ` · ${left} ${left === 1 ? t.track1 : t.tracks}` : ''}`;
  }

  async _queuePage(offset, limit) {
    const state = this._state(this._entity);
    const queueId = state && state.attributes && state.attributes.active_queue;
    if (!queueId || !this._cfg.config_entry_id) throw new Error('no queue');
    const data = { config_entry_id: this._cfg.config_entry_id, queue_id: queueId };
    if (offset != null) data.offset = offset;
    if (limit != null) data.limit = limit;
    const result = await this._hass.callWS({
      type: 'call_service', domain: DOMAIN, service: 'get_queue_items',
      service_data: data, return_response: true,
    });
    return (result && result.response) || {};
  }

  async _loadQueue() {
    this._queueOpen = true;
    const generation = (this._qs ? this._qs.generation : 0) + 1;
    const loading = { generation, loading: 'all', items: [], start: 0, total: 0, current: null };
    this._qs = loading;
    this._sync();
    try {
      const page = await this._queuePage(null, QUEUE_PAGE * 2);
      if (this._qs !== loading) return;
      this._qs = {
        generation, loading: null, items: page.items || [], start: Number(page.offset) || 0,
        total: Number(page.total) || 0, current: page.current_index, scrolled: false,
      };
      this._notice = '';
    } catch (error) {
      if (this._qs !== loading) return;
      this._qs = { generation, loading: null, items: [], start: 0, total: 0, current: null };
      this._notice = error && error.message ? error.message : String(error);
    }
    this._sync();
  }

  // A new track while the list is open: fetch it again from the new current
  // track and swap the rows in place - no "loading" flash - then go back to the
  // top, where the track playing now is.
  async _refreshQueue() {
    const qs = this._qs;
    const list = this.shadowRoot.getElementById('q-list');
    if (!qs || qs.loading || !list) { this._loadQueue(); return; }
    qs.loading = 'refresh';
    let page;
    try {
      page = await this._queuePage(null, QUEUE_PAGE * 2);
    } catch (error) {
      qs.loading = null;
      return;
    }
    if (this._qs !== qs || !this._queueOpen) return;
    qs.loading = null;
    qs.items = page.items || [];
    qs.start = Number(page.offset) || 0;
    qs.total = Number(page.total) || 0;
    qs.current = page.current_index;
    const t = this._getTranslations();
    const rows = this.shadowRoot.getElementById('q-rows');
    if (!rows || !qs.items.length) { this._loadQueue(); return; }
    rows.innerHTML = qs.items.filter((item) => item.index >= this._queueFloor())
      .map((item) => this._queueRowHtml(item, t)).join('');
    const head = this.shadowRoot.getElementById('q-head');
    if (head) head.textContent = this._queueCountText(t);
    const top = this.shadowRoot.getElementById('q-top');
    const bottom = this.shadowRoot.getElementById('q-bottom');
    if (top) top.hidden = qs.start <= this._queueFloor();
    if (bottom) bottom.hidden = qs.start + qs.items.length >= qs.total;
    list.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Called after every render and on scroll: centres the current track once,
  // then fetches a page when the list gets near an end.
  _queueScroll() {
    const qs = this._qs;
    const list = this.shadowRoot.getElementById('q-list');
    if (!qs || !list || qs.loading) return;
    if (!qs.scrolled) {
      qs.scrolled = true;
      const now = list.querySelector('.q-row.now');
      if (now) list.scrollTop = Math.max(0, now.offsetTop - list.offsetTop - 12);
      return;
    }
    const nearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 400;
    const nearTop = list.scrollTop < 300;
    if (nearBottom && qs.start + qs.items.length < qs.total) this._queueMore(1);
    else if (nearTop && qs.start > this._queueFloor()) this._queueMore(-1);
  }

  // Removes a row at once (it slides out) and asks Music Assistant to drop the
  // item; on failure the row comes back and the error is shown.
  async _removeQueueItem(button) {
    const qs = this._qs;
    const row = button.closest('.q-row');
    const id = button.dataset.id;
    if (!qs || !row || !id || row.classList.contains('removing')) return;
    row.classList.add('removing');
    try {
      await this._hass.callService(DOMAIN, 'remove_queue_item', { entity_id: this._entity, queue_item_id: id });
    } catch (error) {
      row.classList.remove('removing');
      this._notice = error && error.message ? error.message : String(error);
      this._sync();
      return;
    }
    if (this._qs !== qs) return;
    const position = qs.items.findIndex((item) => item.queue_item_id === id);
    if (position >= 0) {
      const removed = qs.items[position].index;
      qs.items.splice(position, 1);
      for (const item of qs.items) if (item.index > removed) item.index -= 1;
      if (qs.current != null && removed < qs.current) qs.current -= 1;
      qs.total = Math.max(0, qs.total - 1);
    }
    setTimeout(() => row.remove(), 450);
    const head = this.shadowRoot.getElementById('q-head');
    const t = this._getTranslations();
    if (head) head.textContent = this._queueCountText(t);
  }

  async _queueMore(direction) {
    const qs = this._qs;
    const t = this._getTranslations();
    qs.loading = direction > 0 ? 'down' : 'up';
    const offset = direction > 0 ? qs.start + qs.items.length : Math.max(this._queueFloor(), qs.start - QUEUE_PAGE);
    const limit = direction > 0 ? QUEUE_PAGE : qs.start - offset;
    let items = [];
    try {
      const page = await this._queuePage(offset, limit);
      items = page.items || [];
      if (Number.isFinite(Number(page.total))) qs.total = Number(page.total);
    } catch (error) {
      items = [];
    }
    if (this._qs !== qs) return;
    qs.loading = null;
    const list = this.shadowRoot.getElementById('q-list');
    const rows = this.shadowRoot.getElementById('q-rows');
    if (!list || !rows) return;
    const html = items.map((item) => this._queueRowHtml(item, t)).join('');
    if (direction > 0) {
      qs.items = qs.items.concat(items);
      rows.insertAdjacentHTML('beforeend', html);
      if (!items.length) qs.total = qs.start + qs.items.length;
    } else {
      // Keep what is under the finger in place while rows appear above it.
      const before = list.scrollHeight;
      qs.items = items.concat(qs.items);
      qs.start = offset;
      rows.insertAdjacentHTML('afterbegin', html);
      list.scrollTop += list.scrollHeight - before;
      if (!items.length) qs.start = this._queueFloor();
    }
    const top = this.shadowRoot.getElementById('q-top');
    const bottom = this.shadowRoot.getElementById('q-bottom');
    if (top) top.hidden = qs.start <= this._queueFloor();
    if (bottom) bottom.hidden = qs.start + qs.items.length >= qs.total;
  }

  // Replaces an element's content only when it really changed, so a state
  // update elsewhere in the house does not rebuild (and flash) the controls.
  _patch(id, html) {
    const el = this.shadowRoot.getElementById(id);
    if (!el || el._html === html) return false;
    el._html = html;
    el.innerHTML = html;
    return true;
  }

  _syncVolume(attributes) {
    const volume = Number(attributes.volume_level);
    if (Number.isFinite(volume)) updateVolumeDisplay(this.shadowRoot, volume * 100, 100);
  }

  _playerDetails(player, t) {
    const state = this._state(player.entity);
    const attributes = state?.attributes || {};
    const name = attributes.friendly_name || player.name || player.entity || '';
    const members = Array.isArray(attributes.group_members) ? attributes.group_members.filter((id) => id !== player.entity) : [];
    const memberNames = members.map((id) => this._state(id)?.attributes?.friendly_name || id);
    const group = memberNames.length > 0 || ['group', 'stereo_pair'].includes(attributes.mass_player_type);
    const available = !!state && !['unavailable', 'unknown'].includes(state.state);
    const stateLabel = !available ? t.unavailable : ['playing', 'buffering'].includes(state.state) ? t.playing
      : state.state === 'paused' ? t.paused : t.stopped;
    return { name, memberNames, stateLabel, available, icon: group ? 'mdi:speaker-multiple' : 'mdi:speaker' };
  }

  // A temporary Music Assistant sync group reports its leader first, followed
  // by the members. A named group player is a separate, existing control target.
  _temporaryGroup(entity) {
    if (!entity) return [];
    const attributes = this._state(entity)?.attributes || {};
    const members = attributes.group_members;
    if (attributes.mass_player_type !== 'group' && Array.isArray(members) && members.includes(entity)) {
      return [...new Set(members)];
    }
    return [entity];
  }

  get _groupPlayers() {
    return this._players.filter((player) => this._state(player.entity)?.attributes?.mass_player_type !== 'group');
  }

  _openPlayerPicker() {
    const group = this._temporaryGroup(this._entity);
    const configured = new Set(this._groupPlayers.map((player) => player.entity));
    this._playerPicker = {
      anchor: this._entity, mode: group.length > 1 ? 'grouped' : 'single',
      selected: new Set(group.filter((id) => configured.has(id))), error: '',
    };
    this._renderPlayerOptions();
    const dialog = this.shadowRoot.getElementById('player-dialog');
    dialog.showModal();
    this.shadowRoot.getElementById('status').setAttribute('aria-expanded', 'true');
  }

  _groupLeaderFor(picker, ids) {
    const candidates = ids.filter((id) => this._supports(this._state(id)?.attributes || {}, GROUPING)
      || this._temporaryGroup(id).length > 1);
    const current = this._temporaryGroup(picker.anchor)[0];
    return candidates.find((id) => id === current)
      || candidates.find((id) => id === picker.anchor)
      || candidates.find((id) => ['playing', 'buffering'].includes(this._state(id)?.state))
      || candidates[0];
  }

  async _waitForGroup(check) {
    const deadline = Date.now() + 8000;
    while (!check()) {
      if (Date.now() >= deadline) throw new Error(this._getTranslations().groupTimeout);
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }

  async _removeGroupMember(leader, member) {
    const linked = () => this._temporaryGroup(leader).includes(member) || this._temporaryGroup(member).includes(leader);
    if (!linked()) return;
    await this._hass.callService('media_player', 'unjoin', {}, { entity_id: member });
    await this._waitForGroup(() => !linked());
  }

  async _makePlayerSolo(entity) {
    const [leader, ...members] = this._temporaryGroup(entity);
    if (!members.length) return;
    if (leader !== entity) {
      await this._removeGroupMember(leader, entity);
    } else {
      for (const member of members) await this._removeGroupMember(leader, member);
    }
    await this._waitForGroup(() => this._temporaryGroup(entity).length === 1);
  }

  async _applyPlayerSelection(ids, grouped) {
    const picker = this._playerPicker;
    if (!picker || this._pickerBusy || !ids.length) return;
    const leader = grouped ? this._groupLeaderFor(picker, ids) : ids[0];
    if (!leader) return;
    await this._runPickerAction(async () => {
      const [previousLeader, ...previousMembers] = this._temporaryGroup(picker.anchor);
      // Choosing a different leader ends the temporary group being edited.
      if (previousMembers.length && previousLeader !== leader) await this._makePlayerSolo(previousLeader);
      if (!grouped) {
        await this._makePlayerSolo(leader);
      } else {
        // Keep the current leader and its queue whenever possible. Remove only
        // members that were unchecked, then join the missing, selected players.
        if (this._temporaryGroup(leader)[0] !== leader) await this._makePlayerSolo(leader);
        for (const member of this._temporaryGroup(leader).slice(1)) {
          if (!ids.includes(member)) await this._removeGroupMember(leader, member);
        }
        for (const member of ids) {
          if (!this._temporaryGroup(leader).includes(member)) await this._makePlayerSolo(member);
        }
        const missing = ids.filter((id) => !this._temporaryGroup(leader).includes(id));
        if (missing.length) {
          await this._hass.callService('media_player', 'join', { group_members: missing }, { entity_id: leader });
        }
        await this._waitForGroup(() => {
          const actual = this._temporaryGroup(leader);
          return actual[0] === leader && actual.length === ids.length && ids.every((id) => actual.includes(id));
        });
      }
      return leader;
    });
  }

  _queueSource(entity) {
    const state = this._state(entity);
    const source = state?.attributes?.mass_player_type === 'player' ? groupLeader(state) || entity : entity;
    const current = this._state(source);
    return isMaPlayer(current) && current.attributes.active_queue && !['unknown', 'unavailable'].includes(current.state)
      ? source : null;
  }

  async _moveQueue(destination) {
    const source = this._playerPicker.moveSource;
    await this._runPickerAction(async () => {
      const autoPlay = ['playing', 'buffering'].includes(this._state(source)?.state);
      await this._hass.callService('music_assistant', 'transfer_queue',
        { source_player: source, auto_play: autoPlay }, { entity_id: destination });
      this._queueOpen = false;
      return destination;
    });
  }

  async _runPickerAction(action) {
    const picker = this._playerPicker;
    const dialog = this.shadowRoot.getElementById('player-dialog');
    this._pickerBusy = true;
    picker.error = '';
    this._renderPlayerOptions();
    try {
      this._manualPlayer = await action();
      dialog.close();
    } catch (error) {
      picker.error = error && error.message ? error.message : String(error);
      if (!dialog.open) this._notice = picker.error;
    } finally {
      this._pickerBusy = false;
      this._signature = '';
      this._sync();
    }
  }

  _renderPlayerOptions() {
    const picker = this._playerPicker;
    if (!picker) return;
    const t = this._getTranslations();
    const dialog = this.shadowRoot.getElementById('player-dialog');
    const moving = !!picker.moveSource;
    const grouped = !moving && picker.mode === 'grouped';
    const source = this._queueSource(moving ? picker.moveSource : this._entity);
    const sourceQueue = this._state(source)?.attributes?.active_queue;
    const destinations = new Set();
    if (sourceQueue) {
      for (const { entity } of this._controlPlayers) {
        const state = this._state(entity);
        if (!isMaPlayer(state) || ['unavailable', 'unknown'].includes(state.state)) continue;
        if (state.attributes.active_queue === sourceQueue) continue;
        if (state.attributes.mass_player_type === 'player' && groupLeader(state)) continue;
        destinations.add(entity);
      }
    }
    const players = grouped ? this._groupPlayers : this._players;
    const selectedIds = players.filter((player) => picker.selected.has(player.entity)).map((player) => player.entity);
    const selectedAvailable = selectedIds.length === picker.selected.size && selectedIds.every((id) => {
      const state = this._state(id);
      return state && !['unknown', 'unavailable'].includes(state.state);
    });
    const leader = grouped && this._groupLeaderFor(picker, selectedIds);
    dialog.toggleAttribute('data-footer', grouped || moving);
    this.shadowRoot.getElementById('player-dialog-title').textContent = moving ? t.moveQueueTo : grouped ? t.chooseSpeakers : t.choosePlayer;
    const move = dialog.querySelector('[data-act="player-move"]');
    move.hidden = moving;
    move.disabled = this._pickerBusy || !source || !destinations.size;
    const auto = dialog.querySelector('[data-act="player-auto"]');
    auto.hidden = moving;
    dialog.querySelector('.player-mode').hidden = moving;
    auto.setAttribute('aria-pressed', String(!this._manualPlayer));
    auto.disabled = !!this._pickerBusy;
    dialog.querySelector('.close').disabled = !!this._pickerBusy;
    for (const button of dialog.querySelectorAll('.player-mode button')) {
      button.setAttribute('aria-pressed', String(button.dataset.act === `player-${picker.mode}`));
      button.disabled = !!this._pickerBusy;
    }
    const focused = this.shadowRoot.activeElement?.dataset?.entity;
    const replaced = this._patch('player-options', players.map((player) => {
      const { name, memberNames, stateLabel, available, icon } = this._playerDetails(player, t);
      const selected = grouped ? picker.selected.has(player.entity) : player.entity === (moving ? picker.moveSource : this._entity);
      const playing = this._state(player.entity)?.state === 'playing';
      const disabled = this._pickerBusy || (moving ? !source || !destinations.has(player.entity) : !available && !(grouped && selected));
      const track = this._state(player.entity)?.attributes?.media_title;
      const selection = moving ? '' : grouped ? `role="checkbox" aria-checked="${selected}"` : `aria-pressed="${selected}"`;
      const check = grouped ? (selected ? 'mdi:checkbox-marked' : 'mdi:checkbox-blank-outline') : (selected ? 'mdi:check-circle' : '');
      const namedGroup = this._state(player.entity)?.attributes?.mass_player_type === 'group';
      return `<button class="player-option${playing ? ' playing' : ''}" data-act="player" data-entity="${esc(player.entity)}" ${selection}${disabled ? ' disabled' : ''}>
        ${playing ? PLAYING_BARS : ''}
        <span class="player-option-icon">${svg(namedGroup ? icon : 'mdi:speaker')}</span><span class="player-option-text"><span class="player-option-name">${esc(name)}</span>
          ${namedGroup && memberNames.length ? `<span class="player-option-detail">${esc(memberNames.join(' · '))}</span>` : ''}
          <span class="player-option-detail">${esc([stateLabel, track].filter(Boolean).join(' · '))}</span></span>
        ${check ? `<span class="player-option-check" aria-hidden="true">${svg(check)}</span>` : ''}</button>`;
    }).join(''));
    if (replaced && focused) {
      [...dialog.querySelectorAll('.player-option')].find((button) => button.dataset.entity === focused)?.focus({ preventScroll: true });
    }
    const feedback = this.shadowRoot.getElementById('player-feedback');
    const help = grouped && selectedIds.length >= 2 ? (!selectedAvailable ? t.groupUnavailable : !leader ? t.groupUnsupported : '') : '';
    feedback.textContent = picker.error || help;
    if (moving && !source) feedback.textContent = t.queueEmpty;
    if (this._pickerBusy && !grouped && !moving) feedback.textContent = t.applyingGroup;
    feedback.classList.toggle('error', !!picker.error);
    const done = dialog.querySelector('.player-done');
    done.hidden = !grouped && !moving;
    done.disabled = !!this._pickerBusy || (!moving && (selectedIds.length < 2 || !selectedAvailable || !leader));
    if (moving) done.textContent = this._pickerBusy ? t.movingQueue : t.cancel;
    else done.textContent = this._pickerBusy ? t.applyingGroup : t.done;
    this.shadowRoot.getElementById('player-footer').hidden = done.hidden && !feedback.textContent;
  }

  _render(state, attributes, picture) {
    const entity = this._entity;
    const configured = this._players.find((player) => player.entity === entity) || {};
    const playing = state && ['playing', 'buffering'].includes(state.state);
    const t = this._getTranslations();
    const $ = (id) => this.shadowRoot.getElementById(id);
    const title = attributes.media_title || t.stil;
    const artist = attributes.media_artist || '';
    const album = attributes.media_album_name || '';
    const { name, memberNames, stateLabel, icon } = this._playerDetails({ ...configured, entity }, t);
    const playerName = [name, ...memberNames].filter(Boolean).join(' · ');

    const statusEl = $('status');
    statusEl.classList.toggle('playing', !!playing);
    // The state stays available to screen readers and as a tooltip.
    const statusLabel = `${t.choosePlayer} · ${stateLabel} · ${playerName}`;
    statusEl.title = statusLabel;
    statusEl.setAttribute('aria-label', statusLabel);
    this._patch('status', `${PLAYING_BARS}
      <span class="st-player">${svg(icon)}<span>${esc(playerName)}</span></span>
      <span class="st-chevron" aria-hidden="true"></span>`);

    // The cover, the lyrics and the queue are only rebuilt when what they show
    // changes. Home Assistant rotates the access token in the picture URL every
    // few minutes: that is the same picture and must not reload the image.
    const pictureKey = picture.replace(/([?&])token=[^&]*/g, '$1');
    let coverKey;
    let coverHtml;
    if (this._queueOpen) {
      coverHtml = this._queueHtml(t);
      const qs = this._qs;
      coverKey = `queue|${qs ? qs.generation : 0}|${!qs || qs.loading === 'all' ? 'loading' : qs.items.length ? 'list' : 'empty'}`;
    } else if (this._lyricsVisible && this._lyricsAvailable) {
      // No 'active' class here: _updateLyrics moves it without a rebuild.
      coverHtml = `<div class="pane lyrics-pane" id="lyrics-pane"><div class="lyrics-lines">${this._lyricsLines
        .map((line, index) => `<div class="lyric-line" data-lyric-index="${index}">${esc(line.text)}</div>`)
        .join('')}</div></div>`;
      coverKey = `lyrics|${this._queueContextKey}|${this._lyricsLines.length}`;
    } else {
      coverHtml = picture ? `<img class="cover" src="${esc(picture)}" alt="${esc(t.coverOf)} ${esc(title)}">`
        : `<div class="cover-empty">${svg('mdi:music')}</div>`;
      coverKey = `img|${pictureKey}`;
    }
    const cover = $('cover');
    if (cover._key !== coverKey) {
      cover._key = coverKey;
      cover.innerHTML = coverHtml;
      this._activeLyricIndex = -1;
      if (this._queueOpen) requestAnimationFrame(() => this._queueScroll());
    }
    const background = $('background');
    if (background._key !== pictureKey) {
      background._key = pictureKey;
      background.style.backgroundImage = picture ? `url("${picture.replace(/["\\\n\r]/g, '')}")` : '';
      $('player-dialog').style.setProperty('--np-player-art', background.style.backgroundImage || 'none');
    }
    $('title').textContent = title;
    $('artist').textContent = artist;
    $('album').textContent = album && album !== title ? album : '';

    const duration = Number(attributes.media_duration) || 0;
    const progress = $('progress');
    progress.hidden = duration <= 0;
    progress.disabled = !this._supports(attributes, 2);

    const canPlayPause = playing ? this._supports(attributes, 1) : this._supports(attributes, 16384);
    const button = (cls, act, label, icon) =>
      `<button class="btn ${cls}" data-act="${act}" title="${esc(label)}" aria-label="${esc(label)}">${svg(icon)}</button>`;
    const shuffle = this._supports(attributes, 32768)
      ? button(`sm${attributes.shuffle ? ' on' : ''}`, 'shuffle', t.shuffle, 'mdi:shuffle-variant') : '<span class="btn sm"></span>';
    const repeat = this._supports(attributes, 131072)
      ? button(`sm${attributes.repeat && attributes.repeat !== 'off' ? ' on' : ''}`, 'repeat', t.repeat,
        attributes.repeat === 'one' ? 'mdi:repeat-once' : 'mdi:repeat') : '<span class="btn sm"></span>';
    this._patch('transport', `${shuffle}
      ${this._supports(attributes, 16) ? button('md', 'previous', t.previous, 'mdi:skip-previous') : ''}
      ${canPlayPause ? button('play', 'play-pause', playing ? t.pause : t.play, playing ? 'mdi:pause' : 'mdi:play') : ''}
      ${this._supports(attributes, 32) ? button('md', 'next', t.next, 'mdi:skip-next') : ''}
      ${repeat}`);

    const favorite = this._queueContext || {};
    const hasFavorite = !!favorite.favoriteAccount && !!favorite.itemId && typeof favorite.favorite === 'boolean';
    const hasQueue = !!(attributes.active_queue && this._cfg.config_entry_id);
    const favLabel = favorite.favorite ? t.favRemove : t.favAdd;
    this._patch('actions', [
      hasFavorite && this._cfg.show_favorite !== false ? button(`fav${favorite.favorite ? ' on' : ''}`, 'favorite', favLabel,
        favorite.favorite ? 'mdi:heart' : 'mdi:heart-outline') : '',
      hasQueue && this._cfg.show_queue !== false ? button(this._queueOpen ? 'on' : '', 'queue', t.queue, 'mdi:playlist-music') : '',
      this._lyricsAvailable && this._cfg.show_lyrics !== false ? button(this._lyricsVisible ? 'on' : '', 'lyrics', t.lyrics, 'mdi:microphone-variant') : '',
    ].join(''));

    // The slider itself is only built once; its value is set by _syncVolume.
    const hasVolume = this._supports(attributes, 4) && Number.isFinite(Number(attributes.volume_level));
    this._patch('volume-row', hasVolume ? `
      <button class="btn" data-vol="-1" title="${esc(t.volDown)}" aria-label="${esc(t.volDown)}">${svg('mdi:volume-minus')}</button>
      ${volumeControlHtml('Volume')}
      <button class="btn" data-vol="1" title="${esc(t.volUp)}" aria-label="${esc(t.volUp)}">${svg('mdi:volume-plus')}</button>
      <span class="vol-label"></span>` : '');
    $('bottom').hidden = !hasVolume;    if ($('notice').textContent !== this._notice) $('notice').textContent = this._notice;
  }

  _time(seconds) {
    const value = Math.max(0, Math.floor(Number(seconds) || 0));
    return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
  }

  _parseLrc(content) {
    const lines = [];
    let offset = 0;
    for (const raw of String(content || '').split(/\r?\n/)) {
      const offsetTag = raw.match(/^\[offset:([+-]?\d+)\]/i);
      if (offsetTag) {
        offset = Number(offsetTag[1]) / 1000;
        continue;
      }
      const stamps = Array.from(raw.matchAll(/\[(\d{1,2}):(\d{2})(?:[.:](\d{1,3}))?\]/g));
      const text = raw.replace(/\[[^\]]+\]/g, '').trim();
      if (!text || !stamps.length) continue;
      for (const stamp of stamps) {
        const fraction = stamp[3] ? Number(`0.${stamp[3]}`) : 0;
        lines.push({
          time: Math.max(0, Number(stamp[1]) * 60 + Number(stamp[2]) + fraction + offset),
          text,
        });
      }
    }
    return lines.sort((left, right) => left.time - right.time);
  }

  async _loadLyrics(uri, key) {
    try {
      const result = await this._hass.callWS({
        type: 'call_service',
        domain: DOMAIN,
        service: 'get_track_lyrics',
        service_data: { config_entry_id: this._cfg.config_entry_id, uri },
        return_response: true,
      });
      if (this._queueContextKey !== key) return;
      const response = (result && result.response) || result || {};
      this._lyricsLines = this._parseLrc(response.lrc_lyrics);
      this._lyricsAvailable = this._lyricsLines.length > 0;
      this._lyricsVisible = this._lyricsVisible && this._lyricsAvailable;
    } catch (error) {
      if (this._queueContextKey !== key) return;
      this._lyricsLines = [];
      this._lyricsAvailable = false;
      this._lyricsVisible = false;
    }
    this._activeLyricIndex = -1;
    this._signature = '';
    this._sync();
  }

  _updateLyrics(position) {
    // Hidden lyrics cost nothing: the active line is found when they are shown.
    if (!this._lyricsVisible || !this._lyricsAvailable || !this._lyricsLines.length) return;
    let active = -1;
    for (let index = 0; index < this._lyricsLines.length; index++) {
      if (this._lyricsLines[index].time > position) break;
      active = index;
    }
    if (active === this._activeLyricIndex) return;
    this._activeLyricIndex = active;
    const pane = this.shadowRoot.getElementById('lyrics-pane');
    const lines = this.shadowRoot.querySelectorAll('.lyric-line');
    lines.forEach((line, index) => line.classList.toggle('active', index === active));
    if (!this._lyricsVisible || active < 0 || !pane || !lines[active]) return;
    const line = lines[active];
    const paneRect = pane.getBoundingClientRect();
    const lineRect = line.getBoundingClientRect();
    const top = pane.scrollTop + lineRect.top - paneRect.top - (pane.clientHeight - lineRect.height) / 2;
    pane.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }

  _updateProgress() {
    if (!this.shadowRoot) return;
    const state = this._state(this._entity);
    const attributes = (state && state.attributes) || {};
    const duration = Number(attributes.media_duration) || 0;
    if (!state || !duration) {
      this._updateLyrics(Number(attributes.media_position) || 0);
      return;
    }
    const position = playbackPosition(this._hass, state, duration);
    const percent = (position / duration) * 100;
    const fill = this.shadowRoot.getElementById('fill');
    const thumb = this.shadowRoot.getElementById('thumb');
    if (fill) fill.style.width = `${percent}%`;
    if (thumb) thumb.style.left = `${percent}%`;
    const current = this.shadowRoot.getElementById('position');
    const total = this.shadowRoot.getElementById('duration');
    if (current) current.textContent = this._time(position);
    if (total) total.textContent = this._time(duration);
    this._updateLyrics(position);
  }

  async _service(service, data = {}, entity = this._entity) {
    if (!entity || !this._hass) return;
    try {
      await this._hass.callService('media_player', service, data, { entity_id: entity });
      this._notice = '';
    } catch (error) {
      this._notice = error && error.message ? error.message : String(error);
    }
    this._signature = '';
    this._sync();
  }

  async _loadQueueContext(entity, key) {
    try {
      const result = await this._hass.callWS({
        type: 'call_service', domain: 'music_assistant', service: 'get_queue',
        service_data: {}, target: { entity_id: entity }, return_response: true,
      });
      if (this._queueContextKey !== key) return;
      const response = (result && result.response) || result || {};
      const queue = response[entity] || {};
      const trackUri = queue.current_item && queue.current_item.media_item
        ? queue.current_item.media_item.uri : '';
      const stream = (queue.current_item && queue.current_item.stream_details) || {};
      const itemId = stream.item_id || '';
      const account = this._favoriteAccount(stream.provider);
      this._queueContext = {
        provider: stream.provider || '', itemId, favoriteAccount: account, favorite: null, trackUri,
      };
    } catch (error) {
      if (this._queueContextKey !== key) return;
      this._queueContext = null;
      this._signature = '';
      this._sync();
      return;
    }
    this._signature = '';
    this._sync();
    const context = this._queueContext;
    if (context.trackUri) this._loadLyrics(context.trackUri, key);
    if (!context.favoriteAccount || !context.itemId) return;
    try {
      const result = await this._hass.callWS({
        type: 'call_service', domain: 'spotifyplus', service: 'check_track_favorites',
        service_data: { entity_id: context.favoriteAccount, ids: context.itemId },
        return_response: true,
      });
      if (this._queueContextKey !== key || this._queueContext !== context) return;
      const response = (result && result.response) || result || {};
      const favorites = response.result || {};
      context.favorite = !!favorites[`spotify:track:${context.itemId}`];
    } catch (error) {
      if (this._queueContextKey !== key || this._queueContext !== context) return;
      context.favorite = null;
    }
    this._signature = '';
    this._sync();
  }

  async _toggleFavorite() {
    const context = this._queueContext;
    if (!context || !context.favoriteAccount || !context.itemId
      || typeof context.favorite !== 'boolean') return;
    try {
      await this._hass.callService('spotifyplus',
        context.favorite ? 'remove_track_favorites' : 'save_track_favorites',
        { entity_id: context.favoriteAccount, ids: context.itemId });
      context.favorite = !context.favorite;
      this._notice = '';
    } catch (error) {
      this._notice = error && error.message ? error.message : String(error);
    }
    this._signature = '';
    this._sync();
  }

  _click(event) {
    const target = event.composedPath().find((node) => node && node.dataset && node.dataset.act);
    if (!target) return;
    if (target.disabled || (this._pickerBusy && target.closest('.player-dialog'))) return;
    const state = this._state(this._entity);
    const attributes = (state && state.attributes) || {};
    if (target.dataset.act === 'players') {
      if (!this._pickerBusy) this._openPlayerPicker();
    } else if (target.dataset.act === 'players-close') {
      this.shadowRoot.getElementById('player-dialog').close();
    } else if (target.dataset.act === 'player-move' || (target.dataset.act === 'player-done' && this._playerPicker.moveSource)) {
      const picker = this._playerPicker;
      picker.moveSource = picker.moveSource ? null : this._queueSource(this._entity);
      picker.error = '';
      this._renderPlayerOptions();
      this.shadowRoot.querySelector(picker.moveSource ? '.player-done' : '[data-act="player-move"]').focus();
    } else if (target.dataset.act === 'player-single' || target.dataset.act === 'player-grouped') {
      this._playerPicker.mode = target.dataset.act === 'player-grouped' ? 'grouped' : 'single';
      this._playerPicker.error = '';
      this._renderPlayerOptions();
    } else if (target.dataset.act === 'player') {
      const id = target.dataset.entity;
      if (this._playerPicker.moveSource) {
        this._moveQueue(id);
      } else if (this._playerPicker.mode === 'grouped') {
        const selected = this._playerPicker.selected;
        if (selected.has(id)) selected.delete(id);
        else selected.add(id);
        this._playerPicker.error = '';
        this._renderPlayerOptions();
      } else {
        this._applyPlayerSelection([id], false);
      }
    } else if (target.dataset.act === 'player-done') {
      const ids = this._groupPlayers.filter((player) => this._playerPicker.selected.has(player.entity)).map((player) => player.entity);
      this._applyPlayerSelection(ids, true);
    } else if (target.dataset.act === 'player-auto') {
      this._manualPlayer = null;
      this.shadowRoot.getElementById('player-dialog').close();
      this._signature = '';
      this._sync();
    } else if (target.dataset.act === 'play-pause') {
      this._service(state && ['playing', 'buffering'].includes(state.state) ? 'media_pause' : 'media_play');
    } else if (target.dataset.act === 'previous') this._service('media_previous_track');
    else if (target.dataset.act === 'next') this._service('media_next_track');
    else if (target.dataset.act === 'shuffle') this._service('shuffle_set', { shuffle: !attributes.shuffle });
    else if (target.dataset.act === 'repeat') {
      const repeat = attributes.repeat || 'off';
      this._service('repeat_set', { repeat: repeat === 'off' ? 'all' : repeat === 'all' ? 'one' : 'off' });
    } else if (target.dataset.act === 'seek') {
      const rect = target.getBoundingClientRect();
      const duration = Number(attributes.media_duration) || 0;
      if (rect.width && duration) this._service('media_seek', {
        seek_position: Math.max(0, Math.min(duration, (event.clientX - rect.left) / rect.width * duration)),
      });
    } else if (target.dataset.act === 'favorite') {
      this._toggleFavorite();
    } else if (target.dataset.act === 'q-del') {
      this._removeQueueItem(target);
    } else if (target.dataset.act === 'queue') {
      if (this._queueOpen) {
        this._queueOpen = false;
        const cover = this.shadowRoot.getElementById('cover');
        if (cover) cover._key = null;
        this._signature = '';
        this._sync();
      } else { this._lyricsVisible = false; this._loadQueue(); }
    } else if (target.dataset.act === 'lyrics') {
      this._lyricsVisible = !this._lyricsVisible;
      if (this._lyricsVisible) this._queueOpen = false;
      this._activeLyricIndex = -1;
      this._signature = '';
      this._sync();
    }
  }

  disconnectedCallback() {
    this.shadowRoot.getElementById('player-dialog')?.close();
    if (this._sourceListener) {
      window.removeEventListener('kiosk-musicassistant-source', this._sourceListener);
      this._sourceListener = null;
    }
    clearInterval(this._timer);
    this._timer = null;
    if (this._resizeListener) {
      window.removeEventListener('resize', this._resizeListener);
      this._resizeListener = null;
    }
  }
}


// ---------------------------------------------------------------------------
// Visual settings. All options use selectors and input fields; no YAML needed.
// ---------------------------------------------------------------------------

