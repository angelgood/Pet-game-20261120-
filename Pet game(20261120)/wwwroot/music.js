// 背景音樂：有音樂檔的曲子播 assets/music/ 裡的檔案（使用者提供的歌）；沒有檔案的曲子用瀏覽器即時合成
// BGM.play("名稱")：換一首曲子。曲子：cover 封面、profile 個人資料、pet 選寵物、
//                  zone0～zone4 五個區域、mini 抽針小關卡、end 結局
// BGM.start()：手機瀏覽器規定要先點一下畫面才能出聲，所以要在點擊時呼叫
// BGM.tapToStart("名稱")：這一頁第一次點畫面時就開始播（封面、個人資料、選寵物用）
// BGM.toggle()：開／關，回傳目前是否開著；開關會記住，換頁也一樣
// BGM.setMood(0～4)：舊寫法，等於 play("zone0"～"zone4")
const BGM = (() => {
    let ac = null, master = null, timer = null, step = 0, nextT = 0, cur = "cover", noiseBuf = null;
    let on = (() => { try { return localStorage.getItem("petgame_music") !== "off"; } catch (e) { return true; } })();
    // 每首曲子：速度、調（根音）、音階、和弦進行（音階上的級數）、旋律（音階級數，-1 休止）、音色、鼓的樣式
    const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10], PENTA = [0, 2, 4, 7, 9, 12, 14], DOR = [0, 2, 3, 5, 7, 9, 10];
    const T = {
        cover:   { bpm: 120, root: 60, sc: MAJ,   prog: [0, 4, 5, 3], lead: "square",   drum: "pop",
                   mel: [4, 4, 5, 4, 2, -1, 0, 2, 4, 5, 7, 5, 4, -1, 2, -1, 3, 3, 4, 3, 1, -1, 6, 1, 2, 4, 2, 1, 0, -1, -1, -1] },
        profile: { bpm: 84,  root: 57, sc: MAJ,   prog: [0, 5, 3, 4], lead: "sine",     drum: "soft",
                   mel: [2, -1, 4, -1, 7, -1, 4, 2, 3, -1, 5, -1, 4, -1, -1, -1, 2, -1, 4, -1, 7, 8, 7, 4, 5, -1, 4, 3, 2, -1, -1, -1] },
        pet:     { bpm: 132, root: 62, sc: PENTA, prog: [0, 3, 4, 0], lead: "triangle", drum: "pop",
                   mel: [0, 2, 3, 4, 3, 2, 0, -1, 2, 3, 4, 5, 4, -1, 3, -1, 0, 2, 3, 4, 5, 6, 5, 4, 3, 2, 3, -1, 0, -1, -1, -1] },
        zone0:   { bpm: 96,  root: 50, sc: MIN,   prog: [0, 5, 3, 4], lead: "triangle", drum: "drip",
                   mel: [0, -1, 2, -1, 3, -1, 2, 0, -1, -1, 4, -1, 3, 2, -1, -1, 0, -1, 2, -1, 3, -1, 5, 4, 3, -1, 2, -1, 0, -1, -1, -1] },
        zone1:   { bpm: 108, root: 55, sc: MAJ,   prog: [0, 3, 5, 4], lead: "sine",     drum: "soft", arp: true,
                   mel: [4, 5, 7, -1, 7, 5, 4, -1, 2, 4, 5, -1, 4, 2, 0, -1, 4, 5, 7, 9, 8, 7, 5, -1, 4, 2, 1, -1, 0, -1, -1, -1] },
        zone2:   { bpm: 126, root: 64, sc: MAJ,   prog: [0, 4, 5, 4], lead: "square",   drum: "pop",
                   mel: [0, 0, 2, 4, 4, -1, 2, 0, 1, 1, 3, 5, 5, -1, 4, -1, 0, 2, 4, 7, 6, 4, 5, 3, 4, 2, 1, -1, 0, -1, -1, -1] },
        zone3:   { bpm: 112, root: 53, sc: DOR,   prog: [0, 3, 0, 4], lead: "square",   drum: "funk",
                   mel: [0, -1, 3, 4, -1, 3, 0, -1, 6, -1, 4, 3, -1, 2, 0, -1, 0, -1, 3, 4, 6, 7, 6, 4, 3, -1, 2, -1, 0, -1, -1, -1] },
        zone4:   { bpm: 90,  root: 52, sc: MIN,   prog: [0, 5, 6, 4], lead: "sawtooth", drum: "march",
                   mel: [0, -1, 0, 2, 3, -1, 4, -1, 5, -1, 4, 3, 2, -1, 4, -1, 7, -1, 6, 5, 4, -1, 3, 2, 1, -1, 2, 3, 0, -1, -1, -1] },
        mini:    { bpm: 140, root: 57, sc: MIN,   prog: [0, 0, 5, 4], lead: "square",   drum: "tick",
                   mel: [0, 2, 3, 2, 0, 2, 3, 4, 3, 2, 0, -1, 4, -1, 2, -1, 0, 2, 3, 4, 5, 4, 3, 2, 4, -1, 6, -1, 7, -1, -1, -1] },
        end:     { bpm: 76,  root: 60, sc: MAJ,   prog: [0, 5, 3, 4], lead: "sine",     drum: "none",
                   mel: [4, -1, -1, 2, 4, -1, 7, -1, 5, -1, -1, 4, 2, -1, -1, -1, 3, -1, -1, 2, 3, -1, 5, -1, 4, -1, 2, -1, 0, -1, -1, -1] },
    };
    // 有音樂檔的曲子（其他曲子用上面的合成版）
    // 封面、個人資料、選寵物（STEP 1～3）同一首 front，放在外框頁播，換頁不中斷
    const FILES = { front: "assets/music/front.mp3",
                    zone0: "assets/music/zone0.mp3", zone1: "assets/music/zone1.mp3", zone2: "assets/music/zone2.mp3",
                    zone3: "assets/music/zone3.mp3", mini: "assets/music/mini.mp3", end: "assets/music/end.mp3" };
    const ALIAS = { cover: "front", profile: "front", pet: "front" };
    T.front = T.profile;
    const FILE_VOL = 0.55;
    let audio = null, audioName = null;
    function fadeTo(a, v, ms, then) {
        const from = a.volume, t0 = performance.now();
        const step = () => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = from + (v - from) * k; k < 1 ? requestAnimationFrame(step) : then && then(); };
        step();
    }
    function playFile(name) {
        if (audioName === name && audio) { if (on && audio.paused) audio.play().catch(() => { }); return; }
        const old = audio;
        if (old) fadeTo(old, 0, 500, () => old.pause());
        audioName = name; audio = new Audio(FILES[name]); audio.loop = true; audio.volume = 0; audio.preload = "auto";
        if (on && ac) { audio.play().catch(() => { }); fadeTo(audio, FILE_VOL, 700); }
    }
    function stopFile() { if (audio) { const a = audio; fadeTo(a, 0, 400, () => a.pause()); } audio = null; audioName = null; }
    const hz = n => 440 * Math.pow(2, (n - 69) / 12);
    const deg = (tr, d, oct = 0) => { const s = tr.sc, k = ((d % s.length) + s.length) % s.length; return tr.root + s[k] + 12 * (Math.floor(d / s.length) + oct); };
    function tone(n, t, d, wave, vol) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = wave; o.frequency.value = hz(n);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
        o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.05);
    }
    function noise(t, d, vol, hp) {
        const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
        s.buffer = noiseBuf; f.type = "highpass"; f.frequency.value = hp;
        g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
        s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + d + .02);
    }
    function kick(t, v = .5) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + .12);
        g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(g); g.connect(master); o.start(t); o.stop(t + .2); }
    function drums(tr, i, t) {        // i：一小節 8 個八分音符裡的第幾個
        const d = tr.drum;
        if (d === "none") return;
        if (d === "pop") { if (i === 0 || i === 4) kick(t); if (i === 2 || i === 6) noise(t, .12, .12, 1500); noise(t, .04, .04, 7000); }
        else if (d === "soft") { if (i === 0) kick(t, .3); if (i === 4) noise(t, .2, .05, 2500); if (i % 2) noise(t, .03, .025, 8000); }
        else if (d === "funk") { if (i === 0 || i === 3 || i === 5) kick(t); if (i === 2 || i === 6) noise(t, .1, .14, 1800); noise(t, .03, .05, 8000); }
        else if (d === "march") { if (i % 2 === 0) kick(t, .45); if (i === 6 || i === 7) noise(t, .09, .1, 1200); }
        else if (d === "tick") { if (i % 2 === 0) kick(t, .4); noise(t, .025, .07, 9000); }
        else if (d === "drip") { if (i === 0) kick(t, .35); if (i === 3 || i === 7) tone(84 + (i === 3 ? 0 : 3), t, .25, "sine", .05); }   // 水滴聲
    }
    function tick() {
        if (!T[cur] || FILES[cur]) { nextT = ac.currentTime + .1; return; }      // 這首播音樂檔，合成器不出聲
        const tr = T[cur], beat = 60 / tr.bpm / 2;
        while (nextT < ac.currentTime + 0.25) {
            const i = step % 8, bar = Math.floor(step / 8) % tr.prog.length, ch = tr.prog[bar];
            const m = tr.mel[step % tr.mel.length];
            if (m >= 0) tone(deg(tr, m, 1), nextT, beat * 1.7, tr.lead, tr.lead === "sine" ? .12 : tr.lead === "triangle" ? .1 : .045);    // 旋律
            if (i === 0) tone(deg(tr, ch, -1), nextT, beat * 7.5, "triangle", .16);                                                          // 低音
            if (i === 4 && tr.drum !== "none") tone(deg(tr, ch + 4, -1), nextT, beat * 3.5, "triangle", .1);
            if (tr.arp || i % 2 === 0) tone(deg(tr, ch + [0, 2, 4, 2][(tr.arp ? i : i / 2) % 4]), nextT, beat * 1.5, "triangle", .04);   // 和弦
            drums(tr, i, nextT);
            nextT += beat; step++;
        }
    }
    function start() {
        try {
            if (!ac) {
                ac = new (window.AudioContext || window.webkitAudioContext)();
                master = ac.createGain(); master.gain.value = on ? .9 : 0; master.connect(ac.destination);
                noiseBuf = ac.createBuffer(1, ac.sampleRate * .3, ac.sampleRate); const ch = noiseBuf.getChannelData(0); for (let k = 0; k < ch.length; k++) ch[k] = Math.random() * 2 - 1;
            }
            if (ac.state !== "running") ac.resume();
            if (!timer) { nextT = ac.currentTime + .1; timer = setInterval(tick, 40); }
        } catch (e) { }
        if (FILES[cur]) { playFile(cur); if (audio && on) { audio.play().catch(() => { }); fadeTo(audio, FILE_VOL, 700); } }
    }
    function play(name) {
        name = ALIAS[name] || name;
        if (!T[name] || name === cur && timer) return;
        cur = name; step = 0;
        if (FILES[name]) { if (ac) playFile(name); } else stopFile();
        if (ac && master) { master.gain.cancelScheduledValues(ac.currentTime); master.gain.setValueAtTime(0, ac.currentTime); master.gain.linearRampToValueAtTime(on ? .9 : 0, ac.currentTime + .6); nextT = ac.currentTime + .15; }
    }
    return {
        start, play,
        setMood(k) { play("zone" + Math.max(0, Math.min(4, k))); },
        isOn: () => on,
        isPlaying: () => !!(ac && on && (FILES[cur] ? audio && !audio.paused : ac.state === "running" && timer)),
        toggle() { on = !on; try { localStorage.setItem("petgame_music", on ? "on" : "off"); } catch (e) { }
            if (master) master.gain.setTargetAtTime(on ? .9 : 0, ac.currentTime, .1);
            if (!on && audio) audio.pause();
            if (on) start(); return on; },
        // 結果揭曉的短音效，播完接結局音樂
        jingle(next) {
            if (!on || !ac) { if (next) play(next); return; }
            stopFile(); cur = null; const j = new Audio("assets/music/result.mp3"); j.volume = 0.8;
            const go = () => { if (next) play(next); };
            j.onended = go; j.onerror = go; j.play().catch(go);
        },
        // 這一頁第一次點畫面就開始播，並在右下角放一個音樂開關
        // 這一頁一打開就試著播（預設開啟）；瀏覽器擋自動播放的話，填答者第一次碰畫面（點、滑、按鍵）就開始。
        // 右下角的開關只有填答者自己按，才會關掉音樂（會記住，換頁也一樣）
        // 一打開就試著播；被瀏覽器擋住的話，第一次碰畫面就開始（onChange：狀態變了要重畫圖示時呼叫）
        autoStart(name, onChange) {
            cur = name;
            const EV = ["pointerdown", "touchend", "click", "keydown", "scroll", "wheel"];
            const go = e => {
                if (!on || (e && e.target && e.target.closest && e.target.closest("[data-bgm-btn]"))) return;   // 按的是音樂開關：交給開關自己處理
                start();
                setTimeout(() => { onChange && onChange(); if (BGM.isPlaying()) EV.forEach(ev => removeEventListener(ev, go, true)); }, 300);
            };
            EV.forEach(ev => addEventListener(ev, go, { capture: true, passive: true }));
            if (on) start();
        },
        tapToStart(name) {
            // 這一頁在外框頁的框裡：音樂由外框播（換頁不中斷），這裡只把「碰畫面」轉給外框
            const host = (() => { try { return window.parent !== window && window.parent.BGM ? window.parent.BGM : null; } catch (e) { return null; } })();
            if (host) {
                host.play(name);
                // 外框頁的音樂鍵固定在右下角：頁面底部留空間，按鈕才不會被擋住
                const pad = () => { document.body.style.paddingBottom = "76px"; };
                document.body ? pad() : addEventListener("DOMContentLoaded", pad);
                const EV = ["pointerdown", "touchend", "click", "keydown"];
                const go = () => { if (!host.isOn()) return; host.start(); if (host.isPlaying()) EV.forEach(ev => removeEventListener(ev, go, true)); };
                EV.forEach(ev => addEventListener(ev, go, { capture: true, passive: true }));
                return;
            }
            name = ALIAS[name] || name;
            const playing = () => BGM.isPlaying();
            BGM.autoStart(name, () => draw());
            const b = document.createElement("button");
            b.type = "button"; b.setAttribute("aria-label", "背景音樂開關"); b.dataset.bgmBtn = "1";
            b.style.cssText = "position:fixed;right:14px;bottom:14px;z-index:99;width:44px;height:44px;border-radius:50%;border:2px solid #3f3a5a;background:rgba(10,9,20,.85);color:#e9d5ff;display:grid;place-items:center;cursor:pointer;padding:0";
            // 圖示跟著「設定」：預設是開；只有填答者關掉時才畫一槓
            const draw = () => b.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>${on ? "" : '<line x1="3" y1="3" x2="21" y2="21"/>'}</svg>`;
            b.onclick = e => {
                e.stopPropagation();
                if (on && !playing()) start();     // 設定是開、但還沒出聲（被瀏覽器擋住）：按了就開始播，不是關掉
                else BGM.toggle();
                setTimeout(draw, 300);
            };
            const add = () => { document.body.appendChild(b); draw(); };
            document.body ? add() : addEventListener("DOMContentLoaded", add);
        },
    };
})();
window.BGM = BGM;   // 讓外框頁裡的頁面找得到外框的音樂
