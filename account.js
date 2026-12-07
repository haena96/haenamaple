/* =========================================================
    [가계부 모듈] 1100px 규격 · 액자 6개 + 간격 + 2개 + 상단/하단 칩 스왑 + 상단 통합 3x3 요약 카드 + 1~12월 카드 + 우측 3x31 표 카드
   ========================================================= */
const ACCOUNT_FIRST_GROUP_COUNT = 6;
const ACCOUNT_SECOND_GROUP_COUNT = 2;
const ACCOUNT_TOTAL_FRAMES = ACCOUNT_FIRST_GROUP_COUNT + ACCOUNT_SECOND_GROUP_COUNT;
const ACCOUNT_UNIT_SUFFIX = '억';
const ACCOUNT_HISTORY_LIMIT = 60;
const ACCOUNT_STORAGE_KEY = 'maple_account_module_state_v1';
const ACCOUNT_INITIAL_LABELS_SHIN = [
    '신나공',
    '탐나공',
    '샘나공',
    '재밋공',
    '서든이',
    '???',
    '코디',
    '기타'
];
const ACCOUNT_INITIAL_LABELS = (window.MapleMode && window.MapleMode.isChoung)
    ? (function () {
        // 액자 6개: mode.js 의 CHOUNG_FRAME_CHARACTERS (초웅/뿌엉/쪼웅/미칼/뿌시공/미스터출) + 코디 + 기타
        const names = (window.MapleMode.choungFrameCharacters || []).slice(0, ACCOUNT_FIRST_GROUP_COUNT);
        while (names.length < ACCOUNT_FIRST_GROUP_COUNT) names.push('???');
        return names.concat(['코디', '기타']);
    })()
    : ACCOUNT_INITIAL_LABELS_SHIN;
const ACCOUNT_INITIAL_IMAGES = {
    '신나공': '',
    '탐나공': '',
    '샘나공': '',
    '재밋공': '',
    '서든이': '',
    '???': '',
    '코디': '',
    '기타': ''
};
const ACCOUNT_INITIAL_YEAR = 2026;
const ACCOUNT_CHIP_WIDTH = Math.round(148 * 1.2); // 178px (기존 1.2배)
const ACCOUNT_TOP_ROW_HEIGHT = 48; // 2026 연도 칩 및 ★ 전체 칩 높이
const ACCOUNT_SUMMARY_HEADER_HEIGHT = 30; // 제목탭 높이 축소
const ACCOUNT_SUMMARY_VALUE_HEIGHT = 34; // 2행(값) 높이: 42 → 34 (줄어든 8px 는 Today 와의 간격으로 사용)
const ACCOUNT_SUMMARY_TODAY_HEIGHT = 36; // Today 바 높이 유지
const ACCOUNT_SUMMARY_GAP = 8; // [집계 카드]와 [Today 바] 사이 간격
const ACCOUNT_SUMMARY_TABLE_HEIGHT =
    ACCOUNT_SUMMARY_HEADER_HEIGHT + ACCOUNT_SUMMARY_VALUE_HEIGHT + ACCOUNT_SUMMARY_GAP + ACCOUNT_SUMMARY_TODAY_HEIGHT; // 108px (변동 없음)
const ACCOUNT_MONTH_TAB_HEIGHT = 43;
const ACCOUNT_SIDE_CARD_WIDTH = Math.round(ACCOUNT_CHIP_WIDTH * 2.5 * 0.8); // 356px (기존 445px의 0.8배)
const ACCOUNT_TABLE_ROW_HEIGHT = Math.round(ACCOUNT_MONTH_TAB_HEIGHT * 0.7); // 30px (0.7배 행 높이)
const ACCOUNT_MAX_TABLE_ROWS = 31;

/* =========================================================
    [저장소 어댑터] 나중에 클라우드 어댑터로 교체 가능
    인터페이스: { load(key): object|null, save(key, payload): void }
   ========================================================= */
function createLocalStorageAccountAdapter() {
    return {
        load(key) {
            try {
                if (typeof window === 'undefined' || !window.localStorage) return null;
                const raw = window.localStorage.getItem(key);
                if (!raw) return null;
                const parsed = JSON.parse(raw);
                return parsed && typeof parsed === 'object' ? parsed : null;
            } catch (err) {
                return null;
            }
        },
        save(key, payload) {
            try {
                if (typeof window === 'undefined' || !window.localStorage) return;
                window.localStorage.setItem(key, JSON.stringify(payload));
            } catch (err) {
                // 용량 초과 또는 프라이빗 모드 등 저장 실패 무시
            }
        }
    };
}

if (!window.accountStorageAdapter) {
    window.accountStorageAdapter = createLocalStorageAccountAdapter();
}

function getAccountStorageAdapter() {
    return window.accountStorageAdapter || createLocalStorageAccountAdapter();
}

function buildDefaultFrames() {
    return ACCOUNT_INITIAL_LABELS.map((label) => ({
        label,
        imageUrl: ACCOUNT_INITIAL_IMAGES[label] || ''
    }));
}

function normalizeAccountState(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};

    let frames = buildDefaultFrames();
    if (Array.isArray(src.frames) && src.frames.length > 0) {
        const mapped = src.frames.slice(0, ACCOUNT_TOTAL_FRAMES).map((f, idx) => {
            const fallbackLabel = ACCOUNT_INITIAL_LABELS[idx] || `프레임${idx + 1}`;
            let label =
                f && typeof f.label === 'string' && f.label.trim() !== ''
                    ? f.label.trim()
                    : fallbackLabel;
            // 초웅 모드: 예전에 저장된 임시 이름(캐릭터2~5, ???)은 새 캐릭터명으로 교체 (금액/메모 데이터는 그대로)
            if (window.MapleMode && window.MapleMode.isChoung &&
                (/^캐릭터[0-9]+$/.test(label) || (label === '???' && idx < ACCOUNT_FIRST_GROUP_COUNT && fallbackLabel !== '???'))) {
                label = fallbackLabel;
            }
            const imageUrl = f && typeof f.imageUrl === 'string' ? f.imageUrl : '';
            return { label, imageUrl };
        });
        while (mapped.length < ACCOUNT_TOTAL_FRAMES) {
            const idx = mapped.length;
            const fallbackLabel = ACCOUNT_INITIAL_LABELS[idx] || `프레임${idx + 1}`;
            mapped.push({
                label: fallbackLabel,
                imageUrl: ACCOUNT_INITIAL_IMAGES[fallbackLabel] || ''
            });
        }
        frames = mapped;
    }

    const activeIndex = Math.max(
        0,
        Math.min(ACCOUNT_TOTAL_FRAMES - 1, Number(src.activeIndex) || 0)
    );
    const activeMonth = Math.max(1, Math.min(12, Number(src.activeMonth) || 1));
    const year = Number(src.year) || ACCOUNT_INITIAL_YEAR;

    const entriesByKey = {};
    if (src.entriesByKey && typeof src.entriesByKey === 'object') {
        Object.entries(src.entriesByKey).forEach(([k, rows]) => {
            if (!Array.isArray(rows)) return;
            entriesByKey[k] = Array.from({ length: ACCOUNT_MAX_TABLE_ROWS }, (_, idx) => {
                const r = rows[idx] || {};
                return {
                    col2: typeof r.col2 === 'string' ? r.col2 : r.col2 != null ? String(r.col2) : '',
                    col3: typeof r.col3 === 'string' ? r.col3 : r.col3 != null ? String(r.col3) : ''
                };
            });
        });
    }

    const memosByKey = {};
    if (src.memosByKey && typeof src.memosByKey === 'object') {
        Object.entries(src.memosByKey).forEach(([k, rows]) => {
            if (!Array.isArray(rows)) return;
            memosByKey[k] = Array.from({ length: ACCOUNT_MAX_TABLE_ROWS }, (_, idx) => {
                const m = rows[idx] || {};
                return {
                    col2: typeof m.col2 === 'string' ? m.col2 : m.col2 != null ? String(m.col2) : '',
                    col3: typeof m.col3 === 'string' ? m.col3 : m.col3 != null ? String(m.col3) : ''
                };
            });
        });
    }

    return {
        year,
        frames,
        activeIndex,
        activeMonth,
        entriesByKey,
        memosByKey
    };
}

function serializeAccountState() {
    return normalizeAccountState(accountState);
}

function persistAccountState() {
    const adapter = getAccountStorageAdapter();
    if (adapter && typeof adapter.save === 'function') {
        adapter.save(ACCOUNT_STORAGE_KEY, serializeAccountState());
    }
}

function loadAccountStateFromStorage() {
    const adapter = getAccountStorageAdapter();
    if (!adapter || typeof adapter.load !== 'function') {
        return normalizeAccountState(null);
    }
    const loaded = adapter.load(ACCOUNT_STORAGE_KEY);
    return normalizeAccountState(loaded);
}

let accountState = loadAccountStateFromStorage();

// 초웅 모드: mode.js 의 CHOUNG_FRAME_CHARACTERS 가 바뀌면 액자 이름(1~6번)만 새 목록으로 교체 (금액/메모 데이터는 유지)
(function syncChoungFrameLabels() {
    const M = window.MapleMode;
    if (!M || !M.isChoung) return;
    try {
        const SIG_KEY = 'choungFrameSeedSignature_v1';
        const sig = JSON.stringify(M.choungFrameCharacters || []);
        if (window.localStorage.getItem(SIG_KEY) === sig) return;
        for (let i = 0; i < ACCOUNT_FIRST_GROUP_COUNT; i += 1) {
            if (accountState.frames[i]) accountState.frames[i].label = ACCOUNT_INITIAL_LABELS[i];
        }
        window.localStorage.setItem(SIG_KEY, sig);
        persistAccountState();
    } catch (err) {
        console.warn('[AccountSeed] 초웅 액자 이름 동기화 실패:', err);
    }
})();

let accountUndoStack = [];
let accountContextTargetIdx = null;
let accountEditTargetIdx = null;
let activeAccountMemoTarget = null; // { scopeKey, rowIndex, field, cellEl }

function cloneAccountSnapshot() {
    return {
        year: accountState.year,
        frames: accountState.frames.map((f) => ({ ...f })),
        activeIndex: accountState.activeIndex,
        activeMonth: accountState.activeMonth,
        entriesByKey: Object.fromEntries(
            Object.entries(accountState.entriesByKey).map(([k, rows]) => [
                k,
                Array.isArray(rows) ? rows.map((r) => ({ ...(r || { col2: '', col3: '' }) })) : []
            ])
        ),
        memosByKey: Object.fromEntries(
            Object.entries(accountState.memosByKey || {}).map(([k, rows]) => [
                k,
                Array.isArray(rows) ? rows.map((m) => ({ ...(m || { col2: '', col3: '' }) })) : []
            ])
        )
    };
}

function pushAccountUndoSnapshot() {
    accountUndoStack.push(cloneAccountSnapshot());
    if (accountUndoStack.length > ACCOUNT_HISTORY_LIMIT) {
        accountUndoStack.shift();
    }
}

function isTargetInsideAccountModule(target) {
    if (!target || typeof target.closest !== 'function') return false;
    return Boolean(
        target.closest(
            '#accountContainer, #accountContextMenu, #accountEditModal, #accountDayMemoPopup'
        )
    );
}

function undoAccountChange() {
    if (!accountUndoStack.length) return false;
    const prev = accountUndoStack.pop();
    if (!prev) return false;

    accountState.year = prev.year;
    accountState.frames = prev.frames;
    accountState.activeIndex = prev.activeIndex;
    accountState.activeMonth = prev.activeMonth;
    accountState.entriesByKey = prev.entriesByKey;
    accountState.memosByKey = prev.memosByKey || {};

    persistAccountState();
    renderAccountFrames();
    return true;
}

function getAccountScopeKeyForFrame(
    frameIndex = accountState.activeIndex,
    month = accountState.activeMonth,
    year = accountState.year
) {
    const safeIdx = Math.max(0, Math.min(ACCOUNT_TOTAL_FRAMES - 1, Number(frameIndex) || 0));
    const frame = accountState.frames[safeIdx];
    const frameKey = frame ? frame.label : `frame-${safeIdx}`;
    return `${frameKey}__${year}__${month}`;
}

function getAccountScopeKey(month = accountState.activeMonth, year = accountState.year) {
    return getAccountScopeKeyForFrame(accountState.activeIndex, month, year);
}

function getDaysInMonth(year, month) {
    return new Date(Number(year) || ACCOUNT_INITIAL_YEAR, Number(month) || 1, 0).getDate();
}

function getMonthDayRows(year, month) {
    const days = Math.min(ACCOUNT_MAX_TABLE_ROWS, getDaysInMonth(year, month));
    const rows = [];
    for (let day = 1; day <= days; day += 1) {
        rows.push(`${day}일`);
    }
    return rows;
}

function ensureScopeEntries(scopeKey) {
    if (!accountState.entriesByKey[scopeKey]) {
        accountState.entriesByKey[scopeKey] = Array.from({ length: ACCOUNT_MAX_TABLE_ROWS }, () => ({
            col2: '',
            col3: ''
        }));
    }
    return accountState.entriesByKey[scopeKey];
}

function ensureScopeMemos(scopeKey) {
    if (!accountState.memosByKey) {
        accountState.memosByKey = {};
    }
    if (!accountState.memosByKey[scopeKey]) {
        accountState.memosByKey[scopeKey] = Array.from({ length: ACCOUNT_MAX_TABLE_ROWS }, () => ({
            col2: '',
            col3: ''
        }));
    }
    return accountState.memosByKey[scopeKey];
}

function getAccountCellMemo(scopeKey, rowIndex, field) {
    const memos = accountState.memosByKey?.[scopeKey];
    if (!Array.isArray(memos) || !memos[rowIndex]) return '';
    return String(memos[rowIndex][field] || '');
}

function setAccountCellMemo(scopeKey, rowIndex, field, value) {
    const memos = ensureScopeMemos(scopeKey);
    if (!memos[rowIndex]) {
        memos[rowIndex] = { col2: '', col3: '' };
    }
    memos[rowIndex][field] = String(value || '').trim();
}

// 숫자 및 향후 수식 입력 시 소수점 1자리까지만 허용
function sanitizeOneDecimalInput(rawValue) {
    let val = String(rawValue ?? '');
    val = val.replace(/[^0-9.,+\-*/()= ]/g, '');
    val = val.replace(/(\.\d)\d+/g, '$1');
    return val;
}

function stripCommas(rawValue) {
    return String(rawValue ?? '').replace(/,/g, '');
}

function parseNumericInputValue(rawValue) {
    const cleaned = stripCommas(sanitizeOneDecimalInput(rawValue)).trim();
    if (!cleaned) return 0;

    if (/^[+-]?\d+(\.\d)?$/.test(cleaned)) {
        const parsed = parseFloat(cleaned);
        return Number.isFinite(parsed) ? Math.abs(parsed) : 0;
    }

    if (/^=?\s*[0-9.+\-*/() ]+$/.test(cleaned)) {
        const expr = cleaned.replace(/^=\s*/, '');
        try {
            const evaluated = Function(`"use strict"; return (${expr});`)();
            if (typeof evaluated === 'number' && Number.isFinite(evaluated)) {
                return Math.abs(evaluated);
            }
        } catch (err) {
            return 0;
        }
    }

    const numMatch = cleaned.match(/\d+(?:\.\d)?/);
    if (numMatch) {
        const parsed = parseFloat(numMatch[0]);
        return Number.isFinite(parsed) ? parsed : 0;
    }
    return 0;
}

function roundOneDecimal(num) {
    if (typeof num !== 'number' || !Number.isFinite(num)) return 0;
    const rounded = Math.round(num * 10) / 10;
    return Object.is(rounded, -0) ? 0 : rounded;
}

// #,### 천 단위 쉼표 포맷 (소수점 1자리가 있는 경우 소수부 유지)
function formatCommaNumber(num) {
    if (typeof num !== 'number' || !Number.isFinite(num)) return '';
    const rounded = roundOneDecimal(num);
    const isNegative = rounded < 0;
    const absVal = Math.abs(rounded);
    const fixedStr = Number.isInteger(absVal) ? String(absVal) : absVal.toFixed(1);
    const [intPart, decPart] = fixedStr.split('.');
    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const body = decPart !== undefined ? `${formattedInt}.${decPart}` : formattedInt;
    return isNegative ? `-${body}` : body;
}

function formatDisplayCellValue(rawValue, prefix, suffix = ACCOUNT_UNIT_SUFFIX) {
    const cleaned = stripCommas(sanitizeOneDecimalInput(rawValue)).trim();
    if (!cleaned) return '';

    let numericValue = null;
    if (/^[+-]?\d+(\.\d)?$/.test(cleaned)) {
        numericValue = Math.abs(parseFloat(cleaned));
    } else if (/^=?\s*[0-9.+\-*/() ]+$/.test(cleaned)) {
        const expr = cleaned.replace(/^=\s*/, '');
        try {
            const evaluated = Function(`"use strict"; return (${expr});`)();
            if (typeof evaluated === 'number' && Number.isFinite(evaluated)) {
                numericValue = Math.abs(evaluated);
            }
        } catch (err) {
            numericValue = null;
        }
    }

    if (numericValue !== null) {
        return `${prefix}${formatCommaNumber(numericValue)}${suffix}`;
    }

    const stripped = cleaned.replace(/^[+-]+/, '');
    return `${prefix}${stripped}${suffix}`;
}

function getMonthNetTotal(month) {
    const scopeKey = getAccountScopeKey(month);
    const entries = accountState.entriesByKey[scopeKey];
    if (!Array.isArray(entries)) return 0;

    let plusSum = 0;
    let minusSum = 0;

    entries.forEach((row) => {
        if (!row) return;
        plusSum += parseNumericInputValue(row.col2);
        minusSum += parseNumericInputValue(row.col3);
    });

    return roundOneDecimal(plusSum - minusSum);
}

function getYearIncomeAndExpenseTotals(year = accountState.year) {
    let totalPlus = 0;
    let totalMinus = 0;

    for (let month = 1; month <= 12; month += 1) {
        const scopeKey = getAccountScopeKey(month, year);
        const entries = accountState.entriesByKey[scopeKey];
        if (!Array.isArray(entries)) continue;

        entries.forEach((row) => {
            if (!row) return;
            totalPlus += parseNumericInputValue(row.col2);
            totalMinus += parseNumericInputValue(row.col3);
        });
    }

    const roundedPlus = roundOneDecimal(totalPlus);
    const roundedMinus = roundOneDecimal(totalMinus);
    const netTotal = roundOneDecimal(roundedPlus - roundedMinus);

    return {
        netTotal,
        totalPlus: roundedPlus,
        totalMinus: roundedMinus
    };
}

function getAllYearsIncomeAndExpenseTotalsForFrame(frameIndex) {
    const safeIdx = Math.max(0, Math.min(ACCOUNT_TOTAL_FRAMES - 1, Number(frameIndex) || 0));
    const frame = accountState.frames[safeIdx];
    const framePrefix = frame ? `${frame.label}__` : `frame-${safeIdx}__`;

    let totalPlus = 0;
    let totalMinus = 0;

    Object.entries(accountState.entriesByKey || {}).forEach(([scopeKey, rows]) => {
        if (!scopeKey.startsWith(framePrefix) || !Array.isArray(rows)) return;
        rows.forEach((row) => {
            if (!row) return;
            totalPlus += parseNumericInputValue(row.col2);
            totalMinus += parseNumericInputValue(row.col3);
        });
    });

    const roundedPlus = roundOneDecimal(totalPlus);
    const roundedMinus = roundOneDecimal(totalMinus);
    const netTotal = roundOneDecimal(roundedPlus - roundedMinus);

    return {
        netTotal,
        totalPlus: roundedPlus,
        totalMinus: roundedMinus
    };
}

function applySummaryValueCell(cell, textValue, toneClass) {
    if (!cell) return;
    cell.classList.remove('plus', 'minus');
    cell.textContent = textValue || '';
    if (textValue && toneClass) {
        cell.classList.add(toneClass);
    }
}

function refreshTopSummaryTables() {
    const table = document.getElementById('accountTopSummaryGrid');
    if (!table) return;

    const { netTotal, totalPlus, totalMinus } = getYearIncomeAndExpenseTotals(accountState.year);
    const valueRow = table.querySelector('tbody tr.summary-value-row');
    if (!valueRow) return;

    const col1Cell = valueRow.querySelector('td[data-col="1"]');
    const col2Cell = valueRow.querySelector('td[data-col="2"]');
    const col3Cell = valueRow.querySelector('td[data-col="3"]');

    if (netTotal > 0) {
        applySummaryValueCell(
            col1Cell,
            `+${formatCommaNumber(netTotal)}${ACCOUNT_UNIT_SUFFIX}`,
            'plus'
        );
    } else if (netTotal < 0) {
        applySummaryValueCell(
            col1Cell,
            `-${formatCommaNumber(Math.abs(netTotal))}${ACCOUNT_UNIT_SUFFIX}`,
            'minus'
        );
    } else {
        applySummaryValueCell(col1Cell, '', '');
    }

    applySummaryValueCell(
        col2Cell,
        totalPlus > 0 ? `+${formatCommaNumber(totalPlus)}${ACCOUNT_UNIT_SUFFIX}` : '',
        totalPlus > 0 ? 'plus' : ''
    );

    applySummaryValueCell(
        col3Cell,
        totalMinus > 0 ? `-${formatCommaNumber(totalMinus)}${ACCOUNT_UNIT_SUFFIX}` : '',
        totalMinus > 0 ? 'minus' : ''
    );
}

function refreshMonthTabTotals() {
    const monthCard = document.querySelector('#accountBelowArea .account-month-card');
    if (monthCard) {
        const tabs = monthCard.querySelectorAll('.account-month-tab');
        tabs.forEach((tab) => {
            const monthNum = Number(tab.dataset.month);
            const totalEl = tab.querySelector('.account-month-total');
            if (!monthNum || !totalEl) return;

            const net = getMonthNetTotal(monthNum);
            totalEl.classList.remove('plus', 'minus');

            if (net > 0) {
                totalEl.textContent = `+${formatCommaNumber(net)}${ACCOUNT_UNIT_SUFFIX}`;
                totalEl.classList.add('plus');
            } else if (net < 0) {
                totalEl.textContent = `-${formatCommaNumber(Math.abs(net))}${ACCOUNT_UNIT_SUFFIX}`;
                totalEl.classList.add('minus');
            } else {
                totalEl.textContent = '';
            }
        });
    }

    refreshTopSummaryTables();
}

function syncDayTableCellByDate(year, month, day, field, frameIndex = accountState.activeIndex) {
    if (
        Number(accountState.activeIndex) !== Number(frameIndex) ||
        Number(accountState.year) !== Number(year) ||
        Number(accountState.activeMonth) !== Number(month)
    ) {
        return;
    }

    const sideTable = document.querySelector('#accountBelowArea .account-side-table');
    if (!sideTable) return;

    const row = sideTable.querySelectorAll('tbody tr')[day - 1];
    if (!row) return;

    const input = row.querySelector(
        field === 'col2' ? '.account-side-input.plus' : '.account-side-input.minus'
    );
    if (!input) return;

    const scopeKey = getAccountScopeKeyForFrame(frameIndex, month, year);
    const entries = ensureScopeEntries(scopeKey);
    const rawVal = (entries[day - 1] && entries[day - 1][field]) || '';
    const prefix = field === 'col2' ? '+' : '-';
    input.value = rawVal ? formatDisplayCellValue(rawVal, prefix, ACCOUNT_UNIT_SUFFIX) : '';
}

function addEokAmountToDay(frameIndex, year, month, day, field, addedEokValue) {
    const roundedAdd = roundOneDecimal(Number(addedEokValue) || 0);
    if (roundedAdd <= 0) return false;

    const maxDay = Math.min(ACCOUNT_MAX_TABLE_ROWS, getDaysInMonth(year, month));
    const targetDay = Math.max(1, Math.min(maxDay, Number(day) || 1));

    pushAccountUndoSnapshot();

    const scopeKey = getAccountScopeKeyForFrame(frameIndex, month, year);
    const entries = ensureScopeEntries(scopeKey);
    const currentRow = entries[targetDay - 1] || { col2: '', col3: '' };

    const existingNum = parseNumericInputValue(currentRow[field]);
    const nextNum = roundOneDecimal(existingNum + roundedAdd);
    currentRow[field] = nextNum > 0 ? stripCommas(formatCommaNumber(nextNum)) : '';
    entries[targetDay - 1] = currentRow;

    persistAccountState();
    syncDayTableCellByDate(year, month, targetDay, field, frameIndex);
    if (Number(accountState.activeIndex) === Number(frameIndex)) {
        refreshMonthTabTotals();
    }
    return true;
}

function applyTodayQuickInput(field, rawInputValue) {
    const cleaned = stripCommas(sanitizeOneDecimalInput(rawInputValue)).trim();
    if (!cleaned) return false;

    const addedValue = parseNumericInputValue(cleaned);
    if (addedValue <= 0) return false;

    const now = new Date();
    return addEokAmountToDay(
        accountState.activeIndex,
        now.getFullYear(),
        now.getMonth() + 1,
        now.getDate(),
        field,
        addedValue
    );
}

// 보스 카드의 '주간추가' / '월간포함' 버튼과 연동되는 수신 핸들러 (금액은 원 단위 기준)
window.addBossIncomeToAccountDay = function addBossIncomeToAccountDay({
    frameIndex,
    day,
    amount
}) {
    const wonAmount = Number(amount) || 0;
    if (wonAmount <= 0) return false;

    const eokAmount = roundOneDecimal(wonAmount / 1e8);
    if (eokAmount <= 0) return false;

    const now = new Date();
    const targetDay =
        typeof day === 'number' && Number.isInteger(day) && day >= 1 && day <= 31
            ? day
            : now.getDate();

    return addEokAmountToDay(
        frameIndex,
        now.getFullYear(),
        now.getMonth() + 1,
        targetDay,
        'col2',
        eokAmount
    );
};

/* =========================================================
    [★ 전체 칩 호버 요약 카드 - 흰 카드 내부 집계표, 모든 연도 합산]
   ========================================================= */
function removeAccountAllHoverCard() {
    const existing = document.getElementById('accountAllHoverCard');
    if (existing) existing.remove();
}

function formatAllSummaryCell(value, mode) {
    if (mode === 'net') {
        if (value > 0) {
            return { text: `+${formatCommaNumber(value)}${ACCOUNT_UNIT_SUFFIX}`, tone: 'plus' };
        }
        if (value < 0) {
            return {
                text: `-${formatCommaNumber(Math.abs(value))}${ACCOUNT_UNIT_SUFFIX}`,
                tone: 'minus'
            };
        }
        return { text: '', tone: '' };
    }
    if (mode === 'plus') {
        return value > 0
            ? { text: `+${formatCommaNumber(value)}${ACCOUNT_UNIT_SUFFIX}`, tone: 'plus' }
            : { text: '', tone: '' };
    }
    if (mode === 'minus') {
        return value > 0
            ? { text: `-${formatCommaNumber(value)}${ACCOUNT_UNIT_SUFFIX}`, tone: 'minus' }
            : { text: '', tone: '' };
    }
    return { text: '', tone: '' };
}

function showAccountAllHoverCard(anchorEl) {
    if (!anchorEl) return;
    removeAccountAllHoverCard();

    const card = document.createElement('div');
    card.id = 'accountAllHoverCard';
    card.className = 'account-all-hover-card';

    const table = document.createElement('table');
    table.className = 'account-all-hover-table';

    const thead = document.createElement('thead');
    const headTr = document.createElement('tr');
    ['', '집계', '총 획득', '총 소모'].forEach((title, idx) => {
        const th = document.createElement('th');
        if (idx === 0) th.className = 'col-name';
        else if (idx === 1) th.className = 'col-net';
        else if (idx === 2) th.className = 'col-plus';
        else if (idx === 3) th.className = 'col-minus';
        th.textContent = title;
        headTr.appendChild(th);
    });
    thead.appendChild(headTr);

    const tbody = document.createElement('tbody');
    const visibleFrames = accountState.frames.slice(0, ACCOUNT_TOTAL_FRAMES);

    visibleFrames.forEach((frame, idx) => {
        if (idx === ACCOUNT_FIRST_GROUP_COUNT) {
            const spacerTr = document.createElement('tr');
            spacerTr.className = 'account-all-hover-spacer-row';
            const spacerTd = document.createElement('td');
            spacerTd.colSpan = 4;
            spacerTr.appendChild(spacerTd);
            tbody.appendChild(spacerTr);
        }

        const tr = document.createElement('tr');
        if (idx === ACCOUNT_FIRST_GROUP_COUNT - 1) {
            tr.classList.add('group-split-row');
        }

        const { netTotal, totalPlus, totalMinus } = getAllYearsIncomeAndExpenseTotalsForFrame(idx);

        const tdName = document.createElement('td');
        tdName.className = 'col-name';
        tdName.textContent = frame.label || '';

        const netFmt = formatAllSummaryCell(netTotal, 'net');
        const plusFmt = formatAllSummaryCell(totalPlus, 'plus');
        const minusFmt = formatAllSummaryCell(totalMinus, 'minus');

        const tdNet = document.createElement('td');
        tdNet.className = 'col-net';
        tdNet.textContent = netFmt.text;
        if (netFmt.tone) tdNet.classList.add(netFmt.tone);

        const tdPlus = document.createElement('td');
        tdPlus.className = 'col-plus';
        tdPlus.textContent = plusFmt.text;
        if (plusFmt.tone) tdPlus.classList.add(plusFmt.tone);

        const tdMinus = document.createElement('td');
        tdMinus.className = 'col-minus';
        tdMinus.textContent = minusFmt.text;
        if (minusFmt.tone) tdMinus.classList.add(minusFmt.tone);

        tr.append(tdName, tdNet, tdPlus, tdMinus);
        tbody.appendChild(tr);
    });

    table.append(thead, tbody);
    card.appendChild(table);
    document.body.appendChild(card);

    card.style.position = 'fixed';
    card.style.display = 'block';
    card.style.visibility = 'hidden';
    card.style.left = '0px';
    card.style.top = '0px';

    const anchorRect = anchorEl.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 10;

    let left = anchorRect.right + gap;
    if (left + cardRect.width > vw - 10) {
        left = Math.max(10, anchorRect.left - cardRect.width - gap);
    }

    let top = anchorRect.top;
    if (top + cardRect.height > vh - 10) {
        top = Math.max(10, vh - cardRect.height - 10);
    }

    card.style.left = `${Math.round(left)}px`;
    card.style.top = `${Math.round(top)}px`;
    card.style.visibility = 'visible';
}

/* =========================================================
    [1~31일 수익/소모 셀 메모 기능]
   ========================================================= */
function removeAccountDayMemoHoverTooltip() {
    const existing = document.getElementById('accountDayMemoHoverTooltip');
    if (existing) existing.remove();
}

function cancelAccountDayMemoPopup() {
    const popup = document.getElementById('accountDayMemoPopup');
    if (popup) {
        popup.remove();
    }
    activeAccountMemoTarget = null;
}

function renderAccountDayCellMemoIndicator(cell) {
    if (!cell) return;
    const scopeKey = cell.dataset.scopeKey || '';
    const rowIndex = Number(cell.dataset.rowIndex);
    const field = cell.dataset.field;
    const memoText =
        scopeKey && Number.isInteger(rowIndex) && field
            ? getAccountCellMemo(scopeKey, rowIndex, field)
            : '';

    let indicator = cell.querySelector('.account-cell-memo-triangle');
    if (memoText) {
        if (!indicator) {
            indicator = document.createElement('span');
            indicator.className = 'account-cell-memo-triangle';
            indicator.setAttribute('aria-hidden', 'true');
            cell.appendChild(indicator);
        }
    } else if (indicator) {
        indicator.remove();
    }
}

function showAccountDayMemoHoverTooltip(e, cell) {
    const scopeKey = cell.dataset.scopeKey || '';
    const rowIndex = Number(cell.dataset.rowIndex);
    const field = cell.dataset.field;
    const memoText =
        scopeKey && Number.isInteger(rowIndex) && field
            ? getAccountCellMemo(scopeKey, rowIndex, field)
            : '';
    if (!memoText) return;

    removeAccountDayMemoHoverTooltip();

    const tooltip = document.createElement('div');
    tooltip.id = 'accountDayMemoHoverTooltip';
    tooltip.className = 'account-day-memo-tooltip';
    tooltip.textContent = memoText;

    document.body.appendChild(tooltip);

    tooltip.style.position = 'fixed';
    tooltip.style.display = 'block';
    tooltip.style.visibility = 'hidden';
    tooltip.style.left = '0px';
    tooltip.style.top = '0px';

    const rect = tooltip.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const offsetX = 10;
    const offsetY = 6;

    let left = e.clientX - rect.width - offsetX;
    if (left < 8) {
        left = Math.min(vw - rect.width - 8, e.clientX + offsetX);
    }
    left = Math.max(8, left);

    let top = e.clientY + offsetY;
    if (top + rect.height > vh - 8) {
        top = Math.max(8, e.clientY - rect.height - offsetY);
    }
    top = Math.max(8, top);

    tooltip.style.left = `${Math.round(left)}px`;
    tooltip.style.top = `${Math.round(top)}px`;
    tooltip.style.visibility = 'visible';
}

function positionAccountDayMemoPopup(popup, cell) {
    popup.style.position = 'fixed';
    popup.style.display = 'block';
    popup.style.visibility = 'hidden';
    popup.style.left = '0px';
    popup.style.top = '0px';

    const cellRect = cell.getBoundingClientRect();
    const popupRect = popup.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const gap = 6;

    let left = cellRect.right + gap;
    if (left + popupRect.width > vw - 8) {
        left = Math.max(8, cellRect.left - popupRect.width - gap);
    }

    let top = cellRect.top;
    if (top + popupRect.height > vh - 8) {
        top = Math.max(8, vh - popupRect.height - 8);
    }

    popup.style.left = `${Math.round(left)}px`;
    popup.style.top = `${Math.round(top)}px`;
    popup.style.visibility = 'visible';
}

function commitAccountDayMemoValue(rawValue) {
    if (!activeAccountMemoTarget) return;
    const { scopeKey, rowIndex, field, cellEl } = activeAccountMemoTarget;
    const nextVal = String(rawValue || '').trim();
    const prevVal = getAccountCellMemo(scopeKey, rowIndex, field);

    if (nextVal !== prevVal) {
        pushAccountUndoSnapshot();
        setAccountCellMemo(scopeKey, rowIndex, field, nextVal);
        persistAccountState();
        if (cellEl && cellEl.isConnected) {
            renderAccountDayCellMemoIndicator(cellEl);
        }
    }

    removeAccountDayMemoHoverTooltip();
    cancelAccountDayMemoPopup();
}

function openAccountDayMemoPopup(cell) {
    if (!cell) return;
    const scopeKey = cell.dataset.scopeKey || getAccountScopeKey();
    const rowIndex = Number(cell.dataset.rowIndex);
    const field = cell.dataset.field;
    if (!scopeKey || !Number.isInteger(rowIndex) || !field) return;

    cancelAccountDayMemoPopup();
    removeAccountDayMemoHoverTooltip();
    removeAccountAllHoverCard();
    hideAccountContextMenu();
    closeAccountEditModal();

    activeAccountMemoTarget = { scopeKey, rowIndex, field, cellEl: cell };

    const popup = document.createElement('div');
    popup.id = 'accountDayMemoPopup';
    popup.className = 'account-day-memo-popup';

    const currentMemo = getAccountCellMemo(scopeKey, rowIndex, field);

    popup.innerHTML = `
        <div class="account-day-memo-header">메모</div>
        <textarea id="accountDayMemoTextarea" class="account-day-memo-textarea" rows="3" placeholder="메모를 입력하세요. (비우면 삭제)">${currentMemo
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')}</textarea>
        <div class="account-day-memo-actions">
            <button type="button" id="accountDayMemoSaveBtn" class="account-day-memo-save">저장</button>
            <button type="button" id="accountDayMemoClearBtn" class="account-day-memo-clear">삭제</button>
        </div>
    `;

    document.body.appendChild(popup);
    positionAccountDayMemoPopup(popup, cell);

    const textarea = document.getElementById('accountDayMemoTextarea');
    const saveBtn = document.getElementById('accountDayMemoSaveBtn');
    const clearBtn = document.getElementById('accountDayMemoClearBtn');

    saveBtn?.addEventListener('click', () => {
        commitAccountDayMemoValue(textarea ? textarea.value : '');
    });

    clearBtn?.addEventListener('click', () => {
        commitAccountDayMemoValue('');
    });

    textarea?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            commitAccountDayMemoValue(textarea.value);
        } else if (e.key === 'Escape') {
            e.preventDefault();
            cancelAccountDayMemoPopup();
        }
    });

    requestAnimationFrame(() => {
        if (!textarea || !textarea.isConnected) return;
        textarea.focus();
        textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    });
}

function bindAccountDayMemoEvents() {
    if (document.body.dataset.accountDayMemoBound === 'true') return;
    document.body.dataset.accountDayMemoBound = 'true';

    document.addEventListener(
        'contextmenu',
        (e) => {
            const targetCell = e.target.closest(
                '#accountBelowArea .account-side-cell.col-plus, #accountBelowArea .account-side-cell.col-minus'
            );
            if (!targetCell) return;

            e.preventDefault();
            e.stopPropagation();
            openAccountDayMemoPopup(targetCell);
        },
        true
    );

    document.addEventListener('mousemove', (e) => {
        const targetCell = e.target.closest(
            '#accountBelowArea .account-side-cell.col-plus, #accountBelowArea .account-side-cell.col-minus'
        );
        if (!targetCell) {
            removeAccountDayMemoHoverTooltip();
            return;
        }

        const scopeKey = targetCell.dataset.scopeKey || '';
        const rowIndex = Number(targetCell.dataset.rowIndex);
        const field = targetCell.dataset.field;
        const memoText =
            scopeKey && Number.isInteger(rowIndex) && field
                ? getAccountCellMemo(scopeKey, rowIndex, field)
                : '';

        if (!memoText) {
            removeAccountDayMemoHoverTooltip();
            return;
        }

        const rect = targetCell.getBoundingClientRect();
        const isNearTopRight =
            e.clientX >= rect.right - 22 &&
            e.clientX <= rect.right + 4 &&
            e.clientY >= rect.top - 4 &&
            e.clientY <= rect.top + 22;
        const onTriangle = Boolean(e.target.closest('.account-cell-memo-triangle'));

        if (onTriangle || isNearTopRight) {
            showAccountDayMemoHoverTooltip(e, targetCell);
        } else {
            removeAccountDayMemoHoverTooltip();
        }
    });

    document.addEventListener(
        'scroll',
        () => {
            removeAccountDayMemoHoverTooltip();
            removeAccountAllHoverCard();
        },
        true
    );

    // 메모 팝업 외 다른 화면 클릭 시 캔슬 처리하며 닫기
    document.addEventListener(
        'mousedown',
        (e) => {
            const popup = document.getElementById('accountDayMemoPopup');
            if (!popup) return;
            if (popup.contains(e.target)) return;
            cancelAccountDayMemoPopup();
        },
        true
    );
}

function injectAccountModuleStyles() {
    if (document.getElementById('accountModuleStyles')) return;

    const styleEl = document.createElement('style');
    styleEl.id = 'accountModuleStyles';
    styleEl.textContent = `
        .account-container {
            width: 1100px;
            max-width: 1100px;
        }

        .account-frame-list {
            display: flex;
            gap: 15px;
            margin-bottom: 42px;
            flex-wrap: wrap;
            padding-bottom: 5px;
            align-items: flex-start;
        }

        .account-frame-item {
            width: 90px;
            background-color: #f7df99;
            border: 3px solid transparent;
            text-align: center;
            cursor: pointer;
            border-radius: 4px;
            overflow: hidden;
            box-sizing: border-box;
            position: relative;
        }

        .account-frame-item.group-gap-start {
            margin-left: 72px;
        }

        .account-frame-item.active {
            border: 3px double #97a872;
        }

        .account-frame-image {
            width: 100%;
            height: 72px;
            background-color: #f7df99;
        }

        .account-frame-image img {
            width: 100%;
            height: 100%;
            object-fit: contain;
        }

        .account-frame-label {
            padding: 6px 0;
            font-size: 13px;
            font-weight: bold;
            color: #333333;
            background-color: #f7df99;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .account-below-area {
            width: 1100px;
            max-width: 1100px;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 16px;
            margin-bottom: 18px;
        }

        /* 상단 통합 행: 좌측(상단/하단 칩 세로 스택) + 우측(3열 3행 통합 표 카드) */
        .account-top-header-row {
            display: flex;
            flex-direction: row;
            align-items: center;
            gap: 16px;
        }

        .account-left-chips-stack {
            width: ${ACCOUNT_CHIP_WIDTH}px;
            flex: 0 0 ${ACCOUNT_CHIP_WIDTH}px;
            height: ${ACCOUNT_SUMMARY_TABLE_HEIGHT}px;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        }

        /* 아래쪽 칩 자리: 연도 전환 디자인/기능 */
        .account-year-switcher {
            width: ${ACCOUNT_CHIP_WIDTH}px;
            height: ${ACCOUNT_TOP_ROW_HEIGHT}px;
            padding: 0 12px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            background: linear-gradient(180deg, #a2b47c 0%, #8e9f69 100%);
            border: 1.5px solid #7d8f58;
            border-radius: 999px;
            box-shadow:
                inset 0 1.5px 0 rgba(255, 253, 232, 0.52),
                inset 0 -1.5px 2px rgba(68, 82, 38, 0.22),
                0 4px 10px rgba(92, 104, 62, 0.22);
            user-select: none;
            box-sizing: border-box;
        }

        .account-year-btn {
            width: 28px;
            height: 28px;
            border: none;
            border-radius: 50%;
            background-color: transparent;
            color: #ffe066;
            font-size: 24px;
            font-weight: 700;
            line-height: 1;
            padding: 0 0 3px 0;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            transform: translateY(-1.5px);
            transition: transform 0.15s ease, background-color 0.15s ease, color 0.15s ease;
        }

        .account-year-btn:hover {
            color: #fff3b0;
        }

        .account-year-btn.prev:hover {
            transform: translate(-2px, -1.5px);
        }

        .account-year-btn.next:hover {
            transform: translate(2px, -1.5px);
        }

        .account-year-btn:active {
            transform: translateY(-1.5px) scale(0.92);
        }

        .account-year-label {
            flex: 1;
            text-align: center;
            font-size: 21px;
            font-weight: 800;
            letter-spacing: 0.6px;
            color: #fff4b8;
            text-shadow: 0 1px 2px rgba(48, 59, 26, 0.35);
            line-height: 1;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            transform: translateY(-1px);
        }

        /* 위쪽 칩 자리: ⭐ 전체 디자인/기능 */
        .account-all-chip {
            width: ${ACCOUNT_CHIP_WIDTH}px;
            height: ${ACCOUNT_TOP_ROW_HEIGHT}px;
            padding: 0 18px 0 16px;
            display: flex;
            align-items: center;
            justify-content: flex-start;
            gap: 12px;
            background-color: rgba(255, 251, 235, 0.78);
            border: none;
            border-radius: 999px;
            box-shadow: 0 2px 6px rgba(176, 134, 26, 0.12);
            cursor: pointer;
            user-select: none;
            box-sizing: border-box;
            transition:
                background 0.18s ease,
                box-shadow 0.18s ease;
        }

        .account-all-chip:hover {
            background: linear-gradient(180deg, #ffe885 0%, #f5cb49 100%);
            box-shadow:
                inset 0 1.5px 0 rgba(255, 254, 235, 0.68),
                inset 0 -1.5px 2px rgba(158, 115, 14, 0.24),
                0 4px 10px rgba(176, 134, 26, 0.26);
        }

        .account-all-icon {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 22px;
            line-height: 1;
            transform: translateY(-2.5px);
            transition: transform 0.18s ease;
        }

        .account-all-chip:hover .account-all-icon {
            transform: translateY(-2.5px) scale(1.06);
        }

        .account-all-text {
            display: inline-flex;
            align-items: center;
            color: #2f3a1c;
            font-size: 16px;
            font-weight: 700;
            letter-spacing: 0.2px;
            line-height: 1;
            transition: color 0.18s ease, text-shadow 0.18s ease;
        }

        .account-all-chip:hover .account-all-text {
            color: #3a2e09;
            text-shadow: 0 1px 0 rgba(255, 253, 230, 0.55);
        }

        /* ★ 전체 칩 호버 카드: 행 높이 1.1배(33px), 상단6/하단2 간격 3배(48px), 집계:획득:소모 = 40:30:30 비율 */
        .account-all-hover-card {
            width: 472px;
            padding: 12px;
            background-color: #ffffff;
            border: 1px solid #e3d5b4;
            border-radius: 16px;
            box-shadow: 0 8px 24px rgba(130, 108, 45, 0.14);
            pointer-events: none;
            z-index: 9999;
            box-sizing: border-box;
        }

        .account-all-hover-table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
            background-color: #ffffff;
        }

        .account-all-hover-table thead tr {
            height: 33px;
            border-bottom: 1px solid #e3d5b4;
        }

        .account-all-hover-table thead th {
            background: linear-gradient(180deg, #fff8dc 0%, #f9ecc0 100%);
        }

        .account-all-hover-table thead th:first-child {
            border-top-left-radius: 10px;
        }

        .account-all-hover-table thead th:last-child {
            border-top-right-radius: 10px;
        }

        .account-all-hover-table th {
            height: 33px;
            font-size: 13px;
            font-weight: 800;
            color: #5c4d24;
            text-align: center;
            vertical-align: middle;
            padding: 0 8px;
            letter-spacing: 0.2px;
            box-sizing: border-box;
        }

        .account-all-hover-table tbody tr {
            height: 33px;
            background-color: #ffffff;
            border-bottom: 1px solid #ece4c8;
        }

        .account-all-hover-table tbody tr.group-split-row {
            border-bottom: none;
        }

        .account-all-hover-table tbody tr.account-all-hover-spacer-row {
            height: 48px;
            border-bottom: none;
            background-color: transparent;
        }

        .account-all-hover-table tbody tr.account-all-hover-spacer-row td {
            height: 48px;
            padding: 0;
        }

        .account-all-hover-table tbody tr:last-child {
            border-bottom: none;
        }

        .account-all-hover-table td {
            height: 33px;
            font-size: 13px;
            font-weight: 700;
            text-align: center;
            vertical-align: middle;
            padding: 0 8px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            box-sizing: border-box;
        }

        .account-all-hover-table th.col-name,
        .account-all-hover-table td.col-name {
            width: 20%;
            color: #2f3a1c;
            font-weight: 800;
        }

        /* 나머지 80% 영역을 40 : 30 : 30 비율(32% : 24% : 24%)로 배분 */
        .account-all-hover-table th.col-net,
        .account-all-hover-table td.col-net {
            width: 32%;
        }

        .account-all-hover-table th.col-plus,
        .account-all-hover-table td.col-plus,
        .account-all-hover-table th.col-minus,
        .account-all-hover-table td.col-minus {
            width: 24%;
        }

        .account-all-hover-table td.plus {
            color: #ea4335;
        }

        .account-all-hover-table td.minus {
            color: #4285f4;
        }

        /* 상단 우측 요약 영역: [집계 / 총 획득 / 총 소모 카드] 와 [Today 바] 를 떨어뜨려 배치 (전체 높이 108px 유지) */
        .account-summary-grid-card {
            width: ${ACCOUNT_SIDE_CARD_WIDTH}px;
            flex: 0 0 ${ACCOUNT_SIDE_CARD_WIDTH}px;
            height: ${ACCOUNT_SUMMARY_TABLE_HEIGHT}px;
            display: flex;
            flex-direction: column;
            gap: ${ACCOUNT_SUMMARY_GAP}px;
            background: transparent;
            box-sizing: border-box;
        }

        .account-summary-main-card {
            flex: 0 0 ${ACCOUNT_SUMMARY_HEADER_HEIGHT + ACCOUNT_SUMMARY_VALUE_HEIGHT}px;
            height: ${ACCOUNT_SUMMARY_HEADER_HEIGHT + ACCOUNT_SUMMARY_VALUE_HEIGHT}px;
            background-color: #ffffff;
            border-radius: 16px;
            box-shadow: 0 4px 14px rgba(130, 108, 45, 0.08);
            overflow: hidden;
            box-sizing: border-box;
        }

        .account-summary-grid-table {
            width: 100%;
            height: 100%;
            border-collapse: collapse;
            table-layout: fixed;
        }

        .account-summary-grid-table tr.summary-header-row {
            height: ${ACCOUNT_SUMMARY_HEADER_HEIGHT}px;
            background-color: #fffaea;
        }

        .account-summary-grid-table tr.summary-value-row {
            height: ${ACCOUNT_SUMMARY_VALUE_HEIGHT}px;
            background-color: #ffffff;
        }

        .account-summary-grid-table th,
        .account-summary-grid-table td {
            width: 33.3333%;
            padding: 0 8px;
            text-align: center;
            vertical-align: middle;
            position: relative;
            box-sizing: border-box;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .account-summary-grid-table tr.summary-header-row th {
            height: ${ACCOUNT_SUMMARY_HEADER_HEIGHT}px;
            font-size: 13px;
            font-weight: 800;
            color: #8a7648;
            letter-spacing: 0.4px;
            user-select: none;
            box-shadow: inset 0 -1px 0 #f3e8c4;
        }

        .account-summary-grid-table tr.summary-value-row td {
            height: ${ACCOUNT_SUMMARY_VALUE_HEIGHT}px;
            font-size: 15px;
            font-weight: 800;
            color: #2f3a1c;
        }

        .account-summary-grid-table tr.summary-value-row td.plus {
            color: #ea4335;
        }

        .account-summary-grid-table tr.summary-value-row td.minus {
            color: #4285f4;
        }

        /* 세로 구분선: 1행(제목) 아래쪽 끝 ~ 2행(값) 위쪽 끝을 이어서 하나의 선으로 표시.
           바깥쪽(위 / 아래)에만 여백을 둔다. */
        .account-summary-grid-table th:not(:last-child)::after,
        .account-summary-grid-table td:not(:last-child)::after {
            content: '';
            position: absolute;
            right: 0;
            width: 1px;
            background-color: #f0e6c6;
        }

        .account-summary-grid-table th:not(:last-child)::after {
            top: 8px;
            bottom: 0;
        }

        .account-summary-grid-table td:not(:last-child)::after {
            top: 0;
            bottom: 8px;
        }

        /* Today 바: 집계 카드와 떨어진 알약 모양 */
        .account-summary-today-bar {
            flex: 0 0 ${ACCOUNT_SUMMARY_TODAY_HEIGHT}px;
            height: ${ACCOUNT_SUMMARY_TODAY_HEIGHT}px;
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            align-items: center;
            background: linear-gradient(180deg, #fff8d9 0%, #ffefb2 100%);
            border: 1px solid #f0dc92;
            border-radius: ${ACCOUNT_SUMMARY_TODAY_HEIGHT / 2}px;
            box-shadow: 0 3px 10px rgba(130, 108, 45, 0.10);
            box-sizing: border-box;
        }

        .account-today-cell {
            display: flex;
            align-items: center;
            justify-content: center;
            height: 100%;
            min-width: 0;
            padding: 0 8px;
            box-sizing: border-box;
        }

        .account-today-label {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            height: 22px;
            padding: 0;
            background: none;
            color: #5c4d24;
            font-size: 14px;
            font-weight: 800;
            letter-spacing: 0.3px;
            line-height: 1;
            user-select: none;
        }

        .account-today-input {
            display: block;
            width: 100%;
            height: 24px;
            border: none;
            border-radius: 999px;
            background-color: rgba(255, 255, 255, 0.78);
            text-align: center;
            font-family: inherit;
            font-size: 13px;
            font-weight: 700;
            line-height: 24px;
            padding: 0;
            margin: 0;
            outline: none;
            box-sizing: border-box;
            transition: background-color 0.15s ease, box-shadow 0.15s ease;
        }

        .account-today-input:focus {
            background-color: #ffffff;
            box-shadow: 0 0 0 2px rgba(214, 185, 92, 0.55);
        }

        .account-today-input::placeholder {
            color: currentColor;
            opacity: 0.35;
        }

        .account-today-input.plus {
            color: #ea4335;
            caret-color: #ea4335;
        }

        .account-today-input.minus {
            color: #4285f4;
            caret-color: #4285f4;
        }

        .account-month-row {
            display: flex;
            flex-direction: row;
            align-items: flex-start;
            gap: 16px;
        }

        .account-month-card {
            position: relative;
            width: ${ACCOUNT_CHIP_WIDTH}px;
            flex: 0 0 ${ACCOUNT_CHIP_WIDTH}px;
            padding: 12px 10px 14px;
            background: linear-gradient(180deg, #ffffff 0%, #f7faf0 100%);
            border: none;
            border-radius: 14px;
            box-shadow: 0 4px 16px rgba(130, 108, 45, 0.07);
            overflow: hidden;
            box-sizing: border-box;
        }

        .account-month-card::before {
            content: '';
            position: absolute;
            right: -26px;
            bottom: -24px;
            width: 130px;
            height: 130px;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(162, 180, 124, 0.22) 0%, rgba(162, 180, 124, 0) 72%);
            pointer-events: none;
        }

        .account-month-list {
            position: relative;
            z-index: 1;
            display: flex;
            flex-direction: column;
            gap: 2px;
        }

        .account-month-tab {
            width: 100%;
            height: ${ACCOUNT_MONTH_TAB_HEIGHT}px;
            padding: 0 7px 0 12px;
            border: none;
            border-radius: 14px;
            background-color: transparent;
            color: #2f3a1c;
            font-size: 14px;
            font-weight: 600;
            display: grid;
            grid-template-columns: 34px 1fr 17px;
            align-items: center;
            gap: 2px;
            cursor: pointer;
            box-sizing: border-box;
            transition:
                background 0.16s ease,
                color 0.16s ease,
                box-shadow 0.16s ease;
        }

        .account-month-tab:hover {
            background-color: #f2f6ea;
            color: #263216;
        }

        .account-month-tab.active {
            background: linear-gradient(180deg, #e7efe0 0%, #dbe6cf 100%);
            border: none;
            color: #243014;
            font-weight: 800;
            box-shadow: inset 0 1px 0 rgba(255, 255, 248, 0.75);
        }

        .account-month-label {
            text-align: left;
            font-size: 14px;
            line-height: 1.2;
            white-space: nowrap;
        }

        .account-month-total {
            text-align: center;
            font-size: 14px;
            font-weight: 800;
            line-height: 1.2;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }

        .account-month-total.plus {
            color: #ea4335;
        }

        .account-month-total.minus {
            color: #4285f4;
        }

        .account-month-arrow-wrap {
            width: 17px;
            height: 17px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            opacity: 0;
            transform: translateX(-2px);
            transition: opacity 0.16s ease, transform 0.16s ease;
        }

        .account-month-tab.active .account-month-arrow-wrap {
            opacity: 1;
            transform: translateX(0);
        }

        .account-month-arrow-svg {
            width: 17px;
            height: 17px;
            display: block;
            stroke: #667844;
            stroke-width: 1.82;
            stroke-linecap: round;
            stroke-linejoin: round;
            fill: none;
        }

        /* 표 카드 높이: 12월 카드 하단 라인에 맞춰 고정, 너비: 0.8배 축소 */
        .account-empty-side-card {
            width: ${ACCOUNT_SIDE_CARD_WIDTH}px;
            height: 564px;
            min-height: 564px;
            flex: 0 0 ${ACCOUNT_SIDE_CARD_WIDTH}px;
            padding: 12px 6px 12px 12px;
            background-color: #ffffff;
            border: none;
            border-radius: 14px;
            box-shadow: 0 4px 16px rgba(130, 108, 45, 0.07);
            box-sizing: border-box;
            overflow: hidden;
        }

        .account-side-scroll {
            width: 100%;
            height: 540px;
            padding-right: 6px;
            overflow-y: auto;
            overflow-x: hidden;
            box-sizing: border-box;
        }

        .account-side-scroll::-webkit-scrollbar {
            width: 7px;
            height: 0;
        }

        .account-side-scroll::-webkit-scrollbar-button,
        .account-side-scroll::-webkit-scrollbar-button:start,
        .account-side-scroll::-webkit-scrollbar-button:end,
        .account-side-scroll::-webkit-scrollbar-button:vertical:start,
        .account-side-scroll::-webkit-scrollbar-button:vertical:end,
        .account-side-scroll::-webkit-scrollbar-button:single-button,
        .account-side-scroll::-webkit-scrollbar-button:double-button,
        .account-side-scroll::-webkit-scrollbar-button:increment,
        .account-side-scroll::-webkit-scrollbar-button:decrement {
            display: none !important;
            width: 0 !important;
            height: 0 !important;
            max-width: 0 !important;
            max-height: 0 !important;
            padding: 0 !important;
            margin: 0 !important;
            font-size: 0 !important;
            line-height: 0 !important;
            color: transparent !important;
            background: transparent !important;
            border: none !important;
            -webkit-appearance: none !important;
        }

        .account-side-scroll::-webkit-scrollbar-track {
            background: rgba(246, 249, 240, 0.75);
            border-radius: 999px;
        }

        .account-side-scroll::-webkit-scrollbar-thumb {
            background: linear-gradient(180deg, #d4dec4 0%, #c4d2b0 100%);
            border-radius: 999px;
        }

        .account-side-scroll::-webkit-scrollbar-thumb:hover {
            background: linear-gradient(180deg, #d4dec4 0%, #c4d2b0 100%);
        }

        .account-side-table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
        }

        .account-side-row {
            height: ${ACCOUNT_TABLE_ROW_HEIGHT}px;
            border: none;
        }

        .account-side-row:nth-child(odd) {
            background-color: #f3f7eb;
        }

        .account-side-row:nth-child(even) {
            background-color: #ffffff;
        }

        .account-side-cell {
            position: relative;
            height: ${ACCOUNT_TABLE_ROW_HEIGHT}px;
            padding: 0 6px;
            border: none;
            text-align: center;
            vertical-align: middle;
            font-size: 13px;
            font-weight: 600;
            box-sizing: border-box;
        }

        .account-side-cell.col-day {
            width: 26%;
            color: #2f3a1c;
            border-radius: 8px 0 0 8px;
            user-select: none;
        }

        .account-side-cell.col-plus {
            width: 37%;
            padding: 0 4px;
        }

        .account-side-cell.col-minus {
            width: 37%;
            padding: 0 4px;
            border-radius: 0 8px 8px 0;
        }

        .account-cell-memo-triangle {
            position: absolute;
            top: 0;
            right: 0;
            width: 0;
            height: 0;
            border-top: 8px solid #97a872;
            border-left: 8px solid transparent;
            pointer-events: none;
            z-index: 3;
        }

        .account-day-memo-popup {
            position: fixed;
            display: block;
            width: 252px;
            box-sizing: border-box;
            background-color: #f7faf0;
            border: 1.5px solid #97a872;
            border-radius: 8px;
            padding: 10px;
            box-shadow: 0 8px 22px rgba(68, 82, 38, 0.24);
            z-index: 10000;
        }

        .account-day-memo-header {
            font-size: 12px;
            font-weight: 800;
            color: #2f3a1c;
            margin-bottom: 6px;
        }

        .account-day-memo-textarea {
            width: 100%;
            min-height: 58px;
            resize: vertical;
            background-color: #ffffff;
            border: 1px solid #b8c79b;
            border-radius: 5px;
            color: #2b2a26;
            font-family: inherit;
            font-size: 12px;
            font-weight: 600;
            line-height: 1.4;
            padding: 6px 8px;
            outline: none;
            margin-bottom: 8px;
            box-sizing: border-box;
        }

        .account-day-memo-textarea:focus {
            border-color: #7d8f58;
        }

        .account-day-memo-actions {
            display: flex;
            justify-content: flex-end;
            gap: 6px;
        }

        .account-day-memo-save {
            padding: 4px 10px;
            background-color: #97a872;
            color: #162414;
            border: 1px solid #7f915b;
            border-radius: 4px;
            font-size: 11px;
            font-weight: 800;
            cursor: pointer;
        }

        .account-day-memo-save:hover {
            background-color: #859760;
        }

        .account-day-memo-clear {
            padding: 4px 10px;
            background-color: #eef3e4;
            color: #b84252;
            border: 1px solid #c5d1ae;
            border-radius: 4px;
            font-size: 11px;
            font-weight: 800;
            cursor: pointer;
        }

        .account-day-memo-clear:hover {
            background-color: #fdf0f2;
        }

        .account-day-memo-tooltip {
            position: fixed;
            display: none;
            max-width: 260px;
            background-color: #f7faf0;
            color: #2f3a1c;
            border: 1px solid #97a872;
            border-radius: 6px;
            padding: 7px 10px;
            font-size: 12px;
            font-weight: 700;
            line-height: 1.4;
            white-space: pre-wrap;
            word-break: break-word;
            box-shadow: 0 4px 14px rgba(68, 82, 38, 0.2);
            pointer-events: none;
            z-index: 10001;
        }

        .account-side-input {
            width: 100%;
            height: ${ACCOUNT_TABLE_ROW_HEIGHT}px;
            border: none;
            border-radius: 0;
            background: transparent;
            box-shadow: none;
            text-align: center;
            font-family: inherit;
            font-size: 13px;
            font-weight: 700;
            line-height: ${ACCOUNT_TABLE_ROW_HEIGHT}px;
            padding: 0 6px;
            margin: 0;
            outline: none;
            box-sizing: border-box;
            cursor: text;
        }

        .account-side-input.plus {
            color: #ea4335;
            caret-color: #ea4335;
        }

        .account-side-input.minus {
            color: #4285f4;
            caret-color: #4285f4;
        }

        .account-side-input::selection {
            background: transparent;
        }

        .account-side-input:hover,
        .account-side-input:focus {
            background: transparent;
            border: none;
            box-shadow: none;
        }

        .account-body-area {
            width: 1100px;
            max-width: 1100px;
        }

        .account-context-menu {
            position: fixed;
            display: none;
            background-color: #f7faf0;
            border: 1.5px solid #97a872;
            border-radius: 8px;
            box-shadow: 0 8px 20px rgba(68, 82, 38, 0.22);
            z-index: 2000;
            overflow: hidden;
            width: 156px;
            padding: 4px;
            box-sizing: border-box;
        }

        .account-context-item {
            padding: 8px 12px;
            color: #2f3a1c;
            font-size: 13px;
            font-weight: 700;
            border-radius: 6px;
            cursor: pointer;
            user-select: none;
            transition: background-color 0.15s ease, color 0.15s ease;
        }

        .account-context-item:hover {
            background: linear-gradient(180deg, #e7efe0 0%, #dbe6cf 100%);
            color: #243014;
        }

        .account-edit-modal {
            position: fixed;
            display: none;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background-color: rgba(0, 0, 0, 0.35);
            z-index: 2100;
            align-items: center;
            justify-content: center;
        }

        .account-edit-box {
            background-color: #f7df99;
            border: 2px solid #97a872;
            border-radius: 6px;
            padding: 20px;
            width: 320px;
            box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
            text-align: center;
        }

        .account-edit-title {
            color: #2b2a26;
            font-size: 15px;
            font-weight: bold;
            margin-bottom: 12px;
        }

        .account-edit-input {
            width: 100%;
            padding: 8px;
            background-color: #fffdf5;
            border: 1px solid #c9ae58;
            color: #2b2a26;
            border-radius: 4px;
            font-size: 13px;
            outline: none;
            margin-bottom: 10px;
            text-align: center;
        }

        .account-edit-input:focus {
            border-color: #97a872;
        }

        .account-edit-input:last-of-type {
            margin-bottom: 15px;
        }

        .account-edit-btns {
            display: flex;
            gap: 8px;
        }

        .account-edit-confirm {
            flex: 1;
            padding: 8px;
            background-color: #97a872;
            color: #162414;
            border: 1px solid #7f915b;
            border-radius: 4px;
            font-size: 13px;
            font-weight: bold;
            cursor: pointer;
            transition: background-color 0.2s;
        }

        .account-edit-confirm:hover {
            background-color: #859760;
        }

        .account-edit-cancel {
            flex: 1;
            padding: 8px;
            background-color: #eef3e4;
            color: #293d26;
            border: 1px solid #b8c79b;
            border-radius: 4px;
            font-size: 13px;
            font-weight: bold;
            cursor: pointer;
            transition: background-color 0.2s;
        }

        .account-edit-cancel:hover {
            background-color: #e1e8d3;
        }
    `;
    document.head.appendChild(styleEl);
}

function syncAccountSideCardHeight() {
    const monthCard = document.querySelector('#accountBelowArea .account-month-card');
    const sideCard = document.querySelector('#accountBelowArea .account-empty-side-card');
    const scrollBox = sideCard?.querySelector('.account-side-scroll');
    if (!monthCard || !sideCard) return;

    const measured = monthCard.getBoundingClientRect().height;
    const targetHeight = measured >= 400 ? Math.round(measured) : 564;

    sideCard.style.height = `${targetHeight}px`;
    sideCard.style.minHeight = `${targetHeight}px`;
    if (scrollBox) {
        scrollBox.style.height = `${Math.max(120, targetHeight - 24)}px`;
    }
}

function mountAccountPopups() {
    if (!document.getElementById('accountContextMenu')) {
        const ctxMenu = document.createElement('div');
        ctxMenu.id = 'accountContextMenu';
        ctxMenu.className = 'account-context-menu';
        ctxMenu.innerHTML = `
            <div class="account-context-item" id="accountCtxMoveLeft">◀ 왼쪽으로 이동</div>
            <div class="account-context-item" id="accountCtxMoveRight">▶ 오른쪽으로 이동</div>
        `;
        document.body.appendChild(ctxMenu);

        document.getElementById('accountCtxMoveLeft')?.addEventListener('click', () => {
            moveAccountFrame(accountContextTargetIdx, -1);
            hideAccountContextMenu();
        });

        document.getElementById('accountCtxMoveRight')?.addEventListener('click', () => {
            moveAccountFrame(accountContextTargetIdx, 1);
            hideAccountContextMenu();
        });
    }

    if (!document.getElementById('accountEditModal')) {
        const modal = document.createElement('div');
        modal.id = 'accountEditModal';
        modal.className = 'account-edit-modal';
        modal.innerHTML = `
            <div class="account-edit-box" onclick="event.stopPropagation()">
                <div class="account-edit-title">액자 정보 설정</div>
                <input type="text" id="accountCharNameInput" class="account-edit-input" placeholder="캐릭터 이름 입력">
                <input type="text" id="accountCharUrlInput" class="account-edit-input" placeholder="이미지 링크(URL) 입력">
                <div class="account-edit-btns">
                    <button type="button" id="accountEditConfirmBtn" class="account-edit-confirm">확인</button>
                    <button type="button" id="accountEditCancelBtn" class="account-edit-cancel">취소</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        const nameInput = document.getElementById('accountCharNameInput');
        const urlInput = document.getElementById('accountCharUrlInput');
        const confirmBtn = document.getElementById('accountEditConfirmBtn');
        const cancelBtn = document.getElementById('accountEditCancelBtn');

        const saveEdit = () => {
            if (accountEditTargetIdx === null || !accountState.frames[accountEditTargetIdx]) {
                closeAccountEditModal();
                return;
            }
            const nextName = nameInput.value.trim();
            const nextUrl = urlInput.value.trim();

            pushAccountUndoSnapshot();

            if (nextName !== '') {
                accountState.frames[accountEditTargetIdx].label = nextName;
            }
            accountState.frames[accountEditTargetIdx].imageUrl = nextUrl;

            persistAccountState();
            renderAccountFrames();
            closeAccountEditModal();
        };

        confirmBtn?.addEventListener('click', saveEdit);
        cancelBtn?.addEventListener('click', closeAccountEditModal);
        modal.addEventListener('click', closeAccountEditModal);

        nameInput?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') urlInput?.focus();
            else if (e.key === 'Escape') closeAccountEditModal();
        });
        urlInput?.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') saveEdit();
            else if (e.key === 'Escape') closeAccountEditModal();
        });
    }

    if (!document.body.dataset.accountPopupBound) {
        document.body.dataset.accountPopupBound = 'true';
        document.addEventListener('click', (e) => {
            const ctxMenu = document.getElementById('accountContextMenu');
            if (ctxMenu && !ctxMenu.contains(e.target) && !e.target.closest('.account-frame-item')) {
                hideAccountContextMenu();
            }
        });
    }

    if (!document.body.dataset.accountUndoBound) {
        document.body.dataset.accountUndoBound = 'true';
        document.addEventListener('keydown', (e) => {
            if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
            if (e.key.toLowerCase() !== 'z') return;

            const activeEl = document.activeElement;
            const isOtherInputFocused =
                activeEl &&
                (activeEl.tagName === 'INPUT' ||
                    activeEl.tagName === 'TEXTAREA' ||
                    activeEl.isContentEditable) &&
                !isTargetInsideAccountModule(activeEl);

            // 보스설정 등 다른 입력칸에 타이핑 중일 때는 브라우저 기본 Undo 유지
            if (isOtherInputFocused) return;

            const accountPane = document.getElementById('accountPane');
            const isAccountVisible =
                accountPane &&
                accountPane.offsetParent !== null &&
                getComputedStyle(accountPane).display !== 'none';

            if (!isAccountVisible || !accountUndoStack.length) return;

            e.preventDefault();

            if (activeEl && activeEl.classList && activeEl.classList.contains('account-side-input')) {
                const commitFn = activeEl.__commitBeforeUndo;
                if (typeof commitFn === 'function') {
                    commitFn();
                }
                activeEl.blur();
            }

            undoAccountChange();
        });
    }
}

function hideAccountContextMenu() {
    const ctxMenu = document.getElementById('accountContextMenu');
    if (ctxMenu) ctxMenu.style.display = 'none';
    accountContextTargetIdx = null;
}

function openAccountContextMenu(e, idx) {
    closeAccountEditModal();
    cancelAccountDayMemoPopup();
    removeAccountAllHoverCard();
    accountContextTargetIdx = idx;

    const ctxMenu = document.getElementById('accountContextMenu');
    if (!ctxMenu) return;

    ctxMenu.style.display = 'block';
    ctxMenu.style.left = `${e.pageX}px`;
    ctxMenu.style.top = `${e.pageY}px`;
}

function moveAccountFrame(idx, delta) {
    if (idx === null || idx === undefined) return;
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= ACCOUNT_TOTAL_FRAMES) return;

    pushAccountUndoSnapshot();

    const frames = accountState.frames;
    const temp = frames[idx];
    frames[idx] = frames[targetIdx];
    frames[targetIdx] = temp;

    if (accountState.activeIndex === idx) {
        accountState.activeIndex = targetIdx;
    } else if (accountState.activeIndex === targetIdx) {
        accountState.activeIndex = idx;
    }

    persistAccountState();
    renderAccountFrames();
}

function openAccountEditModal(idx) {
    hideAccountContextMenu();
    cancelAccountDayMemoPopup();
    removeAccountAllHoverCard();
    accountEditTargetIdx = idx;

    const frame = accountState.frames[idx];
    const modal = document.getElementById('accountEditModal');
    const nameInput = document.getElementById('accountCharNameInput');
    const urlInput = document.getElementById('accountCharUrlInput');
    if (!frame || !modal || !nameInput || !urlInput) return;

    nameInput.value = frame.label || '';
    urlInput.value = frame.imageUrl || '';

    modal.style.display = 'flex';
    nameInput.focus();
    nameInput.select();
}

function closeAccountEditModal() {
    const modal = document.getElementById('accountEditModal');
    if (modal) modal.style.display = 'none';
    accountEditTargetIdx = null;
}

function changeAccountYear(delta) {
    cancelAccountDayMemoPopup();
    pushAccountUndoSnapshot();
    accountState.year = (Number(accountState.year) || ACCOUNT_INITIAL_YEAR) + delta;
    persistAccountState();
    renderAccountBelowArea();
}

function selectAccountMonth(month) {
    if (accountState.activeMonth === month) return;
    cancelAccountDayMemoPopup();
    pushAccountUndoSnapshot();
    accountState.activeMonth = month;
    persistAccountState();
    renderAccountBelowArea();
}

function createAccountFrameElement(frame, idx) {
    const item = document.createElement('div');
    const isSecondGroupStart = idx === ACCOUNT_FIRST_GROUP_COUNT;
    const classes = ['account-frame-item'];

    if (isSecondGroupStart) {
        classes.push('group-gap-start');
    }
    if (idx === accountState.activeIndex) {
        classes.push('active');
    }

    item.className = classes.join(' ');
    item.innerHTML = `
        <div class="account-frame-image">
            ${frame.imageUrl ? `<img src="${frame.imageUrl}" alt="${frame.label || ''}">` : ''}
        </div>
        <div class="account-frame-label">${frame.label || ''}</div>
    `;
    item.addEventListener('click', () => selectAccountFrame(idx));
    item.addEventListener('dblclick', (e) => {
        e.stopPropagation();
        openAccountEditModal(idx);
    });
    item.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openAccountContextMenu(e, idx);
    });
    return item;
}

function createDoubleChevronSvg() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('account-month-arrow-svg');

    const firstChevron = document.createElementNS(svgNS, 'polyline');
    firstChevron.setAttribute('points', '6 7 11 12 6 17');

    const secondChevron = document.createElementNS(svgNS, 'polyline');
    secondChevron.setAttribute('points', '13 7 18 12 13 17');

    svg.append(firstChevron, secondChevron);
    return svg;
}

function createTodayQuickInput(field) {
    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'decimal';
    input.className = `account-today-input ${field === 'col2' ? 'plus' : 'minus'}`;
    input.placeholder = field === 'col2' ? '+' : '\u2212';
    input.setAttribute(
        'aria-label',
        `Today ${field === 'col2' ? '양수(획득)' : '음수(소모)'} 입력`
    );

    const commitInput = () => {
        const cleaned = sanitizeOneDecimalInput(input.value).trim();
        if (!cleaned) {
            input.value = '';
            return;
        }
        applyTodayQuickInput(field, cleaned);
        input.value = '';
    };

    input.addEventListener('input', () => {
        const cleaned = sanitizeOneDecimalInput(input.value);
        if (input.value !== cleaned) {
            input.value = cleaned;
        }
    });

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            commitInput();
        } else if (e.key === 'Escape') {
            input.value = '';
            input.blur();
        }
    });

    input.addEventListener('blur', () => {
        commitInput();
    });

    return input;
}

function createCombinedSummaryGridCard() {
    const wrap = document.createElement('div');
    wrap.className = 'account-summary-grid-card';

    // [위] 집계 / 총 획득 / 총 소모 카드 (제목행 + 값행)
    const mainCard = document.createElement('div');
    mainCard.className = 'account-summary-main-card';

    const table = document.createElement('table');
    table.id = 'accountTopSummaryGrid';
    table.className = 'account-summary-grid-table';

    const thead = document.createElement('thead');
    const headerTr = document.createElement('tr');
    headerTr.className = 'summary-header-row';

    ['집계', '총 획득', '총 소모'].forEach((title, idx) => {
        const th = document.createElement('th');
        th.dataset.col = String(idx + 1);
        th.textContent = title;
        headerTr.appendChild(th);
    });
    thead.appendChild(headerTr);

    const tbody = document.createElement('tbody');

    // 2행: 연간 집계 / 획득 / 소모 값
    const valueTr = document.createElement('tr');
    valueTr.className = 'summary-value-row';

    const { netTotal, totalPlus, totalMinus } = getYearIncomeAndExpenseTotals(accountState.year);

    const tdNet = document.createElement('td');
    tdNet.dataset.col = '1';
    if (netTotal > 0) {
        applySummaryValueCell(
            tdNet,
            `+${formatCommaNumber(netTotal)}${ACCOUNT_UNIT_SUFFIX}`,
            'plus'
        );
    } else if (netTotal < 0) {
        applySummaryValueCell(
            tdNet,
            `-${formatCommaNumber(Math.abs(netTotal))}${ACCOUNT_UNIT_SUFFIX}`,
            'minus'
        );
    }

    const tdPlus = document.createElement('td');
    tdPlus.dataset.col = '2';
    applySummaryValueCell(
        tdPlus,
        totalPlus > 0 ? `+${formatCommaNumber(totalPlus)}${ACCOUNT_UNIT_SUFFIX}` : '',
        totalPlus > 0 ? 'plus' : ''
    );

    const tdMinus = document.createElement('td');
    tdMinus.dataset.col = '3';
    applySummaryValueCell(
        tdMinus,
        totalMinus > 0 ? `-${formatCommaNumber(totalMinus)}${ACCOUNT_UNIT_SUFFIX}` : '',
        totalMinus > 0 ? 'minus' : ''
    );

    valueTr.append(tdNet, tdPlus, tdMinus);

    tbody.appendChild(valueTr);
    table.append(thead, tbody);
    mainCard.appendChild(table);

    // [아래] Today 바 (집계 카드와 분리) + 획득/소모 빠른 입력
    const todayBar = document.createElement('div');
    todayBar.className = 'account-summary-today-bar';

    const cellToday = document.createElement('div');
    cellToday.className = 'account-today-cell';
    const todaySpan = document.createElement('span');
    todaySpan.className = 'account-today-label';
    todaySpan.textContent = 'Today';
    cellToday.appendChild(todaySpan);

    const cellPlus = document.createElement('div');
    cellPlus.className = 'account-today-cell';
    cellPlus.appendChild(createTodayQuickInput('col2'));

    const cellMinus = document.createElement('div');
    cellMinus.className = 'account-today-cell';
    cellMinus.appendChild(createTodayQuickInput('col3'));

    todayBar.append(cellToday, cellPlus, cellMinus);

    wrap.append(mainCard, todayBar);
    return wrap;
}

function createMonthTabsCard() {
    const card = document.createElement('div');
    card.className = 'account-month-card';

    const list = document.createElement('div');
    list.className = 'account-month-list';

    for (let month = 1; month <= 12; month += 1) {
        const tab = document.createElement('button');
        tab.type = 'button';
        tab.className = 'account-month-tab';
        tab.dataset.month = String(month);
        if (month === accountState.activeMonth) {
            tab.classList.add('active');
        }

        const label = document.createElement('span');
        label.className = 'account-month-label';
        label.textContent = `${month}월`;

        const totalEl = document.createElement('span');
        totalEl.className = 'account-month-total';
        const net = getMonthNetTotal(month);
        if (net > 0) {
            totalEl.textContent = `+${formatCommaNumber(net)}${ACCOUNT_UNIT_SUFFIX}`;
            totalEl.classList.add('plus');
        } else if (net < 0) {
            totalEl.textContent = `-${formatCommaNumber(Math.abs(net))}${ACCOUNT_UNIT_SUFFIX}`;
            totalEl.classList.add('minus');
        }

        const arrowWrap = document.createElement('span');
        arrowWrap.className = 'account-month-arrow-wrap';
        arrowWrap.appendChild(createDoubleChevronSvg());

        tab.append(label, totalEl, arrowWrap);
        tab.addEventListener('click', () => selectAccountMonth(month));
        list.appendChild(tab);
    }

    card.appendChild(list);
    return card;
}

function createSideTableInput(rowIndex, field, prefix, suffix = ACCOUNT_UNIT_SUFFIX) {
    const scopeKey = getAccountScopeKey();
    const entries = ensureScopeEntries(scopeKey);
    const rowData = entries[rowIndex];

    const input = document.createElement('input');
    input.type = 'text';
    input.inputMode = 'decimal';
    input.className = `account-side-input ${field === 'col2' ? 'plus' : 'minus'}`;
    input.setAttribute('aria-label', `${rowIndex + 1}일 ${field === 'col2' ? '증가' : '차감'} 금액`);

    const rawVal = rowData[field] || '';
    input.value = rawVal ? formatDisplayCellValue(rawVal, prefix, suffix) : '';

    let pendingReplaceValue = '';
    let isEditingFreshValue = false;
    let snapshotTakenForSession = false;

    const placeCaretAtEnd = () => {
        requestAnimationFrame(() => {
            const len = input.value.length;
            input.setSelectionRange(len, len);
        });
    };

    const commitCurrentEdit = () => {
        const typedCleaned = stripCommas(sanitizeOneDecimalInput(input.value)).trim();
        let finalRaw = '';

        if (typedCleaned) {
            finalRaw = typedCleaned;
        } else if (!isEditingFreshValue && pendingReplaceValue) {
            finalRaw = pendingReplaceValue;
        } else {
            finalRaw = '';
        }

        pendingReplaceValue = '';
        isEditingFreshValue = false;
        snapshotTakenForSession = false;

        const prevStored = ensureScopeEntries(scopeKey)[rowIndex][field] || '';
        ensureScopeEntries(scopeKey)[rowIndex][field] = finalRaw;
        input.value = finalRaw ? formatDisplayCellValue(finalRaw, prefix, suffix) : '';
        if (prevStored !== finalRaw) {
            persistAccountState();
        }
        refreshMonthTabTotals();
    };

    input.__commitBeforeUndo = commitCurrentEdit;

    input.addEventListener('focus', () => {
        const currentRaw = stripCommas(
            sanitizeOneDecimalInput(ensureScopeEntries(scopeKey)[rowIndex][field] || '')
        ).trim();
        pendingReplaceValue = currentRaw;
        isEditingFreshValue = false;
        snapshotTakenForSession = false;
        input.value = '';
        placeCaretAtEnd();
    });

    input.addEventListener('click', () => {
        if (!isEditingFreshValue) {
            input.value = '';
        }
        placeCaretAtEnd();
    });

    input.addEventListener('input', () => {
        const sanitized = stripCommas(sanitizeOneDecimalInput(input.value));
        if (!sanitized.trim()) {
            input.value = '';
            return;
        }

        if (!snapshotTakenForSession) {
            pushAccountUndoSnapshot();
            snapshotTakenForSession = true;
        }

        isEditingFreshValue = true;
        pendingReplaceValue = '';

        if (input.value !== sanitized) {
            input.value = sanitized;
        }

        ensureScopeEntries(scopeKey)[rowIndex][field] = sanitized;
        persistAccountState();
        refreshMonthTabTotals();
    });

    input.addEventListener('blur', () => {
        commitCurrentEdit();
    });

    input.addEventListener('keydown', (e) => {
        if (e.key === 'Delete' || e.key === 'Escape') {
            e.preventDefault();
            const currentStored = stripCommas(
                sanitizeOneDecimalInput(ensureScopeEntries(scopeKey)[rowIndex][field] || '')
            ).trim();
            if (currentStored || input.value || pendingReplaceValue) {
                if (!snapshotTakenForSession) {
                    pushAccountUndoSnapshot();
                    snapshotTakenForSession = true;
                }
                pendingReplaceValue = '';
                isEditingFreshValue = true;
                input.value = '';
                ensureScopeEntries(scopeKey)[rowIndex][field] = '';
                persistAccountState();
                refreshMonthTabTotals();
            }
            if (e.key === 'Escape') {
                input.blur();
            }
            return;
        }
        if (e.key === 'Enter') {
            e.preventDefault();
            input.blur();
        }
    });

    return input;
}

function createEmptySideCard() {
    const card = document.createElement('div');
    card.className = 'account-empty-side-card';

    const scrollBox = document.createElement('div');
    scrollBox.className = 'account-side-scroll';

    const table = document.createElement('table');
    table.className = 'account-side-table';

    const tbody = document.createElement('tbody');
    const scopeKey = getAccountScopeKey();
    ensureScopeMemos(scopeKey);
    const dayLabels = getMonthDayRows(accountState.year, accountState.activeMonth);

    dayLabels.forEach((dayText, idx) => {
        const tr = document.createElement('tr');
        tr.className = 'account-side-row';

        const tdDay = document.createElement('td');
        tdDay.className = 'account-side-cell col-day';
        tdDay.textContent = dayText;

        const tdPlus = document.createElement('td');
        tdPlus.className = 'account-side-cell col-plus';
        tdPlus.dataset.scopeKey = scopeKey;
        tdPlus.dataset.rowIndex = String(idx);
        tdPlus.dataset.field = 'col2';
        tdPlus.appendChild(createSideTableInput(idx, 'col2', '+', ACCOUNT_UNIT_SUFFIX));
        renderAccountDayCellMemoIndicator(tdPlus);

        const tdMinus = document.createElement('td');
        tdMinus.className = 'account-side-cell col-minus';
        tdMinus.dataset.scopeKey = scopeKey;
        tdMinus.dataset.rowIndex = String(idx);
        tdMinus.dataset.field = 'col3';
        tdMinus.appendChild(createSideTableInput(idx, 'col3', '-', ACCOUNT_UNIT_SUFFIX));
        renderAccountDayCellMemoIndicator(tdMinus);

        tr.append(tdDay, tdPlus, tdMinus);
        tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    scrollBox.appendChild(table);
    card.appendChild(scrollBox);
    return card;
}

function renderAccountBelowArea() {
    const container = document.getElementById('accountContainer');
    if (!container) return;

    removeAccountAllHoverCard();

    let belowArea = document.getElementById('accountBelowArea');
    if (!belowArea) {
        belowArea = document.createElement('div');
        belowArea.id = 'accountBelowArea';
        belowArea.className = 'account-below-area';

        const bodyArea = document.getElementById('accountBodyArea');
        if (bodyArea) {
            container.insertBefore(belowArea, bodyArea);
        } else {
            container.appendChild(belowArea);
        }
    }

    belowArea.innerHTML = '';

    const topHeaderRow = document.createElement('div');
    topHeaderRow.className = 'account-top-header-row';

    const leftChipsStack = document.createElement('div');
    leftChipsStack.className = 'account-left-chips-stack';

    // 위쪽 칩 자리: ⭐ 전체 디자인/기능
    const topAllChip = document.createElement('div');
    topAllChip.className = 'account-all-chip';

    const allIcon = document.createElement('span');
    allIcon.className = 'account-all-icon';
    allIcon.textContent = '⭐';

    const allText = document.createElement('span');
    allText.className = 'account-all-text';
    allText.textContent = '전체';

    topAllChip.append(allIcon, allText);
    topAllChip.addEventListener('mouseenter', () => showAccountAllHoverCard(topAllChip));
    topAllChip.addEventListener('mouseleave', removeAccountAllHoverCard);

    // 아래쪽 칩 자리: 연도 전환 디자인/기능
    const bottomYearSwitcher = document.createElement('div');
    bottomYearSwitcher.className = 'account-year-switcher';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'account-year-btn prev';
    prevBtn.textContent = '‹';
    prevBtn.setAttribute('aria-label', '이전 연도');
    prevBtn.addEventListener('click', () => changeAccountYear(-1));

    const yearLabel = document.createElement('span');
    yearLabel.className = 'account-year-label';
    yearLabel.textContent = String(accountState.year || ACCOUNT_INITIAL_YEAR);

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'account-year-btn next';
    nextBtn.textContent = '›';
    nextBtn.setAttribute('aria-label', '다음 연도');
    nextBtn.addEventListener('click', () => changeAccountYear(1));

    bottomYearSwitcher.append(prevBtn, yearLabel, nextBtn);

    leftChipsStack.append(topAllChip, bottomYearSwitcher);

    const combinedSummaryCard = createCombinedSummaryGridCard();
    topHeaderRow.append(leftChipsStack, combinedSummaryCard);

    const monthRow = document.createElement('div');
    monthRow.className = 'account-month-row';

    const monthCard = createMonthTabsCard();
    const emptySideCard = createEmptySideCard();

    monthRow.append(monthCard, emptySideCard);
    belowArea.append(topHeaderRow, monthRow);

    syncAccountSideCardHeight();
    requestAnimationFrame(syncAccountSideCardHeight);

    if (typeof window.renderAccountApiCard === 'function') {
        window.renderAccountApiCard({ force: false });
    }

    if (typeof window.renderAccount2Card === 'function') {
        window.renderAccount2Card({ force: false });
    }
}

function renderAccountFrames() {
    const pane = document.getElementById('accountPane');
    if (!pane) return;

    let container = document.getElementById('accountContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'accountContainer';
        container.className = 'account-container';
        container.innerHTML = `
            <div class="account-frame-list" id="accountFrameList"></div>
            <div class="account-below-area" id="accountBelowArea"></div>
            <div class="account-body-area" id="accountBodyArea"></div>
        `;
        pane.replaceChildren(container);
    }

    const listEl = document.getElementById('accountFrameList');
    if (!listEl) return;

    listEl.innerHTML = '';

    const visibleFrames = accountState.frames.slice(0, ACCOUNT_TOTAL_FRAMES);
    visibleFrames.forEach((frame, idx) => {
        listEl.appendChild(createAccountFrameElement(frame, idx));
    });

    renderAccountBelowArea();
}

function selectAccountFrame(idx) {
    if (idx < 0 || idx >= ACCOUNT_TOTAL_FRAMES || accountState.activeIndex === idx) return;
    cancelAccountDayMemoPopup();
    pushAccountUndoSnapshot();
    accountState.activeIndex = idx;
    persistAccountState();

    const listEl = document.getElementById('accountFrameList');
    if (listEl) {
        listEl.querySelectorAll('.account-frame-item').forEach((el, i) => {
            el.classList.toggle('active', i === idx);
        });
    }

    renderAccountBelowArea();

    if (typeof window.renderAccountApiCard === 'function') {
        window.renderAccountApiCard({ force: true });
    }

    if (typeof window.renderAccount2Card === 'function') {
        window.renderAccount2Card({ force: true });
    }
}

function initAccountModule() {
    injectAccountModuleStyles();
    mountAccountPopups();
    bindAccountDayMemoEvents();
    renderAccountFrames();

    if (!window.__accountSideCardResizeBound) {
        window.__accountSideCardResizeBound = true;
        window.addEventListener('resize', syncAccountSideCardHeight);
    }
}

document.addEventListener('DOMContentLoaded', initAccountModule);