// 背景音樂：用瀏覽器即時合成（不用音樂檔，也沒有版權問題）
// BGM.start()：第一次點按鈕後才能開始播（瀏覽器規定）
// BGM.setMood(0～4)：換章節時換一段音樂（越後面越慢、越溫柔）
// BGM.toggle()：開／關，回傳目前是否開著
const BGM = (() => {
    let ac = null, master = null, on = true, timer = null, step = 0, nextT = 0, mood = 0;
    // 和弦進行（C 大調：C - G - Am - F），每小節一個和弦
    const CHORDS = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]];
    // 5 種心情：速度、旋律、音色
    const MOODS = [
        { bpm: 112, wave: "triangle", mel: [72, 76, 79, 76, 74, 71, 74, 79, 76, 72, 69, 72, 77, 74, 72, 69] },   // 帶牠回家：輕快
        { bpm: 104, wave: "square", mel: [72, 74, 76, 79, 79, 76, 74, 71, 72, 76, 81, 79, 77, 76, 74, 72] },     // 日常：活潑
        { bpm: 118, wave: "triangle", mel: [79, 76, 79, 81, 79, 74, 71, 74, 76, 72, 76, 79, 77, 81, 79, 77] },   // 出門：開心
        { bpm: 88, wave: "sine", mel: [76, 74, 72, 71, 74, 71, 67, 71, 72, 69, 72, 76, 72, 69, 65, 69] },        // 健康與老去：溫柔
        { bpm: 76, wave: "sine", mel: [72, 0, 76, 79, 71, 0, 74, 79, 69, 72, 76, 0, 65, 69, 72, 77] },          // 回顧：慢
    ];
    const hz = n => 440 * Math.pow(2, (n - 69) / 12);
    function note(n, t, d, wave, vol) {
        if (!n) return;
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = wave; o.frequency.value = hz(n);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
        o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.05);
    }
    function tick() {
        const m = MOODS[mood], beat = 60 / m.bpm / 2;          // 八分音符
        while (nextT < ac.currentTime + 0.2) {
            const bar = Math.floor(step / 8) % 4, chord = CHORDS[bar], i = step % 8;
            note(m.mel[(step % 16)], nextT, beat * 1.6, m.wave, m.wave === "square" ? 0.035 : 0.06);   // 旋律
            if (i === 0) note(chord[0] - 12, nextT, beat * 7, "sine", 0.09);                          // 低音
            if (i % 2 === 0) note(chord[(i / 2) % 3], nextT, beat * 1.8, "triangle", 0.025);          // 分解和弦
            if (mood < 3 && i % 4 === 2) {                                                             // 輕輕的拍子
                const o = ac.createOscillator(), g = ac.createGain();
                o.frequency.setValueAtTime(180, nextT); o.frequency.exponentialRampToValueAtTime(60, nextT + .08);
                g.gain.setValueAtTime(.05, nextT); g.gain.exponentialRampToValueAtTime(.001, nextT + .1);
                o.connect(g); g.connect(master); o.start(nextT); o.stop(nextT + .12);
            }
            nextT += beat; step++;
        }
    }
    return {
        start() {
            try {
                if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = on ? .6 : 0; master.connect(ac.destination); }
                if (ac.state === "suspended") ac.resume();
                if (!timer) { nextT = ac.currentTime + .1; timer = setInterval(tick, 50); }
            } catch (e) { }
        },
        setMood(k) { mood = Math.max(0, Math.min(MOODS.length - 1, k)); step = 0; },
        toggle() { on = !on; if (master) master.gain.setTargetAtTime(on ? .6 : 0, ac.currentTime, .1); return on; },
        stop() { if (timer) clearInterval(timer); timer = null; },
    };
})();
