/* =========================================================
    [보스 모듈] 마크업·스타일·로직 통합 관리 (mvp.js 방식)
   ========================================================= */
const BOSS_SERVERS = ['scania', 'farming'];
const PAST_BOSS_MIN_ROWS = 5;
const MAIN_BOSS_RESTORE_ROW_LIMIT = 12;

/* ---- 소요시간(.totalSumTime) 표시 설정 ---- */
const TOTAL_TIME_DIGIT_SPACING = 1;  // 숫자끼리 간격(px)
const TOTAL_TIME_COLON_GAP = 2;      // ':' 콜론 좌우 간격(px) ← 이 값을 바꾸면 콜론 간격이 조절됩니다

/* ---- 보스 이미지 등록 데이터 (전역 저장소) ---- */
const BOSS_IMAGE_STORAGE_KEY = 'mapleBossImageRegistryData';
const BOSS_DIFFICULTY_SLOTS = [
    { key: '이지', label: 'EASY', tierClass: 'easy' },
    { key: '노말', label: 'NORMAL', tierClass: 'normal' },
    { key: '하드', label: 'HARD', tierClass: 'hard' },
    { key: '카오스', label: 'CHAOS', tierClass: 'chaos' },
    { key: '익스트림', label: 'EXTREME', tierClass: 'extreme' }
];
let bossImageRegistry = [];

let bossSyncDebounceTimer = null;
let pendingBossSyncPane = null;

function escapeHtmlText(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function getBossHeaderHtml() {
    return `보스`;
}

function createPastBossRowHtml() {
    return `
        <tr class="past-boss-row">
            <td class="boss-col" title="우클릭 메뉴"></td>
            <td class="avg-col"></td>
            <td class="party-col"></td>
            <td class="num-col"><input type="text" class="table-input time-input"></td>
            <td class="num-col"><input type="text" class="table-input time-input"></td>
            <td class="num-col"><input type="text" class="table-input time-input"></td>
            <td class="num-col"><input type="text" class="table-input time-input"></td>
            <td class="num-col"><input type="text" class="table-input time-input"></td>
            <td class="num-col"><input type="text" class="table-input time-input"></td>
            <td class="num-col"><input type="text" class="table-input time-input"></td>
            <td class="num-col"><input type="text" class="table-input time-input"></td>
            <td class="num-col"><input type="text" class="table-input time-input"></td>
            <td class="num-col"><input type="text" class="table-input time-input"></td>
        </tr>
    `;
}

function isPastBossRowEmpty(row) {
    if (!row) return true;
    const bossCol = row.querySelector('.boss-col');
    const partyCol = row.querySelector('.party-col');
    const avgCol = row.querySelector('.avg-col');
    const hasBoss = !!(bossCol && (bossCol.querySelector('img') || bossCol.getAttribute('data-boss-name') || bossCol.textContent.trim()));
    const hasParty = !!(partyCol && partyCol.textContent.trim());
    const hasAvg = !!(avgCol && avgCol.textContent.trim());
    const hasTime = Array.from(row.querySelectorAll('.time-input')).some(inp => (inp.value || inp.getAttribute('value') || '').trim());
    const hasMemo = Array.from(row.querySelectorAll('td.num-col')).some(cell => (cell.getAttribute('data-cell-memo') || '').trim());
    return !hasBoss && !hasParty && !hasAvg && !hasTime && !hasMemo;
}

function normalizePastBossRows(pane) {
    const pastTbody = pane && pane.querySelector('#pastBossTable tbody');
    if (!pastTbody) return;

    let rows = Array.from(pastTbody.querySelectorAll('tr.past-boss-row'));
    const dataRows = rows.filter(r => !isPastBossRowEmpty(r));
    const emptyRows = rows.filter(r => isPastBossRowEmpty(r));

    const targetTotalRows = Math.max(PAST_BOSS_MIN_ROWS, dataRows.length);
    const neededEmptyRows = Math.max(0, targetTotalRows - dataRows.length);

    while (emptyRows.length < neededEmptyRows) {
        const temp = document.createElement('tbody');
        temp.innerHTML = createPastBossRowHtml();
        const newRow = temp.firstElementChild;
        emptyRows.push(newRow);
    }

    while (emptyRows.length > neededEmptyRows) {
        emptyRows.pop();
    }

    const orderedRows = [...dataRows, ...emptyRows];
    pastTbody.replaceChildren(...orderedRows);

    orderedRows.forEach(row => {
        row.querySelectorAll('.time-input').forEach(input => {
            if (input.dataset.pastBound !== 'true') {
                input.dataset.pastBound = 'true';
                applyExcelLikeInputForPastRow(input, row, pane);
            }
        });
    });
}

function removeBossLimitNoticeBox() {
    const box = document.getElementById('bossLimitNoticeBox');
    if (box) box.remove();
}

function getElementTextRight(el) {
    if (!el || !el.getBoundingClientRect) return 0;
    const rect = el.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(el);
    const textRect = range.getBoundingClientRect();
    if (textRect && textRect.width > 0 && textRect.right > 0) {
        return textRect.right;
    }
    return rect.left + Math.min(rect.width, 90);
}

function showBossLimitNoticeBox(anchorEl, message = '더 이상 올릴 수 없습니다.', coords = null) {
    removeBossLimitNoticeBox();

    const box = document.createElement('div');
    box.id = 'bossLimitNoticeBox';
    box.dataset.openedAt = String(Date.now());
    box.style.cssText = `
        position: fixed;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: #1e1e1e;
        color: #ffffff;
        border: 1px solid #666666;
        border-radius: 4px;
        padding: 8px 14px;
        font-size: 13px;
        font-weight: bold;
        line-height: 1.2;
        text-align: center;
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.65);
        z-index: 10050;
        user-select: none;
    `;
    box.textContent = message;

    document.body.appendChild(box);

    const pastTitleEl =
        (anchorEl && anchorEl.closest && anchorEl.closest('.tab-pane')?.querySelector('.past-boss-title')) ||
        document.querySelector('.tab-pane:not([style*="display: none"]) .past-boss-title') ||
        document.querySelector('.past-boss-title');
    const boxRect = box.getBoundingClientRect();
    const gap = 12;

    let left = window.innerWidth / 2 - boxRect.width / 2;
    let top = window.innerHeight / 2 - boxRect.height / 2;

    if (pastTitleEl) {
        const titleRect = pastTitleEl.getBoundingClientRect();
        const textRight = getElementTextRight(pastTitleEl);
        left = textRight + gap;
        top = titleRect.top + titleRect.height / 2 - boxRect.height / 2;

        if (left + boxRect.width > window.innerWidth - 8) {
            left = Math.max(8, window.innerWidth - boxRect.width - 8);
        }
        if (top + boxRect.height > window.innerHeight - 8) {
            top = Math.max(8, window.innerHeight - boxRect.height - 8);
        }
        if (top < 8) {
            top = 8;
        }
    }

    box.style.left = `${Math.round(left)}px`;
    box.style.top = `${Math.round(top)}px`;
}

function loadBossImageRegistry() {
    try {
        const raw = localStorage.getItem(BOSS_IMAGE_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        bossImageRegistry = Array.isArray(parsed) ? parsed : [];
        bossImageRegistry.forEach(entry => {
            if (!entry || !Array.isArray(entry.images)) return;
            const bName = String(entry.bossName || '').trim();
            entry.images.forEach(img => {
                if (!img) return;
                img.bossName = bName;
                if (img.difficulty && bName) {
                    img.fileName = `${img.difficulty}${bName}`;
                }
            });
        });
    } catch (e) {
        console.error('보스 이미지 데이터 파싱 실패:', e);
        bossImageRegistry = [];
    }
}

function saveBossImageRegistry() {
    localStorage.setItem(BOSS_IMAGE_STORAGE_KEY, JSON.stringify(bossImageRegistry));
}

function normalizeBossServer(serverName) {
    return BOSS_SERVERS.includes(serverName) ? serverName : 'scania';
}

function createEmptyServerEntry() {
    return { tabs: [], activeIndex: 0 };
}

let serverData = {
    scania: createEmptyServerEntry(),
    farming: createEmptyServerEntry()
};
let currentServer = 'scania';

function injectBossModuleStyles() {
    if (document.getElementById('bossModuleStyles')) return;

    const styleEl = document.createElement('style');
    styleEl.id = 'bossModuleStyles';
    styleEl.textContent = `
        .boss-main-container {
            display: none;
            width: 100%;
            max-width: 1100px;
        }
        .boss-main-container.active {
            display: block;
        }

        .server-pane {
            display: none;
        }
        .server-pane.active {
            display: block;
        }

        .tab-menu {
            display: flex;
            gap: 15px;
            margin-bottom: 20px;
            flex-wrap: wrap;
            padding-bottom: 5px;
            align-items: center;
        }

        .tab-item {
            width: 90px;
            background-color: #1e1e1e;
            border: 2px solid transparent;
            text-align: center;
            cursor: pointer;
            border-radius: 4px;
            overflow: hidden;
            box-sizing: border-box;
            position: relative;
        }

        .tab-image-box {
            width: 100%;
            height: 72px;
            background-color: #1e1e1e;
        }
        .tab-image-box img {
            width: 100%;
            height: 100%;
            object-fit: contain;
        }

        .tab-name {
            padding: 6px 0;
            font-size: 13px;
            font-weight: bold;
            color: #ffffff;
            background-color: #1e1e1e;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .tab-item.active {
            border: 3px double #ffe599;
        }

        .tab-add-area {
            width: 90px;
            height: 98px;
            border: 2px dashed #555;
            border-radius: 4px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            color: #888;
            font-size: 12px;
            text-align: center;
            transition: border-color 0.2s, color 0.2s;
            user-select: none;
        }
        .tab-add-area:hover {
            border-color: #ffe599;
            color: #ffe599;
        }
        .tab-add-icon {
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 4px;
        }

        .summary-wrapper {
            display: flex;
            justify-content: space-between;
            margin-bottom: 15px;
            width: 1100px;
            box-sizing: border-box;
        }

        .time-box {
            width: calc((100% / 13) * 2.3);
            height: 101px;
            border-radius: 4px;
            background-color: #1e1e1e;
            position: relative;
            flex-shrink: 0;
            overflow: hidden;
            box-sizing: border-box;
        }

        .buff-box {
            width: calc((100% / 13) * 10);
            border-radius: 4px;
            display: flex;
            flex-direction: column;
            background-color: #1e1e1e;
            color: #ffffff;
            position: relative;
            flex-shrink: 0;
            overflow: hidden;
            box-sizing: border-box;
        }

        .box-border {
            position: absolute;
            top: 0; left: 0; right: 0; bottom: 0;
            border: 1px solid #ffffff;
            border-radius: 4px;
            pointer-events: none;
            z-index: 10;
        }

        .buff-title {
            background-color: #ffffff;
            border-bottom: 1px solid #666666;
            height: 35px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 16px;
            font-weight: bold;
            color: #000000;
            position: relative;
            z-index: 1;
            box-sizing: border-box;
        }

        .time-title {
            position: absolute;
            top: 14px;
            left: 0; right: 0;
            text-align: center;
            font-size: 16px;
            font-weight: bold;
            z-index: 1;
        }

        .time-value {
            position: absolute;
            top: 50px;
            left: 0; right: 0;
            text-align: center;
            font-size: 34px;
            font-weight: bold;
            z-index: 1;
            line-height: 1.1;
            letter-spacing: ${TOTAL_TIME_DIGIT_SPACING}px;
            font-variant-numeric: tabular-nums;
        }

        .time-value .time-colon {
            display: inline-block;
            margin: 0 ${TOTAL_TIME_COLON_GAP}px;
            letter-spacing: 0;
        }

        .buff-grid {
            display: grid;
            grid-template-columns: repeat(10, minmax(0, 1fr));
            grid-template-rows: repeat(3, minmax(0, 1fr));
            height: calc(100% - 35px);
            position: relative;
            z-index: 1;
            box-sizing: border-box;
        }

        .buff-cell {
            border-right: 1px solid #666666;
            box-sizing: border-box;
            min-width: 0;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .buff-cell:nth-child(10n) {
            border-right: none;
        }

        .buff-input {
            width: 100%;
            height: 100%;
            background: transparent;
            border: none;
            color: #ffffff;
            text-align: center;
            font-size: 12px;
            outline: none;
            padding: 0 4px;
            letter-spacing: 0;
            box-sizing: border-box;
        }

        .buff-input::selection {
            background: transparent;
        }

        .boss-table-wrapper, .separate-table-wrapper, .past-boss-wrapper {
            width: 1100px;
            border-radius: 4px;
            overflow: hidden;
            background-color: #1e1e1e;
            border: 1px solid #ffffff;
            box-sizing: border-box;
        }

        .boss-table-wrapper {
            margin-bottom: 15px;
        }

        .boss-table, .separate-table {
            width: 100%;
            border-collapse: collapse;
            text-align: center;
            table-layout: fixed;
            box-sizing: border-box;
        }

        .boss-table td, .separate-table td {
            border-right: 1px solid #666666;
            border-bottom: 1px solid #666666;
            font-size: 13px;
            color: #ffffff;
            height: 60px;
            vertical-align: middle;
            text-align: center;
            padding: 0;
            box-sizing: border-box;
        }

        .boss-table th {
            border-right: 1px solid #666666;
            border-bottom: 1px solid #666666;
            font-size: 15px;
            background-color: #ffffff;
            color: #000000;
            font-weight: bold;
            height: 35px;
            vertical-align: middle !important;
            text-align: center !important;
            padding: 0 !important;
            box-sizing: border-box;
        }

        .boss-table th.boss-col {
            cursor: pointer;
            user-select: none;
            white-space: nowrap;
        }

        .boss-table th:hover {
            background-color: #ffffff !important;
            color: #000000 !important;
        }

        .boss-table th:last-child, .boss-table td:last-child, .separate-table td:last-child {
            border-right: none;
        }
        .boss-table tr:last-child td, .separate-table td {
            border-bottom: none;
        }

        .boss-col, .avg-col, .party-col, .num-col {
            width: calc(100% / 13);
        }

        .boss-col {
            cursor: pointer;
            vertical-align: middle !important;
            text-align: center !important;
            font-size: 13px;
            font-weight: bold;
        }
        .boss-col:hover, .avg-col:hover, .party-col:hover, .num-col:hover {
            background-color: transparent !important;
        }
        .boss-col:hover {
            background-color: rgba(255,255,255,0.1) !important;
        }

        .party-col {
            cursor: pointer;
            font-size: 13px;
            padding: 2px;
            vertical-align: middle !important;
            text-align: center !important;
        }
        .party-col:hover {
            background-color: rgba(255,255,255,0.1) !important;
        }

        .party-grid-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 2px;
            width: 100%;
            height: 100%;
            padding: 2px;
        }

        .party-name-item {
            font-size: 14px;
            color: #ffffff;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            text-align: center;
            width: 100%;
        }

        .boss-table td.avg-col, .separate-table td.avg-col {
            font-size: 17px;
            font-weight: normal;
            color: #ffffff;
        }

        .table-input {
            width: 100%;
            height: 100%;
            background: transparent;
            border: none;
            color: #ffffff;
            text-align: center;
            font-size: 17px;
            outline: none;
            padding: 0 4px;
            box-sizing: border-box;
        }

        .table-input.text-pastel-fast {
            color: #ff8b8b;
        }
        .table-input.text-pastel-slow {
            color: #8bb5ff;
        }

        .past-boss-title {
            width: 1100px;
            font-size: 18px;
            font-weight: bold;
            color: #ffffff;
            margin-top: 100px;
            margin-bottom: 10px;
            padding-bottom: 8px;
        }

        #pastBossTable input, #pastBossTable .party-col, #pastBossTable td.avg-col {
            color: #aaaaaa;
        }

        td.num-col {
            position: relative;
        }

        .cell-memo-triangle {
            position: absolute;
            top: 0;
            right: 0;
            width: 0;
            height: 0;
            border-top: 9px solid #ffffff;
            border-left: 9px solid transparent;
            pointer-events: auto;
            z-index: 3;
        }

        .num-col-memo-popup {
            position: fixed;
            display: none;
            width: 210px;
            box-sizing: border-box;
            background-color: #2c2c2c;
            border: 1px solid #666666;
            border-radius: 6px;
            padding: 9px;
            box-shadow: 0 6px 18px rgba(0, 0, 0, 0.65);
            z-index: 10000;
        }

        .num-col-memo-header {
            font-size: 12px;
            font-weight: bold;
            color: #ffe599;
            margin-bottom: 6px;
        }

        .num-col-memo-textarea {
            width: 100%;
            min-height: 56px;
            resize: vertical;
            background-color: #1e1e1e;
            border: 1px solid #555555;
            border-radius: 4px;
            color: #ffffff;
            font-size: 12px;
            line-height: 1.4;
            padding: 6px;
            outline: none;
            margin-bottom: 7px;
            box-sizing: border-box;
        }

        .num-col-memo-textarea:focus {
            border-color: #ffe599;
        }

        .num-col-memo-actions {
            display: flex;
            justify-content: flex-end;
            gap: 6px;
        }

        .num-col-memo-save {
            padding: 4px 10px;
            background-color: #ffe599;
            color: #000000;
            border: none;
            border-radius: 3px;
            font-size: 11px;
            font-weight: bold;
            cursor: pointer;
        }

        .num-col-memo-clear {
            padding: 4px 10px;
            background-color: #444444;
            color: #ff8b8b;
            border: none;
            border-radius: 3px;
            font-size: 11px;
            font-weight: bold;
            cursor: pointer;
        }

        .num-col-memo-tooltip {
            position: fixed;
            display: none;
            max-width: 340px;
            background-color: #ffffff;
            color: #1e1e1e;
            border: 1px solid #d8c8a8;
            border-radius: 5px;
            padding: 8px 12px;
            font-size: 12px;
            font-weight: 700;
            line-height: 1.35;
            white-space: pre-wrap;
            word-break: break-word;
            box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
            pointer-events: none;
            z-index: 10001;
        }

        .ctx-plus-sign {
            display: inline-block;
            font-size: inherit;
            line-height: 1;
            font-weight: inherit;
            vertical-align: baseline;
            margin-right: 3px;
        }

        .boss-img-reg-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.58);
            display: none;
            align-items: center;
            justify-content: center;
            z-index: 9500;
        }

        .boss-img-reg-modal {
            width: 560px;
            max-width: calc(100vw - 24px);
            max-height: 88vh;
            overflow-y: auto;
            background-color: #252525;
            border: 1px solid #666666;
            border-radius: 8px;
            padding: 20px;
            color: #ffffff;
            box-shadow: 0 12px 32px rgba(0, 0, 0, 0.72);
            box-sizing: border-box;
        }

        .boss-img-reg-header {
            font-size: 16px;
            font-weight: bold;
            color: #ffe599;
            padding-bottom: 10px;
            margin-bottom: 14px;
            border-bottom: 1px solid #444444;
        }

        .boss-img-reg-field {
            margin-bottom: 14px;
        }

        .boss-img-reg-field label {
            display: block;
            font-size: 12px;
            font-weight: bold;
            color: #cccccc;
            margin-bottom: 6px;
        }

        .boss-img-reg-input {
            width: 100%;
            padding: 8px 10px;
            background-color: #1b1b1b;
            border: 1px solid #555555;
            border-radius: 4px;
            color: #ffffff;
            font-size: 13px;
            outline: none;
            box-sizing: border-box;
        }

        .boss-img-reg-input:focus {
            border-color: #ffe599;
        }

        .boss-diff-slot-grid {
            display: grid;
            grid-template-columns: repeat(5, minmax(0, 1fr));
            gap: 8px;
            margin-bottom: 14px;
        }

        .boss-diff-slot-card {
            background-color: #1c1c1c;
            border: 1px solid #444444;
            border-radius: 6px;
            padding: 8px 5px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 6px;
            min-width: 0;
        }

        .boss-diff-chip {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 3px 9px;
            border-radius: 999px;
            font-size: 10px;
            font-weight: 800;
            letter-spacing: 0.03em;
            line-height: 1.2;
            color: #ffffff;
            border: 1.5px solid transparent;
            user-select: none;
            white-space: nowrap;
            max-width: 100%;
            box-sizing: border-box;
        }

        .boss-diff-chip.easy {
            background-color: #8e9093;
            border-color: #8e9093;
            color: #ffffff;
        }

        .boss-diff-chip.normal {
            background-color: #17a6b8;
            border-color: #17a6b8;
            color: #ffffff;
        }

        .boss-diff-chip.hard {
            background-color: #dc428e;
            border-color: #dc428e;
            color: #ffffff;
        }

        .boss-diff-chip.chaos {
            background-color: #3a3a3c;
            border-color: #e0c078;
            color: #e0c078;
        }

        .boss-diff-chip.extreme {
            background-color: #3a3a3c;
            border-color: #e84a5f;
            color: #e84a5f;
        }

        .boss-diff-dashed-box {
            width: 72px;
            height: 64px;
            border: 2px dashed #666666;
            border-radius: 5px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            position: relative;
            overflow: hidden;
            background-color: #161616;
            transition: border-color 0.2s, color 0.2s;
            color: #999999;
        }

        .boss-diff-dashed-box:hover {
            border-color: #ffe599;
            color: #ffe599;
        }

        .boss-diff-dashed-box .plus-mark {
            font-size: 24px;
            font-weight: bold;
            line-height: 1;
            user-select: none;
        }

        .boss-diff-dashed-box img {
            width: 100%;
            height: 100%;
            object-fit: contain;
            display: block;
        }

        .boss-diff-clear-btn {
            position: absolute;
            top: 2px;
            right: 2px;
            width: 16px;
            height: 16px;
            border: none;
            border-radius: 50%;
            background: rgba(0, 0, 0, 0.78);
            color: #ff8b8b;
            font-size: 11px;
            line-height: 1;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 0;
        }

        .boss-img-url-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.65);
            display: none;
            align-items: center;
            justify-content: center;
            z-index: 9800;
        }

        .boss-img-url-modal {
            width: 390px;
            max-width: calc(100vw - 24px);
            background-color: #2a2a2a;
            border: 1px solid #666666;
            border-radius: 7px;
            padding: 16px;
            color: #ffffff;
            box-shadow: 0 10px 28px rgba(0, 0, 0, 0.75);
            box-sizing: border-box;
        }

        .boss-img-url-header {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 14px;
            font-weight: bold;
            color: #ffe599;
            margin-bottom: 10px;
        }

        .boss-img-url-preview {
            width: 100%;
            height: 84px;
            margin-top: 10px;
            border: 1px dashed #4a4a4a;
            border-radius: 5px;
            background-color: #181818;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            font-size: 11px;
            color: #888888;
        }

        .boss-img-url-preview img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
        }

        .boss-img-url-actions {
            display: flex;
            justify-content: flex-end;
            gap: 8px;
            margin-top: 12px;
        }

        .boss-img-url-cancel {
            padding: 6px 12px;
            background-color: #444444;
            color: #ffffff;
            border: none;
            border-radius: 4px;
            font-size: 12px;
            font-weight: bold;
            cursor: pointer;
        }

        .boss-img-url-confirm {
            padding: 6px 14px;
            background-color: #ffe599;
            color: #000000;
            border: none;
            border-radius: 4px;
            font-size: 12px;
            font-weight: bold;
            cursor: pointer;
        }

        .boss-img-reg-actions {
            display: flex;
            justify-content: flex-end;
            gap: 8px;
            margin-bottom: 16px;
        }

        .boss-img-reg-confirm {
            padding: 7px 16px;
            background-color: #ffe599;
            color: #000000;
            border: none;
            border-radius: 4px;
            font-size: 13px;
            font-weight: bold;
            cursor: pointer;
        }

        .boss-img-reg-confirm:hover {
            background-color: #ffd966;
        }

        .boss-img-reg-list-section {
            border-top: 1px solid #444444;
            padding-top: 12px;
        }

        .boss-img-reg-list-title {
            font-size: 12px;
            font-weight: bold;
            color: #bbbbbb;
            margin-bottom: 8px;
        }

        .boss-img-reg-list {
            display: flex;
            flex-direction: column;
            gap: 6px;
            max-height: 220px;
            overflow-y: auto;
        }

        .boss-img-reg-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            background-color: #1b1b1b;
            border: 1px solid #444444;
            border-radius: 5px;
            padding: 7px 10px;
            cursor: grab;
            user-select: none;
        }

        .boss-img-reg-item.dragging {
            opacity: 0.45;
            border-color: #ffe599;
        }

        .boss-img-reg-item.drag-over {
            border-top: 2px solid #ffe599;
        }

        .boss-img-reg-item-left {
            display: flex;
            align-items: center;
            gap: 8px;
            flex-wrap: wrap;
            min-width: 0;
            flex: 1;
        }

        .boss-img-reg-handle {
            color: #888888;
            font-size: 13px;
            cursor: grab;
        }

        .boss-img-reg-bossname {
            font-size: 13px;
            font-weight: bold;
            color: #ffffff;
        }

        .boss-img-reg-thumbs {
            display: flex;
            align-items: center;
            gap: 6px;
            flex-wrap: wrap;
        }

        .boss-img-reg-thumb-box {
            width: 34px;
            height: 34px;
            border: 1px solid #555555;
            border-radius: 4px;
            background-color: #121212;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
        }

        .boss-img-reg-thumb-box img {
            width: 100%;
            height: 100%;
            object-fit: contain;
        }

        .boss-img-reg-del-btn {
            background: transparent;
            border: none;
            color: #999999;
            font-size: 14px;
            font-weight: bold;
            cursor: pointer;
            padding: 2px 5px;
        }

        .boss-img-reg-del-btn:hover {
            color: #ff7272;
        }

        .boss-cell-picker-popup {
            position: fixed;
            background-color: #262626;
            border: 1px solid #666666;
            border-radius: 7px;
            padding: 10px;
            min-width: 220px;
            max-width: 340px;
            max-height: 360px;
            overflow-y: auto;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.72);
            z-index: 9600;
            color: #ffffff;
        }

        .boss-cell-picker-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: 12px;
            font-weight: bold;
            color: #ffe599;
            padding-bottom: 6px;
            margin-bottom: 8px;
            border-bottom: 1px solid #444444;
        }

        .boss-cell-picker-clear {
            background: #3a3a3a;
            border: 1px solid #555555;
            border-radius: 3px;
            color: #ff9c9c;
            font-size: 11px;
            padding: 2px 6px;
            cursor: pointer;
        }

        .boss-cell-picker-group {
            margin-bottom: 8px;
        }

        .boss-cell-picker-group:last-child {
            margin-bottom: 0;
        }

        .boss-cell-picker-group-name {
            font-size: 11px;
            color: #ffffff;
            margin-bottom: 4px;
            font-weight: bold;
        }

        .boss-cell-picker-grid {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
        }

        .boss-cell-picker-option {
            width: 48px;
            height: 48px;
            background-color: #191919;
            border: 1px solid #555555;
            border-radius: 5px;
            padding: 3px;
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transition: border-color 0.15s, transform 0.12s;
        }

        .boss-cell-picker-option:hover {
            border-color: #ffe599;
            transform: scale(1.04);
        }

        .boss-cell-picker-option img {
            width: 100%;
            height: 100%;
            object-fit: contain;
        }
    `;
    document.head.appendChild(styleEl);
}

function mountBossDomElements() {
    let bossContainer = document.getElementById('bossMainContainer');
    const mainContainer = document.getElementById('mainContainer');

    if (!bossContainer && mainContainer) {
        bossContainer = document.createElement('div');
        bossContainer.id = 'bossMainContainer';
        bossContainer.className = 'boss-main-container';
        const homePane = document.getElementById('homePane');
        if (homePane && homePane.nextSibling) {
            mainContainer.insertBefore(bossContainer, homePane.nextSibling);
        } else {
            mainContainer.appendChild(bossContainer);
        }
    }

    if (bossContainer && !document.getElementById('scaniaServerPane')) {
        bossContainer.innerHTML = BOSS_SERVERS.map((serverKey, idx) => `
            <div id="${serverKey}ServerPane" class="server-pane group-${serverKey}${idx === 0 ? ' active' : ''}" style="display:${idx === 0 ? 'block' : 'none'};">
                <div class="tab-menu" id="${serverKey}TabContainer">
                    <div class="tab-add-area" id="${serverKey}AddArea" onclick="addNewTab('${serverKey}')" title="클릭하여 새 캐릭터 탭 추가">
                        <div class="tab-add-icon">+</div>
                        <div>캐릭터 추가</div>
                    </div>
                </div>
                <div class="boss-content" id="${serverKey}ContentContainer"></div>
            </div>
        `).join('');
    }

    if (!document.getElementById('bossContextMenu')) {
        const bossCtx = document.createElement('div');
        bossCtx.id = 'bossContextMenu';
        bossCtx.className = 'custom-context-menu';
        bossCtx.innerHTML = `
            <div class="context-menu-item" id="menuMoveUp">▲ 위로 이동</div>
            <div class="context-menu-item" id="menuMoveDown">▼ 아래로 이동</div>
            <div class="context-menu-item" id="menuMoveToPast">▶ 지난보스 이동</div>
            <div class="context-menu-item delete-text" id="menuDeleteRow">✖ 기록 지우기</div>
        `;
        document.body.appendChild(bossCtx);
    }

    if (!document.getElementById('tabContextMenu')) {
        const tabCtx = document.createElement('div');
        tabCtx.id = 'tabContextMenu';
        tabCtx.className = 'custom-context-menu';
        tabCtx.innerHTML = `
            <div class="context-menu-item" id="tabMenuMoveLeft">◀ 왼쪽으로 이동</div>
            <div class="context-menu-item" id="tabMenuMoveRight">▶ 오른쪽으로 이동</div>
            <div class="context-menu-item delete-text" id="tabMenuDelete">✖ 캐릭터 삭제</div>
        `;
        document.body.appendChild(tabCtx);
    }

    if (!document.getElementById('partyPopup')) {
        const partyPopup = document.createElement('div');
        partyPopup.id = 'partyPopup';
        partyPopup.style.cssText = 'display:none; position:absolute; background:#2c2c2c; border:1px solid #555; border-radius:6px; padding:10px; width:220px; box-shadow:0 4px 15px rgba(0,0,0,0.5); z-index:2000;';
        partyPopup.innerHTML = `
            <div style="color:#fff; font-size:12px; font-weight:bold; margin-bottom:6px;">파티원(콤마구분)</div>
            <div style="margin-bottom:8px;">
                <input type="text" id="partyNamesInput" style="width:100%; padding:6px; background:#1e1e1e; border:1px solid #666; color:#fff; border-radius:4px; font-size:12px; outline:none;">
            </div>
            <div style="display:flex; justify-content:flex-end;">
                <button id="partyPopupConfirm" style="padding:4px 10px; background:#ffe599; border:none; border-radius:3px; font-weight:bold; cursor:pointer; color:#000; font-size:11px;">확인</button>
            </div>
        `;
        document.body.appendChild(partyPopup);
    }

    if (!document.getElementById('tabEditModal')) {
        const tabModal = document.createElement('div');
        tabModal.id = 'tabEditModal';
        tabModal.style.cssText = 'display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:2000; align-items:center; justify-content:center;';
        tabModal.innerHTML = `
            <div style="background:#2c2c2c; border:1px solid #555; border-radius:6px; padding:20px; width:320px; box-shadow:0 4px 15px rgba(0,0,0,0.5); text-align:center;">
                <div style="color:#fff; font-size:15px; font-weight:bold; margin-bottom:12px;">캐릭터 정보 설정</div>
                <input type="text" id="tabCharNameInput" placeholder="캐릭터 이름 입력" style="width:100%; padding:8px; background:#1e1e1e; border:1px solid #666; color:#fff; border-radius:4px; font-size:13px; outline:none; margin-bottom:10px; text-align:center;">
                <input type="text" id="tabCharUrlInput" placeholder="캐릭터 이미지 링크(URL) 입력 (선택사항)" style="width:100%; padding:8px; background:#1e1e1e; border:1px solid #666; color:#fff; border-radius:4px; font-size:13px; outline:none; margin-bottom:15px; text-align:center;">
                <div style="display:flex; gap:8px; justify-content:center;">
                    <button id="tabModalConfirmBtn" style="flex:1; padding:8px; background:#ffe599; border:none; border-radius:4px; font-weight:bold; cursor:pointer; color:#000;">확인</button>
                    <button id="tabModalCancelBtn" style="flex:1; padding:8px; background:#444; border:none; border-radius:4px; font-weight:bold; cursor:pointer; color:#fff;">취소</button>
                </div>
            </div>
        `;
        document.body.appendChild(tabModal);
    }

    if (!document.getElementById('addTabModal')) {
        const addTabModal = document.createElement('div');
        addTabModal.id = 'addTabModal';
        addTabModal.style.cssText = 'display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); z-index:2000; align-items:center; justify-content:center;';
        addTabModal.innerHTML = `
            <div style="background:#2c2c2c; border:1px solid #555; border-radius:6px; padding:20px; width:280px; box-shadow:0 4px 15px rgba(0,0,0,0.5); text-align:center;">
                <div style="color:#fff; font-size:15px; font-weight:bold; margin-bottom:12px;">새 캐릭터 추가</div>
                <input type="text" id="newCharNameInput" placeholder="캐릭터 이름을 입력하세요" style="width:100%; padding:8px; background:#1e1e1e; border:1px solid #666; color:#fff; border-radius:4px; font-size:13px; outline:none; margin-bottom:15px; text-align:center;">
                <div style="display:flex; gap:8px; justify-content:center;">
                    <button id="modalConfirmBtn" style="flex:1; padding:8px; background:#ffe599; border:none; border-radius:4px; font-weight:bold; cursor:pointer; color:#000;">확인</button>
                    <button id="modalCancelBtn" style="flex:1; padding:8px; background:#444; border:none; border-radius:4px; font-weight:bold; cursor:pointer; color:#fff;">취소</button>
                </div>
            </div>
        `;
        document.body.appendChild(addTabModal);
    }

    ensureBossImageRegModal();
    ensureBossImageUrlModal();
}

function ensureBossContainerReady() {
    injectBossModuleStyles();
    mountBossDomElements();
    bindTabContextMenuEvents();
}

function generateBossRowId() {
    return `boss-row-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function notifyPartyBossTable() {
    if (typeof refreshPartyBossTableIfVisible === 'function') {
        refreshPartyBossTableIfVisible();
    }
}

/* =========================================================
    [1. 보스 이미지 등록 팝업 & 이미지 링크 입력 창]
   ========================================================= */
let draftSlotImages = {};
let draggedBossRegIndex = null;
let pendingUrlSlotDiff = null;

function getDifficultySlotMeta(diffKey) {
    return BOSS_DIFFICULTY_SLOTS.find(slot => slot.key === diffKey) || {
        key: diffKey,
        label: diffKey,
        tierClass: 'easy'
    };
}

function resetBossImageRegDraft() {
    draftSlotImages = {};
    const nameInput = document.getElementById('bossImgRegNameInput');
    if (nameInput) nameInput.value = '';
    renderBossDiffSlotBoxes();
}

function updateBossImageUrlPreview(urlText) {
    const previewEl = document.getElementById('bossImgUrlPreview');
    if (!previewEl) return;
    const trimmed = String(urlText || '').trim();
    if (!trimmed) {
        previewEl.innerHTML = '이미지 링크를 입력하면 미리보기가 표시됩니다.';
        return;
    }
    previewEl.innerHTML = `<img src="${escapeHtmlText(trimmed)}" alt="미리보기" onerror="this.parentElement.innerHTML='이미지를 불러올 수 없는 링크입니다.';">`;
}

function ensureBossImageUrlModal() {
    if (document.getElementById('bossImageUrlOverlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'bossImageUrlOverlay';
    overlay.className = 'boss-img-url-overlay';
    overlay.innerHTML = `
        <div class="boss-img-url-modal" id="bossImageUrlModalBox">
            <div class="boss-img-url-header" id="bossImgUrlHeader">이미지 링크 입력</div>
            <input type="url" id="bossImgUrlInput" class="boss-img-reg-input" placeholder="이미지 링크(URL)를 입력하세요">
            <div class="boss-img-url-preview" id="bossImgUrlPreview">이미지 링크를 입력하면 미리보기가 표시됩니다.</div>
            <div class="boss-img-url-actions">
                <button type="button" id="bossImgUrlCancelBtn" class="boss-img-url-cancel">취소</button>
                <button type="button" id="bossImgUrlConfirmBtn" class="boss-img-url-confirm">적용</button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);

    const urlInput = document.getElementById('bossImgUrlInput');
    const cancelBtn = document.getElementById('bossImgUrlCancelBtn');
    const confirmBtn = document.getElementById('bossImgUrlConfirmBtn');

    overlay.addEventListener('mousedown', function(e) {
        if (e.target === overlay) {
            closeBossImageUrlModal();
        }
    });

    urlInput.addEventListener('input', function() {
        updateBossImageUrlPreview(this.value);
    });

    function applyUrlToDraftSlot() {
        const trimmed = urlInput.value.trim();
        if (!pendingUrlSlotDiff) {
            closeBossImageUrlModal();
            return;
        }
        if (!trimmed) {
            delete draftSlotImages[pendingUrlSlotDiff];
        } else {
            draftSlotImages[pendingUrlSlotDiff] = {
                dataUrl: trimmed,
                url: trimmed
            };
        }
        renderBossDiffSlotBoxes();
        closeBossImageUrlModal();
    }

    confirmBtn.addEventListener('click', applyUrlToDraftSlot);
    cancelBtn.addEventListener('click', closeBossImageUrlModal);

    urlInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            applyUrlToDraftSlot();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            closeBossImageUrlModal();
        }
    });
}

function openBossImageUrlModal(diffKey) {
    ensureBossImageUrlModal();
    pendingUrlSlotDiff = diffKey;

    const meta = getDifficultySlotMeta(diffKey);
    const headerEl = document.getElementById('bossImgUrlHeader');
    const urlInput = document.getElementById('bossImgUrlInput');
    const overlay = document.getElementById('bossImageUrlOverlay');

    if (headerEl) {
        headerEl.innerHTML = `<span class="boss-diff-chip ${meta.tierClass}">${meta.label}</span><span>이미지 링크 등록</span>`;
    }

    const currentSlot = draftSlotImages[diffKey];
    const currentUrl = currentSlot ? (currentSlot.url || currentSlot.dataUrl || '') : '';
    urlInput.value = currentUrl;
    updateBossImageUrlPreview(currentUrl);

    overlay.style.display = 'flex';
    urlInput.focus();
    urlInput.select();
}

function closeBossImageUrlModal() {
    const overlay = document.getElementById('bossImageUrlOverlay');
    if (overlay) {
        overlay.style.display = 'none';
    }
    pendingUrlSlotDiff = null;
}

function renderBossDiffSlotBoxes() {
    const grid = document.getElementById('bossDiffSlotGrid');
    if (!grid) return;

    grid.innerHTML = BOSS_DIFFICULTY_SLOTS.map(slotMeta => {
        const diff = slotMeta.key;
        const slotData = draftSlotImages[diff];
        const hasImg = !!(slotData && slotData.dataUrl);
        return `
            <div class="boss-diff-slot-card">
                <span class="boss-diff-chip ${slotMeta.tierClass}">${slotMeta.label}</span>
                <div class="boss-diff-dashed-box" data-diff="${diff}" title="${slotMeta.label} 이미지 링크 등록">
                    ${hasImg
                        ? `<img src="${escapeHtmlText(slotData.dataUrl)}" alt=""><button type="button" class="boss-diff-clear-btn" data-clear-diff="${diff}" title="이미지 제거">×</button>`
                        : `<span class="plus-mark">+</span>`
                    }
                </div>
            </div>
        `;
    }).join('');

    grid.querySelectorAll('.boss-diff-dashed-box').forEach(box => {
        const diff = box.getAttribute('data-diff');
        box.addEventListener('click', function(e) {
            if (e.target.closest('.boss-diff-clear-btn')) return;
            openBossImageUrlModal(diff);
        });
    });

    grid.querySelectorAll('.boss-diff-clear-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const diff = this.getAttribute('data-clear-diff');
            delete draftSlotImages[diff];
            renderBossDiffSlotBoxes();
        });
    });
}

function renderBossImageRegList() {
    const listEl = document.getElementById('bossImgRegList');
    if (!listEl) return;

    if (!Array.isArray(bossImageRegistry) || bossImageRegistry.length === 0) {
        listEl.innerHTML = `<div style="font-size:12px; color:#888888; padding:8px 4px; line-height:1.5;">등록된 보스 이미지가 없습니다.<br>'보스' 제목 탭을 더블클릭하여 먼저 등록해 주세요.</div>`;
        return;
    }

    listEl.innerHTML = bossImageRegistry.map((entry, idx) => {
        const safeBossName = escapeHtmlText(entry.bossName || '');
        const images = Array.isArray(entry.images) ? entry.images : [];
        const thumbsHtml = images.map(imgObj => {
            const hiddenFileName = imgObj.fileName || `${imgObj.difficulty || ''}${entry.bossName || ''}`;
            return `
                <div class="boss-img-reg-thumb-box" data-hidden-boss-name="${escapeHtmlText(hiddenFileName)}">
                    <img src="${escapeHtmlText(imgObj.dataUrl)}" alt="">
                </div>
            `;
        }).join('');

        return `
            <div class="boss-img-reg-item" draggable="true" data-reg-idx="${idx}">
                <div class="boss-img-reg-item-left">
                    <span class="boss-img-reg-handle">☰</span>
                    <span class="boss-img-reg-bossname">${safeBossName}</span>
                    <div class="boss-img-reg-thumbs">${thumbsHtml}</div>
                </div>
                <button type="button" class="boss-img-reg-del-btn" data-del-idx="${idx}" title="삭제">×</button>
            </div>
        `;
    }).join('');

    listEl.querySelectorAll('.boss-img-reg-item').forEach(itemEl => {
        const idx = parseInt(itemEl.getAttribute('data-reg-idx'), 10);

        itemEl.addEventListener('dragstart', function(e) {
            draggedBossRegIndex = idx;
            this.classList.add('dragging');
            if (e.dataTransfer) {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', String(idx));
            }
        });

        itemEl.addEventListener('dragend', function() {
            this.classList.remove('dragging');
            listEl.querySelectorAll('.boss-img-reg-item').forEach(el => el.classList.remove('drag-over'));
            draggedBossRegIndex = null;
        });

        itemEl.addEventListener('dragover', function(e) {
            e.preventDefault();
            if (draggedBossRegIndex === null || draggedBossRegIndex === idx) return;
            this.classList.add('drag-over');
        });

        itemEl.addEventListener('dragleave', function() {
            this.classList.remove('drag-over');
        });

        itemEl.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('drag-over');
            if (draggedBossRegIndex === null || draggedBossRegIndex === idx) return;
            const movedItem = bossImageRegistry.splice(draggedBossRegIndex, 1)[0];
            bossImageRegistry.splice(idx, 0, movedItem);
            saveBossImageRegistry();
            renderBossImageRegList();
            notifyPartyBossTable();
        });
    });

    listEl.querySelectorAll('.boss-img-reg-del-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const delIdx = parseInt(this.getAttribute('data-del-idx'), 10);
            if (!isNaN(delIdx) && bossImageRegistry[delIdx]) {
                bossImageRegistry.splice(delIdx, 1);
                saveBossImageRegistry();
                renderBossImageRegList();
                notifyPartyBossTable();
            }
        });
    });
}

function submitBossImageRegistration() {
    const nameInput = document.getElementById('bossImgRegNameInput');
    const bossName = nameInput ? nameInput.value.trim() : '';
    if (!bossName) {
        alert('보스 이름을 입력해 주세요.');
        if (nameInput) nameInput.focus();
        return;
    }

    const collectedImages = [];
    BOSS_DIFFICULTY_SLOTS.forEach(slotMeta => {
        const diff = slotMeta.key;
        const slot = draftSlotImages[diff];
        if (slot && slot.dataUrl) {
            const storedFileName = `${diff}${bossName}`;
            collectedImages.push({
                id: `bimg-${Date.now()}-${diff}-${Math.random().toString(36).slice(2, 6)}`,
                difficulty: diff,
                bossName: bossName,
                fileName: storedFileName,
                dataUrl: slot.dataUrl
            });
        }
    });

    if (collectedImages.length === 0) {
        alert('최소 1개 이상의 난이도 이미지 링크를 등록해 주세요.');
        return;
    }

    const existingEntry = bossImageRegistry.find(item => item.bossName === bossName);
    if (existingEntry) {
        collectedImages.forEach(newImg => {
            const sameDiffIdx = existingEntry.images.findIndex(img => img.difficulty === newImg.difficulty);
            if (sameDiffIdx >= 0) {
                existingEntry.images[sameDiffIdx] = newImg;
            } else {
                existingEntry.images.push(newImg);
            }
        });
    } else {
        bossImageRegistry.push({
            id: `boss-entry-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            bossName: bossName,
            images: collectedImages
        });
    }

    saveBossImageRegistry();
    renderBossImageRegList();
    resetBossImageRegDraft();
    notifyPartyBossTable();
}

function ensureBossImageRegModal() {
    if (document.getElementById('bossImageRegOverlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'bossImageRegOverlay';
    overlay.className = 'boss-img-reg-overlay';
    overlay.innerHTML = `
        <div class="boss-img-reg-modal" id="bossImageRegModalBox">
            <div class="boss-img-reg-header">보스 이미지 등록</div>

            <div class="boss-img-reg-field">
                <label for="bossImgRegNameInput">보스 이름</label>
                <input type="text" id="bossImgRegNameInput" class="boss-img-reg-input" placeholder="보스 이름을 입력하세요">
            </div>

            <div class="boss-diff-slot-grid" id="bossDiffSlotGrid"></div>

            <div class="boss-img-reg-actions">
                <button type="button" id="bossImgRegConfirmBtn" class="boss-img-reg-confirm">확인</button>
            </div>

            <div class="boss-img-reg-list-section">
                <div class="boss-img-reg-list-title">등록된 보스 목록 (드래그하여 순서 변경)</div>
                <div class="boss-img-reg-list" id="bossImgRegList"></div>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    overlay.addEventListener('mousedown', function(e) {
        if (e.target === overlay) {
            closeBossImageRegModal();
        }
    });

    const confirmBtn = document.getElementById('bossImgRegConfirmBtn');
    const nameInput = document.getElementById('bossImgRegNameInput');

    if (confirmBtn) {
        confirmBtn.addEventListener('click', submitBossImageRegistration);
    }
    if (nameInput) {
        nameInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                submitBossImageRegistration();
            } else if (e.key === 'Escape') {
                closeBossImageRegModal();
            }
        });
    }
}

function openBossImageRegModal() {
    ensureBossImageRegModal();
    removeBossCellPickerPopup();
    removeDynamicContextMenu();
    removeBossLimitNoticeBox();
    if (tabContextMenu) tabContextMenu.style.display = 'none';
    const partyPopup = document.getElementById('partyPopup');
    if (partyPopup) partyPopup.style.display = 'none';

    resetBossImageRegDraft();
    renderBossImageRegList();

    const overlay = document.getElementById('bossImageRegOverlay');
    if (overlay) {
        overlay.style.display = 'flex';
        const nameInput = document.getElementById('bossImgRegNameInput');
        if (nameInput) nameInput.focus();
    }
}

function closeBossImageRegModal() {
    closeBossImageUrlModal();
    const overlay = document.getElementById('bossImageRegOverlay');
    if (overlay) {
        overlay.style.display = 'none';
    }
}

/* =========================================================
    [2. 보스 셀 클릭 시 이미지 선택 팝오버]
   ========================================================= */
function removeBossCellPickerPopup() {
    const existing = document.getElementById('bossCellPickerPopup');
    if (existing) existing.remove();
}

function openBossCellImagePicker(bossCol, pane) {
    removeBossCellPickerPopup();
    removeDynamicContextMenu();
    removeBossLimitNoticeBox();
    if (tabContextMenu) tabContextMenu.style.display = 'none';
    const partyPopup = document.getElementById('partyPopup');
    if (partyPopup) partyPopup.style.display = 'none';

    const popup = document.createElement('div');
    popup.id = 'bossCellPickerPopup';
    popup.className = 'boss-cell-picker-popup';

    let bodyHtml = '';
    if (!Array.isArray(bossImageRegistry) || bossImageRegistry.length === 0) {
        bodyHtml = `<div style="font-size:12px; color:#aaaaaa; padding:8px 2px; line-height:1.5;">등록된 보스 이미지가 없습니다.<br>'보스' 제목 탭을 더블클릭하여 먼저 등록해 주세요.</div>`;
    } else {
        bodyHtml = bossImageRegistry.map((entry, eIdx) => {
            const safeBossName = escapeHtmlText(entry.bossName || '');
            const images = Array.isArray(entry.images) ? entry.images : [];
            const optionsHtml = images.map((imgObj, iIdx) => {
                const hiddenFileName = imgObj.fileName || `${imgObj.difficulty || ''}${entry.bossName || ''}`;
                return `
                    <div class="boss-cell-picker-option" data-entry-idx="${eIdx}" data-img-idx="${iIdx}" data-hidden-boss-name="${escapeHtmlText(hiddenFileName)}">
                        <img src="${escapeHtmlText(imgObj.dataUrl)}" alt="">
                    </div>
                `;
            }).join('');

            return `
                <div class="boss-cell-picker-group">
                    <div class="boss-cell-picker-group-name">${safeBossName}</div>
                    <div class="boss-cell-picker-grid">${optionsHtml}</div>
                </div>
            `;
        }).join('');
    }

    popup.innerHTML = `
        <div class="boss-cell-picker-header">
            <span>보스 이미지 선택</span>
            <button type="button" class="boss-cell-picker-clear" id="bossCellPickerClearBtn">비우기</button>
        </div>
        ${bodyHtml}
    `;

    document.body.appendChild(popup);

    const cellRect = bossCol.getBoundingClientRect();
    const popupRect = popup.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = cellRect.right + 6;
    if (left + popupRect.width > vw - 8) {
        left = Math.max(8, cellRect.left - popupRect.width - 6);
    }

    let top = cellRect.top;
    if (top + popupRect.height > vh - 8) {
        top = Math.max(8, vh - popupRect.height - 8);
    }

    popup.style.left = `${Math.round(left)}px`;
    popup.style.top = `${Math.round(top)}px`;

    popup.querySelectorAll('.boss-cell-picker-option').forEach(optEl => {
        optEl.addEventListener('click', function(e) {
            e.stopPropagation();
            const eIdx = parseInt(this.getAttribute('data-entry-idx'), 10);
            const iIdx = parseInt(this.getAttribute('data-img-idx'), 10);
            const entry = bossImageRegistry[eIdx];
            const imgObj = entry && entry.images && entry.images[iIdx];
            if (!imgObj) return;

            const bossName = entry.bossName || imgObj.bossName || '';
            const fileName = imgObj.fileName || `${imgObj.difficulty || ''}${bossName}`;

            bossCol.innerHTML = `<img src="${escapeHtmlText(imgObj.dataUrl)}" alt="" style="max-width:100%; max-height:55px; object-fit:contain; vertical-align:middle;">`;
            bossCol.setAttribute('data-boss-name', fileName);
            bossCol.setAttribute('data-boss-base-name', bossName);
            bossCol.setAttribute('data-boss-file-name', fileName);

            if (pane) {
                syncBossTabHtml(pane, true);
            }
            notifyPartyBossTable();
            removeBossCellPickerPopup();
        });
    });

    const clearBtn = document.getElementById('bossCellPickerClearBtn');
    if (clearBtn) {
        clearBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            bossCol.innerHTML = '';
            bossCol.removeAttribute('data-boss-name');
            bossCol.removeAttribute('data-boss-base-name');
            bossCol.removeAttribute('data-boss-file-name');
            if (pane) {
                syncBossTabHtml(pane, true);
            }
            notifyPartyBossTable();
            removeBossCellPickerPopup();
        });
    }
}

function loadBossData() {
    const saved = localStorage.getItem('mapleBossDashboardData');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            BOSS_SERVERS.forEach(serverKey => {
                if (parsed[serverKey]) {
                    serverData[serverKey] = {
                        tabs: Array.isArray(parsed[serverKey].tabs) ? parsed[serverKey].tabs : [],
                        activeIndex: typeof parsed[serverKey].activeIndex === 'number' ? parsed[serverKey].activeIndex : 0
                    };
                }
            });
        } catch (e) {
            console.error("보스 데이터 파싱 실패:", e);
        }
    }
}

function saveBossData() {
    BOSS_SERVERS.forEach(serverKey => {
        const server = serverData[serverKey];
        if (!server || !Array.isArray(server.tabs)) return;
        server.tabs.forEach(tab => {
            if (tab.paneElement) {
                tab.paneElement.querySelectorAll('input').forEach(inp => {
                    if (inp.type === 'text') {
                        if (inp.value) {
                            inp.setAttribute('value', inp.value);
                        } else {
                            inp.removeAttribute('value');
                        }
                    }
                });
                tab.htmlContent = tab.paneElement.innerHTML;
            }
        });
    });

    const saveData = {};
    BOSS_SERVERS.forEach(serverKey => {
        const server = serverData[serverKey] || createEmptyServerEntry();
        saveData[serverKey] = {
            activeIndex: server.activeIndex,
            tabs: (server.tabs || []).map(tab => ({
                name: tab.name,
                imageUrl: tab.imageUrl,
                htmlContent: tab.paneElement ? tab.paneElement.innerHTML : (tab.htmlContent || '')
            }))
        };
    });
    localStorage.setItem('mapleBossDashboardData', JSON.stringify(saveData));
}

function createPaneElement(savedHtml = null) {
    const pane = document.createElement('div');
    pane.className = 'tab-pane active';
    
    if (savedHtml) {
        pane.innerHTML = savedHtml;
        const pastPartyHeader = pane.querySelector('#pastBossTable .party-col');
        if (pastPartyHeader) {
            pastPartyHeader.style.cssText = "color: #000000 !important; opacity: 1 !important; animation: none !important; transition: none !important;";
        }
        const pastWrapper = pane.querySelector('.past-boss-wrapper');
        if (pastWrapper) {
            pastWrapper.style.cssText = "margin-bottom: 200px !important;";
        }
        pane.querySelectorAll('tr.main-boss-row').forEach(row => {
            if (!row.getAttribute('data-boss-row-id')) {
                row.setAttribute('data-boss-row-id', generateBossRowId());
            }
            const bossCol = row.querySelector('td.boss-col');
            if (bossCol) {
                bossCol.setAttribute('title', '클릭하여 보스 이미지 선택 / 우클릭 메뉴');
            }
        });
        pane.querySelectorAll('th.boss-col').forEach(th => {
            th.innerHTML = getBossHeaderHtml();
            th.setAttribute('title', '더블클릭하여 보스 이미지 등록');
        });
        pane.querySelectorAll('#pastBossTable tbody tr').forEach(row => {
            row.classList.add('past-boss-row');
        });
        normalizePastBossRows(pane);
        pane.querySelectorAll('td.num-col[data-cell-memo]').forEach(renderCellMemoIndicator);
    } else {
        pane.innerHTML = `
            <div class="summary-wrapper">
                <div class="time-box">
                    <div class="box-border"></div>
                    <div class="time-title">소요시간</div>
                    <div class="time-value totalSumTime"></div>
                </div>
                <div class="buff-box">
                    <div class="box-border"></div>
                    <div class="buff-title">보약버프 · 추가버프 · 메모</div>
                    <div class="buff-grid">
                        <div class="buff-cell"><input type="text" class="buff-input slash-split"></div>
                        <div class="buff-cell"><input type="text" class="buff-input slash-split"></div>
                        <div class="buff-cell"><input type="text" class="buff-input slash-split"></div>
                        <div class="buff-cell"><input type="text" class="buff-input slash-split"></div>
                        <div class="buff-cell"><input type="text" class="buff-input slash-split"></div>
                        <div class="buff-cell"><input type="text" class="buff-input slash-split"></div>
                        <div class="buff-cell"><input type="text" class="buff-input slash-split"></div>
                        <div class="buff-cell"><input type="text" class="buff-input slash-split"></div>
                        <div class="buff-cell"><input type="text" class="buff-input slash-split"></div>
                        <div class="buff-cell"><input type="text" class="buff-input slash-split"></div>
                        <div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div>
                        <div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div><div class="buff-cell"><input type="text" class="buff-input"></div>
                    </div>
                </div>
            </div>

            <div class="boss-table-wrapper">
                <table class="boss-table bossTable">
                    <thead>
                        <tr>
                            <th class="boss-col" title="더블클릭하여 보스 이미지 등록">${getBossHeaderHtml()}</th>
                            <th class="avg-col">평균시간</th>
                            <th class="party-col">파티원</th>
                            <th class="num-col">1</th><th class="num-col">2</th><th class="num-col">3</th><th class="num-col">4</th><th class="num-col">5</th><th class="num-col">6</th><th class="num-col">7</th><th class="num-col">8</th><th class="num-col">9</th><th class="num-col">10</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${
                            (() => {
                                let rows = '';
                                for(let r=0; r<12; r++) {
                                    rows += `
                                        <tr class="main-boss-row" data-boss-row-id="${generateBossRowId()}">
                                            <td class="boss-col" title="클릭하여 보스 이미지 선택 / 우클릭 메뉴"></td>
                                            <td class="avg-col"></td>
                                            <td class="party-col" title="우클릭하여 파티원 설정"></td>
                                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                                        </tr>
                                    `;
                                }
                                return rows;
                            })()
                        }
                    </tbody>
                </table>
            </div>

            <div class="separate-table-wrapper">
                <table class="separate-table">
                    <tbody>
                        <tr class="main-boss-row" data-boss-row-id="${generateBossRowId()}">
                            <td class="boss-col" title="클릭하여 보스 이미지 선택 / 우클릭 메뉴"></td>
                            <td class="avg-col"></td>
                            <td class="party-col" title="우클릭하여 파티원 설정"></td>
                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                            <td class="num-col"><input type="text" class="table-input time-input"></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div class="past-boss-title">지난보스</div>
            <div class="past-boss-wrapper" style="margin-bottom: 200px !important;">
                <table class="boss-table" id="pastBossTable">
                    <thead>
                        <tr>
                            <th class="boss-col" title="더블클릭하여 보스 이미지 등록">${getBossHeaderHtml()}</th>
                            <th class="avg-col">평균시간</th>
                            <th class="party-col" style="color: #000000 !important; opacity: 1 !important; animation: none !important; transition: none !important;">파티원</th>
                            <th class="num-col">1</th><th class="num-col">2</th><th class="num-col">3</th><th class="num-col">4</th><th class="num-col">5</th><th class="num-col">6</th><th class="num-col">7</th><th class="num-col">8</th><th class="num-col">9</th><th class="num-col">10</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${
                            (() => {
                                let rows = '';
                                for(let r=0; r<PAST_BOSS_MIN_ROWS; r++) {
                                    rows += createPastBossRowHtml();
                                }
                                return rows;
                            })()
                        }
                    </tbody>
                </table>
            </div>
        `;
    }
    initPaneEvents(pane);
    return pane;
}

let tabContextMenu = null;
let tabMenuMoveLeft = null;
let tabMenuMoveRight = null;
let tabMenuDelete = null;
let targetServerForMenu = null;
let targetTabIdxForMenu = null;

function bindTabContextMenuEvents() {
    tabContextMenu = document.getElementById('tabContextMenu');
    tabMenuMoveLeft = document.getElementById('tabMenuMoveLeft');
    tabMenuMoveRight = document.getElementById('tabMenuMoveRight');
    tabMenuDelete = document.getElementById('tabMenuDelete');

    if (!tabContextMenu || tabContextMenu.dataset.bound === 'true') return;
    tabContextMenu.dataset.bound = 'true';

    document.addEventListener('click', function(e) {
        if (tabContextMenu && !tabContextMenu.contains(e.target) && !e.target.closest('.tab-item')) {
            tabContextMenu.style.display = 'none';
        }
    });

    tabMenuMoveLeft?.addEventListener('click', function() {
        if (targetServerForMenu && targetTabIdxForMenu !== null && targetTabIdxForMenu > 0) {
            let data = serverData[targetServerForMenu];
            let tabs = data.tabs;
            let targetIdx = targetTabIdxForMenu;

            let temp = tabs[targetIdx];
            tabs[targetIdx] = tabs[targetIdx - 1];
            tabs[targetIdx - 1] = temp;

            if (data.activeIndex === targetIdx) {
                data.activeIndex = targetIdx - 1;
            } else if (data.activeIndex === targetIdx - 1) {
                data.activeIndex = targetIdx;
            }

            renderServerTabs(targetServerForMenu);
            switchTab(targetServerForMenu, data.activeIndex);
            saveBossData();
        }
        tabContextMenu.style.display = 'none';
    });

    tabMenuMoveRight?.addEventListener('click', function() {
        if (targetServerForMenu && targetTabIdxForMenu !== null) {
            let data = serverData[targetServerForMenu];
            let tabs = data.tabs;
            let targetIdx = targetTabIdxForMenu;

            if (targetIdx < tabs.length - 1) {
                let temp = tabs[targetIdx];
                tabs[targetIdx] = tabs[targetIdx + 1];
                tabs[targetIdx + 1] = temp;

                if (data.activeIndex === targetIdx) {
                    data.activeIndex = targetIdx + 1;
                } else if (data.activeIndex === targetIdx + 1) {
                    data.activeIndex = targetIdx;
                }

                renderServerTabs(targetServerForMenu);
                switchTab(targetServerForMenu, data.activeIndex);
                saveBossData();
            }
        }
        tabContextMenu.style.display = 'none';
    });

    tabMenuDelete?.addEventListener('click', function() {
        if (targetServerForMenu && targetTabIdxForMenu !== null) {
            let data = serverData[targetServerForMenu];
            if (confirm(`'${data.tabs[targetTabIdxForMenu].name}' 캐릭터를 정말 삭제하시겠습니까?`)) {
                data.tabs.splice(targetTabIdxForMenu, 1);
                if (data.activeIndex >= data.tabs.length) {
                    data.activeIndex = Math.max(0, data.tabs.length - 1);
                }
                renderServerTabs(targetServerForMenu);
                switchTab(targetServerForMenu, data.activeIndex);
                saveBossData();
            }
        }
        tabContextMenu.style.display = 'none';
    });
}

function getServerSubMenuId(serverKey) {
    const map = {
        scania: 'subScania',
        farming: 'subFarming'
    };
    return map[normalizeBossServer(serverKey)];
}

function applyServerVisibility(activeServerKey) {
    const targetKey = normalizeBossServer(activeServerKey);

    BOSS_SERVERS.forEach(serverKey => {
        const subEl = document.getElementById(getServerSubMenuId(serverKey));
        const paneEl = document.getElementById(`${serverKey}ServerPane`);
        const isTarget = serverKey === targetKey;

        if (subEl) {
            subEl.className = isTarget ? 'sub-active' : '';
        }
        if (paneEl) {
            paneEl.className = `server-pane group-${serverKey}${isTarget ? ' active' : ''}`;
            paneEl.style.display = isTarget ? 'block' : 'none';
        }
    });
}

function initBossModule() {
    ensureBossContainerReady();
    loadBossImageRegistry();

    const savedServer = localStorage.getItem('mapleActiveServer');
    currentServer = normalizeBossServer(savedServer);

    loadBossData();
    BOSS_SERVERS.forEach(serverKey => renderServerTabs(serverKey));

    const activePane = document.querySelector('.menu-content-pane.active');
    const isOtherMenuActive = activePane && activePane.id !== 'homePane';
    if (!isOtherMenuActive) {
        switchServer(currentServer);
    } else {
        applyServerVisibility(currentServer);
        switchTab(currentServer, serverData[currentServer].activeIndex);
    }

    document.querySelectorAll('.tab-menu').forEach(menu => {
        menu.addEventListener('dblclick', function(e) {
            if (e.target === menu || e.target.classList.contains('boss-main-container')) {
                addNewTab(currentServer);
            }
        });
    });

    const partyPopupConfirm = document.getElementById('partyPopupConfirm');
    const partyNamesInput = document.getElementById('partyNamesInput');
    if (partyPopupConfirm && partyNamesInput) {
        partyPopupConfirm.addEventListener('click', function() {
            submitPartyNames();
        });
        partyNamesInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                submitPartyNames();
            } else if (e.key === 'Escape') {
                document.getElementById('partyPopup').style.display = 'none';
            }
        });
    }

    document.addEventListener('click', function(e) {
        removeDynamicContextMenu();
        const limitBox = document.getElementById('bossLimitNoticeBox');
        if (limitBox && !limitBox.contains(e.target)) {
            removeBossLimitNoticeBox();
        }
        const picker = document.getElementById('bossCellPickerPopup');
        if (picker && !picker.contains(e.target) && !e.target.closest('td.boss-col')) {
            removeBossCellPickerPopup();
        }
    });

    initNumColMemoSystem();
}

document.addEventListener("DOMContentLoaded", initBossModule);

function switchServer(serverName) {
    ensureBossContainerReady();

    currentServer = normalizeBossServer(serverName);
    localStorage.setItem('mapleActiveServer', currentServer);

    if (typeof switchMenu === 'function') {
        switchMenu('boss');
    }

    const bossContainer = document.getElementById('bossMainContainer');
    if (bossContainer) {
        bossContainer.classList.add('active');
        bossContainer.style.display = 'block';
    }

    applyServerVisibility(currentServer);
    renderServerTabs(currentServer);
    switchTab(currentServer, serverData[currentServer].activeIndex);
}

function renderServerTabs(serverName) {
    ensureBossContainerReady();

    const key = normalizeBossServer(serverName);
    const data = serverData[key];
    const container = document.getElementById(`${key}TabContainer`);
    const addArea = document.getElementById(`${key}AddArea`);
    if (!container || !addArea) return;
    
    container.querySelectorAll('.tab-item').forEach(el => el.remove());

    data.tabs.forEach((tab, idx) => {
        const tabItem = document.createElement('div');
        tabItem.className = `tab-item ${idx === data.activeIndex ? 'active' : ''}`;
        
        tabItem.innerHTML = `
            <div class="tab-image-box">
                ${tab.imageUrl ? `<img src="${escapeHtmlText(tab.imageUrl)}" alt="${escapeHtmlText(tab.name)}">` : ''}
            </div>
            <div class="tab-name">${escapeHtmlText(tab.name)}</div>
        `;
        
        tabItem.addEventListener('click', function() {
            switchTab(key, idx);
        });

        tabItem.addEventListener('contextmenu', function(e) {
            e.preventDefault();
            e.stopPropagation();
            openTabContextMenu(e, key, idx);
        });

        tabItem.addEventListener('dblclick', function(e) {
            e.stopPropagation();
            openTabEditModal(key, idx);
        });

        container.insertBefore(tabItem, addArea);
    });

    if (data.tabs.length >= 10) {
        addArea.style.display = 'none';
    } else {
        addArea.style.display = 'flex';
    }
}

function switchTab(serverName, index) {
    ensureBossContainerReady();

    const key = normalizeBossServer(serverName);
    const data = serverData[key];
    const contentContainer = document.getElementById(`${key}ContentContainer`);
    if (!contentContainer) return;

    if (index < 0 || index >= data.tabs.length) {
        contentContainer.innerHTML = '';
        return;
    }

    data.activeIndex = index;

    const container = document.getElementById(`${key}TabContainer`);
    if (container) {
        container.querySelectorAll('.tab-item').forEach((item, i) => {
            item.classList.toggle('active', i === index);
        });
    }

    if (!data.tabs[index].paneElement) {
        data.tabs[index].paneElement = createPaneElement(data.tabs[index].htmlContent || null);
    }

    contentContainer.replaceChildren(data.tabs[index].paneElement);
    saveBossData();
}

function addNewTab(serverName) {
    ensureBossContainerReady();

    const key = normalizeBossServer(serverName);
    const data = serverData[key];
    if (data.tabs.length >= 10) {
        alert("캐릭터 탭은 최대 10개까지만 생성할 수 있습니다.");
        return;
    }

    const modal = document.getElementById('addTabModal');
    const input = document.getElementById('newCharNameInput');
    const confirmBtn = document.getElementById('modalConfirmBtn');
    const cancelBtn = document.getElementById('modalCancelBtn');

    input.value = `캐릭터${data.tabs.length + 1}`;
    modal.style.display = 'flex';
    input.focus();
    input.select();

    const newConfirmBtn = confirmBtn.cloneNode(true);
    const newCancelBtn = cancelBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
    cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);

    function closeModal() {
        modal.style.display = 'none';
    }

    function submitTab() {
        let charName = input.value.trim();
        if (charName) {
            data.tabs.push({
                name: charName,
                imageUrl: "",
                paneElement: createPaneElement(),
                htmlContent: ""
            });
            renderServerTabs(key);
            switchTab(key, data.tabs.length - 1);
            saveBossData();
        }
        closeModal();
    }

    newConfirmBtn.addEventListener('click', submitTab);
    newCancelBtn.addEventListener('click', closeModal);
    
    input.onkeydown = function(e) {
        if (e.key === 'Enter') {
            submitTab();
        } else if (e.key === 'Escape') {
            closeModal();
        }
    };
}

function openTabEditModal(serverName, idx) {
    const key = normalizeBossServer(serverName);
    const data = serverData[key];
    const tab = data.tabs[idx];

    removeDynamicContextMenu();
    removeBossCellPickerPopup();
    removeBossLimitNoticeBox();
    if (tabContextMenu) tabContextMenu.style.display = 'none';
    document.getElementById('partyPopup').style.display = 'none';

    const modal = document.getElementById('tabEditModal');
    const nameInput = document.getElementById('tabCharNameInput');
    const urlInput = document.getElementById('tabCharUrlInput');

    nameInput.value = tab.name || '';
    urlInput.value = tab.imageUrl || '';

    modal.style.display = 'flex';
    nameInput.focus();
    nameInput.select();

    const confirmBtn = document.getElementById('tabModalConfirmBtn');
    const cancelBtn = document.getElementById('tabModalCancelBtn');

    const newConfirmBtn = confirmBtn.cloneNode(true);
    const newCancelBtn = cancelBtn.cloneNode(true);
    confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);
    cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);

    function closeModal() {
        modal.style.display = 'none';
    }

    function submitTabInfo() {
        let nameVal = nameInput.value.trim();
        let urlVal = urlInput.value.trim();

        if (nameVal !== "") {
            tab.name = nameVal;
        }
        tab.imageUrl = urlVal;

        renderServerTabs(key);
        switchTab(key, idx);
        saveBossData();
        closeModal();
    }

    newConfirmBtn.addEventListener('click', submitTabInfo);
    newCancelBtn.addEventListener('click', closeModal);

    nameInput.onkeydown = (e) => {
        if (e.key === 'Enter') urlInput.focus();
        else if (e.key === 'Escape') closeModal();
    };
    urlInput.onkeydown = (e) => {
        if (e.key === 'Enter') submitTabInfo();
        else if (e.key === 'Escape') closeModal();
    };
}

function openTabContextMenu(e, serverName, idx) {
    targetServerForMenu = normalizeBossServer(serverName);
    targetTabIdxForMenu = idx;
    removeDynamicContextMenu();
    removeBossCellPickerPopup();
    removeBossLimitNoticeBox();
    document.getElementById('partyPopup').style.display = 'none';
    if (tabContextMenu) {
        tabContextMenu.style.display = 'block';
        tabContextMenu.style.left = e.pageX + 'px';
        tabContextMenu.style.top = e.pageY + 'px';
    }
}

/* =========================================================
    [보약버프 10칸 + 보스표 1~10열 연동 이동 / 기록 지우기]
   ========================================================= */
function getBuffColumnIndex(buffCell, pane) {
    if (!buffCell || !pane) return -1;
    const buffCells = Array.from(pane.querySelectorAll('.buff-grid .buff-cell'));
    const idx = buffCells.indexOf(buffCell);
    if (idx < 0) return -1;
    return idx % 10;
}

function snapshotBuffAndBossColumn(colIdx, pane) {
    const buffInputs = Array.from(pane.querySelectorAll('.buff-grid .buff-input'));
    const buffColValues = [];
    for (let row = 0; row < 3; row += 1) {
        const inp = buffInputs[row * 10 + colIdx];
        buffColValues.push(inp ? inp.value : '');
    }

    const activeBossRows = Array.from(
        pane.querySelectorAll('.boss-table-wrapper tr.main-boss-row, .separate-table-wrapper tr.main-boss-row')
    );
    const bossColCells = activeBossRows.map(row => {
        const numCells = row.querySelectorAll('td.num-col');
        const cell = numCells[colIdx];
        const inp = cell ? cell.querySelector('.time-input') : null;
        return {
            value: inp ? inp.value : '',
            memo: cell ? (cell.getAttribute('data-cell-memo') || '') : ''
        };
    });

    return { buffColValues, bossColCells };
}

function writeBuffAndBossColumn(colIdx, snapshot, pane) {
    const buffInputs = Array.from(pane.querySelectorAll('.buff-grid .buff-input'));
    for (let row = 0; row < 3; row += 1) {
        const inp = buffInputs[row * 10 + colIdx];
        if (!inp) continue;
        const val = (snapshot.buffColValues && snapshot.buffColValues[row]) || '';
        inp.value = val;
        if (val) {
            inp.setAttribute('value', val);
        } else {
            inp.removeAttribute('value');
        }
    }

    const activeBossRows = Array.from(
        pane.querySelectorAll('.boss-table-wrapper tr.main-boss-row, .separate-table-wrapper tr.main-boss-row')
    );
    activeBossRows.forEach((row, rIdx) => {
        const numCells = row.querySelectorAll('td.num-col');
        const cell = numCells[colIdx];
        if (!cell) return;
        const inp = cell.querySelector('.time-input');
        const item = (snapshot.bossColCells && snapshot.bossColCells[rIdx]) || { value: '', memo: '' };

        if (inp) {
            inp.value = item.value || '';
            if (item.value) {
                inp.setAttribute('value', item.value);
            } else {
                inp.removeAttribute('value');
            }
        }

        if (item.memo && item.memo.trim()) {
            cell.setAttribute('data-cell-memo', item.memo.trim());
        } else {
            cell.removeAttribute('data-cell-memo');
        }
        renderCellMemoIndicator(cell);
    });
}

function clearBuffAndBossColumn(colIdx, pane) {
    writeBuffAndBossColumn(colIdx, { buffColValues: [], bossColCells: [] }, pane);
    const activeBossRows = Array.from(
        pane.querySelectorAll('.boss-table-wrapper tr.main-boss-row, .separate-table-wrapper tr.main-boss-row')
    );
    activeBossRows.forEach(row => {
        updateRowStats(row, pane);
    });
    updateTotalSumTime(pane);
    syncBossTabHtml(pane, true);
    notifyPartyBossTable();
}

function swapBuffAndBossColumns(colA, colB, pane) {
    if (colA < 0 || colA > 9 || colB < 0 || colB > 9 || colA === colB) return;

    const snapA = snapshotBuffAndBossColumn(colA, pane);
    const snapB = snapshotBuffAndBossColumn(colB, pane);

    writeBuffAndBossColumn(colA, snapB, pane);
    writeBuffAndBossColumn(colB, snapA, pane);

    const activeBossRows = Array.from(
        pane.querySelectorAll('.boss-table-wrapper tr.main-boss-row, .separate-table-wrapper tr.main-boss-row')
    );
    activeBossRows.forEach(row => {
        updateRowStats(row, pane);
    });
    updateTotalSumTime(pane);
    syncBossTabHtml(pane, true);
    notifyPartyBossTable();
}

function showBuffColumnContextMenu(e, colIdx, pane) {
    removeDynamicContextMenu();
    removeBossCellPickerPopup();
    removeBossLimitNoticeBox();
    if (tabContextMenu) tabContextMenu.style.display = 'none';
    const partyPopup = document.getElementById('partyPopup');
    if (partyPopup) partyPopup.style.display = 'none';
    removeCellMemoPopup();

    const menu = document.createElement('div');
    menu.id = 'dynamicBossContextMenu';
    menu.className = 'custom-context-menu';
    menu.style.display = 'block';
    menu.style.left = e.pageX + 'px';
    menu.style.top = e.pageY + 'px';
    menu.style.zIndex = '9999';

    menu.innerHTML = `
        <div class="context-menu-item" id="dynColMoveLeft">◀ 왼쪽으로 이동</div>
        <div class="context-menu-item" id="dynColMoveRight">▶ 오른쪽으로 이동</div>
        <div class="context-menu-item delete-text" id="dynColClear">✖ 기록 지우기</div>
    `;

    document.body.appendChild(menu);

    menu.querySelector('#dynColMoveLeft').onclick = function() {
        if (colIdx > 0) {
            swapBuffAndBossColumns(colIdx, colIdx - 1, pane);
        }
        removeDynamicContextMenu();
    };

    menu.querySelector('#dynColMoveRight').onclick = function() {
        if (colIdx < 9) {
            swapBuffAndBossColumns(colIdx, colIdx + 1, pane);
        }
        removeDynamicContextMenu();
    };

    menu.querySelector('#dynColClear').onclick = function() {
        clearBuffAndBossColumn(colIdx, pane);
        removeDynamicContextMenu();
    };
}

function initPaneEvents(pane) {
    function applyExcelLikeInput(input, isTimeInput, row) {
        function clearCellInput(el) {
            el.value = '';
            el.removeAttribute('value');
            if (isTimeInput) {
                updateRowStats(row, pane);
                updateTotalSumTime(pane);
            }
            syncBossTabHtml(pane, true);
            if (isTimeInput) notifyPartyBossTable();
        }

        input.addEventListener('focus', function() {
            this.dataset.justClicked = 'true';
            if (!isTimeInput) {
                const el = this;
                setTimeout(function() {
                    try { el.setSelectionRange(el.value.length, el.value.length); } catch (err) {}
                }, 0);
            }
        });
        input.addEventListener('mousedown', function() {
            if (document.activeElement === this) {
                this.dataset.justClicked = 'false';
            }
        });
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                this.blur();
                return;
            }
            if (e.key === 'Escape') {
                clearCellInput(this);
                e.preventDefault();
                return;
            }
            if (this.dataset.justClicked === 'true') {
                if (e.key === 'Delete') {
                    clearCellInput(this);
                    e.preventDefault();
                } 
                else if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
                    if (isTimeInput && !/^[0-9]$/.test(e.key)) {
                        e.preventDefault();
                        return;
                    }
                    this.value = ''; 
                }
            }
            this.dataset.justClicked = 'false';
        });
    }

    function bindEventsToRow(row) {
        const timeInputs = row.querySelectorAll('.time-input');
        timeInputs.forEach(input => {
            applyExcelLikeInput(input, true, row);

            input.addEventListener('input', function() {
                this.value = this.value.replace(/[^0-9:]/g, '');
                if (this.value) {
                    this.setAttribute('value', this.value);
                } else {
                    this.removeAttribute('value');
                }
                updateRowStats(row, pane);
                updateTotalSumTime(pane);
                syncBossTabHtml(pane);
            });

            input.addEventListener('blur', function() {
                let val = this.value.replace(/[^0-9]/g, '');
                if (val.length === 0) {
                    this.value = '';
                    this.removeAttribute('value');
                } else {
                    this.value = formatSecondsToMMSS(val);
                    this.setAttribute('value', this.value);
                }
                updateRowStats(row, pane);
                updateTotalSumTime(pane);
                syncBossTabHtml(pane, true);
                notifyPartyBossTable();
            });
        });
    }

    pane.addEventListener('dblclick', function(e) {
        const bossHeaderTh = e.target.closest('th.boss-col');
        if (bossHeaderTh) {
            e.preventDefault();
            e.stopPropagation();
            openBossImageRegModal();
        }
    });

    pane.addEventListener('contextmenu', function(e) {
        if (e.target.closest('td.num-col')) return;

        const buffCell = e.target.closest('.buff-grid .buff-cell');
        if (buffCell) {
            const colIdx = getBuffColumnIndex(buffCell, pane);
            if (colIdx >= 0) {
                e.preventDefault();
                e.stopPropagation();
                showBuffColumnContextMenu(e, colIdx, pane);
                return;
            }
        }

        const bossCol = e.target.closest('td.boss-col');

        if (bossCol && bossCol.closest('tbody')) {
            e.preventDefault(); 
            e.stopPropagation();
            const isPastTable = !!bossCol.closest('#pastBossTable');
            showDynamicContextMenu(e, bossCol.closest('tr'), pane, isPastTable);
        }
    });

    pane.addEventListener('click', function(e) {
        const bossCol = e.target.closest('td.boss-col');
        if (bossCol && bossCol.closest('tbody') && !bossCol.closest('#pastBossTable')) {
            e.stopPropagation();
            openBossCellImagePicker(bossCol, pane);
            return;
        }

        const partyCol = e.target.closest('td.party-col');
        if (partyCol && partyCol.closest('tbody')) {
            e.stopPropagation();
            handlePartyColContextMenu(e, partyCol, pane);
        }
    });

    const allRows = pane.querySelectorAll('tr');
    allRows.forEach(row => {
        if (row.querySelector('.time-input')) {
            bindEventsToRow(row);
        }
    });

    const pastRows = pane.querySelectorAll('#pastBossTable tbody tr');
    pastRows.forEach(row => {
        const timeInputs = row.querySelectorAll('.time-input');
        timeInputs.forEach(input => {
            if (input.dataset.pastBound === 'true') return;
            input.dataset.pastBound = 'true';
            applyExcelLikeInputForPastRow(input, row, pane);
        });
    });

    const buffInputs = pane.querySelectorAll('.buff-input');
    buffInputs.forEach(input => {
        applyExcelLikeInput(input, false, null);
        input.addEventListener('input', function() {
            this.setAttribute('value', this.value);
            syncBossTabHtml(pane);
        });
        input.addEventListener('blur', function() {
            this.setAttribute('value', this.value);
            syncBossTabHtml(pane, true);
        });
    });

    const slashInputs = pane.querySelectorAll('.slash-split');
    slashInputs.forEach(input => {
        input.addEventListener('input', function() {
            let value = this.value.replace(/[^0-9:]/g, '');
            if (value.length > 0) {
                this.value = value.split('').join('/');
            } else {
                this.value = '';
            }
            this.setAttribute('value', this.value);
            syncBossTabHtml(pane);
        });
    });

    ensureBossUndo(pane);
    updateTotalSumTime(pane);
}

/* =========================================================
    [실행취소 Ctrl+Z / 다시실행 Ctrl+Y] 탭(pane)별 입력값·메모·행이동 기록
   ========================================================= */
const bossUndoStates = new WeakMap();
const BOSS_UNDO_LIMIT = 100;

function serializeTableRowSnapshot(row) {
    const bossCol = row.querySelector('.boss-col');
    const partyCol = row.querySelector('.party-col');
    const avgCol = row.querySelector('.avg-col');
    const numCells = Array.from(row.querySelectorAll('td.num-col'));

    return {
        rowId: row.getAttribute('data-boss-row-id') || '',
        bossHtml: bossCol ? bossCol.innerHTML : '',
        bossName: bossCol ? (bossCol.getAttribute('data-boss-name') || '') : '',
        bossBaseName: bossCol ? (bossCol.getAttribute('data-boss-base-name') || '') : '',
        bossFileName: bossCol ? (bossCol.getAttribute('data-boss-file-name') || '') : '',
        partyHtml: partyCol ? partyCol.innerHTML : '',
        avgText: avgCol ? avgCol.textContent : '',
        cells: numCells.map(cell => {
            const inp = cell.querySelector('.time-input');
            return {
                value: inp ? inp.value : '',
                memo: cell.getAttribute('data-cell-memo') || ''
            };
        })
    };
}

function captureBossPaneState(pane) {
    const mainRows = Array.from(pane.querySelectorAll('.boss-table-wrapper tbody tr.main-boss-row'));
    const sepRows = Array.from(pane.querySelectorAll('.separate-table-wrapper tbody tr.main-boss-row'));
    const pastRows = Array.from(pane.querySelectorAll('#pastBossTable tbody tr.past-boss-row'));

    return {
        inputs: Array.from(pane.querySelectorAll('input[type="text"]')).map(i => i.value),
        memos: Array.from(pane.querySelectorAll('td.num-col')).map(c => c.getAttribute('data-cell-memo') || ''),
        mainRows: mainRows.map(serializeTableRowSnapshot),
        sepRows: sepRows.map(serializeTableRowSnapshot),
        pastRows: pastRows.map(serializeTableRowSnapshot)
    };
}

function ensureBossUndo(pane) {
    let st = bossUndoStates.get(pane);
    if (!st) {
        st = { undo: [], redo: [], current: captureBossPaneState(pane), editEl: null, lastEl: null, noCoalesce: false, applying: false };
        bossUndoStates.set(pane, st);
    }
    return st;
}

function recordBossUndo(pane) {
    if (!pane) return;
    const st = ensureBossUndo(pane);
    if (st.applying) return;
    const next = captureBossPaneState(pane);
    if (JSON.stringify(next) === JSON.stringify(st.current)) return;

    const coalesce = !!st.editEl && st.editEl === st.lastEl && !st.noCoalesce;
    if (!coalesce) {
        st.undo.push(st.current);
        if (st.undo.length > BOSS_UNDO_LIMIT) st.undo.shift();
    }
    st.current = next;
    st.lastEl = st.noCoalesce ? null : st.editEl;
    st.redo = [];
}

function restoreRowSnapshotIntoElement(row, snap) {
    if (!row || !snap) return;
    if (snap.rowId) {
        row.setAttribute('data-boss-row-id', snap.rowId);
    }

    const bossCol = row.querySelector('.boss-col');
    if (bossCol) {
        bossCol.innerHTML = snap.bossHtml || '';
        if (snap.bossName) bossCol.setAttribute('data-boss-name', snap.bossName);
        else bossCol.removeAttribute('data-boss-name');

        if (snap.bossBaseName) bossCol.setAttribute('data-boss-base-name', snap.bossBaseName);
        else bossCol.removeAttribute('data-boss-base-name');

        if (snap.bossFileName) bossCol.setAttribute('data-boss-file-name', snap.bossFileName);
        else bossCol.removeAttribute('data-boss-file-name');
    }

    const partyCol = row.querySelector('.party-col');
    if (partyCol) {
        partyCol.innerHTML = snap.partyHtml || '';
    }

    const avgCol = row.querySelector('.avg-col');
    if (avgCol) {
        avgCol.textContent = snap.avgText || '';
    }

    const numCells = Array.from(row.querySelectorAll('td.num-col'));
    numCells.forEach((cell, idx) => {
        const cellSnap = (snap.cells && snap.cells[idx]) || { value: '', memo: '' };
        const inp = cell.querySelector('.time-input');
        if (inp) {
            const v = cellSnap.value || '';
            inp.value = v;
            if (v) inp.setAttribute('value', v);
            else inp.removeAttribute('value');
        }
        if (cellSnap.memo) {
            cell.setAttribute('data-cell-memo', cellSnap.memo);
        } else {
            cell.removeAttribute('data-cell-memo');
        }
        renderCellMemoIndicator(cell);
    });
}

function rebuildTableRowsFromSnapshots(tbody, snapshots, rowHtmlFactory, isPastTable, pane) {
    if (!tbody || !Array.isArray(snapshots)) return;
    const newRows = snapshots.map(snap => {
        const temp = document.createElement('tbody');
        temp.innerHTML = rowHtmlFactory();
        const row = temp.firstElementChild;
        restoreRowSnapshotIntoElement(row, snap);
        row.querySelectorAll('.time-input').forEach(input => {
            if (isPastTable) {
                input.dataset.pastBound = 'true';
                applyExcelLikeInputForPastRow(input, row, pane);
            } else {
                input.addEventListener('focus', function() { this.dataset.justClicked = 'true'; });
                input.addEventListener('mousedown', function() {
                    if (document.activeElement === this) this.dataset.justClicked = 'false';
                });
                input.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter') { this.blur(); return; }
                    if (e.key === 'Escape') {
                        this.value = '';
                        this.removeAttribute('value');
                        updateRowStats(row, pane);
                        updateTotalSumTime(pane);
                        syncBossTabHtml(pane, true);
                        notifyPartyBossTable();
                        e.preventDefault();
                        return;
                    }
                    if (this.dataset.justClicked === 'true') {
                        if (e.key === 'Delete') {
                            this.value = '';
                            this.removeAttribute('value');
                            updateRowStats(row, pane);
                            updateTotalSumTime(pane);
                            syncBossTabHtml(pane, true);
                            notifyPartyBossTable();
                            e.preventDefault();
                        } else if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
                            if (!/^[0-9]$/.test(e.key)) { e.preventDefault(); return; }
                            this.value = '';
                        }
                    }
                    this.dataset.justClicked = 'false';
                });
                input.addEventListener('input', function() {
                    this.value = this.value.replace(/[^0-9:]/g, '');
                    if (this.value) this.setAttribute('value', this.value);
                    else this.removeAttribute('value');
                    updateRowStats(row, pane);
                    updateTotalSumTime(pane);
                    syncBossTabHtml(pane);
                });
                input.addEventListener('blur', function() {
                    let val = this.value.replace(/[^0-9]/g, '');
                    if (val.length === 0) {
                        this.value = '';
                        this.removeAttribute('value');
                    } else {
                        this.value = formatSecondsToMMSS(val);
                        this.setAttribute('value', this.value);
                    }
                    updateRowStats(row, pane);
                    updateTotalSumTime(pane);
                    syncBossTabHtml(pane, true);
                    notifyPartyBossTable();
                });
            }
        });
        updateRowStats(row, pane);
        return row;
    });
    tbody.replaceChildren(...newRows);
}

function applyBossPaneState(pane, state) {
    if (!state) return false;

    if (Array.isArray(state.mainRows) && Array.isArray(state.sepRows) && Array.isArray(state.pastRows)) {
        const mainTbody = pane.querySelector('.boss-table-wrapper tbody');
        const sepTbody = pane.querySelector('.separate-table-wrapper tbody');
        const pastTbody = pane.querySelector('#pastBossTable tbody');

        const mainRowHtml = () => `
            <tr class="main-boss-row" data-boss-row-id="${generateBossRowId()}">
                <td class="boss-col" title="클릭하여 보스 이미지 선택 / 우클릭 메뉴"></td>
                <td class="avg-col"></td>
                <td class="party-col" title="우클릭하여 파티원 설정"></td>
                <td class="num-col"><input type="text" class="table-input time-input"></td>
                <td class="num-col"><input type="text" class="table-input time-input"></td>
                <td class="num-col"><input type="text" class="table-input time-input"></td>
                <td class="num-col"><input type="text" class="table-input time-input"></td>
                <td class="num-col"><input type="text" class="table-input time-input"></td>
                <td class="num-col"><input type="text" class="table-input time-input"></td>
                <td class="num-col"><input type="text" class="table-input time-input"></td>
                <td class="num-col"><input type="text" class="table-input time-input"></td>
                <td class="num-col"><input type="text" class="table-input time-input"></td>
                <td class="num-col"><input type="text" class="table-input time-input"></td>
            </tr>
        `;

        rebuildTableRowsFromSnapshots(mainTbody, state.mainRows, mainRowHtml, false, pane);
        rebuildTableRowsFromSnapshots(sepTbody, state.sepRows, mainRowHtml, false, pane);
        rebuildTableRowsFromSnapshots(pastTbody, state.pastRows, createPastBossRowHtml, true, pane);
        normalizePastBossRows(pane);
    }

    const inputs = pane.querySelectorAll('input[type="text"]');
    const cells = pane.querySelectorAll('td.num-col');
    if (state.inputs.length !== inputs.length || state.memos.length !== cells.length) return false;

    inputs.forEach((inp, i) => {
        const v = state.inputs[i] || '';
        inp.value = v;
        if (v) inp.setAttribute('value', v); else inp.removeAttribute('value');
    });
    cells.forEach((cell, i) => {
        const m = state.memos[i];
        if (m) cell.setAttribute('data-cell-memo', m); else cell.removeAttribute('data-cell-memo');
        renderCellMemoIndicator(cell);
    });
    pane.querySelectorAll('tr').forEach(row => {
        if (row.querySelector('.time-input')) updateRowStats(row, pane);
    });
    updateTotalSumTime(pane);
    return true;
}

function stepBossUndo(pane, isRedo) {
    const st = ensureBossUndo(pane);
    const from = isRedo ? st.redo : st.undo;
    const to = isRedo ? st.undo : st.redo;
    if (!from.length) return;

    const target = from.pop();
    st.applying = true;
    const ok = applyBossPaneState(pane, target);
    st.applying = false;
    if (!ok) { st.undo = []; st.redo = []; st.current = captureBossPaneState(pane); return; }

    to.push(st.current);
    st.current = target;
    st.lastEl = null;
    removeCellMemoHoverTooltip();
    syncBossTabHtml(pane, true);
    notifyPartyBossTable();
}

function getBossUndoStateForEventTarget(target) {
    const pane = target && target.closest ? target.closest('.tab-pane') : null;
    return pane ? ensureBossUndo(pane) : null;
}

function markBossUndoEdit(e, noCoalesce) {
    const t = e.target;
    if (!t || !t.matches || !t.matches('input[type="text"]')) return;
    const st = getBossUndoStateForEventTarget(t);
    if (!st) return;
    st.editEl = t;
    if (noCoalesce) st.noCoalesce = true;
    setTimeout(function() { st.editEl = null; st.noCoalesce = false; }, 0);
}

document.addEventListener('input', function(e) { markBossUndoEdit(e, false); }, true);
document.addEventListener('blur', function(e) { markBossUndoEdit(e, false); }, true);
document.addEventListener('focus', function(e) {
    const t = e.target;
    if (!t || !t.matches || !t.matches('input[type="text"]')) return;
    const st = getBossUndoStateForEventTarget(t);
    if (st) st.lastEl = null;
}, true);
document.addEventListener('keydown', function(e) {
    if (e.key === 'Delete' || e.key === 'Escape') markBossUndoEdit(e, true);

    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const k = String(e.key).toLowerCase();
    const isUndo = k === 'z' && !e.shiftKey;
    const isRedo = k === 'y' || (k === 'z' && e.shiftKey);
    if (!isUndo && !isRedo) return;

    const ae = document.activeElement;
    if (ae && (ae.tagName === 'TEXTAREA' || ae.isContentEditable ||
        (ae.tagName === 'INPUT' && !ae.closest('.tab-pane')))) return;

    const server = serverData[currentServer];
    const tab = server && server.tabs[server.activeIndex];
    const pane = tab && tab.paneElement;
    if (!pane || !pane.isConnected || pane.offsetParent === null) return;

    e.preventDefault();
    stepBossUndo(pane, isRedo);
}, true);

function flushBossTabSync(pane) {
    const targetPane = pane || pendingBossSyncPane;
    pendingBossSyncPane = null;
    if (!targetPane) return;

    recordBossUndo(targetPane);
    const data = serverData[currentServer];
    if (data && data.tabs[data.activeIndex]) {
        targetPane.querySelectorAll('input').forEach(inp => {
            if (inp.type === 'text') {
                if (inp.value) {
                    inp.setAttribute('value', inp.value);
                } else {
                    inp.removeAttribute('value');
                }
            }
        });
        data.tabs[data.activeIndex].htmlContent = targetPane.innerHTML;
        saveBossData();
    }
}

function syncBossTabHtml(pane, immediate = false) {
    if (immediate) {
        if (bossSyncDebounceTimer) {
            clearTimeout(bossSyncDebounceTimer);
            bossSyncDebounceTimer = null;
        }
        flushBossTabSync(pane);
        return;
    }

    pendingBossSyncPane = pane;
    if (bossSyncDebounceTimer) {
        clearTimeout(bossSyncDebounceTimer);
    }
    bossSyncDebounceTimer = setTimeout(() => {
        bossSyncDebounceTimer = null;
        flushBossTabSync(pendingBossSyncPane);
    }, 150);
}

function formatSecondsToMMSS(val) {
    if (!val || val.length === 0) return "";
    while (val.length < 4) { val = "0" + val; }
    if (val.length > 4) { val = val.slice(val.length - 4); }
    let min = parseInt(val.slice(0, 2), 10) || 0;
    let sec = parseInt(val.slice(2, 4), 10) || 0;

    if (sec >= 60) {
        min += Math.floor(sec / 60);
        sec = sec % 60;
    }
    if (min > 60) {
        min = 60;
        sec = 0;
    }

    const mm = min < 10 ? "0" + min : String(min);
    const ss = sec < 10 ? "0" + sec : String(sec);
    return `${mm}:${ss}`;
}

function updateRowStats(row, pane) {
    const timeInputs = row.querySelectorAll('.time-input');
    let validList = [];

    timeInputs.forEach(input => {
        let val = input.value;
        if (val && val.includes(':')) {
            let parts = val.split(':');
            let min = parseInt(parts[0], 10) || 0;
            let sec = parseInt(parts[1], 10) || 0;
            let totalSec = (min * 60) + sec;
            if (totalSec > 0) {
                validList.push({ input: input, seconds: totalSec });
            }
        }
    });

    const avgCell = row.querySelector('.avg-col');
    if (validList.length > 0) {
        let sum = validList.reduce((acc, cur) => acc + cur.seconds, 0);
        let avg = Math.round(sum / validList.length);
        let m = Math.floor(avg / 60);
        let s = avg % 60;
        let mm = m < 10 ? "0" + m : m;
        let ss = s < 10 ? "0" + s : s;
        avgCell.textContent = `${mm}:${ss}`;
    } else {
        avgCell.textContent = "";
    }

    timeInputs.forEach(inp => {
        inp.classList.remove('text-pastel-fast', 'text-pastel-slow');
    });

    if (validList.length >= 2) {
        let minSec = Math.min(...validList.map(item => item.seconds));
        let maxSec = Math.max(...validList.map(item => item.seconds));

        if (minSec !== maxSec) {
            validList.forEach(item => {
                if (item.seconds === minSec) {
                    item.input.classList.add('text-pastel-fast');
                }
                if (item.seconds === maxSec) {
                    item.input.classList.add('text-pastel-slow');
                }
            });
        }
    }
}

function updateTotalSumTime(pane) {
    const mainRows = pane.querySelectorAll('.boss-table-wrapper .main-boss-row, .separate-table-wrapper .main-boss-row');
    let totalSumSeconds = 0;
    let hasValidData = false;

    mainRows.forEach(row => {
        const avgCell = row.querySelector('.avg-col');
        let val = avgCell.textContent;
        if (val && val !== "") {
            let parts = val.split(':');
            let min = parseInt(parts[0], 10) || 0;
            let sec = parseInt(parts[1], 10) || 0;
            let secTotal = (min * 60) + sec;
            if (!isNaN(secTotal)) {
                totalSumSeconds += secTotal;
                hasValidData = true;
            }
        }
    });

    const totalSumElement = pane.querySelector('.totalSumTime');
    if (totalSumElement) {
        if (hasValidData) {
            let m = Math.floor(totalSumSeconds / 60);
            let s = totalSumSeconds % 60;
            let mm = m < 10 ? "0" + m : m;
            let ss = s < 10 ? "0" + s : s;
            totalSumElement.innerHTML = `${mm}<span class="time-colon">:</span>${ss}`;
        } else {
            totalSumElement.textContent = "";
        }
    }
}

let targetPartyCellForMenu = null;
let targetPaneForPartyMenu = null;

function handlePartyColContextMenu(e, partyCol, pane) {
    targetPartyCellForMenu = partyCol;
    targetPaneForPartyMenu = pane;
    
    removeDynamicContextMenu();
    removeBossCellPickerPopup();
    removeBossLimitNoticeBox();
    if (tabContextMenu) tabContextMenu.style.display = 'none';

    const popup = document.getElementById('partyPopup');
    const input = document.getElementById('partyNamesInput');
    
    let currentNames = [];
    partyCol.querySelectorAll('.party-name-item').forEach(item => {
        currentNames.push(item.textContent.trim());
    });
    input.value = currentNames.join(', ');

    popup.style.display = 'block';
    popup.style.left = e.pageX + 'px';
    popup.style.top = e.pageY + 'px';
    input.focus();
}

function submitPartyNames() {
    const input = document.getElementById('partyNamesInput');
    const popup = document.getElementById('partyPopup');
    
    if (targetPartyCellForMenu) {
        let rawVal = input.value.trim();
        if (rawVal === '') {
            targetPartyCellForMenu.innerHTML = '';
        } else {
            let names = rawVal.split(',').map(n => n.trim()).filter(n => n.length > 0);
            let html = '<div class="party-grid-container">';
            names.forEach(name => {
                html += `<div class="party-name-item">${escapeHtmlText(name)}</div>`;
            });
            html += '</div>';
            targetPartyCellForMenu.innerHTML = html;
        }
        
        if (targetPaneForPartyMenu) {
            syncBossTabHtml(targetPaneForPartyMenu, true);
        }
        notifyPartyBossTable();
    }
    popup.style.display = 'none';
}

document.addEventListener('click', function(e) {
    const popup = document.getElementById('partyPopup');
    if (popup && !popup.contains(e.target) && !e.target.closest('.party-col')) {
        popup.style.display = 'none';
    }
});

function removeDynamicContextMenu() {
    const existing = document.getElementById('dynamicBossContextMenu');
    if (existing) existing.remove();
}

function normalizePartyBossContextMenuPlusSigns(menu) {
    if (!menu) return;
    menu.querySelectorAll('.context-menu-item').forEach(item => {
        if (item.querySelector('.ctx-plus-sign')) return;
        const raw = item.textContent.trim();
        if (raw.startsWith('+')) {
            const rest = raw.slice(1).trimStart();
            item.innerHTML = `<span class="ctx-plus-sign">+</span>${rest}`;
        }
    });
}

function isMainBossRowEmpty(row) {
    if (!row) return true;
    const bossCol = row.querySelector('.boss-col');
    const partyCol = row.querySelector('.party-col');
    const hasBoss = !!(bossCol && (bossCol.querySelector('img') || bossCol.getAttribute('data-boss-name') || bossCol.textContent.trim()));
    const hasParty = !!(partyCol && partyCol.textContent.trim());
    const hasTime = Array.from(row.querySelectorAll('.time-input')).some(inp => (inp.value || '').trim());
    return !hasBoss && !hasParty && !hasTime;
}

function copyRowPayload(sourceRow, targetRow, pane) {
    if (!sourceRow || !targetRow) return;

    const sourceBoss = sourceRow.querySelector('.boss-col');
    const targetBoss = targetRow.querySelector('.boss-col');
    if (sourceBoss && targetBoss) {
        targetBoss.innerHTML = sourceBoss.innerHTML;
        ['data-boss-name', 'data-boss-base-name', 'data-boss-file-name'].forEach(attr => {
            if (sourceBoss.hasAttribute(attr)) {
                targetBoss.setAttribute(attr, sourceBoss.getAttribute(attr));
            } else {
                targetBoss.removeAttribute(attr);
            }
        });
    }

    const sourceParty = sourceRow.querySelector('.party-col');
    const targetParty = targetRow.querySelector('.party-col');
    if (sourceParty && targetParty) {
        targetParty.innerHTML = sourceParty.innerHTML;
    }

    const sourceNumCells = Array.from(sourceRow.querySelectorAll('td.num-col'));
    const targetNumCells = Array.from(targetRow.querySelectorAll('td.num-col'));
    for (let i = 0; i < targetNumCells.length; i++) {
        const sCell = sourceNumCells[i];
        const tCell = targetNumCells[i];
        const sInp = sCell ? sCell.querySelector('.time-input') : null;
        const tInp = tCell ? tCell.querySelector('.time-input') : null;

        if (sInp && tInp) {
            tInp.value = sInp.value || '';
            if (tInp.value) {
                tInp.setAttribute('value', tInp.value);
            } else {
                tInp.removeAttribute('value');
            }
        }

        const memo = sCell ? (sCell.getAttribute('data-cell-memo') || '') : '';
        if (memo.trim()) {
            tCell.setAttribute('data-cell-memo', memo.trim());
        } else {
            tCell.removeAttribute('data-cell-memo');
        }
        renderCellMemoIndicator(tCell);
    }

    updateRowStats(targetRow, pane);
}

function restoreFromPastBoss(pastRow, pane, anchorEl = null, coords = null) {
    if (!pastRow || !pane) return false;
    const topTwelveRows = Array.from(
        pane.querySelectorAll('.boss-table-wrapper tbody tr.main-boss-row')
    ).slice(0, MAIN_BOSS_RESTORE_ROW_LIMIT);
    const emptyTargetRow = topTwelveRows.find(r => isMainBossRowEmpty(r));
    if (!emptyTargetRow) {
        showBossLimitNoticeBox(anchorEl || pastRow, '더 이상 올릴 수 없습니다.', coords);
        return false;
    }

    copyRowPayload(pastRow, emptyTargetRow, pane);
    clearRowData(pastRow);
    normalizePastBossRows(pane);
    updateTotalSumTime(pane);
    syncBossTabHtml(pane, true);
    notifyPartyBossTable();
    return true;
}

function showDynamicContextMenu(e, row, pane, isPastTable = false) {
    removeDynamicContextMenu();
    removeBossCellPickerPopup();
    removeBossLimitNoticeBox();
    if (tabContextMenu) tabContextMenu.style.display = 'none';
    document.getElementById('partyPopup').style.display = 'none';

    const menu = document.createElement('div');
    menu.id = 'dynamicBossContextMenu';
    menu.className = 'custom-context-menu';
    menu.style.display = 'block';
    menu.style.left = e.pageX + 'px';
    menu.style.top = e.pageY + 'px';
    menu.style.zIndex = '9999';

    if (isPastTable) {
        menu.innerHTML = `
            <div class="context-menu-item" id="dynMoveUp">▲ 위로 이동</div>
            <div class="context-menu-item" id="dynMoveDown">▼ 아래로 이동</div>
            <div class="context-menu-item" id="dynMoveToMain">▶ 보스표로 이동</div>
            <div class="context-menu-item delete-text" id="dynDeleteRow">✖ 기록 삭제</div>
        `;

        menu.querySelector('#dynMoveToMain').onclick = function(ev) {
            ev.stopPropagation();
            const moveBtn = this;
            const pointerCoords = { clientX: ev.clientX, clientY: ev.clientY };
            removeDynamicContextMenu();
            restoreFromPastBoss(row, pane, moveBtn, pointerCoords);
        };

        menu.querySelector('#dynDeleteRow').onclick = function() {
            clearRowData(row);
            normalizePastBossRows(pane);
            syncBossTabHtml(pane, true);
            removeDynamicContextMenu();
        };
    } else {
        menu.innerHTML = `
            <div class="context-menu-item" id="dynMoveUp">▲ 위로 이동</div>
            <div class="context-menu-item" id="dynMoveDown">▼ 아래로 이동</div>
            <div class="context-menu-item" id="dynMoveToPast">▶ 지난보스 이동</div>
            <div class="context-menu-item delete-text" id="dynDeleteRow">✖ 기록 지우기</div>
        `;
        
        menu.querySelector('#dynMoveToPast').onclick = function() {
            archiveToPastBoss(row, pane);
            clearRowData(row);
            updateTotalSumTime(pane);
            syncBossTabHtml(pane, true);
            notifyPartyBossTable();
            removeDynamicContextMenu();
        };

        menu.querySelector('#dynDeleteRow').onclick = function() {
            clearRowData(row);
            updateTotalSumTime(pane);
            syncBossTabHtml(pane, true);
            notifyPartyBossTable();
            removeDynamicContextMenu();
        };
    }

    document.body.appendChild(menu);
    normalizePartyBossContextMenuPlusSigns(menu);

    menu.querySelector('#dynMoveUp').onclick = function() {
        const prevRow = row.previousElementSibling;
        if (prevRow && prevRow.tagName === 'TR' && row.parentNode === prevRow.parentNode) {
            row.parentNode.insertBefore(row, prevRow);
            if (!isPastTable) {
                updateTotalSumTime(pane);
            }
            syncBossTabHtml(pane, true);
            notifyPartyBossTable();
        }
        removeDynamicContextMenu();
    };

    menu.querySelector('#dynMoveDown').onclick = function() {
        const nextRow = row.nextElementSibling;
        if (nextRow && nextRow.tagName === 'TR' && row.parentNode === nextRow.parentNode) {
            row.parentNode.insertBefore(nextRow, row);
            if (!isPastTable) {
                updateTotalSumTime(pane);
            }
            syncBossTabHtml(pane, true);
            notifyPartyBossTable();
        }
        removeDynamicContextMenu();
    };
}

function archiveToPastBoss(sourceRow, pane) {
    const pastTbody = pane.querySelector('#pastBossTable tbody');
    if (!pastTbody) return;

    normalizePastBossRows(pane);

    const existingRows = Array.from(pastTbody.querySelectorAll('tr.past-boss-row'));
    const reusableEmptyRow = existingRows.find(r => isPastBossRowEmpty(r));

    let targetRow = reusableEmptyRow;
    if (!targetRow) {
        const temp = document.createElement('tbody');
        temp.innerHTML = createPastBossRowHtml();
        targetRow = temp.firstElementChild;
        targetRow.querySelectorAll('.time-input').forEach(input => {
            if (input.dataset.pastBound !== 'true') {
                input.dataset.pastBound = 'true';
                applyExcelLikeInputForPastRow(input, targetRow, pane);
            }
        });
    }

    copyRowPayload(sourceRow, targetRow, pane);
    pastTbody.insertBefore(targetRow, pastTbody.firstChild);
    normalizePastBossRows(pane);
}

function applyExcelLikeInputForPastRow(input, row, pane) {
    input.addEventListener('focus', function() {
        this.dataset.justClicked = 'true';
    });
    input.addEventListener('mousedown', function() {
        if (document.activeElement === this) {
            this.dataset.justClicked = 'false';
        }
    });
    input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            this.blur();
            return;
        }
        if (e.key === 'Escape') {
            this.value = '';
            this.removeAttribute('value');
            updateRowStats(row, pane);
            syncBossTabHtml(pane, true);
            e.preventDefault();
            return;
        }
        if (this.dataset.justClicked === 'true') {
            if (e.key === 'Delete') {
                this.value = '';
                this.removeAttribute('value');
                updateRowStats(row, pane);
                syncBossTabHtml(pane, true);
                e.preventDefault();
            } 
            else if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
                if (!/^[0-9]$/.test(e.key)) {
                    e.preventDefault();
                    return;
                }
                this.value = ''; 
            }
        }
        this.dataset.justClicked = 'false';
    });

    input.addEventListener('input', function() {
        this.value = this.value.replace(/[^0-9:]/g, '');
        if (this.value === '') {
            updateRowStats(row, pane);
            syncBossTabHtml(pane);
        }
    });

    input.addEventListener('blur', function() {
        let val = this.value.replace(/[^0-9]/g, '');
        if (val.length === 0) {
            this.value = '';
        } else {
            this.value = formatSecondsToMMSS(val);
        }
        updateRowStats(row, pane);
        syncBossTabHtml(pane, true);
    });
}

function clearRowData(row) {
    row.querySelectorAll('input').forEach(inp => {
        inp.value = '';
        inp.removeAttribute('value');
        inp.classList.remove('text-pastel-fast', 'text-pastel-slow');
    });

    row.querySelectorAll('td.num-col').forEach(cell => {
        cell.removeAttribute('data-cell-memo');
        const indicator = cell.querySelector('.cell-memo-triangle');
        if (indicator) {
            indicator.remove();
        }
    });
    if (typeof removeCellMemoHoverTooltip === 'function') {
        removeCellMemoHoverTooltip();
    }

    const party = row.querySelector('.party-col');
    if (party) party.innerHTML = '';
    
    const avg = row.querySelector('.avg-col');
    if (avg) avg.textContent = '';
    
    const bossCol = row.querySelector('.boss-col');
    if (bossCol) {
        bossCol.innerHTML = '';
        bossCol.removeAttribute('data-boss-name');
        bossCol.removeAttribute('data-boss-base-name');
        bossCol.removeAttribute('data-boss-file-name');
    }
}

let activeMemoTargetCell = null;
let activeMemoTargetPane = null;

function removeCellMemoPopup() {
    const existing = document.getElementById('numColMemoPopup');
    if (existing) existing.remove();
    activeMemoTargetCell = null;
    activeMemoTargetPane = null;
}

function removeCellMemoHoverTooltip() {
    const existing = document.getElementById('numColMemoHoverTooltip');
    if (existing) existing.remove();
}

function positionFloatingNearElement(el, clientX, clientY, offsetX = 8, offsetY = 8) {
    el.style.position = 'fixed';
    el.style.display = 'block';
    el.style.visibility = 'hidden';
    el.style.left = '0px';
    el.style.top = '0px';

    const rect = el.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = clientX + offsetX;
    let top = clientY + offsetY;

    if (left + rect.width > vw - 8) {
        left = Math.max(8, clientX - rect.width - offsetX);
    }
    if (top + rect.height > vh - 8) {
        top = Math.max(8, clientY - rect.height - offsetY);
    }

    el.style.left = `${Math.round(left)}px`;
    el.style.top = `${Math.round(top)}px`;
    el.style.visibility = 'visible';
}

function showFloatingLeftTooltip(e, text, options = {}) {
    const content = String(text || '').trim();
    if (!content) return;

    removeCellMemoHoverTooltip();

    const tooltip = document.createElement('div');
    tooltip.id = 'numColMemoHoverTooltip';
    tooltip.className = 'num-col-memo-tooltip';
    tooltip.textContent = content;
    tooltip.style.fontSize = options.fontSize || '12px';

    document.body.appendChild(tooltip);

    tooltip.style.position = 'fixed';
    tooltip.style.display = 'block';
    tooltip.style.visibility = 'hidden';
    tooltip.style.left = '0px';
    tooltip.style.top = '0px';

    const tooltipRect = tooltip.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const offsetX = 10;
    const offsetY = 6;

    let left = e.clientX - tooltipRect.width - offsetX;
    if (left < 8) {
        left = Math.min(vw - tooltipRect.width - 8, e.clientX + offsetX);
    }
    left = Math.max(8, left);

    let top = e.clientY + offsetY;
    if (top + tooltipRect.height > vh - 8) {
        top = Math.max(8, e.clientY - tooltipRect.height - offsetY);
    }
    top = Math.max(8, top);

    tooltip.style.left = `${Math.round(left)}px`;
    tooltip.style.top = `${Math.round(top)}px`;
    tooltip.style.visibility = 'visible';
}

function showCellMemoHoverTooltip(e, cell) {
    const memoText = (cell.getAttribute('data-cell-memo') || '').trim();
    showFloatingLeftTooltip(e, memoText, { fontSize: '12px' });
}

function computeMainBossColumnAverageText(thCell, pane) {
    if (!thCell || !pane) return '';
    const wrapper = thCell.closest('.boss-table-wrapper');
    if (!wrapper) return '';

    const headerNumCells = Array.from(wrapper.querySelectorAll('thead th.num-col'));
    const colIdx = headerNumCells.indexOf(thCell);
    if (colIdx < 0) return '';

    const mainRows = Array.from(wrapper.querySelectorAll('tbody tr.main-boss-row')).slice(0, 12);
    let sumSeconds = 0;
    let count = 0;

    mainRows.forEach(row => {
        const numCells = row.querySelectorAll('td.num-col');
        const cell = numCells[colIdx];
        if (!cell) return;
        const inp = cell.querySelector('.time-input');
        const val = inp ? inp.value.trim() : '';
        if (val && val.includes(':')) {
            const parts = val.split(':');
            const min = parseInt(parts[0], 10) || 0;
            const sec = parseInt(parts[1], 10) || 0;
            const totalSec = min * 60 + sec;
            if (totalSec > 0) {
                sumSeconds += totalSec;
                count += 1;
            }
        }
    });

    if (count === 0) return '';
    const avg = Math.round(sumSeconds / count);
    const m = Math.floor(avg / 60);
    const s = avg % 60;
    const mm = m < 10 ? "0" + m : String(m);
    const ss = s < 10 ? "0" + s : String(s);
    return `${mm}:${ss}`;
}

function renderCellMemoIndicator(cell) {
    if (!cell) return;
    const memoText = (cell.getAttribute('data-cell-memo') || '').trim();
    let indicator = cell.querySelector('.cell-memo-triangle');

    if (memoText) {
        if (!indicator) {
            indicator = document.createElement('span');
            indicator.className = 'cell-memo-triangle';
            indicator.setAttribute('aria-hidden', 'true');
            cell.appendChild(indicator);
        }
    } else if (indicator) {
        indicator.remove();
    }
}

function applyCellMemoValue(cell, pane, rawMemo) {
    if (!cell) return;
    const cleaned = String(rawMemo || '').trim();

    if (cleaned) {
        cell.setAttribute('data-cell-memo', cleaned);
    } else {
        cell.removeAttribute('data-cell-memo');
    }

    renderCellMemoIndicator(cell);
    removeCellMemoHoverTooltip();

    if (pane && typeof syncBossTabHtml === 'function') {
        syncBossTabHtml(pane, true);
    }
}

function openNumColMemoPopup(e, cell, pane) {
    removeCellMemoPopup();
    removeCellMemoHoverTooltip();
    removeBossCellPickerPopup();
    removeBossLimitNoticeBox();
    if (typeof removeDynamicContextMenu === 'function') removeDynamicContextMenu();
    if (typeof tabContextMenu !== 'undefined' && tabContextMenu) tabContextMenu.style.display = 'none';
    const partyPopup = document.getElementById('partyPopup');
    if (partyPopup) partyPopup.style.display = 'none';

    activeMemoTargetCell = cell;
    activeMemoTargetPane = pane;

    const popup = document.createElement('div');
    popup.id = 'numColMemoPopup';
    popup.className = 'num-col-memo-popup';

    const currentMemo = cell.getAttribute('data-cell-memo') || '';

    popup.innerHTML = `
        <div class="num-col-memo-header">메모</div>
        <textarea id="numColMemoTextarea" class="num-col-memo-textarea" rows="3" placeholder="메모를 입력하세요 (비우면 삭제)">${escapeHtmlText(currentMemo)}</textarea>
        <div class="num-col-memo-actions">
            <button type="button" id="numColMemoSaveBtn" class="num-col-memo-save">저장</button>
            <button type="button" id="numColMemoClearBtn" class="num-col-memo-clear">삭제</button>
        </div>
    `;

    document.body.appendChild(popup);

    const cellRect = cell.getBoundingClientRect();
    positionFloatingNearElement(popup, cellRect.right, cellRect.top, 6, 0);

    const textarea = document.getElementById('numColMemoTextarea');
    const saveBtn = document.getElementById('numColMemoSaveBtn');
    const clearBtn = document.getElementById('numColMemoClearBtn');

    textarea.focus();
    textarea.setSelectionRange(textarea.value.length, textarea.value.length);

    function saveAndClose() {
        applyCellMemoValue(activeMemoTargetCell, activeMemoTargetPane, textarea.value);
        removeCellMemoPopup();
    }

    saveBtn.addEventListener('click', saveAndClose);
    clearBtn.addEventListener('click', function() {
        applyCellMemoValue(activeMemoTargetCell, activeMemoTargetPane, '');
        removeCellMemoPopup();
    });

    textarea.addEventListener('keydown', function(ev) {
        if (ev.key === 'Enter' && !ev.shiftKey) {
            ev.preventDefault();
            saveAndClose();
        } else if (ev.key === 'Escape' || ev.key === 'Delete') {
            ev.preventDefault();
            applyCellMemoValue(activeMemoTargetCell, activeMemoTargetPane, '');
            removeCellMemoPopup();
        }
    });
}

function initNumColMemoSystem() {
    if (document.body.dataset.numColMemoBound === 'true') return;
    document.body.dataset.numColMemoBound = 'true';

    document.addEventListener('contextmenu', function(e) {
        const numCell = e.target.closest('td.num-col');
        if (!numCell || !numCell.closest('.tab-pane')) return;

        e.preventDefault();
        e.stopPropagation();
        const pane = numCell.closest('.tab-pane');
        openNumColMemoPopup(e, numCell, pane);
    }, true);

    document.addEventListener('mousemove', function(e) {
        const headerNumCell = e.target.closest('.boss-table-wrapper thead th.num-col');
        if (headerNumCell && headerNumCell.closest('.tab-pane')) {
            const pane = headerNumCell.closest('.tab-pane');
            const avgText = computeMainBossColumnAverageText(headerNumCell, pane);
            if (avgText) {
                showFloatingLeftTooltip(e, avgText, { fontSize: '18px' });
            } else {
                removeCellMemoHoverTooltip();
            }
            return;
        }

        const numCell = e.target.closest('td.num-col');
        if (!numCell || !numCell.closest('.tab-pane')) {
            removeCellMemoHoverTooltip();
            return;
        }

        const memoText = (numCell.getAttribute('data-cell-memo') || '').trim();
        if (!memoText) {
            removeCellMemoHoverTooltip();
            return;
        }

        const rect = numCell.getBoundingClientRect();
        const isNearTopRight =
            (e.clientX >= rect.right - 22 && e.clientX <= rect.right + 4) &&
            (e.clientY >= rect.top - 4 && e.clientY <= rect.top + 22);
        const onTriangle = !!e.target.closest('.cell-memo-triangle');

        if (onTriangle || isNearTopRight) {
            showCellMemoHoverTooltip(e, numCell);
        } else {
            removeCellMemoHoverTooltip();
        }
    });

    document.addEventListener('scroll', function() {
        removeCellMemoHoverTooltip();
    }, true);

    document.addEventListener('mousedown', function(e) {
        const limitBox = document.getElementById('bossLimitNoticeBox');
        if (limitBox && !limitBox.contains(e.target)) {
            const openedAt = Number(limitBox.dataset.openedAt || 0);
            if (Date.now() - openedAt > 80) {
                removeBossLimitNoticeBox();
            }
        }
    });

    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(m => {
            m.addedNodes.forEach(node => {
                if (node.nodeType === 1) {
                    if (node.matches && node.matches('td.num-col[data-cell-memo]')) {
                        renderCellMemoIndicator(node);
                    }
                    if (node.querySelectorAll) {
                        node.querySelectorAll('td.num-col[data-cell-memo]').forEach(renderCellMemoIndicator);
                    }
                }
            });
        });
    });

    observer.observe(document.body, { childList: true, subtree: true });
    document.querySelectorAll('td.num-col[data-cell-memo]').forEach(renderCellMemoIndicator);
}