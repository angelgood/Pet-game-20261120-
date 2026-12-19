// ======================================================================
// 中文 / English 切換
// ・語言存在 localStorage 的 petgame_lang（"zh" 或 "en"），網址加 ?lang=en 也可以切換
// ・只換「看得到的文字」；表單送出的值（value）維持中文，統計頁才不會亂掉
// ・SHOW_LANG_SWITCH：指導老師看過英文翻譯前設 false，地球按鈕就不會出現
// ======================================================================
const SHOW_LANG_SWITCH = true;
const PG_LANG = (() => {
    try {
        const q = new URLSearchParams(location.search).get("lang");
        if (q === "en" || q === "zh") localStorage.setItem("petgame_lang", q);
        const v = localStorage.getItem("petgame_lang");
        return v === "en" && (SHOW_LANG_SWITCH || q === "en") ? "en" : "zh";
    } catch (e) { return "zh"; }
})();
// 研究人員測試模式：任何一頁網址加 ?test=1，之後整個流程都算測試（可以重複作答，資料標成「測試」）
const PG_TEST = (() => { try { const q = new URLSearchParams(location.search).get("test"); if (q === "1") sessionStorage.setItem("petgame_test", "1"); if (q === "0") sessionStorage.removeItem("petgame_test"); return sessionStorage.getItem("petgame_test") === "1"; } catch (e) { return false; } })();
const PG_EN = {
    // 首頁
    "選一種玩法，就能完成養寵問卷": "Pick one game to take the survey",
    "地下迷宮": "Maze", "穿越迷宮，帶牠回家": "Guide your pet home",
    "養寵突擊隊": "Pet Squad", "駕駛飛船，迎戰七波": "7 waves · Chinese",
    "START｜養寵人生闖關": "START | Pet Life Adventure", "搖尾巴的狗狗": "A dog wagging its tail", "幫幫我們～汪！": "Help us out~ Woof!",
    "養寵人生闖關": "Pet Life Adventure", "我們是": "We are students in the ", "國立臺北科技大學土木、建築系所": "Civil Engineering and Architecture departments at National Taipei University of Technology",
    "的同學！": "!", "我們": "We ", "運用 AI": "used AI", "做了這款小遊戲，想了解": " to make this little game to learn more about ", "寵物棄養": "pet abandonment",
    "的問題。": ".", "請花幾分鐘幫我們填一下": "Please take a few minutes to fill in our survey, ", "「寵物轉養與照顧中斷風險」": "\"Pet Rehoming and the Risk of Care Disruption\"",
    "問卷，謝謝！": ". Thank you!", "警察博美": "Officer Pom", "寵物們在公園散步": "Pets walking in the park",
    "按 START 開始填問卷、玩遊戲": "Press START to begin the survey and the game", "點一下開始": "Tap to start", "有背景音樂，可隨時用右下角按鈕關掉": "Background music on; turn it off anytime with the button at the bottom right",
    // 個人資料
    "飼主調查勾選表單｜養寵人生闖關": "Owner Survey | Pet Life Adventure", "STEP 2 / 3　基本資料": "STEP 2 / 3  About you", "飼主基本資料": "About you",
    "請選擇最符合您目前狀況的選項。": "Please choose the options that best describe you now.",
    "1. 您的性別（單選）": "1. Gender (choose one)", "女性": "Female", "男性": "Male",
    "2. 您的實際年齡（歲，18～65 歲）": "2. Your age (18–65)", "請選擇": "Please choose", "請選擇年齡": "Please choose your age",
    "3. 您的最高學歷（含在學中）": "3. Highest education (including current studies)", "高中職以下": "High school or below", "專科": "Junior college",
    "大學": "Bachelor's", "碩士": "Master's", "博士": "Doctorate", "請選擇最高學歷": "Please choose your education",
    "4. 您的星座": "4. Your zodiac sign", "牡羊座（3/21–4/19）": "Aries (3/21–4/19)", "金牛座（4/20–5/20）": "Taurus (4/20–5/20)", "雙子座（5/21–6/20）": "Gemini (5/21–6/20)",
    "巨蟹座（6/21–7/22）": "Cancer (6/21–7/22)", "獅子座（7/23–8/22）": "Leo (7/23–8/22)", "處女座（8/23–9/22）": "Virgo (8/23–9/22)", "天秤座（9/23–10/22）": "Libra (9/23–10/22)",
    "天蠍座（10/23–11/21）": "Scorpio (10/23–11/21)", "射手座（11/22–12/21）": "Sagittarius (11/22–12/21)", "摩羯座（12/22–1/19）": "Capricorn (12/22–1/19)",
    "水瓶座（1/20–2/18）": "Aquarius (1/20–2/18)", "雙魚座（2/19–3/20）": "Pisces (2/19–3/20)", "請選擇星座": "Please choose your zodiac sign",
    "5. 您目前住在臺灣哪個地區？": "5. Which region of Taiwan do you live in?", "北部": "North", "中部": "Central", "南部": "South", "東部": "East", "離島": "Outlying islands",
    "6. 您目前的平均月收入（新台幣）": "6. Your average monthly income (NT$)", "無收入": "No income", "未滿 3 萬元": "Under 30,000", "3～5 萬元": "30,000–50,000",
    "5～8 萬元": "50,000–80,000", "8～12 萬元": "80,000–120,000", "12 萬元以上": "120,000 or more", "不便回答": "Prefer not to say",
    "7. 每月大約願意花多少比例的收入在寵物身上？": "7. About what share of your monthly income would you spend on a pet?", "無固定收入或不適用": "No regular income / not applicable",
    "薪水的 1–10%": "1–10% of income", "薪水的 11–20%": "11–20% of income", "薪水的 21–30%": "21–30% of income", "薪水的 31% 以上": "31% or more of income",
    "換算後的每月寵物預算（元）：": "Monthly pet budget (NT$):", "請手動輸入每月大約花多少錢在寵物身上（元）：": "Please enter about how much you spend on a pet each month (NT$):",
    "請輸入金額": "Enter amount", "請填寫每月大約花在寵物身上的金額（0～200,000 元）": "Please enter your monthly pet spending (NT$0–200,000)",
    "8. 目前居住環境": "8. Your current housing", "自有住宅（透天/大樓）": "Own home (house or apartment)", "與家人同住": "Living with family",
    "租屋（整層住家）": "Renting (whole unit)", "租屋（獨立套房/雅房）": "Renting (studio or shared room)",
    "9. 養寵物最讓您擔心的是哪些？（可複選）": "9. What worries you most about having a pet? (choose all that apply)", "日常飼料與醫療開銷": "Daily food and vet costs",
    "租屋空間與鄰居限制": "Rental space and neighbor restrictions", "陪伴時間與行為訓練": "Time together and behavior training", "緊急狀況無人接手照顧": "No one to take over in an emergency",
    "10. 下列哪一項最符合您目前的飼養情況？": "10. Which best describes your pet ownership now?", "目前有飼養寵物": "I have a pet now", "曾飼養、目前沒有": "I had one before, not now",
    "從未飼養、未來有意願": "Never had one, but would like to", "從未飼養、暫時沒有意願": "Never had one, and don't plan to for now", "請選擇目前的飼養情況": "Please choose your situation",
    "← 返回": "← Back", "下一步：選寵物 →": "Next: choose a pet →",
    // 選寵物
    "選擇寵物｜養寵人生闖關": "Choose a pet | Pet Life Adventure", "STEP 3 / 3　選擇寵物": "STEP 3 / 3  Choose a pet", "你想養什麼寵物？": "Which pet would you like?",
    "選好之後，遊戲裡的主角就是牠。牠會隨著關卡慢慢長大、變老，動作也會越來越慢。": "It will be the star of the game. As you go, it grows up, gets older and slowly moves more slowly.",
    "開始遊戲 →": "Start the game →", "狗": "Dog", "貓": "Cat", "兔子": "Bunny", "老鼠": "Mouse", "其他": "Other",
};
const PG_RULES = [[/^(\d+) 歲$/, "$1"]];
function PG_T(zh) {
    if (PG_LANG !== "en") return zh;
    const k = zh.trim(); if (PG_EN[k] != null) return zh.replace(k, PG_EN[k]);
    for (const [re, to] of PG_RULES) if (re.test(k)) return zh.replace(k, k.replace(re, to));
    return zh;
}
function applyI18n(root = document.body) {
    document.documentElement.lang = PG_LANG === "en" ? "en" : "zh-Hant-TW";
    if (PG_LANG !== "en") return;
    document.title = PG_T(document.title);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n => { if (/[\u4e00-\u9fff]/.test(n.nodeValue) && !(n.parentNode && /SCRIPT|STYLE/.test(n.parentNode.nodeName))) n.nodeValue = PG_T(n.nodeValue); });
    root.querySelectorAll("[placeholder],[aria-label],[title]").forEach(el => ["placeholder", "aria-label", "title"].forEach(a => { if (el.hasAttribute(a)) el.setAttribute(a, PG_T(el.getAttribute(a))); }));
}
// 地球按鈕（只放在遊戲開始前的頁面；遊戲中不能切換）
function addGlobe() {
    if (!SHOW_LANG_SWITCH || window.PG_NO_GLOBE) return;
    const b = document.createElement("button");
    b.id = "pg-globe"; b.type = "button"; b.title = PG_LANG === "en" ? "中文" : "English"; b.setAttribute("aria-label", b.title);
    b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg><span>${PG_LANG === "en" ? "中文" : "EN"}</span>`;
    b.style.cssText = "position:fixed;top:12px;right:12px;z-index:99;display:flex;align-items:center;gap:6px;padding:8px 14px;border-radius:99px;border:2px solid #cbd5e1;background:#fff;color:#334155;font:800 15px sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.15)";
    b.querySelector("svg").style.cssText = "width:20px;height:20px";
    b.onclick = () => { try { localStorage.setItem("petgame_lang", PG_LANG === "en" ? "zh" : "en"); } catch (e) { } const next = new URL(location.href); next.searchParams.delete("lang"); location.replace(next.href); };
    document.body.appendChild(b);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { applyI18n(); addGlobe(); });
else { applyI18n(); addGlobe(); }
