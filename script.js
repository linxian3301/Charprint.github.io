// 假設 charData 已經由 data.js 全域載入
const searchInput = document.getElementById('searchInput');
const resultsContainer = document.getElementById('results');

function performSearch() {
    const query = searchInput.value.trim();
    resultsContainer.innerHTML = '';

    if (!query) return;

    // 判斷是否包含數字或萬用字元 *
    const isCodeQuery = /^[\d*]+$/.test(query);

    if (isCodeQuery) {
        // 模式 A：號碼查文字 (支援 11 碼邏輯與萬用字元)
        searchByCode(query);
    } else {
        // 模式 B：文字查號碼
        searchByChars(query);
    }
}

function searchByCode(inputCode) {
    // 將使用者的 * 轉換為正則表達式的 . (代表匹配任何單一字元)
    // 例如將 "001*11" 變成 /^001.11/
    const regexPattern = new RegExp('^' + inputCode.replace(/\*/g, '.'));
    
    let count = 0; // 計數器，用來限制顯示數量
    const MAX_RESULTS = 16; // 限制最多顯示 16 個

    for (let char in charData) {
        // 如果已經達到 16 個，直接跳出迴圈，節省效能
        if (count >= MAX_RESULTS) break;

        const item = charData[char];
        
        // 格式化為 11 碼：r(3)+c(5)+s(1)+n(2)
        const rF = String(item.r).padStart(3, '0');
        const cF = String(item.c).padStart(5, '0');
        const sF = String(item.s).padStart(1, '0');
        const nF = String(item.n).padStart(2, '0');
        const combined = `${rF}${cF}${sF}${nF}`;

        // 使用正則表達式測試是否匹配
        if (regexPattern.test(combined)) {
            createCard(char, item);
            count++; // 每找到一個匹配，計數器加 1
        }
    }
}

// 文字查號碼邏輯保持不變（通常輸入文字不多，不需特別限制 16 個）
function searchByChars(text) {
    const charArray = Array.from(text); 
    charArray.forEach(char => {
        if (charData[char]) {
            createCard(char, charData[char]);
        }
    });
}

function createCard(char, item) {
    const card = document.createElement('div');
    card.className = 'card';

    // 1. 格式化 11 碼 (綠色碼)
    const rF = String(item.r).padStart(3, '0');
    const cF = String(item.c).padStart(5, '0');
    const sF = String(item.s).padStart(1, '0');
    const nF = String(item.n).padStart(2, '0');
    const combinedCode = `${rF}${cF}${sF}${nF}`;

    // 2. 取得 Unicode 碼位 (藍色碼)
    // 例如：'天' 轉為 'U+5929'
    const codePoint = char.codePointAt(0).toString(16).toUpperCase();
    const unicodeStr = `U+${codePoint}`;

    // 3. 渲染結構：在 card-right 放入兩個 span
    card.innerHTML = `
        <div class="card-left">
            <span class="char">${char}</span>
        </div>
        <div class="card-right">
            <span class="code">${combinedCode}</span>
            <span class="unicode">${unicodeStr}</span>
        </div>
    `;
    resultsContainer.appendChild(card);
}

searchInput.addEventListener('input', performSearch);