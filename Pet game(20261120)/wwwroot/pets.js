// 寵物角色：選寵物頁（pet.html）和遊戲（jump.html）共用
// name：遊戲文字裡用的稱呼（取代「狗狗」）；short：「養○」「顧○」用的單字
const PETS = {
    dog: { label: "狗", name: "狗狗", short: "狗" },
    cat: { label: "貓", name: "貓咪", short: "貓" },
    rabbit: { label: "兔子", name: "兔兔", short: "兔子" },
    mouse: { label: "老鼠", name: "鼠鼠", short: "鼠鼠" },
    other: { label: "其他", name: "毛孩", short: "毛孩" }
};

// 讀取玩家選的寵物（存在 sessionStorage 的飼主資料裡）
function getChosenPet() {
    let type = "dog", customName = "";
    try {
        const p = JSON.parse(sessionStorage.getItem("petMonopolyProfile") || "{}");
        if (p.petType && PETS[p.petType]) type = p.petType;
        customName = (p.petCustomName || "").trim();
    } catch (e) { }
    const base = PETS[type];
    // 選「其他」又有填名字，就用玩家填的名字
    const name = type === "other" && customName ? customName : base.name;
    const short = type === "other" && customName ? customName : base.short;
    return { type, name, short, label: type === "other" && customName ? customName : base.label };
}

// 把題目、卡片裡的「狗狗」換成玩家選的寵物
// （野狗、大狗、哈士奇是路上遇到的別的狗，不換）
function petText(text, pet) {
    if (!text || pet.type === "dog") return text;
    // 問卷調整稿：明寫「假設你養狗」的題目，所有玩家讀到一樣的養狗情境，不換成選的寵物
    if (text.includes("假設你養狗")) return text;
    // 先換「狗狗」，再換單一個「狗」的說法，避免「照顧狗狗」變成「照顧貓狗」
    return text
        .replace(/狗狗聚會/g, "寵物聚會")
        .replace(/狗友/g, "寵物同好")
        .replace(/狗狗/g, pet.name)
        .replace(/養狗/g, "養" + pet.short)
        .replace(/顧狗/g, "顧" + pet.short);
}

function _rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

// 每種寵物的主色（貪吃蛇的身體用）
const PET_COLORS = { dog: "#f2c48d", cat: "#f59e42", rabbit: "#f5f0e8", mouse: "#a8a29e", other: "#a7d8f0" };
function petColor(type, age) {
    return mix(PET_COLORS[type] || PET_COLORS.dog, "#b8b8b8", (age || 0) * 0.55);
}

// 每種寵物眼睛的位置（畫哭臉用）
const PET_EYES = { dog: [24, -14], cat: [24, -11], rabbit: [21, -10], mouse: [21, -2], other: [12, -4] };

// 畫寵物（側面、面向右邊），中心在 (0,0)，大約 56 x 40
// opt.walk：走路的步伐相位；opt.moving：是否在走；opt.time：計時（搖尾巴）；opt.age：0～1，越老毛色越灰
// opt.cry：true 就畫哭臉（閉眼＋眼淚）
// opt.dizzy：true 就畫叉叉眼（暈倒）；opt.wings：true 就長出會拍動的翅膀
function drawPet(ctx, type, opt) {
    if (opt.wings) drawWings(ctx, opt.time || 0);
    drawPetBody(ctx, type, opt);
    if (opt.cry) drawCry(ctx, type, opt.time || 0, opt.age || 0);
    if (opt.dizzy) drawDizzy(ctx, type, opt.time || 0, opt.age || 0);
}

// 翅膀：背上兩片，會上下拍
function drawWings(ctx, t) {
    const flap = Math.sin(t / 3) * 0.5;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    [-1, 1].forEach(side => {
        ctx.save();
        ctx.translate(-4, -8);
        ctx.rotate(-0.9 + side * 0.25 - flap);
        ctx.beginPath();
        ctx.ellipse(0, -16, 9, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // 羽毛線條
        ctx.beginPath();
        ctx.moveTo(0, -2); ctx.lineTo(0, -28);
        ctx.moveTo(-4, -8); ctx.lineTo(-4, -24);
        ctx.stroke();
        ctx.restore();
    });
}

// 叉叉眼＋頭上轉圈的星星
function drawDizzy(ctx, type, t, age) {
    const [ex, ey] = PET_EYES[type] || PET_EYES.dog;
    ctx.fillStyle = petColor(type, age);
    ctx.beginPath(); ctx.arc(ex, ey, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#2b1d14"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(ex - 3.5, ey - 3.5); ctx.lineTo(ex + 3.5, ey + 3.5);
    ctx.moveTo(ex + 3.5, ey - 3.5); ctx.lineTo(ex - 3.5, ey + 3.5);
    ctx.stroke();
    ctx.fillStyle = "#facc15";
    for (let k = 0; k < 3; k++) {
        const a = t / 8 + k * Math.PI * 2 / 3;
        ctx.beginPath();
        ctx.arc(ex - 6 + Math.cos(a) * 12, ey - 20 + Math.sin(a) * 4, 2.6, 0, Math.PI * 2);
        ctx.fill();
    }
}

// 哭臉：眼睛變成倒八字、一直掉眼淚
function drawCry(ctx, type, t, age) {
    const [ex, ey] = PET_EYES[type] || PET_EYES.dog;
    // 先用臉的顏色蓋掉原本的眼睛
    ctx.fillStyle = petColor(type, age);
    ctx.beginPath(); ctx.arc(ex, ey, 4, 0, Math.PI * 2); ctx.fill();
    // 閉起來的哭哭眼
    ctx.strokeStyle = "#2b1d14"; ctx.lineWidth = 2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(ex - 4, ey - 2); ctx.lineTo(ex + 1, ey + 1); ctx.lineTo(ex + 4, ey - 2); ctx.stroke();
    // 難過的眉毛
    ctx.beginPath(); ctx.moveTo(ex - 5, ey - 7); ctx.lineTo(ex + 3, ey - 9); ctx.stroke();
    // 兩串眼淚往下掉
    ctx.fillStyle = "#38bdf8";
    for (let k = 0; k < 2; k++) {
        const drop = ((t * 1.5 + k * 9) % 18);
        ctx.beginPath();
        ctx.ellipse(ex - 1 + k * 3, ey + 4 + drop, 2.2, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawPetBody(ctx, type, opt) {
    const walk = opt.moving ? Math.sin(opt.walk) : 0;
    const t = opt.time || 0;
    const age = opt.age || 0;
    const grey = (hex) => mix(hex, "#b8b8b8", age * 0.55);

    if (type === "cat") {
        const fur = grey("#f59e42"), dark = grey("#c2681a");
        // 尾巴（往上翹、會擺）
        ctx.strokeStyle = fur; ctx.lineWidth = 6; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-22, -2);
        ctx.quadraticCurveTo(-36, -10, -30 + Math.sin(t / 6) * 4, -30); ctx.stroke();
        legs(ctx, fur, walk, 12);
        ctx.fillStyle = fur;
        ctx.beginPath(); ctx.ellipse(-2, 3, 22, 11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = dark; ctx.fillRect(-12, -6, 4, 12); ctx.fillRect(-2, -7, 4, 12);
        ctx.fillStyle = fur;
        ctx.beginPath(); ctx.ellipse(19, -9, 13, 12, 0, 0, Math.PI * 2); ctx.fill();
        // 尖耳朵
        ctx.beginPath(); ctx.moveTo(10, -16); ctx.lineTo(13, -30); ctx.lineTo(19, -19); ctx.fill();
        ctx.beginPath(); ctx.moveTo(20, -19); ctx.lineTo(26, -30); ctx.lineTo(29, -15); ctx.fill();
        ctx.fillStyle = "#2b1d14";
        ctx.beginPath(); ctx.ellipse(24, -11, 2.2, 3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#e8687a";
        ctx.beginPath(); ctx.arc(31, -6, 2.2, 0, Math.PI * 2); ctx.fill();
        // 鬍鬚
        ctx.strokeStyle = "#2b1d14"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(28, -4); ctx.lineTo(40, -7); ctx.moveTo(28, -3); ctx.lineTo(40, -1); ctx.stroke();
        return;
    }

    if (type === "rabbit") {
        const fur = grey("#f5f0e8"), ear = grey("#e9d5c9");
        // 兔子走路是一蹦一蹦的
        const hop = opt.moving ? Math.abs(Math.sin(opt.walk * 0.7)) * -5 : 0;
        ctx.save(); ctx.translate(0, hop);
        ctx.fillStyle = fur;
        ctx.beginPath(); ctx.arc(-24, 0, 6, 0, Math.PI * 2); ctx.fill();        // 圓尾巴
        _rr(ctx, -16 + walk * 2, 10, 14, 9, 4); ctx.fill();                     // 大後腳
        _rr(ctx, 10 - walk * 2, 12, 7, 8, 3); ctx.fill();                       // 前腳
        ctx.beginPath(); ctx.ellipse(-4, 2, 21, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(17, -8, 12, 11, 0, 0, Math.PI * 2); ctx.fill();
        // 長耳朵
        ctx.beginPath(); ctx.ellipse(10, -26, 4.5, 13, -0.25, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(18, -27, 4.5, 13, 0.15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f9a8b8";
        ctx.beginPath(); ctx.ellipse(18, -27, 2, 9, 0.15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#2b1d14";
        ctx.beginPath(); ctx.arc(21, -10, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#e8687a";
        ctx.beginPath(); ctx.arc(28, -5, 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = ear;
        ctx.beginPath(); ctx.ellipse(-4, 6, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        return;
    }

    if (type === "mouse") {
        const fur = grey("#a8a29e"), belly = grey("#e7e5e4");
        // 細長尾巴
        ctx.strokeStyle = "#f4a3b4"; ctx.lineWidth = 3; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(-20, 6);
        ctx.quadraticCurveTo(-34, 10 + Math.sin(t / 5) * 4, -38, -4); ctx.stroke();
        legs(ctx, "#f4a3b4", walk, 8);
        ctx.fillStyle = fur;
        ctx.beginPath(); ctx.ellipse(-2, 6, 20, 13, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = belly;
        ctx.beginPath(); ctx.ellipse(2, 11, 12, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = fur;
        ctx.beginPath(); ctx.ellipse(18, 0, 11, 9, 0.2, 0, Math.PI * 2); ctx.fill();
        // 圓耳朵
        ctx.beginPath(); ctx.arc(12, -10, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f9a8b8";
        ctx.beginPath(); ctx.arc(12, -10, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#2b1d14";
        ctx.beginPath(); ctx.arc(21, -2, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#e8687a";
        ctx.beginPath(); ctx.arc(29, 2, 2, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#57534e"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(26, 2); ctx.lineTo(36, -1); ctx.moveTo(26, 3); ctx.lineTo(36, 5); ctx.stroke();
        return;
    }

    if (type === "other") {
        // 圓滾滾的小毛球
        const fur = grey("#a7d8f0"), dark = grey("#5b9bc4");
        legs(ctx, dark, walk, 10);
        ctx.fillStyle = fur;
        ctx.beginPath(); ctx.ellipse(0, 0, 24, 18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = dark;
        ctx.beginPath(); ctx.moveTo(-6, -16); ctx.lineTo(-2, -26); ctx.lineTo(3, -17); ctx.fill();
        ctx.beginPath(); ctx.moveTo(6, -17); ctx.lineTo(12, -26); ctx.lineTo(14, -15); ctx.fill();
        ctx.fillStyle = "#2b1d14";
        ctx.beginPath(); ctx.arc(12, -4, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f4a3a3";
        ctx.beginPath(); ctx.ellipse(16, 4, 4, 2.4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(13, -5, 1, 0, Math.PI * 2); ctx.fill();
        return;
    }

    // 狗（預設）
    const fur = grey("#f2c48d"), legC = grey("#c98a4b"), earC = grey("#8a5a3b");
    legs(ctx, legC, walk, 13);
    ctx.strokeStyle = legC; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-24, -4);
    ctx.quadraticCurveTo(-34, -14, -32 + Math.sin(t / 4) * 4, -24); ctx.stroke();
    ctx.fillStyle = fur;
    ctx.beginPath(); ctx.ellipse(-2, 2, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(20, -10, 14, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = mix("#fbe3c4", "#d6d6d6", age * 0.6);
    ctx.beginPath(); ctx.ellipse(31, -5, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = earC;
    ctx.beginPath(); ctx.ellipse(13, -12, 5, 10, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2b1d14";
    ctx.beginPath(); ctx.arc(24, -14, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(38, -7, 3.5, 3, 0, 0, Math.PI * 2); ctx.fill();

    // 四隻腳
    function legs(c, color, w, len) {
        c.fillStyle = color;
        [[-18, w], [-8, -w], [8, w], [16, -w]].forEach(([lx, s]) => {
            _rr(c, lx - 3 + s * 2, 8, 7, len, 3);
            c.fill();
        });
    }
}

// 兩個顏色混合，t = 0～1
function mix(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const ch = (p, s) => (p >> s) & 255;
    const m = s => Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * t);
    return "#" + [16, 8, 0].map(s => m(s).toString(16).padStart(2, "0")).join("");
}
