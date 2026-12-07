/* =========================================================
    [account2.js] '코디' / '기타' 액자 탭 우측 상단·하단 흰색 카드
   ========================================================= */
(function () {
    const ACCOUNT2_CARD_GAP = 16;
    const ACCOUNT2_CARD_DEFAULT_HEIGHT = 564;
    const ACCOUNT2_TOP_CARD_DEFAULT_HEIGHT = 108;

    const ACCOUNT2_ETC_CHIPS_STORAGE_KEY = 'maple_account2_etc_chips_v3';
    const ACCOUNT2_TOP_MAP_STORAGE_KEY = 'maple_account2_etc_top_by_chip_v1';
    const ACCOUNT2_BOTTOM_MAP_STORAGE_KEY = 'maple_account2_etc_bottom_by_chip_v1';

    const ACCOUNT2_CODI_ROWS_BY_SLOT_STORAGE_KEY = 'maple_account2_codi_rows_by_slot_v2';

    const ACCOUNT2_CODI_SLOTS = [
        { key: 'battle', label: '전투' },
        { key: 'beauty', label: '뷰티' },
        { key: 'weapon', label: '무기' },
        { key: 'hat_top', label: '모자,옷' },
        { key: 'deco', label: '치장' },
        { key: 'misc', label: '잡화' }
    ];

    const ACCOUNT2_CODI_SHEET_COLUMNS = '1.35fr 1fr 1fr 1.35fr';
    const ACCOUNT2_CODI_EMPTY_ROW_COUNT = 10;

    const ACCOUNT2_OPTION_COLORS = ['#46bdc6', '#674ea7', '#fbbc04', '#34a853'];
    const ACCOUNT2_AMOUNT_FIELDS = ['cost', 'expectedProfit', 'sellPrice'];
    const ACCOUNT2_SHEET_COLUMNS =
        '38px 1.125fr 0.9025fr 0.8075fr 0.9025fr 0.8075fr 1.455fr';

    const ACCOUNT2_LEFT_PANEL_WIDTH = 85;
    const ACCOUNT2_MEMO_LINE_CHARS = 7;
    const ACCOUNT2_NEW_CHIP_EMPTY_ROW_COUNT = 10;

    let account2DropdownOpen = false;
    let account2SelectedChipId = '';
    let account2ChipCtxIndex = null;
    let account2EditingIndex = null;

    let account2ActiveCodiSlotKey = ACCOUNT2_CODI_SLOTS[0].key;
    let account2RowCtxIndex = null;
    let account2ColorPickerState = null;

    function buildChipMemoLines(memo) {
        const raw = String(memo ?? '').trim();
        if (!raw) return [];
        const chars = Array.from(raw);
        const firstChars = chars.slice(0, ACCOUNT2_MEMO_LINE_CHARS);
        const firstLine = firstChars.join('');
        const isTruncated = chars.length > ACCOUNT2_MEMO_LINE_CHARS;

        if (!isTruncated) {
            return [firstLine];
        }

        const secondChars = chars.slice(ACCOUNT2_MEMO_LINE_CHARS);
        const secondLineRaw = secondChars.join('').trim();
        if (!secondLineRaw) {
            return [firstLine];
        }

        const secondLine =
            secondChars.length > ACCOUNT2_MEMO_LINE_CHARS
                ? `${secondChars.slice(0, ACCOUNT2_MEMO_LINE_CHARS).join('')}…`
                : secondLineRaw;

        return [firstLine, secondLine];
    }

    function createDefaultTopTableData() {
        return {
            mesoRateBefore: '1,500원',
            mesoRateAfter: '1,600원'
        };
    }

    function createFreshTopTableData() {
        return {
            mesoRateBefore: '',
            mesoRateAfter: ''
        };
    }

    function createCodiRow(partial = {}) {
        return {
            id:
                String(partial.id || '').trim() ||
                `codi_row_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            name: String(partial.name ?? ''),
            cash: String(partial.cash ?? ''),
            meso: String(partial.meso ?? ''),
            note: String(partial.note ?? '')
        };
    }

    function createFreshCodiRows(count = ACCOUNT2_CODI_EMPTY_ROW_COUNT) {
        const list = [];
        for (let i = 0; i < count; i += 1) {
            list.push(createCodiRow());
        }
        return list;
    }

    function createTableRow(partial = {}) {
        return {
            id:
                String(partial.id || '').trim() ||
                `row_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            checked: Boolean(partial.checked),
            itemName: String(partial.itemName ?? ''),
            option: String(partial.option ?? ''),
            optionColor: ACCOUNT2_OPTION_COLORS.includes(String(partial.optionColor || ''))
                ? String(partial.optionColor)
                : '#34a853',
            cost: String(partial.cost ?? ''),
            expectedProfit: String(partial.expectedProfit ?? ''),
            sellPrice: String(partial.sellPrice ?? ''),
            note: String(partial.note ?? '')
        };
    }

    function createFreshEmptyBottomRows(count = ACCOUNT2_NEW_CHIP_EMPTY_ROW_COUNT) {
        const rows = [];
        for (let i = 0; i < count; i += 1) {
            rows.push(createTableRow({ checked: false }));
        }
        return rows;
    }

    function createDefaultBottomRows() {
        return [
            createTableRow({
                checked: true,
                itemName: '루타모자',
                option: '3초',
                optionColor: '#34a853',
                cost: '18억',
                expectedProfit: '45억',
                sellPrice: '60억',
                note: ''
            }),
            createTableRow({
                checked: true,
                itemName: '루타모자',
                option: '2초/9퍼',
                optionColor: '#34a853',
                cost: '8억',
                expectedProfit: '40억',
                sellPrice: '50억',
                note: ''
            }),
            createTableRow({
                checked: true,
                itemName: '루타모자',
                option: '33퍼',
                optionColor: '#34a853',
                cost: '23억',
                expectedProfit: '',
                sellPrice: '',
                note: ''
            }),
            createTableRow({
                checked: true,
                itemName: '루타모자',
                option: '2초',
                optionColor: '#34a853',
                cost: '29억',
                expectedProfit: '',
                sellPrice: '',
                note: ''
            }),
            createTableRow({
                checked: true,
                itemName: '루타모자',
                option: '등업',
                optionColor: '#34a853',
                cost: '9억',
                expectedProfit: '',
                sellPrice: '',
                note: '미라클X'
            }),
            createTableRow(),
            createTableRow(),
            createTableRow(),
            createTableRow(),
            createTableRow()
        ];
    }

    function normalizeChipItem(raw, idx) {
        if (typeof raw === 'string') {
            return {
                id: `chip_${idx}_${raw}`,
                name: raw.trim(),
                date: '',
                memo: ''
            };
        }
        if (!raw || typeof raw !== 'object') return null;
        const name = String(raw.name || '').trim();
        if (!name) return null;
        return {
            id: String(raw.id || `chip_${idx}_${name}`),
            name,
            date: String(raw.date || '').trim(),
            memo: String(raw.memo || '').trim()
        };
    }

    function loadChipsState(storageKey) {
        try {
            if (typeof localStorage === 'undefined') {
                return { chips: [], selectedId: '' };
            }
            const raw = localStorage.getItem(storageKey);
            if (!raw) return { chips: [], selectedId: '' };
            const parsed = JSON.parse(raw);
            const list = Array.isArray(parsed?.chips)
                ? parsed.chips.map((item, idx) => normalizeChipItem(item, idx)).filter(Boolean)
                : [];
            const selectedId =
                typeof parsed?.selectedId === 'string' ? parsed.selectedId : '';
            return { chips: list, selectedId };
        } catch (err) {
            return { chips: [], selectedId: '' };
        }
    }

    function saveChipsState(storageKey, chips, selectedId) {
        try {
            if (typeof localStorage === 'undefined') return;
            localStorage.setItem(
                storageKey,
                JSON.stringify({ chips, selectedId })
            );
        } catch (err) {
            // 저장 실패 무시
        }
    }

    function loadJsonMap(storageKey) {
        try {
            if (typeof localStorage === 'undefined') return {};
            const raw = localStorage.getItem(storageKey);
            if (!raw) return {};
            const parsed = JSON.parse(raw);
            return parsed && typeof parsed === 'object' ? parsed : {};
        } catch (err) {
            return {};
        }
    }

    function saveJsonMap(storageKey, dataMap) {
        try {
            if (typeof localStorage === 'undefined') return;
            localStorage.setItem(storageKey, JSON.stringify(dataMap));
        } catch (err) {
            // 저장 실패 무시
        }
    }

    const initialChipsState = loadChipsState(ACCOUNT2_ETC_CHIPS_STORAGE_KEY);
    let etcSavedChips = initialChipsState.chips;
    account2SelectedChipId = initialChipsState.selectedId;

    let topDataByChip = loadJsonMap(ACCOUNT2_TOP_MAP_STORAGE_KEY);
    let bottomRowsByChip = loadJsonMap(ACCOUNT2_BOTTOM_MAP_STORAGE_KEY);
    let codiRowsBySlot = loadJsonMap(ACCOUNT2_CODI_ROWS_BY_SLOT_STORAGE_KEY);

    function getActiveCodiSlot() {
        const matched = ACCOUNT2_CODI_SLOTS.find((s) => s.key === account2ActiveCodiSlotKey);
        if (matched) return matched;
        account2ActiveCodiSlotKey = ACCOUNT2_CODI_SLOTS[0].key;
        return ACCOUNT2_CODI_SLOTS[0];
    }

    function getCodiRowsBySlotKey(slotKey) {
        const validSlot = ACCOUNT2_CODI_SLOTS.find((s) => s.key === slotKey) || ACCOUNT2_CODI_SLOTS[0];
        const key = validSlot.key;
        if (!Array.isArray(codiRowsBySlot[key]) || codiRowsBySlot[key].length === 0) {
            codiRowsBySlot = {
                ...codiRowsBySlot,
                [key]: createFreshCodiRows()
            };
            saveJsonMap(ACCOUNT2_CODI_ROWS_BY_SLOT_STORAGE_KEY, codiRowsBySlot);
        }
        return codiRowsBySlot[key].map((r) => createCodiRow(r));
    }

    function getCurrentCodiRows() {
        return getCodiRowsBySlotKey(getActiveCodiSlot().key);
    }

    function setCurrentCodiRows(nextRows) {
        const slotKey = getActiveCodiSlot().key;
        const normalized =
            Array.isArray(nextRows) && nextRows.length > 0
                ? nextRows.map((r) => createCodiRow(r))
                : [createCodiRow()];
        codiRowsBySlot = {
            ...codiRowsBySlot,
            [slotKey]: normalized
        };
        saveJsonMap(ACCOUNT2_CODI_ROWS_BY_SLOT_STORAGE_KEY, codiRowsBySlot);
        return normalized;
    }

    function getActiveChipKey() {
        if (
            account2SelectedChipId &&
            etcSavedChips.some((c) => c.id === account2SelectedChipId)
        ) {
            return account2SelectedChipId;
        }
        if (etcSavedChips.length > 0) {
            account2SelectedChipId = etcSavedChips[0].id;
            saveChipsState(ACCOUNT2_ETC_CHIPS_STORAGE_KEY, etcSavedChips, account2SelectedChipId);
            return account2SelectedChipId;
        }
        return '__default_chip__';
    }

    function getSelectedChipItem() {
        const key = getActiveChipKey();
        return etcSavedChips.find((c) => c.id === key) || null;
    }

    function initFreshWorkspaceForChip(chipId) {
        if (!chipId) return;
        topDataByChip = {
            ...topDataByChip,
            [chipId]: createFreshTopTableData()
        };
        bottomRowsByChip = {
            ...bottomRowsByChip,
            [chipId]: createFreshEmptyBottomRows()
        };
        saveJsonMap(ACCOUNT2_TOP_MAP_STORAGE_KEY, topDataByChip);
        saveJsonMap(ACCOUNT2_BOTTOM_MAP_STORAGE_KEY, bottomRowsByChip);
    }

    function deleteWorkspaceForChip(chipId) {
        if (!chipId) return;
        const nextTop = { ...topDataByChip };
        const nextBottom = { ...bottomRowsByChip };
        delete nextTop[chipId];
        delete nextBottom[chipId];
        topDataByChip = nextTop;
        bottomRowsByChip = nextBottom;
        saveJsonMap(ACCOUNT2_TOP_MAP_STORAGE_KEY, topDataByChip);
        saveJsonMap(ACCOUNT2_BOTTOM_MAP_STORAGE_KEY, bottomRowsByChip);
    }

    function getCurrentTopData() {
        const key = getActiveChipKey();
        if (!topDataByChip[key]) {
            topDataByChip[key] = createDefaultTopTableData();
            saveJsonMap(ACCOUNT2_TOP_MAP_STORAGE_KEY, topDataByChip);
        }
        return {
            ...createDefaultTopTableData(),
            ...topDataByChip[key]
        };
    }

    function setCurrentTopData(nextData) {
        const key = getActiveChipKey();
        topDataByChip = {
            ...topDataByChip,
            [key]: {
                ...createDefaultTopTableData(),
                ...nextData
            }
        };
        saveJsonMap(ACCOUNT2_TOP_MAP_STORAGE_KEY, topDataByChip);
    }

    function isCodiMode() {
        return getActiveFrameLabel() === '코디';
    }

    function getCurrentBottomRows() {
        const key = getActiveChipKey();
        if (!Array.isArray(bottomRowsByChip[key]) || bottomRowsByChip[key].length === 0) {
            bottomRowsByChip[key] = createDefaultBottomRows();
            saveJsonMap(ACCOUNT2_BOTTOM_MAP_STORAGE_KEY, bottomRowsByChip);
        }
        return bottomRowsByChip[key].map((r) => createTableRow(r));
    }

    function setCurrentBottomRows(nextRows) {
        const normalized =
            Array.isArray(nextRows) && nextRows.length > 0
                ? nextRows.map((r) => createTableRow(r))
                : [createTableRow()];

        const key = getActiveChipKey();
        bottomRowsByChip = {
            ...bottomRowsByChip,
            [key]: normalized
        };
        saveJsonMap(ACCOUNT2_BOTTOM_MAP_STORAGE_KEY, bottomRowsByChip);
        return normalized;
    }

    function parseNumberValue(raw) {
        const cleaned = String(raw ?? '')
            .replace(/,/g, '')
            .replace(/[^0-9.-]/g, '');
        if (!cleaned || cleaned === '-' || cleaned === '.' || cleaned === '-.') return null;
        const num = parseFloat(cleaned);
        return Number.isFinite(num) ? num : null;
    }

    function formatWonInputValue(raw) {
        const num = parseNumberValue(raw);
        if (num === null) return '';
        const intVal = Math.trunc(num);
        return `${intVal.toLocaleString('ko-KR')}원`;
    }

    function formatEokInputValue(raw) {
        const trimmed = String(raw ?? '').trim();
        if (!trimmed) return '';
        if (trimmed.endsWith('억') || trimmed.endsWith('원')) {
            return trimmed;
        }
        const num = parseNumberValue(trimmed);
        if (num === null) return trimmed;
        const formatted = Number.isInteger(num)
            ? num.toLocaleString('ko-KR')
            : String(Number(num.toFixed(4)));
        return `${formatted}억`;
    }

    function formatSumValue(sum) {
        if (!Number.isFinite(sum) || sum === 0) return '0억';
        const formatted = Number.isInteger(sum)
            ? sum.toLocaleString('ko-KR')
            : Number(sum.toFixed(2)).toLocaleString('ko-KR');
        return `${formatted}억`;
    }

    function formatCodiCashSum(sum) {
        if (!Number.isFinite(sum) || sum === 0) return '0원';
        const formatted = Number.isInteger(sum)
            ? sum.toLocaleString('ko-KR')
            : Number(sum.toFixed(2)).toLocaleString('ko-KR');
        return `${formatted}원`;
    }

    function computeCodiTotals(rows) {
        let cashSum = 0;
        let mesoSum = 0;

        rows.forEach((row) => {
            const cashText = String(row?.cash ?? '').trim();
            if (cashText) {
                const cNum = parseNumberValue(cashText);
                if (cNum !== null) cashSum += cNum;
            }
            const mesoText = String(row?.meso ?? '').trim();
            if (mesoText) {
                const mNum = parseNumberValue(mesoText);
                if (mNum !== null) mesoSum += mNum;
            }
        });

        return {
            cashTotalText: formatCodiCashSum(cashSum),
            mesoTotalText: formatSumValue(mesoSum)
        };
    }

    function syncCodiTopSummaryOnly(targetSlotKey = null) {
        if (!isCodiMode()) return;
        const topCard = document.getElementById('account2TopCard');
        if (!topCard) return;

        const slotsToUpdate = targetSlotKey
            ? ACCOUNT2_CODI_SLOTS.filter((s) => s.key === targetSlotKey)
            : ACCOUNT2_CODI_SLOTS;

        slotsToUpdate.forEach((slot) => {
            const totals = computeCodiTotals(getCodiRowsBySlotKey(slot.key));
            const colEl = topCard.querySelector(`.account2-codi-col[data-codi-slot="${slot.key}"]`);
            if (!colEl) return;
            const cashEl = colEl.querySelector('.account2-codi-cash-val');
            const mesoEl = colEl.querySelector('.account2-codi-meso-val');
            if (cashEl) cashEl.textContent = totals.cashTotalText;
            if (mesoEl) mesoEl.textContent = totals.mesoTotalText;
        });
    }

    function computeBottomTotals(rows) {
        const result = {};

        ACCOUNT2_AMOUNT_FIELDS.forEach((field) => {
            let total = 0;
            rows.forEach((row) => {
                if (!row?.checked) return;
                const text = String(row?.[field] ?? '').trim();
                if (!text) return;
                const num = parseNumberValue(text);
                if (num !== null) total += num;
            });
            result[field] = formatSumValue(total);
        });

        return result;
    }

    function computeTopSummaryFromSheet(topData, bottomTotals) {
        const mesoCostNum = parseNumberValue(bottomTotals.cost) ?? 0;
        const mesoSellNum = parseNumberValue(bottomTotals.sellPrice) ?? 0;

        const mesoCostEokText = formatSumValue(mesoCostNum);
        const mesoSellEokText = formatSumValue(mesoSellNum);

        const leftRateNum = parseNumberValue(topData.mesoRateBefore) ?? 0;
        const rightRateRawNum = parseNumberValue(topData.mesoRateAfter);
        const rightRateNum = rightRateRawNum !== null ? rightRateRawNum : leftRateNum;

        const mesoCostTrunc = Math.trunc(mesoCostNum);
        const mesoSellTrunc = Math.trunc(mesoSellNum);

        const cashCostNum = mesoCostTrunc * Math.trunc(leftRateNum);
        const cashSellNum = mesoSellTrunc * Math.trunc(rightRateNum);

        const cashCostText = `${cashCostNum.toLocaleString('ko-KR')}원`;
        const cashSellText = `${cashSellNum.toLocaleString('ko-KR')}원`;

        const profitRateText =
            cashCostNum !== 0
                ? `${(((cashSellNum - cashCostNum) / cashCostNum) * 100).toFixed(2)}%`
                : '0.00%';

        return {
            mesoCostEokText,
            mesoSellEokText,
            cashCostText,
            cashSellText,
            profitRateText
        };
    }

    function getAccount2CardWidth() {
        if (
            typeof ACCOUNT_SIDE_CARD_WIDTH === 'number' &&
            typeof ACCOUNT_CHIP_WIDTH === 'number'
        ) {
            return Math.max(
                200,
                1100 - ACCOUNT_CHIP_WIDTH - ACCOUNT_SIDE_CARD_WIDTH - ACCOUNT2_CARD_GAP * 2
            );
        }
        return 534;
    }

    function getAccount2TopCardWidth() {
        if (
            typeof ACCOUNT_CHIP_WIDTH === 'number' &&
            typeof ACCOUNT_SIDE_CARD_WIDTH === 'number'
        ) {
            return Math.max(
                200,
                1100 - ACCOUNT_CHIP_WIDTH - ACCOUNT_SIDE_CARD_WIDTH - ACCOUNT2_CARD_GAP * 2
            );
        }
        return 534;
    }

    function getAccount2TopCardHeight() {
        const summaryCard = document.querySelector('#accountBelowArea .account-summary-grid-card');
        if (summaryCard) {
            const h = Math.round(summaryCard.getBoundingClientRect().height);
            if (h >= 60) return h;
        }
        if (typeof ACCOUNT_SUMMARY_TABLE_HEIGHT === 'number') {
            return ACCOUNT_SUMMARY_TABLE_HEIGHT;
        }
        return ACCOUNT2_TOP_CARD_DEFAULT_HEIGHT;
    }

    function getActiveFrameLabel() {
        const state = typeof window.accountState !== 'undefined' ? window.accountState : null;
        if (state && Array.isArray(state.frames)) {
            const frameIdx = Number.isInteger(Number(state.activeIndex))
                ? Number(state.activeIndex)
                : 0;
            return String(state.frames[frameIdx]?.label || '').trim();
        }

        const activeEl = document.querySelector('#accountFrameList .account-frame-item.active');
        return String(activeEl?.querySelector('.account-frame-label')?.textContent || '').trim();
    }

    function isSupportedFrameTab(label) {
        return label === '기타' || label === '코디';
    }

    function escapeHtml(text) {
        return String(text ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    /* =========================================================
        기타 표 '아이템명' 호버 시 목록 개수 네모 박스 (11시 방향)
       ========================================================= */
    function hideAccount2ItemCountTooltip() {
        const box = document.getElementById('account2ItemCountTooltip');
        if (box) {
            box.style.display = 'none';
        }
    }

    function ensureAccount2ItemCountTooltip() {
        let box = document.getElementById('account2ItemCountTooltip');
        if (box) return box;

        box = document.createElement('div');
        box.id = 'account2ItemCountTooltip';
        box.className = 'account2-item-count-box';
        document.body.appendChild(box);
        return box;
    }

    function buildItemNameCountLines(rows) {
        const counts = new Map();
        (Array.isArray(rows) ? rows : []).forEach((row) => {
            const name = String(row?.itemName ?? '').trim();
            if (!name) return;
            counts.set(name, (counts.get(name) || 0) + 1);
        });

        const lines = [];
        counts.forEach((cnt, name) => {
            lines.push({ name, count: cnt });
        });
        return lines;
    }

    function showAccount2ItemCountTooltipAtCursor(clientX, clientY, rows) {
        const lines = buildItemNameCountLines(rows);
        if (lines.length === 0) {
            hideAccount2ItemCountTooltip();
            return;
        }

        const box = ensureAccount2ItemCountTooltip();
        // 1열: 아이템명(왼쪽 정렬) / 2열: 개수(오른쪽 정렬)
        box.innerHTML = lines
            .map((line) => (
                `<span class="account2-item-count-name">${escapeHtml(line.name)}</span>` +
                `<span class="account2-item-count-num">${line.count}개</span>`
            ))
            .join('');

        box.style.display = 'grid';
        box.style.visibility = 'hidden';
        box.style.left = '0px';
        box.style.top = '0px';

        const rect = box.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const offset = 10;

        // 마우스 기준 왼쪽 위(11시 방향) 배치 + 화면 밖으로 벗어나지 않게 보정
        let left = clientX - rect.width - offset;
        let top = clientY - rect.height - offset;

        if (left < 8) {
            left = Math.min(vw - rect.width - 8, clientX + offset);
        }
        if (top < 8) {
            top = Math.min(vh - rect.height - 8, clientY + offset);
        }

        left = Math.max(8, Math.min(left, vw - rect.width - 8));
        top = Math.max(8, Math.min(top, vh - rect.height - 8));

        box.style.left = `${Math.round(left)}px`;
        box.style.top = `${Math.round(top)}px`;
        box.style.visibility = 'visible';
    }

    function hideAccount2ChipContextMenu() {
        const menu = document.getElementById('account2ChipContextMenu');
        if (menu) menu.style.display = 'none';
        account2ChipCtxIndex = null;
    }

    function hideAccount2RowContextMenu() {
        const menu = document.getElementById('account2RowContextMenu');
        if (menu) menu.style.display = 'none';
        account2RowCtxIndex = null;
    }

    function hideAccount2ColorPicker() {
        const picker = document.getElementById('account2OptionColorPicker');
        if (picker) picker.style.display = 'none';
        account2ColorPickerState = null;
    }

    function refreshAllPanelsForActiveChip() {
        hideAccount2ColorPicker();
        hideAccount2RowContextMenu();
        hideAccount2ItemCountTooltip();
        const topCard = document.getElementById('account2TopCard');
        const mainCard = document.getElementById('account2RightCard');
        const label = getActiveFrameLabel();
        if (topCard && isSupportedFrameTab(label)) {
            if (label === '코디') {
                renderCodiTopCard(topCard);
            } else {
                renderEtcTopChip(topCard);
            }
        }
        if (mainCard && isSupportedFrameTab(label)) {
            if (label === '코디') {
                renderCodiBottomSheet(mainCard);
            } else {
                renderBottomItemSheet(mainCard);
            }
        }
    }

    function syncTopCalculatedValuesOnly() {
        if (isCodiMode()) return;
        const topCard = document.getElementById('account2TopCard');
        if (!topCard) return;
        const rows = getCurrentBottomRows();
        const totals = computeBottomTotals(rows);
        const topData = getCurrentTopData();
        const summary = computeTopSummaryFromSheet(topData, totals);

        const rateEl = topCard.querySelector('#account2ProfitRateDisplay');
        const costEokEl = topCard.querySelector('#account2AutoMesoCost');
        const sellEokEl = topCard.querySelector('#account2AutoMesoSell');
        const costWonEl = topCard.querySelector('#account2AutoCashCost');
        const sellWonEl = topCard.querySelector('#account2AutoCashSell');

        if (rateEl) rateEl.textContent = summary.profitRateText;
        if (costEokEl) costEokEl.textContent = summary.mesoCostEokText;
        if (sellEokEl) sellEokEl.textContent = summary.mesoSellEokText;
        if (costWonEl) costWonEl.textContent = summary.cashCostText;
        if (sellWonEl) sellWonEl.textContent = summary.cashSellText;
    }

    function ensureAccount2ChipContextMenu() {
        let menu = document.getElementById('account2ChipContextMenu');
        if (menu) return menu;

        menu = document.createElement('div');
        menu.id = 'account2ChipContextMenu';
        menu.className = 'account2-chip-ctx-menu';
        menu.innerHTML = `
            <div class="account2-chip-ctx-item" id="account2ChipEdit">정보변경</div>
            <div class="account2-chip-ctx-divider"></div>
            <div class="account2-chip-ctx-item" id="account2ChipMoveUp">▲ 위로 이동</div>
            <div class="account2-chip-ctx-item" id="account2ChipMoveDown">▼ 아래로 이동</div>
            <div class="account2-chip-ctx-divider"></div>
            <div class="account2-chip-ctx-item is-delete" id="account2ChipDelete">✕ 삭제</div>
        `;
        document.body.appendChild(menu);

        menu.addEventListener('mousedown', (e) => {
            e.stopPropagation();
        });

        document.getElementById('account2ChipEdit')?.addEventListener('click', () => {
            const idx = account2ChipCtxIndex;
            hideAccount2ChipContextMenu();
            if (idx === null || idx < 0 || idx >= etcSavedChips.length) return;
            account2DropdownOpen = true;
            account2EditingIndex = idx;
            const topCard = document.getElementById('account2TopCard');
            if (topCard && !isCodiMode() && isSupportedFrameTab(getActiveFrameLabel())) {
                renderEtcTopChip(topCard);
                requestAnimationFrame(() => {
                    topCard.querySelector('#account2ChipNameInput')?.focus();
                });
            }
        });

        document.getElementById('account2ChipMoveUp')?.addEventListener('click', () => {
            const idx = account2ChipCtxIndex;
            hideAccount2ChipContextMenu();
            if (idx === null || idx <= 0 || idx >= etcSavedChips.length) return;
            if (account2EditingIndex === idx) account2EditingIndex = idx - 1;
            else if (account2EditingIndex === idx - 1) account2EditingIndex = idx;
            const next = etcSavedChips.slice();
            const temp = next[idx - 1];
            next[idx - 1] = next[idx];
            next[idx] = temp;
            etcSavedChips = next;
            saveChipsState(
                ACCOUNT2_ETC_CHIPS_STORAGE_KEY,
                etcSavedChips,
                account2SelectedChipId
            );
            refreshAllPanelsForActiveChip();
        });

        document.getElementById('account2ChipMoveDown')?.addEventListener('click', () => {
            const idx = account2ChipCtxIndex;
            hideAccount2ChipContextMenu();
            if (idx === null || idx < 0 || idx >= etcSavedChips.length - 1) return;
            if (account2EditingIndex === idx) account2EditingIndex = idx + 1;
            else if (account2EditingIndex === idx + 1) account2EditingIndex = idx;
            const next = etcSavedChips.slice();
            const temp = next[idx + 1];
            next[idx + 1] = next[idx];
            next[idx] = temp;
            etcSavedChips = next;
            saveChipsState(
                ACCOUNT2_ETC_CHIPS_STORAGE_KEY,
                etcSavedChips,
                account2SelectedChipId
            );
            refreshAllPanelsForActiveChip();
        });

        document.getElementById('account2ChipDelete')?.addEventListener('click', () => {
            const idx = account2ChipCtxIndex;
            hideAccount2ChipContextMenu();
            if (idx === null || idx < 0 || idx >= etcSavedChips.length) return;
            if (account2EditingIndex === idx) account2EditingIndex = null;
            else if (account2EditingIndex !== null && account2EditingIndex > idx) {
                account2EditingIndex -= 1;
            }
            const removed = etcSavedChips[idx];
            deleteWorkspaceForChip(removed.id);
            etcSavedChips = etcSavedChips.filter((_, i) => i !== idx);
            if (account2SelectedChipId === removed.id) {
                account2SelectedChipId = etcSavedChips[0]?.id || '';
            }
            saveChipsState(
                ACCOUNT2_ETC_CHIPS_STORAGE_KEY,
                etcSavedChips,
                account2SelectedChipId
            );
            refreshAllPanelsForActiveChip();
        });

        return menu;
    }

    function ensureAccount2RowContextMenu() {
        let menu = document.getElementById('account2RowContextMenu');
        if (menu) return menu;

        menu = document.createElement('div');
        menu.id = 'account2RowContextMenu';
        menu.className = 'account2-chip-ctx-menu';
        menu.innerHTML = `
            <div class="account2-chip-ctx-item" id="account2RowMoveUp">▲ 위로 이동</div>
            <div class="account2-chip-ctx-item" id="account2RowMoveDown">▼ 아래로 이동</div>
            <div class="account2-chip-ctx-divider"></div>
            <div class="account2-chip-ctx-item is-delete" id="account2RowDelete">✕ 삭제</div>
        `;
        document.body.appendChild(menu);

        menu.addEventListener('mousedown', (e) => {
            e.stopPropagation();
        });

        document.getElementById('account2RowMoveUp')?.addEventListener('click', () => {
            const idx = account2RowCtxIndex;
            hideAccount2RowContextMenu();
            const mainCard = document.getElementById('account2RightCard');
            if (!isSupportedFrameTab(getActiveFrameLabel())) return;

            if (isCodiMode()) {
                const slotKey = getActiveCodiSlot().key;
                const rows = getCurrentCodiRows();
                if (idx === null || idx <= 0 || idx >= rows.length) return;
                const next = rows.slice();
                const temp = next[idx - 1];
                next[idx - 1] = next[idx];
                next[idx] = temp;
                setCurrentCodiRows(next);
                if (mainCard) renderCodiBottomSheet(mainCard);
                syncCodiTopSummaryOnly(slotKey);
                return;
            }

            const rows = getCurrentBottomRows();
            if (idx === null || idx <= 0 || idx >= rows.length) return;
            const next = rows.slice();
            const temp = next[idx - 1];
            next[idx - 1] = next[idx];
            next[idx] = temp;
            setCurrentBottomRows(next);
            if (mainCard) renderBottomItemSheet(mainCard);
        });

        document.getElementById('account2RowMoveDown')?.addEventListener('click', () => {
            const idx = account2RowCtxIndex;
            hideAccount2RowContextMenu();
            const mainCard = document.getElementById('account2RightCard');
            if (!isSupportedFrameTab(getActiveFrameLabel())) return;

            if (isCodiMode()) {
                const slotKey = getActiveCodiSlot().key;
                const rows = getCurrentCodiRows();
                if (idx === null || idx < 0 || idx >= rows.length - 1) return;
                const next = rows.slice();
                const temp = next[idx + 1];
                next[idx + 1] = next[idx];
                next[idx] = temp;
                setCurrentCodiRows(next);
                if (mainCard) renderCodiBottomSheet(mainCard);
                syncCodiTopSummaryOnly(slotKey);
                return;
            }

            const rows = getCurrentBottomRows();
            if (idx === null || idx < 0 || idx >= rows.length - 1) return;
            const next = rows.slice();
            const temp = next[idx + 1];
            next[idx + 1] = next[idx];
            next[idx] = temp;
            setCurrentBottomRows(next);
            if (mainCard) renderBottomItemSheet(mainCard);
        });

        document.getElementById('account2RowDelete')?.addEventListener('click', () => {
            const idx = account2RowCtxIndex;
            hideAccount2RowContextMenu();
            const mainCard = document.getElementById('account2RightCard');
            if (!isSupportedFrameTab(getActiveFrameLabel())) return;

            if (isCodiMode()) {
                const slotKey = getActiveCodiSlot().key;
                const rows = getCurrentCodiRows();
                if (idx === null || idx < 0 || idx >= rows.length) return;
                const next = rows.filter((_, i) => i !== idx);
                setCurrentCodiRows(next.length > 0 ? next : [createCodiRow()]);
                if (mainCard) renderCodiBottomSheet(mainCard);
                syncCodiTopSummaryOnly(slotKey);
                return;
            }

            const rows = getCurrentBottomRows();
            if (idx === null || idx < 0 || idx >= rows.length) return;
            const next = rows.filter((_, i) => i !== idx);
            setCurrentBottomRows(next.length > 0 ? next : [createTableRow()]);
            if (mainCard) renderBottomItemSheet(mainCard);
        });

        return menu;
    }

    function ensureAccount2ColorPicker() {
        let picker = document.getElementById('account2OptionColorPicker');
        if (picker) return picker;

        picker = document.createElement('div');
        picker.id = 'account2OptionColorPicker';
        picker.className = 'account2-color-palette';
        picker.innerHTML = ACCOUNT2_OPTION_COLORS.map(
            (hex) => `
            <button
                type="button"
                class="account2-color-card"
                data-color-hex="${hex}"
                title="${hex}"
            >
                <span class="account2-color-swatch" style="background-color:${hex};"></span>
            </button>
        `
        ).join('');
        document.body.appendChild(picker);

        picker.addEventListener('mousedown', (e) => {
            e.stopPropagation();
        });

        picker.querySelectorAll('.account2-color-card').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const hex = String(btn.dataset.colorHex || '');
                const rowIdx = account2ColorPickerState?.rowIndex;
                hideAccount2ColorPicker();
                const rows = getCurrentBottomRows();
                if (!hex || typeof rowIdx !== 'number' || rowIdx < 0 || rowIdx >= rows.length) {
                    return;
                }
                const nextRows = rows.slice();
                nextRows[rowIdx] = { ...nextRows[rowIdx], optionColor: hex };
                setCurrentBottomRows(nextRows);

                const mainCard = document.getElementById('account2RightCard');
                const optInput = mainCard?.querySelector(
                    `input[data-row-index="${rowIdx}"][data-col-field="option"]`
                );
                if (optInput) {
                    optInput.style.color = hex;
                    optInput.focus();
                }
            });
        });

        return picker;
    }

    function openAccount2RowContextMenu(e, index, totalCount = null) {
        const count =
            typeof totalCount === 'number' ? totalCount : getCurrentBottomRows().length;
        if (index < 0 || index >= count) return;
        hideAccount2ChipContextMenu();
        hideAccount2ColorPicker();
        hideAccount2ItemCountTooltip();

        const menu = ensureAccount2RowContextMenu();
        account2RowCtxIndex = index;

        menu.style.display = 'block';
        menu.style.visibility = 'hidden';
        menu.style.left = '0px';
        menu.style.top = '0px';

        const rect = menu.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        let left = e.clientX;
        let top = e.clientY;
        if (left + rect.width > vw - 8) left = Math.max(8, vw - rect.width - 8);
        if (top + rect.height > vh - 8) top = Math.max(8, vh - rect.height - 8);

        menu.style.left = `${Math.round(left)}px`;
        menu.style.top = `${Math.round(top)}px`;
        menu.style.visibility = 'visible';
    }

    function openAccount2ColorPickerForInput(inputEl, rowIndex) {
        const rows = getCurrentBottomRows();
        if (!inputEl || rowIndex < 0 || rowIndex >= rows.length) return;
        hideAccount2ChipContextMenu();
        hideAccount2RowContextMenu();
        hideAccount2ItemCountTooltip();

        const picker = ensureAccount2ColorPicker();
        const currentColor = rows[rowIndex]?.optionColor || '#34a853';
        account2ColorPickerState = { rowIndex };

        picker.querySelectorAll('.account2-color-card').forEach((card) => {
            const isSelected = card.dataset.colorHex === currentColor;
            card.classList.toggle('is-active', isSelected);
        });

        picker.style.display = 'flex';
        picker.style.visibility = 'hidden';
        picker.style.left = '0px';
        picker.style.top = '0px';

        const inputRect = inputEl.getBoundingClientRect();
        const pickerRect = picker.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        let left = inputRect.left + inputRect.width / 2 - pickerRect.width / 2;
        if (left + pickerRect.width > vw - 8) left = vw - pickerRect.width - 8;
        if (left < 8) left = 8;

        let top = inputRect.bottom + 6;
        if (top + pickerRect.height > vh - 8) {
            top = Math.max(8, inputRect.top - pickerRect.height - 6);
        }

        picker.style.left = `${Math.round(left)}px`;
        picker.style.top = `${Math.round(top)}px`;
        picker.style.visibility = 'visible';
    }

    function openAccount2ChipContextMenu(e, index) {
        if (index < 0 || index >= etcSavedChips.length) return;
        hideAccount2RowContextMenu();
        hideAccount2ColorPicker();
        hideAccount2ItemCountTooltip();

        const menu = ensureAccount2ChipContextMenu();
        account2ChipCtxIndex = index;

        menu.style.display = 'block';
        menu.style.visibility = 'hidden';
        menu.style.left = '0px';
        menu.style.top = '0px';

        const rect = menu.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        let left = e.clientX;
        let top = e.clientY;
        if (left + rect.width > vw - 8) left = Math.max(8, vw - rect.width - 8);
        if (top + rect.height > vh - 8) top = Math.max(8, vh - rect.height - 8);

        menu.style.left = `${Math.round(left)}px`;
        menu.style.top = `${Math.round(top)}px`;
        menu.style.visibility = 'visible';
    }

    function isPrintableOrImeKey(e) {
        if (e.ctrlKey || e.metaKey || e.altKey) return false;
        if (e.key === 'Process' || e.key === 'Unidentified') return true;
        return typeof e.key === 'string' && e.key.length === 1;
    }

    function bindOverwriteOnFirstInput(inputEl, onChangeCallback) {
        let shouldClearOnNextChar = false;

        inputEl.addEventListener('focus', () => {
            shouldClearOnNextChar = inputEl.value.length > 0;
        });

        inputEl.addEventListener('keydown', (e) => {
            if (shouldClearOnNextChar && isPrintableOrImeKey(e)) {
                shouldClearOnNextChar = false;
                inputEl.value = '';
                onChangeCallback('');
            }
        });

        inputEl.addEventListener('input', () => {
            shouldClearOnNextChar = false;
            onChangeCallback(inputEl.value);
        });

        inputEl.addEventListener('blur', () => {
            shouldClearOnNextChar = false;
        });
    }

    function injectAccount2Styles() {
        const mainWidth = getAccount2CardWidth();
        const topWidth = getAccount2TopCardWidth();
        const topHeight = getAccount2TopCardHeight();

        let style = document.getElementById('account2CardStyles');
        if (!style) {
            style = document.createElement('style');
            style.id = 'account2CardStyles';
            document.head.appendChild(style);
        }

        style.textContent = `
            #accountBelowArea .account-top-header-row,
            #accountBelowArea .account-month-row {
                width: 1100px;
                max-width: 1100px;
                box-sizing: border-box;
            }

            .account2-top-card {
                position: relative;
                width: ${topWidth}px;
                max-width: ${topWidth}px;
                flex: 0 0 ${topWidth}px;
                height: ${topHeight}px;
                min-height: ${topHeight}px;
                padding: 0;
                background-color: #ffffff;
                border: none;
                border-radius: 16px;
                box-shadow: 0 4px 14px rgba(130, 108, 45, 0.08);
                box-sizing: border-box;
                display: flex;
                align-items: center;
                overflow: visible;
            }

            .account2-top-row-layout {
                display: flex;
                align-items: center;
                width: 100%;
                height: 100%;
                min-width: 0;
            }

            .account2-top-chip-anchor {
                position: relative;
                display: flex;
                flex-direction: column;
                align-items: stretch;
                justify-content: center;
                flex: 0 0 ${ACCOUNT2_LEFT_PANEL_WIDTH}px;
                width: ${ACCOUNT2_LEFT_PANEL_WIDTH}px;
                height: 100%;
            }

            .account2-name-chip {
                width: 100%;
                height: 100%;
                padding: 8px 5px;
                border: none;
                border-radius: 16px 0 0 16px;
                background: linear-gradient(180deg, #eef3e1 0%, #dde6c5 60%, #d1dca9 100%);
                color: #495232;
                font-family: inherit;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 3px;
                text-align: center;
                cursor: pointer;
                box-sizing: border-box;
                overflow: hidden;
                box-shadow:
                    inset 0 1px 1px rgba(255, 255, 255, 0.75),
                    inset 0 -1.5px 2.5px rgba(84, 98, 48, 0.16);
            }

            .account2-name-chip:hover {
                background: linear-gradient(180deg, #e7edd6 0%, #d5dfb9 60%, #c8d49d 100%);
            }

            .account2-main-chip-title {
                font-size: 15px;
                font-weight: 800;
                line-height: 1.2;
                color: #495232;
                max-width: 100%;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .account2-main-chip-sub {
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 1.5px;
                font-size: 10px;
                font-weight: 500;
                line-height: 1.22;
                color: #6b764e;
                max-width: 100%;
            }

            .account2-main-chip-sub-line {
                max-width: 100%;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .account2-top-columns {
                flex: 1 1 auto;
                min-width: 0;
                height: 100%;
                padding: 15px 12px 8px 0;
                display: grid;
                grid-template-columns: 92px 154px 1fr;
                align-items: stretch;
                box-sizing: border-box;
            }

            .account2-top-col {
                height: 100%;
                min-width: 0;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: flex-start;
                box-sizing: border-box;
            }

            .account2-top-col--divider {
                border-right: 1px solid #ece5ce;
                padding: 0 6px;
            }

            .account2-top-col--pair {
                padding-left: 8px;
                align-items: stretch;
            }

            .account2-section-title {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                height: 22px;
                padding: 0 10px;
                border-radius: 999px;
                background-color: #fbf3d6;
                border: 1px solid #e6dec0;
                font-size: 12px;
                font-weight: 700;
                color: #5c4f28;
                line-height: 22px;
                white-space: nowrap;
                text-align: center;
                box-sizing: border-box;
            }

            .account2-pair-header-grid {
                display: grid;
                grid-template-columns: 1fr 16px 1fr;
                align-items: center;
                justify-items: center;
                width: 100%;
            }

            .account2-header-title-left {
                grid-column: 1;
                justify-self: center;
            }

            .account2-header-title-right {
                grid-column: 3;
                justify-self: center;
            }

            .account2-rate-value {
                font-size: 18px;
                font-weight: 800;
                color: #d46a6a;
                line-height: 1.2;
                white-space: nowrap;
                margin-top: 21px;
            }

            .account2-arrow-pair {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 3px;
                width: 100%;
                min-width: 0;
                margin-top: 19px;
            }

            .account2-green-arrow {
                color: #7ea345;
                font-size: 13px;
                font-weight: 800;
                line-height: 1;
                flex: 0 0 auto;
                user-select: none;
            }

            .account2-pair-input {
                width: 100%;
                min-width: 0;
                height: 24px;
                padding: 0 2px;
                border: none;
                border-radius: 5px;
                background-color: transparent;
                color: #495232;
                font-family: inherit;
                font-size: 12.5px;
                font-weight: 800;
                text-align: center;
                outline: none;
                box-sizing: border-box;
            }

            .account2-pair-input:hover,
            .account2-pair-input:focus {
                background-color: #fbf8ed;
            }

            .account2-single-arrow-grid {
                display: grid;
                grid-template-columns: 1fr 16px 1fr;
                grid-template-rows: 19px 23px;
                align-items: center;
                row-gap: 5px;
                margin-top: 10px;
                width: 100%;
                min-width: 0;
            }

            .account2-single-arrow-center {
                grid-column: 2;
                grid-row: 1 / 3;
                align-self: center;
                color: #7ea345;
                font-size: 13px;
                font-weight: 800;
                line-height: 1;
                text-align: center;
                user-select: none;
                transform: translateY(-3px);
            }

            .account2-auto-value {
                width: 100%;
                min-width: 0;
                height: 19px;
                padding: 0 2px;
                color: #495232;
                font-size: 12.5px;
                font-weight: 800;
                text-align: center;
                line-height: 19px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                user-select: none;
                box-sizing: border-box;
            }

            .account2-auto-value--won {
                height: 23px;
                line-height: 23px;
                align-self: end;
            }

            /* 코디 상단 카드 */
            .account2-codi-grid-6 {
                flex: 1 1 auto;
                width: 100%;
                height: 100%;
                padding: 15px 12px 10px 12px;
                display: grid;
                grid-template-columns: repeat(6, minmax(0, 1fr));
                align-items: stretch;
                box-sizing: border-box;
            }

            .account2-codi-col {
                position: relative;
                width: 100%;
                height: 100%;
                min-width: 0;
                padding: 0 4px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: flex-start;
                box-sizing: border-box;
            }

            .account2-codi-col:not(:last-child) {
                border-right: 1px solid #ece5ce;
            }

            .account2-codi-title-btn {
                flex: 0 0 22px;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 100%;
                max-width: 64px;
                height: 22px;
                padding: 0 6px;
                margin: 0 auto;
                border-radius: 999px;
                background-color: #fbf3d6;
                border: 1px solid #e6dec0;
                font-family: inherit;
                font-size: 11px;
                font-weight: 700;
                color: #5c4f28;
                line-height: 20px;
                white-space: nowrap;
                text-align: center;
                cursor: pointer;
                box-sizing: border-box;
            }

            .account2-codi-title-btn:hover {
                background-color: #f6ebc4;
            }

            .account2-codi-title-btn.is-active {
                background-color: #dde6c5;
                border-color: #97a872;
                color: #495232;
                font-weight: 800;
            }

            .account2-codi-center-amounts {
                flex: 1 1 auto;
                width: 100%;
                min-height: 0;
                padding-top: 12px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 11px;
                box-sizing: border-box;
            }

            .account2-codi-amount-line {
                width: 100%;
                font-size: 11.5px;
                font-weight: 800;
                color: #495232;
                text-align: center;
                line-height: 1.25;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            /* 코디 아래 카드: 이름/캐쉬/메소/비고 표 + 열 구분선 좌우 여백 */
            .account2-codi-sheet {
                width: 100%;
                height: 100%;
                display: flex;
                flex-direction: column;
                min-height: 0;
                background-color: #ffffff;
            }

            .account2-codi-grid-head {
                flex: 0 0 36px;
                height: 36px;
                padding-right: 12px;
                display: grid;
                grid-template-columns: ${ACCOUNT2_CODI_SHEET_COLUMNS};
                align-items: center;
                background-color: #d9e5be;
                border-bottom: 1px solid #c6d4a7;
                box-sizing: border-box;
            }

            .account2-codi-grid-head .account2-item-head-cell {
                position: relative;
                height: 100%;
            }


            .account2-codi-grid-body {
                flex: 1 1 auto;
                min-height: 0;
                overflow-y: scroll;
                scrollbar-gutter: stable;
                background-color: #ffffff;
            }

            .account2-codi-grid-body::-webkit-scrollbar {
                width: 10px;
                height: 10px;
            }

            .account2-codi-grid-body::-webkit-scrollbar-track {
                background: transparent;
            }

            .account2-codi-grid-body::-webkit-scrollbar-thumb {
                background-color: #c2ceb0;
                border-radius: 999px;
                border: 2px solid #ffffff;
            }

            .account2-codi-grid-body::-webkit-scrollbar-thumb:hover {
                background-color: #aebc99;
            }

            .account2-codi-grid-body::-webkit-scrollbar-button {
                display: none;
                width: 0;
                height: 0;
            }

            .account2-codi-data-row {
                height: 38px;
                display: grid;
                grid-template-columns: ${ACCOUNT2_CODI_SHEET_COLUMNS};
                align-items: stretch;
                background-color: #ffffff;
                /* 가로 구분선: 오른쪽(스크롤바 자리 10px)과 같게 왼쪽도 10px 띄움 */
                border-bottom: 1px solid transparent;
                background-image: linear-gradient(#efe9d4, #efe9d4);
                background-repeat: no-repeat;
                background-origin: border-box;
                background-position: right bottom;
                background-size: calc(100% - 10px) 1px;
                box-sizing: border-box;
            }

            .account2-codi-data-row:hover {
                background-color: #fcfaf2;
            }

            .account2-codi-cell {
                position: relative;
                display: flex;
                align-items: center;
                height: 100%;
                min-width: 0;
                padding: 0 3px;
                box-sizing: border-box;
            }


            .account2-chip-box {
                position: absolute;
                top: calc(100% + 6px);
                left: 8px;
                width: 280px;
                padding: 8px;
                background-color: #ffffff;
                border: 1.5px solid #dfd3aa;
                border-radius: 10px;
                box-shadow: 0 8px 20px rgba(130, 108, 45, 0.16);
                z-index: 500;
                box-sizing: border-box;
                display: flex;
                flex-direction: column;
                gap: 6px;
            }

            .account2-chip-list {
                display: flex;
                flex-direction: column;
                gap: 5px;
                max-height: 168px;
                overflow-y: scroll;
                scrollbar-gutter: stable;
                padding-right: 2px;
            }

            .account2-chip-list::-webkit-scrollbar {
                width: 10px;
                height: 10px;
            }

            .account2-chip-list::-webkit-scrollbar-track {
                background: transparent;
            }

            .account2-chip-list::-webkit-scrollbar-thumb {
                background-color: #c2ceb0;
                border-radius: 999px;
                border: 2px solid #ffffff;
            }

            .account2-chip-list::-webkit-scrollbar-thumb:hover {
                background-color: #aebc99;
            }

            .account2-chip-list::-webkit-scrollbar-button {
                display: none;
                width: 0;
                height: 0;
            }

            .account2-chip-option {
                width: 100%;
                flex: 0 0 auto;
                min-height: 40px;
                padding: 6px 10px;
                border-radius: 9px;
                border: 1px solid #e6dec0;
                background-color: #fcfaf2;
                color: #495232;
                font-family: inherit;
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                justify-content: center;
                gap: 2px;
                cursor: pointer;
                text-align: left;
                box-sizing: border-box;
            }

            .account2-chip-option:hover {
                background-color: #f5efe0;
            }

            .account2-chip-option.is-selected {
                background-color: #eef3e3;
                border-color: #97a872;
            }

            .account2-option-title {
                font-size: 14px;
                font-weight: 800;
                line-height: 1.25;
                color: #495232;
                max-width: 100%;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .account2-option-sub {
                font-size: 11px;
                font-weight: 400;
                line-height: 1.25;
                color: #a39a82;
                max-width: 100%;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .account2-chip-empty {
                font-size: 11.5px;
                color: #8a7e5c;
                padding: 4px;
            }

            .account2-chip-add-form {
                display: flex;
                flex-direction: column;
                gap: 5px;
                padding-top: 6px;
                border-top: 1px solid #efe9d4;
            }

            .account2-chip-add-row {
                display: flex;
                gap: 5px;
            }

            .account2-chip-input {
                flex: 1 1 auto;
                min-width: 0;
                height: 26px;
                padding: 0 8px;
                border: 1px solid #d8cfa8;
                border-radius: 6px;
                font-family: inherit;
                font-size: 12px;
                color: #495232;
                outline: none;
                box-sizing: border-box;
            }

            .account2-chip-input:focus {
                border-color: #97a872;
            }

            .account2-chip-save-btn {
                height: 26px;
                padding: 0 10px;
                border: 1px solid #8e9f69;
                border-radius: 6px;
                background-color: #97a872;
                color: #fffdf5;
                font-family: inherit;
                font-size: 11.5px;
                font-weight: 800;
                cursor: pointer;
                flex: 0 0 auto;
            }

            .account2-chip-ctx-menu {
                position: fixed;
                display: none;
                width: 140px;
                background-color: #ffffff;
                border: 1.5px solid #dfd3aa;
                border-radius: 8px;
                box-shadow: 0 8px 20px rgba(68, 82, 38, 0.22);
                z-index: 10020;
                overflow: hidden;
                box-sizing: border-box;
            }

            .account2-chip-ctx-item {
                padding: 8px 12px;
                font-size: 12px;
                font-weight: 700;
                color: #495232;
                cursor: pointer;
                user-select: none;
            }

            .account2-chip-ctx-item:hover {
                background-color: #f4f7ec;
            }

            .account2-chip-ctx-divider {
                height: 1px;
                background-color: #efe9d4;
                margin: 0;
            }

            .account2-chip-ctx-item.is-delete {
                color: #b84252;
            }

            .account2-chip-ctx-item.is-delete:hover {
                background-color: #fdf0f2;
            }

            .account2-color-palette {
                position: fixed;
                display: none;
                align-items: center;
                gap: 4px;
                padding: 5px;
                background-color: #ffffff;
                border: 1.5px solid #dfd3aa;
                border-radius: 8px;
                box-shadow: 0 6px 16px rgba(68, 82, 38, 0.18);
                z-index: 10030;
                box-sizing: border-box;
            }

            .account2-color-card {
                width: 22px;
                height: 22px;
                padding: 0;
                border: 1px solid #e6dec0;
                border-radius: 5px;
                background-color: transparent;
                cursor: pointer;
                display: flex;
                align-items: stretch;
                justify-content: stretch;
                overflow: hidden;
                box-sizing: border-box;
            }

            .account2-color-card:hover {
                border-color: #495232;
                transform: scale(1.06);
            }

            .account2-color-card.is-active {
                border: 2px solid #495232;
            }

            .account2-color-swatch {
                width: 100%;
                height: 100%;
                display: block;
            }

            .account2-item-count-box {
                position: fixed;
                display: none;
                min-width: 120px;
                max-width: 280px;
                grid-template-columns: minmax(0, 1fr) auto;
                column-gap: 22px;
                row-gap: 3px;
                align-items: center;
                padding: 8px 12px;
                background-color: #fffdf6;
                border: 1.5px solid #d7c99b;
                border-radius: 8px;
                box-shadow: 0 6px 18px rgba(73, 82, 50, 0.18);
                color: #3f482b;
                font-size: 12px;
                font-weight: 700;
                line-height: 1.45;
                z-index: 10040;
                pointer-events: none;
                box-sizing: border-box;
            }

            .account2-item-count-name {
                text-align: left;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .account2-item-count-num {
                text-align: right;
                white-space: nowrap;
            }

            .account2-right-card {
                position: relative;
                width: ${mainWidth}px;
                max-width: ${mainWidth}px;
                flex: 0 0 ${mainWidth}px;
                height: ${ACCOUNT2_CARD_DEFAULT_HEIGHT}px;
                min-height: ${ACCOUNT2_CARD_DEFAULT_HEIGHT}px;
                background-color: #ffffff;
                border: none;
                border-radius: 14px;
                box-shadow: 0 4px 16px rgba(130, 108, 45, 0.07);
                box-sizing: border-box;
                overflow: hidden;
                display: flex;
                flex-direction: column;
            }

            .account2-item-sheet {
                width: 100%;
                height: 100%;
                display: flex;
                flex-direction: column;
                min-height: 0;
                background-color: #ffffff;
            }

            .account2-item-grid-head {
                flex: 0 0 36px;
                height: 36px;
                padding-right: 12px;
                display: grid;
                grid-template-columns: ${ACCOUNT2_SHEET_COLUMNS};
                align-items: center;
                background-color: #d9e5be;
                border-bottom: 1px solid #c6d4a7;
                box-sizing: border-box;
            }

            .account2-item-head-cell {
                position: relative;
                height: 100%;
                font-size: 12px;
                font-weight: 800;
                color: #495232;
                text-align: center;
                white-space: nowrap;
                display: flex;
                align-items: center;
                justify-content: center;
                box-sizing: border-box;
            }

            /* 기타 표 헤더: 체크박스 열(1열)은 유지하고 2열~7열 구분선 위아래 여백 추가 */

            .account2-check-box {
                width: 15px;
                height: 15px;
                accent-color: #859b59;
                cursor: pointer;
                margin: 0;
            }

            .account2-item-grid-body {
                flex: 1 1 auto;
                min-height: 0;
                overflow-y: scroll;
                scrollbar-gutter: stable;
                background-color: #ffffff;
            }

            .account2-item-grid-body::-webkit-scrollbar {
                width: 10px;
                height: 10px;
            }

            .account2-item-grid-body::-webkit-scrollbar-track {
                background: transparent;
            }

            .account2-item-grid-body::-webkit-scrollbar-thumb {
                background-color: #c2ceb0;
                border-radius: 999px;
                border: 2px solid #ffffff;
            }

            .account2-item-grid-body::-webkit-scrollbar-thumb:hover {
                background-color: #aebc99;
            }

            .account2-item-grid-body::-webkit-scrollbar-button {
                display: none;
                width: 0;
                height: 0;
            }

            .account2-item-row {
                height: 38px;
                display: grid;
                grid-template-columns: ${ACCOUNT2_SHEET_COLUMNS};
                align-items: stretch;
                background-color: #ffffff;
                /* 가로 구분선: 오른쪽(스크롤바 자리 10px)과 같게 왼쪽도 10px 띄움 (체크박스 열은 그대로) */
                border-bottom: 1px solid transparent;
                background-image: linear-gradient(#efe9d4, #efe9d4);
                background-repeat: no-repeat;
                background-origin: border-box;
                background-position: right bottom;
                background-size: calc(100% - 10px) 1px;
                box-sizing: border-box;
            }

            .account2-item-row:hover {
                background-color: #fcfaf2;
            }

            .account2-check-wrap {
                display: flex;
                align-items: center;
                justify-content: center;
                height: 100%;
            }

            /* 기타 표 데이터 셀: 체크박스 열(1열)은 건드리지 않고 2열~7열 구분선 좌우 여백 적용 */
            .account2-item-cell {
                position: relative;
                display: flex;
                align-items: center;
                height: 100%;
                min-width: 0;
                padding: 0 3px;
                box-sizing: border-box;
            }


            .account2-row-input {
                width: 100%;
                height: 100%;
                padding: 0 4px;
                border: none;
                background-color: transparent;
                color: #495232;
                font-family: inherit;
                font-size: 12px;
                font-weight: 600;
                text-align: center;
                outline: none;
                box-sizing: border-box;
            }

            .account2-row-input:focus {
                background-color: #fbf8ed;
            }

            .account2-row-input--option {
                font-weight: 700;
                cursor: pointer;
            }

            .account2-item-total-row {
                flex: 0 0 38px;
                height: 38px;
                padding-right: 12px;
                display: grid;
                grid-template-columns: ${ACCOUNT2_SHEET_COLUMNS};
                align-items: center;
                background-color: #f7f3e4;
                border-top: 1.5px solid #dfd3aa;
                box-sizing: border-box;
            }

            .account2-total-label {
                grid-column: 1 / 3;
                font-size: 12px;
                font-weight: 800;
                color: #495232;
                text-align: right;
                white-space: nowrap;
                padding-right: 18px;
                box-sizing: border-box;
            }

            .account2-total-val {
                font-size: 12px;
                font-weight: 800;
                color: #495232;
                text-align: center;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                padding: 0 4px;
            }
        `;
    }

    function syncAccount2CardHeight(mainCard, topCard) {
        const monthCard = document.querySelector('#accountBelowArea .account-month-card');
        if (mainCard && monthCard) {
            const measured = monthCard.getBoundingClientRect().height;
            const targetHeight =
                measured && measured >= 400 ? Math.round(measured) : ACCOUNT2_CARD_DEFAULT_HEIGHT;
            mainCard.style.height = `${targetHeight}px`;
            mainCard.style.minHeight = `${targetHeight}px`;
        }

        if (topCard) {
            const topHeight = getAccount2TopCardHeight();
            topCard.style.height = `${topHeight}px`;
            topCard.style.minHeight = `${topHeight}px`;
        }
    }

    function ensureAccount2Cards() {
        const topHeaderRow = document.querySelector('#accountBelowArea .account-top-header-row');
        const monthRow = document.querySelector('#accountBelowArea .account-month-row');
        if (!topHeaderRow || !monthRow) return { topCard: null, mainCard: null };

        let topCard = topHeaderRow.querySelector('#account2TopCard');
        if (!topCard) {
            topCard = document.createElement('div');
            topCard.id = 'account2TopCard';
            topCard.className = 'account2-top-card';
            topHeaderRow.appendChild(topCard);
        }

        let mainCard = monthRow.querySelector('#account2RightCard');
        if (!mainCard) {
            mainCard = document.createElement('div');
            mainCard.id = 'account2RightCard';
            mainCard.className = 'account2-right-card';
            monthRow.appendChild(mainCard);
        }

        const mainWidth = getAccount2CardWidth();
        mainCard.style.width = `${mainWidth}px`;
        mainCard.style.maxWidth = `${mainWidth}px`;
        mainCard.style.flex = `0 0 ${mainWidth}px`;

        const topWidth = getAccount2TopCardWidth();
        topCard.style.width = `${topWidth}px`;
        topCard.style.maxWidth = `${topWidth}px`;
        topCard.style.flex = `0 0 ${topWidth}px`;

        syncAccount2CardHeight(mainCard, topCard);
        return { topCard, mainCard };
    }

    function renderCodiBottomSheet(mainCard, focusRowIndex = null, focusField = 'name') {
        if (!mainCard) return;

        const activeSlotKey = getActiveCodiSlot().key;
        const rows = getCurrentCodiRows();

        mainCard.innerHTML = `
            <div class="account2-codi-sheet" id="account2CodiSheet">
                <div class="account2-codi-grid-head">
                    <div class="account2-item-head-cell">이름</div>
                    <div class="account2-item-head-cell">캐쉬</div>
                    <div class="account2-item-head-cell">메소</div>
                    <div class="account2-item-head-cell">비고</div>
                </div>

                <div class="account2-codi-grid-body" id="account2CodiGridBody">
                    ${rows
                        .map(
                            (row, idx) => `
                        <div class="account2-codi-data-row" data-codi-row-index="${idx}">
                            <div class="account2-codi-cell">
                                <input
                                    type="text"
                                    class="account2-row-input"
                                    data-codi-row-index="${idx}"
                                    data-codi-col-field="name"
                                    value="${escapeHtml(row.name)}"
                                >
                            </div>
                            <div class="account2-codi-cell">
                                <input
                                    type="text"
                                    class="account2-row-input"
                                    data-codi-row-index="${idx}"
                                    data-codi-col-field="cash"
                                    value="${escapeHtml(row.cash)}"
                                >
                            </div>
                            <div class="account2-codi-cell">
                                <input
                                    type="text"
                                    class="account2-row-input"
                                    data-codi-row-index="${idx}"
                                    data-codi-col-field="meso"
                                    value="${escapeHtml(row.meso)}"
                                >
                            </div>
                            <div class="account2-codi-cell">
                                <input
                                    type="text"
                                    class="account2-row-input"
                                    data-codi-row-index="${idx}"
                                    data-codi-col-field="note"
                                    value="${escapeHtml(row.note)}"
                                >
                            </div>
                        </div>
                    `
                        )
                        .join('')}
                </div>
            </div>
        `;

        mainCard.querySelectorAll('.account2-codi-data-row').forEach((rowEl) => {
            rowEl.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const idx = Number(rowEl.dataset.codiRowIndex);
                const currentRows = getCurrentCodiRows();
                if (!Number.isInteger(idx) || idx < 0 || idx >= currentRows.length) return;
                openAccount2RowContextMenu(e, idx, currentRows.length);
            });
        });

        const commitCodiRowCell = (inputEl, idx, field) => {
            let val = String(inputEl.value ?? '');
            if (field === 'cash') {
                val = formatWonInputValue(val);
            } else if (field === 'meso') {
                val = formatEokInputValue(val);
            }
            inputEl.value = val;
            const nextRows = getCurrentCodiRows().slice();
            nextRows[idx] = { ...nextRows[idx], [field]: val };
            setCurrentCodiRows(nextRows);
            if (field === 'cash' || field === 'meso') {
                syncCodiTopSummaryOnly(activeSlotKey);
            }
        };

        mainCard.querySelectorAll('input[data-codi-col-field]').forEach((input) => {
            const idx = Number(input.dataset.codiRowIndex);
            const field = String(input.dataset.codiColField || '');
            const currentRows = getCurrentCodiRows();
            if (!Number.isInteger(idx) || idx < 0 || idx >= currentRows.length || !field) return;

            bindOverwriteOnFirstInput(input, (newVal) => {
                const nextRows = getCurrentCodiRows().slice();
                nextRows[idx] = { ...nextRows[idx], [field]: newVal };
                setCurrentCodiRows(nextRows);
                if (field === 'cash' || field === 'meso') {
                    syncCodiTopSummaryOnly(activeSlotKey);
                }
            });

            input.addEventListener('blur', () => {
                commitCodiRowCell(input, idx, field);
            });

            input.addEventListener('keydown', (e) => {
                if (e.key === 'Delete' || e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    input.value = '';
                    const nextRows = getCurrentCodiRows().slice();
                    nextRows[idx] = { ...nextRows[idx], [field]: '' };
                    setCurrentCodiRows(nextRows);
                    if (field === 'cash' || field === 'meso') {
                        syncCodiTopSummaryOnly(activeSlotKey);
                    }
                    return;
                }

                if (e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    hideAccount2RowContextMenu();
                    commitCodiRowCell(input, idx, field);

                    const latestRows = getCurrentCodiRows();
                    const rowObj = latestRows[idx];
                    const isRowEmpty =
                        !String(rowObj?.name || '').trim() &&
                        !String(rowObj?.cash || '').trim() &&
                        !String(rowObj?.meso || '').trim() &&
                        !String(rowObj?.note || '').trim();
                    const isLastRow = idx === latestRows.length - 1;

                    if (isLastRow || isRowEmpty) {
                        const nextRows = latestRows.slice();
                        nextRows.splice(idx + 1, 0, createCodiRow());
                        setCurrentCodiRows(nextRows);
                        renderCodiBottomSheet(mainCard, idx + 1, 'name');
                        syncCodiTopSummaryOnly(activeSlotKey);
                    } else {
                        input.blur();
                    }
                }
            });
        });

        if (typeof focusRowIndex === 'number' && focusRowIndex >= 0) {
            requestAnimationFrame(() => {
                const targetInput = mainCard.querySelector(
                    `input[data-codi-row-index="${focusRowIndex}"][data-codi-col-field="${focusField}"]`
                );
                if (targetInput) {
                    targetInput.focus();
                    targetInput.scrollIntoView({ block: 'nearest' });
                }
            });
        }
    }

    function renderBottomItemSheet(mainCard, focusRowIndex = null, focusField = 'itemName') {
        if (!mainCard) return;

        let rows = getCurrentBottomRows();
        const allChecked = rows.length > 0 && rows.every((r) => Boolean(r.checked));
        const totals = computeBottomTotals(rows);

        mainCard.innerHTML = `
            <div class="account2-item-sheet" id="account2ItemSheet">
                <div class="account2-item-grid-head">
                    <div class="account2-item-head-cell">
                        <input
                            type="checkbox"
                            id="account2SelectAllCheckbox"
                            class="account2-check-box"
                            ${allChecked ? 'checked' : ''}
                            title="전체 선택 / 해제"
                        >
                    </div>
                    <div class="account2-item-head-cell account2-item-head-name">아이템명</div>
                    <div class="account2-item-head-cell">옵션</div>
                    <div class="account2-item-head-cell">소모</div>
                    <div class="account2-item-head-cell">예상수익</div>
                    <div class="account2-item-head-cell">판매가</div>
                    <div class="account2-item-head-cell">비고</div>
                </div>

                <div class="account2-item-grid-body" id="account2ItemGridBody">
                    ${rows
                        .map(
                            (row, idx) => `
                        <div class="account2-item-row" data-row-index="${idx}">
                            <div class="account2-check-wrap">
                                <input
                                    type="checkbox"
                                    class="account2-check-box"
                                    data-row-check="${idx}"
                                    ${row.checked ? 'checked' : ''}
                                >
                            </div>
                            <div class="account2-item-cell">
                                <input
                                    type="text"
                                    class="account2-row-input"
                                    data-row-index="${idx}"
                                    data-col-field="itemName"
                                    value="${escapeHtml(row.itemName)}"
                                >
                            </div>
                            <div class="account2-item-cell">
                                <input
                                    type="text"
                                    class="account2-row-input account2-row-input--option"
                                    data-row-index="${idx}"
                                    data-col-field="option"
                                    style="color:${escapeHtml(row.optionColor || '#34a853')};"
                                    value="${escapeHtml(row.option)}"
                                >
                            </div>
                            <div class="account2-item-cell">
                                <input
                                    type="text"
                                    class="account2-row-input"
                                    data-row-index="${idx}"
                                    data-col-field="cost"
                                    value="${escapeHtml(row.cost)}"
                                >
                            </div>
                            <div class="account2-item-cell">
                                <input
                                    type="text"
                                    class="account2-row-input"
                                    data-row-index="${idx}"
                                    data-col-field="expectedProfit"
                                    value="${escapeHtml(row.expectedProfit)}"
                                >
                            </div>
                            <div class="account2-item-cell">
                                <input
                                    type="text"
                                    class="account2-row-input"
                                    data-row-index="${idx}"
                                    data-col-field="sellPrice"
                                    value="${escapeHtml(row.sellPrice)}"
                                >
                            </div>
                            <div class="account2-item-cell">
                                <input
                                    type="text"
                                    class="account2-row-input"
                                    data-row-index="${idx}"
                                    data-col-field="note"
                                    value="${escapeHtml(row.note)}"
                                >
                            </div>
                        </div>
                    `
                        )
                        .join('')}
                </div>

                <div class="account2-item-total-row" id="account2ItemTotalRow">
                    <span class="account2-total-label">합계</span>
                    <span></span>
                    <span class="account2-total-val" id="account2TotalCost">${escapeHtml(totals.cost)}</span>
                    <span class="account2-total-val" id="account2TotalExpected">${escapeHtml(totals.expectedProfit)}</span>
                    <span class="account2-total-val" id="account2TotalSell">${escapeHtml(totals.sellPrice)}</span>
                    <span></span>
                </div>
            </div>
        `;

        const updateTotalsAndTop = () => {
            const currentRows = getCurrentBottomRows();
            const nextTotals = computeBottomTotals(currentRows);
            const costEl = mainCard.querySelector('#account2TotalCost');
            const expEl = mainCard.querySelector('#account2TotalExpected');
            const sellEl = mainCard.querySelector('#account2TotalSell');
            if (costEl) costEl.textContent = nextTotals.cost;
            if (expEl) expEl.textContent = nextTotals.expectedProfit;
            if (sellEl) sellEl.textContent = nextTotals.sellPrice;
            syncTopCalculatedValuesOnly();
        };

        const commitCellValue = (inputEl, idx, field, shouldFormatAmount = true) => {
            let val = String(inputEl.value ?? '');
            if (shouldFormatAmount && ACCOUNT2_AMOUNT_FIELDS.includes(field)) {
                val = formatEokInputValue(val);
            }
            inputEl.value = val;
            const currentRows = getCurrentBottomRows();
            const nextRows = currentRows.slice();
            nextRows[idx] = { ...nextRows[idx], [field]: val };
            setCurrentBottomRows(nextRows);
            if (ACCOUNT2_AMOUNT_FIELDS.includes(field)) {
                updateTotalsAndTop();
            }
        };

        const selectAllCheckbox = mainCard.querySelector('#account2SelectAllCheckbox');
        selectAllCheckbox?.addEventListener('change', () => {
            const nextChecked = Boolean(selectAllCheckbox.checked);
            const nextRows = getCurrentBottomRows().map((r) => ({ ...r, checked: nextChecked }));
            setCurrentBottomRows(nextRows);
            mainCard.querySelectorAll('input[data-row-check]').forEach((cb) => {
                cb.checked = nextChecked;
            });
            updateTotalsAndTop();
        });

        mainCard.querySelectorAll('input[data-row-check]').forEach((cb) => {
            cb.addEventListener('change', () => {
                const idx = Number(cb.dataset.rowCheck);
                const currentRows = getCurrentBottomRows();
                if (!Number.isInteger(idx) || idx < 0 || idx >= currentRows.length) return;
                const nextRows = currentRows.slice();
                nextRows[idx] = { ...nextRows[idx], checked: Boolean(cb.checked) };
                setCurrentBottomRows(nextRows);
                if (selectAllCheckbox) {
                    selectAllCheckbox.checked = nextRows.every((r) => Boolean(r.checked));
                }
                updateTotalsAndTop();
            });
        });

        // 제목 칸 '아이템명'에 마우스를 올리면 목록 개수 박스 표시 (마우스 왼쪽 위 11시 방향)
        const itemNameHeadEl = mainCard.querySelector('.account2-item-head-name');
        if (itemNameHeadEl) {
            const showTip = (e) => {
                showAccount2ItemCountTooltipAtCursor(e.clientX, e.clientY, getCurrentBottomRows());
            };
            itemNameHeadEl.addEventListener('mouseenter', showTip);
            itemNameHeadEl.addEventListener('mousemove', showTip);
            itemNameHeadEl.addEventListener('mouseleave', hideAccount2ItemCountTooltip);
        }

        mainCard.querySelectorAll('.account2-item-row').forEach((rowEl) => {
            rowEl.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const idx = Number(rowEl.dataset.rowIndex);
                const currentRows = getCurrentBottomRows();
                if (!Number.isInteger(idx) || idx < 0 || idx >= currentRows.length) return;
                openAccount2RowContextMenu(e, idx, currentRows.length);
            });
        });

        mainCard.querySelectorAll('input[data-col-field]').forEach((input) => {
            const idx = Number(input.dataset.rowIndex);
            const field = String(input.dataset.colField || '');
            const currentRows = getCurrentBottomRows();
            if (!Number.isInteger(idx) || idx < 0 || idx >= currentRows.length || !field) return;

            input.addEventListener('click', (e) => {
                if (field === 'option') {
                    e.stopPropagation();
                    openAccount2ColorPickerForInput(input, idx);
                }
            });

            bindOverwriteOnFirstInput(input, (newVal) => {
                const nextRows = getCurrentBottomRows().slice();
                nextRows[idx] = { ...nextRows[idx], [field]: newVal };
                setCurrentBottomRows(nextRows);
                if (ACCOUNT2_AMOUNT_FIELDS.includes(field)) {
                    updateTotalsAndTop();
                }
            });

            input.addEventListener('blur', () => {
                commitCellValue(input, idx, field, true);
            });

            input.addEventListener('keydown', (e) => {
                if (e.key === 'Delete' || e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    input.value = '';
                    const nextRows = getCurrentBottomRows().slice();
                    nextRows[idx] = { ...nextRows[idx], [field]: '' };
                    setCurrentBottomRows(nextRows);
                    if (ACCOUNT2_AMOUNT_FIELDS.includes(field)) {
                        updateTotalsAndTop();
                    }
                    return;
                }

                if (e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    hideAccount2ColorPicker();
                    hideAccount2RowContextMenu();

                    commitCellValue(input, idx, field, true);

                    const latestRows = getCurrentBottomRows();
                    const isLastRow = idx === latestRows.length - 1;
                    if (isLastRow) {
                        const nextRows = latestRows.slice();
                        nextRows.push(createTableRow());
                        setCurrentBottomRows(nextRows);
                        renderBottomItemSheet(mainCard, idx + 1, 'itemName');
                    } else {
                        input.blur();
                    }
                }
            });
        });

        if (typeof focusRowIndex === 'number' && focusRowIndex >= 0) {
            requestAnimationFrame(() => {
                const targetInput = mainCard.querySelector(
                    `input[data-row-index="${focusRowIndex}"][data-col-field="${focusField}"]`
                );
                if (targetInput) {
                    targetInput.focus();
                    targetInput.scrollIntoView({ block: 'nearest' });
                }
            });
        }
    }

    function renderCodiTopCard(topCard) {
        if (!topCard) return;

        const activeSlotKey = getActiveCodiSlot().key;

        topCard.innerHTML = `
            <div class="account2-top-row-layout">
                <div class="account2-codi-grid-6" id="account2CodiGrid6">
                    ${ACCOUNT2_CODI_SLOTS.map((slot) => {
                        const isSelectedSlot = slot.key === activeSlotKey;
                        const slotTotals = computeCodiTotals(getCodiRowsBySlotKey(slot.key));
                        return `
                            <div class="account2-codi-col" data-codi-slot="${slot.key}">
                                <button
                                    type="button"
                                    class="account2-codi-title-btn ${isSelectedSlot ? 'is-active' : ''}"
                                    data-codi-select-slot="${slot.key}"
                                >${escapeHtml(slot.label)}</button>
                                <div class="account2-codi-center-amounts">
                                    <div class="account2-codi-amount-line account2-codi-cash-val">${escapeHtml(slotTotals.cashTotalText)}</div>
                                    <div class="account2-codi-amount-line account2-codi-meso-val">${escapeHtml(slotTotals.mesoTotalText)}</div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;

        topCard.querySelectorAll('[data-codi-select-slot]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const slotKey = String(btn.dataset.codiSelectSlot || '');
                if (!slotKey) return;
                account2ActiveCodiSlotKey = slotKey;
                renderCodiTopCard(topCard);
                const mainCard = document.getElementById('account2RightCard');
                if (mainCard && isCodiMode()) {
                    renderCodiBottomSheet(mainCard);
                }
            });
        });
    }

    function renderEtcTopChip(topCard) {
        if (!topCard) return;

        const hasEditing =
            account2EditingIndex !== null &&
            account2EditingIndex >= 0 &&
            account2EditingIndex < etcSavedChips.length;
        const editingTargetItem = hasEditing ? etcSavedChips[account2EditingIndex] : null;
        const selectedItem = getSelectedChipItem();

        const chipName = selectedItem ? selectedItem.name : '미미';
        const chipDate = selectedItem ? selectedItem.date : '';
        const memoLines = selectedItem ? buildChipMemoLines(selectedItem.memo) : [];
        const hasSubInfo = Boolean(chipDate || memoLines.length > 0);

        const topData = getCurrentTopData();
        const bottomTotals = computeBottomTotals(getCurrentBottomRows());
        const summary = computeTopSummaryFromSheet(topData, bottomTotals);

        topCard.innerHTML = `
            <div class="account2-top-row-layout">
                <div class="account2-top-chip-anchor" id="account2TopChipAnchor">
                    <button type="button" id="account2NameChipBtn" class="account2-name-chip">
                        <span class="account2-main-chip-title">${escapeHtml(chipName)}</span>
                        ${
                            hasSubInfo
                                ? `
                            <span class="account2-main-chip-sub">
                                ${
                                    chipDate
                                        ? `<span class="account2-main-chip-sub-line">${escapeHtml(chipDate)}</span>`
                                        : ''
                                }
                                ${memoLines
                                    .map(
                                        (line) =>
                                            `<span class="account2-main-chip-sub-line">${escapeHtml(line)}</span>`
                                    )
                                    .join('')}
                            </span>
                        `
                                : ''
                        }
                    </button>
                    ${
                        account2DropdownOpen
                            ? `
                        <div id="account2ChipBox" class="account2-chip-box">
                            <div class="account2-chip-list" id="account2ChipList">
                                ${
                                    etcSavedChips.length > 0
                                        ? etcSavedChips
                                              .map((item, idx) => {
                                                  const subParts = [item.date, item.memo].filter(Boolean);
                                                  return `
                                                <button
                                                    type="button"
                                                    class="account2-chip-option ${
                                                        item.id === account2SelectedChipId ? 'is-selected' : ''
                                                    }"
                                                    data-chip-index="${idx}"
                                                    data-chip-id="${escapeHtml(item.id)}"
                                                >
                                                    <span class="account2-option-title">${escapeHtml(item.name)}</span>
                                                    ${
                                                        subParts.length > 0
                                                            ? `<span class="account2-option-sub">${escapeHtml(subParts.join(' · '))}</span>`
                                                            : ''
                                                    }
                                                </button>
                                            `;
                                              })
                                              .join('')
                                        : `<span class="account2-chip-empty">저장된 칩이 없습니다.</span>`
                                }
                            </div>
                            <div class="account2-chip-add-form">
                                <div class="account2-chip-add-row">
                                    <input
                                        type="text"
                                        id="account2ChipNameInput"
                                        class="account2-chip-input"
                                        value="${escapeHtml(editingTargetItem ? editingTargetItem.name : '')}"
                                        placeholder="이름 입력"
                                    >
                                    <button type="button" id="account2SaveChipBtn" class="account2-chip-save-btn">${
                                        hasEditing ? '변경' : '저장'
                                    }</button>
                                </div>
                                <div class="account2-chip-add-row">
                                    <input
                                        type="text"
                                        id="account2ChipDateInput"
                                        class="account2-chip-input"
                                        value="${escapeHtml(editingTargetItem ? editingTargetItem.date : '')}"
                                        placeholder="날짜"
                                    >
                                    <input
                                        type="text"
                                        id="account2ChipMemoInput"
                                        class="account2-chip-input"
                                        value="${escapeHtml(editingTargetItem ? editingTargetItem.memo : '')}"
                                        placeholder="메모"
                                    >
                                </div>
                            </div>
                        </div>
                    `
                            : ''
                    }
                </div>

                <div class="account2-top-columns">
                    <div class="account2-top-col account2-top-col--divider">
                        <span class="account2-section-title">손익률</span>
                        <span class="account2-rate-value" id="account2ProfitRateDisplay">${escapeHtml(summary.profitRateText)}</span>
                    </div>

                    <div class="account2-top-col account2-top-col--divider">
                        <span class="account2-section-title">메소시세</span>
                        <div class="account2-arrow-pair">
                            <input
                                type="text"
                                class="account2-pair-input"
                                data-rate-field="mesoRateBefore"
                                value="${escapeHtml(topData.mesoRateBefore)}"
                            >
                            <span class="account2-green-arrow">&gt;</span>
                            <input
                                type="text"
                                class="account2-pair-input"
                                data-rate-field="mesoRateAfter"
                                value="${escapeHtml(topData.mesoRateAfter)}"
                            >
                        </div>
                    </div>

                    <div class="account2-top-col account2-top-col--pair">
                        <div class="account2-pair-header-grid">
                            <span class="account2-section-title account2-header-title-left">소모 합계</span>
                            <span class="account2-section-title account2-header-title-right">판매 합계</span>
                        </div>
                        <div class="account2-single-arrow-grid">
                            <span class="account2-auto-value" id="account2AutoMesoCost">${escapeHtml(summary.mesoCostEokText)}</span>
                            <span class="account2-single-arrow-center">&gt;</span>
                            <span class="account2-auto-value" id="account2AutoMesoSell">${escapeHtml(summary.mesoSellEokText)}</span>

                            <span class="account2-auto-value account2-auto-value--won" id="account2AutoCashCost">${escapeHtml(summary.cashCostText)}</span>
                            <span class="account2-auto-value account2-auto-value--won" id="account2AutoCashSell">${escapeHtml(summary.cashSellText)}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        const commitRateInput = (inputEl, field) => {
            const formatted = formatWonInputValue(inputEl.value);
            inputEl.value = formatted;
            const nextTop = { ...getCurrentTopData(), [field]: formatted };
            setCurrentTopData(nextTop);
            syncTopCalculatedValuesOnly();
        };

        topCard.querySelectorAll('input[data-rate-field]').forEach((input) => {
            const field = String(input.dataset.rateField || '');
            if (!field) return;

            bindOverwriteOnFirstInput(input, (newVal) => {
                const nextTop = { ...getCurrentTopData(), [field]: newVal };
                setCurrentTopData(nextTop);
                syncTopCalculatedValuesOnly();
            });

            input.addEventListener('blur', () => {
                commitRateInput(input, field);
            });

            input.addEventListener('keydown', (e) => {
                if (e.key === 'Delete' || e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    input.value = '';
                    const nextTop = { ...getCurrentTopData(), [field]: '' };
                    setCurrentTopData(nextTop);
                    syncTopCalculatedValuesOnly();
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    commitRateInput(input, field);
                    input.blur();
                }
            });
        });

        const chipBtn = topCard.querySelector('#account2NameChipBtn');
        chipBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            hideAccount2ChipContextMenu();
            hideAccount2RowContextMenu();
            hideAccount2ColorPicker();
            hideAccount2ItemCountTooltip();
            account2DropdownOpen = !account2DropdownOpen;
            if (!account2DropdownOpen) {
                account2EditingIndex = null;
            }
            renderEtcTopChip(topCard);
            if (account2DropdownOpen) {
                requestAnimationFrame(() => {
                    topCard.querySelector('#account2ChipNameInput')?.focus();
                });
            }
        });

        const chipList = topCard.querySelector('#account2ChipList');
        chipList?.addEventListener('click', (e) => {
            const opt = e.target.closest('.account2-chip-option');
            if (!opt) return;
            hideAccount2ChipContextMenu();
            account2EditingIndex = null;
            const chosenId = String(opt.dataset.chipId || '').trim();
            if (!chosenId) return;
            account2SelectedChipId = chosenId;
            account2DropdownOpen = false;
            saveChipsState(
                ACCOUNT2_ETC_CHIPS_STORAGE_KEY,
                etcSavedChips,
                account2SelectedChipId
            );
            refreshAllPanelsForActiveChip();
        });

        chipList?.addEventListener('contextmenu', (e) => {
            const opt = e.target.closest('.account2-chip-option');
            if (!opt) return;
            e.preventDefault();
            e.stopPropagation();
            const idx = Number(opt.dataset.chipIndex);
            if (!Number.isInteger(idx) || idx < 0 || idx >= etcSavedChips.length) return;
            openAccount2ChipContextMenu(e, idx);
        });

        const nameInput = topCard.querySelector('#account2ChipNameInput');
        const dateInput = topCard.querySelector('#account2ChipDateInput');
        const memoInput = topCard.querySelector('#account2ChipMemoInput');
        const saveBtn = topCard.querySelector('#account2SaveChipBtn');

        const submitChipForm = () => {
            const name = String(nameInput?.value || '').trim();
            const date = String(dateInput?.value || '').trim();
            const memo = String(memoInput?.value || '').trim();

            if (hasEditing && editingTargetItem) {
                const targetIdx = account2EditingIndex;
                account2EditingIndex = null;
                if (!name) {
                    renderEtcTopChip(topCard);
                    return;
                }
                const nextList = etcSavedChips.slice();
                nextList[targetIdx] = {
                    ...editingTargetItem,
                    name,
                    date,
                    memo
                };
                etcSavedChips = nextList;
                account2DropdownOpen = false;
                saveChipsState(
                    ACCOUNT2_ETC_CHIPS_STORAGE_KEY,
                    etcSavedChips,
                    account2SelectedChipId
                );
                refreshAllPanelsForActiveChip();
                return;
            }

            if (!name) return;

            const newId = `chip_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
            const newItem = {
                id: newId,
                name,
                date,
                memo
            };
            initFreshWorkspaceForChip(newId);
            etcSavedChips = [...etcSavedChips, newItem];
            account2SelectedChipId = newItem.id;
            account2DropdownOpen = false;
            saveChipsState(
                ACCOUNT2_ETC_CHIPS_STORAGE_KEY,
                etcSavedChips,
                account2SelectedChipId
            );
            refreshAllPanelsForActiveChip();
        };

        saveBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            submitChipForm();
        });

        [nameInput, dateInput, memoInput].forEach((el) => {
            el?.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    e.stopPropagation();
                    submitChipForm();
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    account2DropdownOpen = false;
                    account2EditingIndex = null;
                    renderEtcTopChip(topCard);
                }
            });
        });
    }

    function renderAccount2Card() {
        injectAccount2Styles();

        const { topCard, mainCard } = ensureAccount2Cards();
        if (!topCard || !mainCard) return;

        const label = getActiveFrameLabel();
        if (!isSupportedFrameTab(label)) {
            account2DropdownOpen = false;
            account2EditingIndex = null;
            hideAccount2ChipContextMenu();
            hideAccount2RowContextMenu();
            hideAccount2ColorPicker();
            hideAccount2ItemCountTooltip();
            topCard.style.setProperty('display', 'none', 'important');
            mainCard.style.setProperty('display', 'none', 'important');
            topCard.innerHTML = '';
            mainCard.innerHTML = '';
            return;
        }

        topCard.style.setProperty('display', 'flex', 'important');
        mainCard.style.setProperty('display', 'flex', 'important');
        syncAccount2CardHeight(mainCard, topCard);

        if (label === '코디') {
            hideAccount2ItemCountTooltip();
            renderCodiTopCard(topCard);
            renderCodiBottomSheet(mainCard);
        } else {
            renderEtcTopChip(topCard);
            renderBottomItemSheet(mainCard);
        }
    }

    if (!document.body.dataset.account2ChipOutsideBound) {
        document.body.dataset.account2ChipOutsideBound = 'true';
        document.addEventListener('mousedown', (e) => {
            const chipCtx = document.getElementById('account2ChipContextMenu');
            if (chipCtx && chipCtx.contains(e.target)) return;
            hideAccount2ChipContextMenu();

            const rowCtx = document.getElementById('account2RowContextMenu');
            if (rowCtx && rowCtx.contains(e.target)) return;
            hideAccount2RowContextMenu();

            const colorPicker = document.getElementById('account2OptionColorPicker');
            const clickedOptionInput = e.target.closest?.('input[data-col-field="option"]');
            if ((colorPicker && colorPicker.contains(e.target)) || clickedOptionInput) {
                // 팔레트 내부 클릭 또는 다른 옵션 입력칸 클릭 시 개별 핸들러에서 처리
            } else {
                hideAccount2ColorPicker();
            }

            if (account2DropdownOpen) {
                const anchor = document.getElementById('account2TopChipAnchor');
                if (!anchor || !anchor.contains(e.target)) {
                    account2DropdownOpen = false;
                    account2EditingIndex = null;
                    const topCard = document.getElementById('account2TopCard');
                    if (topCard && !isCodiMode() && isSupportedFrameTab(getActiveFrameLabel())) {
                        renderEtcTopChip(topCard);
                    }
                }
            }
        });

        document.addEventListener('scroll', hideAccount2ItemCountTooltip, true);
    }

    function bootAccount2Card() {
        let attempts = 0;
        const maxAttempts = 40;

        const tryRender = () => {
            attempts += 1;
            const monthRow = document.querySelector('#accountBelowArea .account-month-row');
            const topHeaderRow = document.querySelector('#accountBelowArea .account-top-header-row');
            if (monthRow && topHeaderRow) {
                renderAccount2Card();
                return;
            }
            if (attempts < maxAttempts) {
                setTimeout(tryRender, 50);
            }
        };

        tryRender();
    }

    window.renderAccount2Panel = renderAccount2Card;
    window.renderAccount2Card = renderAccount2Card;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(bootAccount2Card, 0));
    } else {
        setTimeout(bootAccount2Card, 0);
    }

    window.addEventListener('resize', () => {
        hideAccount2ItemCountTooltip();
        injectAccount2Styles();
        const topCard = document.getElementById('account2TopCard');
        const mainCard = document.getElementById('account2RightCard');
        if (topCard && topCard.style.display !== 'none') {
            const topWidth = getAccount2TopCardWidth();
            topCard.style.width = `${topWidth}px`;
            topCard.style.maxWidth = `${topWidth}px`;
            topCard.style.flex = `0 0 ${topWidth}px`;
        }
        if (mainCard && mainCard.style.display !== 'none') {
            const mainWidth = getAccount2CardWidth();
            mainCard.style.width = `${mainWidth}px`;
            mainCard.style.maxWidth = `${mainWidth}px`;
            mainCard.style.flex = `0 0 ${mainWidth}px`;
        }
        syncAccount2CardHeight(mainCard, topCard);
    });
})();