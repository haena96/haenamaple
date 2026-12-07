/* =========================================================
    [MVP작 모듈] MVP계산기(#mvpCalcThirdCard) 3단 카드 (우측 표 행 높이 직접 수정용)
   ========================================================= */
(function initMvpCalcThirdCard() {
    const THIRD_CARD_ID = 'mvpCalcThirdCard';
    const THIRD_STYLE_ID = 'mvpCalcThirdCardStyle';
    const THIRD_STORAGE_KEY = 'mapleMvpCalcThirdCardData';
    const THIRD_TAB_STORAGE_KEY = 'mapleMvpCalcThirdCardActiveTab';

    const BASE_TAB_TO_BEIGE_GAP = 16;
    const TAB_TO_BEIGE_GAP_MULTIPLIER = 1;
    const TAB_TO_BEIGE_GAP = BASE_TAB_TO_BEIGE_GAP * TAB_TO_BEIGE_GAP_MULTIPLIER; // 64px

    const BEIGE_TOP_PADDING = 12;
    const BEIGE_SIDE_PADDING = 14;
    const BEIGE_BOTTOM_PADDING = 16;

    const TABLE_TO_TABLE_GAP = 24;

    const SCROLL_MULTIPLIER = 1.5;
    const EXTRA_SCROLL_SPACE = Math.round(240 * SCROLL_MULTIPLIER);

    const SIM_SECTION_GAP = 30;
    const BASE_RECOVERY_TO_TABLE_GAP = Math.round(SIM_SECTION_GAP * 1.1);
    const RECOVERY_TO_TABLE_GAP_SCALE = 0.5;
    const RECOVERY_TO_TABLE_GAP = Math.round(BASE_RECOVERY_TO_TABLE_GAP * RECOVERY_TO_TABLE_GAP_SCALE);
    const RECOVERY_BADGE_HEIGHT = 40;

    const ROW_HEIGHT_SCALE = 1.1;
    const SIM_TH_HEIGHT = Math.round(27 * ROW_HEIGHT_SCALE); // 30px
    const SIM_TD_HEIGHT = 36.7;
    const SIM_TOTAL_TD_HEIGHT = 38;

    const LEFT_TOTAL_TABLES_HEIGHT =
        (SIM_TH_HEIGHT + (6 * SIM_TD_HEIGHT) + SIM_TOTAL_TD_HEIGHT) +
        TABLE_TO_TABLE_GAP +
        (SIM_TH_HEIGHT + (3 * SIM_TD_HEIGHT) + SIM_TOTAL_TD_HEIGHT);

    const BEIGE_CARD_HEIGHT =
        BEIGE_TOP_PADDING +
        26 +
        (SIM_SECTION_GAP - TABLE_TO_TABLE_GAP) +
        RECOVERY_BADGE_HEIGHT +
        RECOVERY_TO_TABLE_GAP +
        LEFT_TOTAL_TABLES_HEIGHT +
        BEIGE_BOTTOM_PADDING;

    const WHITE_CARD_MIN_HEIGHT = 16 + 34 + TAB_TO_BEIGE_GAP + BEIGE_CARD_HEIGHT + 16;

    const EFF_ROW_COUNT = 10;
    const EFF_TH_HEIGHT = SIM_TH_HEIGHT;
    // ▼▼▼ 오른쪽 효율계산기 표 2개의 행 높이(px)를 여기서 직접 수정하세요 ▼▼▼
    const EFF_ROW_HEIGHT = 46.2;
    // ▼▼▼ 혼합탭에서 위 표 행 위치 고정 + 아래 표만 추가로 내릴 간격(px) ▼▼▼
    const MIXED_SECOND_TABLE_EXTRA_GAP = 24;

    const USABLE_CASH_INPUT_WIDTH = 100;
    const USABLE_CASH_BADGE_WIDTH = 208;

    const EARN_RATE = 0.05;

    const TABS = [
        { key: 'scania', label: '스카니아' },
        { key: 'eos', label: '에오스' },
        { key: 'mixed', label: '혼합' }
    ];

    const EARN_ROW_COUNT = 6;
    const USE_ROW_COUNT = 3;

    let thirdActiveTab = 'scania';
    let openDropdownEl = null;
    let lastDropdownOpenedAt = 0;
    let openContextMenuEl = null;
    let suppressDropdownUntil = 0;
    let isContextMenuOpening = false;
    let cashItemObserver = null;
    let marketWatcherBound = false;

    function createEmptyEarnRows() {
        return Array.from({ length: EARN_ROW_COUNT }, () => ({
            server: '',
            itemName: '',
            displayLabel: '',
            count: '',
            credit: '',
            unitCash: ''
        }));
    }

    function createEmptyUseRows() {
        return Array.from({ length: USE_ROW_COUNT }, () => ({
            server: '',
            itemName: '',
            displayLabel: '',
            count: '',
            credit: ''
        }));
    }

    function createEmptyEffRows() {
        return Array.from({ length: EFF_ROW_COUNT }, () => ({
            itemLabel: '',
            cash: '',
            mesoEok: '',
            buyableCount: '',
            remainAmount: '',
            realPriceWon: '',
            recoveryRate: '',
            creditPerItem: ''
        }));
    }

    function createEmptyTabData() {
        return {
            expectedRecovery: '',
            usableCash: '',
            auctionFee: '',
            earnRows: createEmptyEarnRows(),
            useRows: createEmptyUseRows(),
            effRows: createEmptyEffRows()
        };
    }

    let thirdCardState = {
        byTab: {
            scania: createEmptyTabData(),
            eos: createEmptyTabData(),
            mixed: createEmptyTabData()
        }
    };

    function escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function parseNum(val) {
        if (val === null || val === undefined || val === '') return null;
        if (typeof val === 'number') return Number.isFinite(val) ? val : null;
        const cleaned = String(val).replace(/(개|C|원|억|%|,)/g, '').trim();
        if (!cleaned || cleaned === '-' || cleaned === '.') return null;
        const n = Number(cleaned);
        return Number.isFinite(n) ? n : null;
    }

    function formatPlainNum(val) {
        const n = parseNum(val);
        if (n === null) return '';
        const rounded = Math.round(n * 10) / 10;
        return rounded.toLocaleString('ko-KR', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 1
        });
    }

    function formatCountUnit(val) {
        const formatted = formatPlainNum(val);
        return formatted ? `${formatted}개` : '';
    }

    function formatCreditUnit(val) {
        const n = parseNum(val);
        if (n === null) return '';
        const intVal = Math.round(n);
        return `${intVal.toLocaleString('en-US')}C`;
    }

    function formatWonUnit(val) {
        const n = parseNum(val);
        if (n === null) return '';
        const intVal = Math.round(n);
        return `${intVal.toLocaleString('ko-KR')}원`;
    }

    function formatPercentUnit(val) {
        const n = parseNum(val);
        if (n === null) return '';
        const rounded = Math.round(n * 100) / 100;
        return `${rounded}%`;
    }

    // 회수율 / 예상회수율 전용: 소수점 첫째 자리까지만 표기
    function formatRecoveryPercentUnit(val) {
        const n = parseNum(val);
        if (n === null) return '';
        const rounded = Math.round(n * 10) / 10;
        return `${rounded.toFixed(1)}%`;
    }

    function formatEokUnit(val) {
        const n = parseNum(val);
        if (n === null) return '';
        const rounded = Math.round(n * 100) / 100;
        return `${rounded.toLocaleString('ko-KR')}억`;
    }

    function normalizeServerName(rawServer) {
        const s = String(rawServer ?? '').trim();
        if (s === '스' || s.includes('스카니아')) return '스카니아';
        if (s === '에' || s.includes('에오스')) return '에오스';
        return s;
    }

    function getShortServerPrefix(serverName) {
        const norm = normalizeServerName(serverName);
        if (norm === '스카니아') return '스';
        if (norm === '에오스') return '에';
        return '';
    }

    function formatShortSelectionLabel(serverName, itemName) {
        const item = String(itemName ?? '').trim();
        if (!item) return '';
        const prefix = getShortServerPrefix(serverName);
        return prefix ? `${prefix} - ${item}` : item;
    }

    function getCellTextOrValue(el) {
        if (!el) return '';
        const inp = el.querySelector('input, select, textarea');
        const target = inp || el;
        const raw = ('value' in target && typeof target.value === 'string') ? target.value : (target.textContent || '');
        return raw.replace(/\s+/g, ' ').trim();
    }

    function getCashItemPriceList() {
        const list = [];
        const seen = new Set();

        const itemBody = document.getElementById('mvpCashItemBody');
        if (itemBody) {
            itemBody.querySelectorAll('tr').forEach(tr => {
                const cells = tr.querySelectorAll('td');
                if (cells.length < 2) return;

                const rawName = getCellTextOrValue(cells[0]);
                const price = parseNum(getCellTextOrValue(cells[1]));

                if (!rawName || price === null) return;

                let server = '';
                let itemName = rawName;
                if (rawName.includes('-')) {
                    const parts = rawName.split('-').map(s => s.trim());
                    const maybeServer = normalizeServerName(parts[0]);
                    if (maybeServer === '스카니아' || maybeServer === '에오스') {
                        server = maybeServer;
                        itemName = parts.slice(1).join('-').trim();
                    }
                }

                if (!itemName) return;

                const key = `${server}__${itemName}`;
                if (seen.has(key)) return;
                seen.add(key);

                list.push({
                    server,
                    itemName,
                    price,
                    fullLabel: rawName,
                    shortLabel: formatShortSelectionLabel(server, itemName)
                });
            });
        }

        if (!list.length) {
            try {
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (!key || key === THIRD_STORAGE_KEY || key === THIRD_TAB_STORAGE_KEY) continue;
                    const lower = key.toLowerCase();
                    if (!lower.includes('cash') && !key.includes('캐쉬')) continue;
                    const raw = localStorage.getItem(key);
                    if (!raw) continue;
                    const parsed = JSON.parse(raw);
                    const arr = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.items) ? parsed.items : []);
                    arr.forEach(entry => {
                        if (!entry || typeof entry !== 'object') return;
                        const rawName = String(entry.name || entry.itemName || entry.title || entry.label || '').trim();
                        const price = parseNum(entry.price ?? entry.cash ?? entry.cost ?? entry.amount);
                        if (!rawName || price === null) return;
                        const server = normalizeServerName(entry.server || '');
                        const itemName = rawName;
                        const dedupKey = `${server}__${itemName}`;
                        if (seen.has(dedupKey)) return;
                        seen.add(dedupKey);
                        list.push({
                            server,
                            itemName,
                            price,
                            fullLabel: server ? `${server} - ${itemName}` : itemName,
                            shortLabel: formatShortSelectionLabel(server, itemName) || itemName
                        });
                    });
                }
            } catch (_) {}
        }

        return list;
    }

    function detectServerFromContainerContext(tbl) {
        let cur = tbl.parentElement;
        for (let depth = 0; depth < 5 && cur; depth++) {
            const heading = cur.querySelector('h1, h2, h3, h4, .card-title, .section-title, [class*="title"], [class*="header"]');
            if (heading && !heading.closest('table')) {
                const norm = normalizeServerName((heading.textContent || '').trim());
                if (norm === '스카니아' || norm === '에오스') return norm;
            }
            cur = cur.parentElement;
        }
        return '';
    }

    function extractCreditShopFromDom(acc) {
        document.querySelectorAll('table').forEach(tbl => {
            if (tbl.closest(`#${THIRD_CARD_ID}`)) return;

            const allRows = Array.from(tbl.querySelectorAll('tr'));
            if (!allRows.length) return;

            let headerRowIndex = -1;
            let headerTexts = [];
            for (let i = 0; i < Math.min(3, allRows.length); i++) {
                const cells = Array.from(allRows[i].querySelectorAll('th, td'));
                if (cells.length < 2) continue;
                const texts = cells.map(c => (c.textContent || '').replace(/\s+/g, '').trim());
                const hasPriceHeader = texts.some(h => h.includes('가격') || h.includes('크레딧') || h.includes('비용'));
                if (hasPriceHeader) {
                    headerRowIndex = i;
                    headerTexts = texts;
                    break;
                }
            }

            if (headerRowIndex === -1) return;

            if (headerTexts.some(h => h.includes('현금시세'))) return;

            const firstHeaderNorm = normalizeServerName(headerTexts[0] || '');
            const contextServer = detectServerFromContainerContext(tbl);
            const defaultServer =
                (firstHeaderNorm === '스카니아' || firstHeaderNorm === '에오스')
                    ? firstHeaderNorm
                    : contextServer;

            const serverColIdx = headerTexts.findIndex(h => h === '서버' || h === '월드');
            const nameColIdx = headerTexts.findIndex(h =>
                h === '스카니아' || h === '에오스' || h.includes('목록') || h.includes('품목') || h.includes('아이템') || h.includes('상품')
            );
            const resolvedNameColIdx = nameColIdx >= 0 ? nameColIdx : (serverColIdx === 0 ? 1 : 0);
            const priceColIdx = headerTexts.findIndex(h => h.includes('가격') || h.includes('크레딧') || h.includes('비용'));
            const mesoColIdx = headerTexts.findIndex(h => h.includes('메소'));

            if (priceColIdx < 0) return;

            const candidateRows = allRows.slice(headerRowIndex + 1);
            let currentSectionServer = defaultServer;

            candidateRows.forEach(tr => {
                const tds = Array.from(tr.querySelectorAll('th, td'));
                if (!tds.length) return;

                if (tds.length === 1) {
                    const secNorm = normalizeServerName(getCellTextOrValue(tds[0]));
                    if (secNorm === '스카니아' || secNorm === '에오스') {
                        currentSectionServer = secNorm;
                    }
                    return;
                }

                if (tds.length <= Math.max(resolvedNameColIdx, priceColIdx)) return;

                let server = currentSectionServer;
                if (serverColIdx >= 0 && tds[serverColIdx]) {
                    const sNorm = normalizeServerName(getCellTextOrValue(tds[serverColIdx]));
                    if (sNorm === '스카니아' || sNorm === '에오스') {
                        server = sNorm;
                    }
                }

                let rawName = getCellTextOrValue(tds[resolvedNameColIdx]);
                if (rawName.includes('-')) {
                    const parts = rawName.split('-').map(s => s.trim());
                    const pServer = normalizeServerName(parts[0]);
                    if (pServer === '스카니아' || pServer === '에오스') {
                        server = pServer;
                        rawName = parts.slice(1).join('-').trim();
                    }
                }

                const price = parseNum(getCellTextOrValue(tds[priceColIdx]));
                const mesoEok = (mesoColIdx >= 0 && tds[mesoColIdx])
                    ? parseNum(getCellTextOrValue(tds[mesoColIdx]))
                    : null;

                if (!rawName || rawName === '목록' || rawName === '합계') return;
                if (price === null || price <= 0) return;

                const finalServer = server || '스카니아';
                acc.push({
                    server: finalServer,
                    itemName: rawName,
                    price,
                    mesoEok: mesoEok !== null ? mesoEok : null,
                    fullLabel: `${finalServer} - ${rawName}`,
                    shortLabel: formatShortSelectionLabel(finalServer, rawName)
                });
            });
        });
    }

    function extractItemsFromObject(obj, acc, fallbackServer = '') {
        if (!obj) return;

        if (Array.isArray(obj)) {
            obj.forEach(entry => extractItemsFromObject(entry, acc, fallbackServer));
            return;
        }

        if (typeof obj !== 'object') return;

        const serverCandidate = normalizeServerName(
            obj.server || obj.world || obj.serverName || obj.tab || obj.category || fallbackServer
        );
        const nameCandidate = String(
            obj.itemName || obj.name || obj.title || obj.product || obj.label || ''
        ).trim();
        const priceCandidate = parseNum(
            obj.price ?? obj.cost ?? obj.credit ?? obj.unitPrice ?? obj.amount ?? obj.value
        );
        const mesoCandidate = parseNum(
            obj.mesoEok ?? obj.meso ?? obj.mesos ?? obj.메소 ?? obj.mesoPrice ?? obj.eok
        );

        if (nameCandidate && nameCandidate !== '목록' && priceCandidate !== null && priceCandidate > 0) {
            const srv = (serverCandidate === '스카니아' || serverCandidate === '에오스') ? serverCandidate : '';
            if (srv) {
                acc.push({
                    server: srv,
                    itemName: nameCandidate,
                    price: priceCandidate,
                    mesoEok: mesoCandidate !== null ? mesoCandidate : null,
                    fullLabel: `${srv} - ${nameCandidate}`,
                    shortLabel: formatShortSelectionLabel(srv, nameCandidate)
                });
            }
            return;
        }

        Object.entries(obj).forEach(([k, v]) => {
            const keyServer = normalizeServerName(k);
            const nextServer = (keyServer === '스카니아' || keyServer === '에오스') ? keyServer : serverCandidate;
            extractItemsFromObject(v, acc, nextServer);
        });
    }

    function sortAndDedupItems(collected, requireServer = false) {
        const dedupMap = new Map();
        collected.forEach(item => {
            if (requireServer && item.server !== '스카니아' && item.server !== '에오스') return;
            const dedupKey = `${item.server}__${item.itemName}`;
            if (!dedupMap.has(dedupKey)) {
                dedupMap.set(dedupKey, item);
            } else {
                const prev = dedupMap.get(dedupKey);
                if ((prev.mesoEok === null || prev.mesoEok === undefined) && item.mesoEok !== null && item.mesoEok !== undefined) {
                    prev.mesoEok = item.mesoEok;
                }
            }
        });

        const serverOrder = { '스카니아': 0, '에오스': 1, '': 2 };
        return Array.from(dedupMap.values()).sort((a, b) => {
            const sa = serverOrder[a.server] ?? 99;
            const sb = serverOrder[b.server] ?? 99;
            if (sa !== sb) return sa - sb;
            return 0;
        });
    }

    function getCreditShopItems() {
        const collected = [];

        extractCreditShopFromDom(collected);

        try {
            const globalCandidates = [
                window.creditShopData,
                window.mvpCreditShopData,
                window.mapleCreditShopItems,
                window.creditShopItems
            ];
            globalCandidates.forEach(g => extractItemsFromObject(g, collected));

            Object.keys(window).forEach(k => {
                if (
                    k.toLowerCase().includes('credit') ||
                    k.toLowerCase().includes('shop') ||
                    k.includes('크레딧') ||
                    k.includes('상점')
                ) {
                    try {
                        extractItemsFromObject(window[k], collected);
                    } catch (_) {}
                }
            });
        } catch (_) {}

        try {
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (!key || key === THIRD_STORAGE_KEY || key === THIRD_TAB_STORAGE_KEY) continue;
                const raw = localStorage.getItem(key);
                if (!raw) continue;
                try {
                    const parsed = JSON.parse(raw);
                    const beforeLen = collected.length;
                    extractItemsFromObject(parsed, collected);
                    if (
                        collected.length === beforeLen &&
                        (key.toLowerCase().includes('credit') ||
                            key.toLowerCase().includes('shop') ||
                            key.includes('크레딧') ||
                            key.includes('상점'))
                    ) {
                        const fallbackList = [];
                        extractItemsFromObject(parsed, fallbackList, '스카니아');
                        fallbackList.forEach(it => collected.push(it));
                    }
                } catch (_) {}
            }
        } catch (_) {}

        return sortAndDedupItems(collected, false);
    }

    function getMesoCashRatesFromDom() {
        const rates = {
            스카니아: null,
            에오스: null
        };

        document.querySelectorAll('table').forEach(tbl => {
            if (tbl.closest(`#${THIRD_CARD_ID}`)) return;

            const headerText = Array.from(tbl.querySelectorAll('th'))
                .map(th => (th.textContent || '').replace(/\s+/g, ''))
                .join(' ');
            const hasCashPriceCol = headerText.includes('현금시세');
            if (!hasCashPriceCol) return;

            tbl.querySelectorAll('tr').forEach(tr => {
                const cells = Array.from(tr.querySelectorAll('th, td'));
                if (cells.length < 3) return;
                const cellTexts = cells.map(c => getCellTextOrValue(c));
                const joined = cellTexts.join(' ');

                ['스카니아', '에오스'].forEach(srv => {
                    if (joined.includes(srv)) {
                        const lastCellNum = parseNum(cellTexts[cellTexts.length - 1]);
                        if (lastCellNum !== null && lastCellNum > 0) {
                            rates[srv] = lastCellNum;
                        }
                    }
                });
            });
        });

        if (rates.스카니아 === null || rates.에오스 === null) {
            try {
                for (let i = 0; i < localStorage.length; i++) {
                    const key = localStorage.key(i);
                    if (!key || key === THIRD_STORAGE_KEY || key === THIRD_TAB_STORAGE_KEY) continue;
                    const raw = localStorage.getItem(key);
                    if (!raw) continue;
                    if (!key.includes('메소') && !key.toLowerCase().includes('meso') && !raw.includes('현금시세')) {
                        continue;
                    }
                    const parsed = JSON.parse(raw);
                    const scanObj = (obj) => {
                        if (!obj || typeof obj !== 'object') return;
                        if (Array.isArray(obj)) {
                            obj.forEach(scanObj);
                            return;
                        }
                        const srv = normalizeServerName(obj.server || obj.world || obj.name || obj.label || '');
                        const cashRate = parseNum(obj.cashPrice ?? obj.cashRate ?? obj.wonPerEok ?? obj.rate);
                        if ((srv === '스카니아' || srv === '에오스') && cashRate !== null && cashRate > 0 && rates[srv] === null) {
                            rates[srv] = cashRate;
                        }
                        Object.values(obj).forEach(scanObj);
                    };
                    scanObj(parsed);
                }
            } catch (_) {}
        }

        return rates;
    }

    // 시뮬레이터 1열 목록에 '스 -' 또는 '에 -'가 있으면 해당 서버 현금시세 최우선 적용
    function resolveRowCashRate(row, tabKey, rates) {
        const rawLabel = String(row?.displayLabel || row?.itemName || '').trim();
        const prefixMatch = rawLabel.match(/^(스|에)\s*-/);
        if (prefixMatch) {
            const prefixServer = normalizeServerName(prefixMatch[1]);
            if (prefixServer === '스카니아' && rates.스카니아 !== null) return rates.스카니아;
            if (prefixServer === '에오스' && rates.에오스 !== null) return rates.에오스;
        }

        const explicitServer = normalizeServerName(row?.server || '');
        if (explicitServer === '스카니아' && rates.스카니아 !== null) return rates.스카니아;
        if (explicitServer === '에오스' && rates.에오스 !== null) return rates.에오스;

        if (tabKey === 'scania') return rates.스카니아;
        if (tabKey === 'eos') return rates.에오스;
        return rates.스카니아 ?? rates.에오스;
    }

    // 효율계산기 행별 현금시세 기준 결정 (스카니아탭: 스카니아 / 에오스탭: 에오스 / 혼합탭: 위 표 스카니아, 아래 표 에오스)
    function resolveEffRowCashRate(rowIdx, tabKey, rates) {
        if (tabKey === 'scania') return rates.스카니아;
        if (tabKey === 'eos') return rates.에오스;
        if (tabKey === 'mixed') {
            if (rowIdx >= 0 && rowIdx <= 4) return rates.스카니아;
            if (rowIdx >= 6 && rowIdx <= 9) return rates.에오스;
        }
        return rates.스카니아 ?? rates.에오스;
    }

    function findShopItemForRow(row, items) {
        if (!row) return null;
        if (!items || !items.length) return null;

        const normServer = normalizeServerName(row.server);
        const itemName = String(row.itemName ?? '').trim();

        if (itemName) {
            const exact = items.find(
                it => (!normServer || it.server === normServer) && it.itemName === itemName
            );
            if (exact) return exact;
        }

        const label = String(row.displayLabel ?? '').trim();
        if (label) {
            if (label.includes('-')) {
                const parts = label.split('-').map(s => s.trim());
                const pServer = normalizeServerName(parts[0]);
                const pName = parts.slice(1).join('-').trim();
                const matched = items.find(
                    it => (!pServer || it.server === pServer) && it.itemName === pName
                );
                if (matched) return matched;
            }
            const byFull = items.find(it => it.fullLabel === label || it.shortLabel === label);
            if (byFull) return byFull;
            const byNameOnly = items.find(it => it.itemName === label);
            if (byNameOnly) return byNameOnly;
        }

        return null;
    }

    function stripServerPrefixForLookup(label) {
        const raw = String(label ?? '').trim();
        if (!raw) return '';
        const match = raw.match(/^(스|에)\s*-\s*(.+)$/);
        return match ? match[2].trim() : raw;
    }

    function findMatchedEffRow(row, tabData) {
        if (!row || !tabData || !Array.isArray(tabData.effRows)) return null;
        const rawLabel = String(row.displayLabel || row.itemName || '').trim();
        const plainName = stripServerPrefixForLookup(rawLabel);
        if (!plainName) return null;

        const rowServer = normalizeServerName(row.server || '');
        const candidates = tabData.effRows.filter(
            er => stripServerPrefixForLookup(er.itemLabel || '') === plainName
        );
        if (!candidates.length) return null;

        if (rowServer === '스카니아') {
            const topMatch = candidates.find(er => {
                const idx = tabData.effRows.indexOf(er);
                return idx >= 0 && idx <= 4;
            });
            if (topMatch) return topMatch;
        } else if (rowServer === '에오스') {
            const botMatch = candidates.find(er => {
                const idx = tabData.effRows.indexOf(er);
                return idx >= 6 && idx <= 9;
            });
            if (botMatch) return botMatch;
        }

        return candidates[0];
    }

    function resolveEarnRowCashPrice(row, tabData = getCurrentTabData(), cashList = null) {
        if (!row) return null;

        const effMatch = findMatchedEffRow(row, tabData);
        if (effMatch) {
            const effCash = parseNum(effMatch.cash);
            if (effCash !== null && effCash > 0) {
                return effCash;
            }
        }

        const explicitCash = parseNum(row.unitCash);
        if (explicitCash !== null && explicitCash > 0) {
            return explicitCash;
        }

        const list = Array.isArray(cashList) ? cashList : getCashItemPriceList();
        const matched = findShopItemForRow(row, list);
        if (matched && matched.price > 0) {
            return matched.price;
        }

        return null;
    }

    function recalculateEarnRowCredit(row, cashList = null, tabData = getCurrentTabData()) {
        if (!row) return '';
        const countNum = parseNum(row.count);
        const unitCash = resolveEarnRowCashPrice(row, tabData, cashList);
        if (countNum === null || unitCash === null) {
            row.credit = '';
            return '';
        }
        const earned = unitCash * countNum * EARN_RATE;
        row.credit = String(Math.round(earned));
        return row.credit;
    }

    function recalculateUseRowCredit(row, shopList = null) {
        if (!row) return '';
        const countNum = parseNum(row.count);
        const list = Array.isArray(shopList) ? shopList : getCreditShopItems();
        const shopItem = findShopItemForRow(row, list);
        if (countNum === null || !shopItem) {
            row.credit = '';
            return '';
        }
        const totalCredit = Math.round(countNum * shopItem.price);
        row.credit = String(totalCredit);
        return row.credit;
    }

    function computeExpectedRecovery(tabData = getCurrentTabData(), tabKey = thirdActiveTab) {
        if (!tabData) return '';
        const usedCashSum = getEarnCashSum(tabData);
        if (usedCashSum === null || usedCashSum <= 0) {
            tabData.expectedRecovery = '';
            return '';
        }

        const rates = getMesoCashRatesFromDom();
        const feePct = parseNum(tabData.auctionFee);
        const feeMultiplier = feePct !== null ? Math.max(0, 1 - feePct / 100) : 1;

        let totalRecoveredWon = 0;
        let hasMesoCalc = false;

        tabData.earnRows.forEach(row => {
            const countNum = parseNum(row.count);
            if (countNum === null || countNum <= 0) return;
            const effMatch = findMatchedEffRow(row, tabData);
            const mesoEok = effMatch ? parseNum(effMatch.mesoEok) : null;
            const cashRate = resolveRowCashRate(row, tabKey, rates);
            if (mesoEok !== null && mesoEok > 0 && cashRate !== null && cashRate > 0) {
                const afterFeeMeso = mesoEok * feeMultiplier;
                totalRecoveredWon += afterFeeMeso * countNum * cashRate;
                hasMesoCalc = true;
            }
        });

        // 크레딧사용 표: 오직 크레딧상점에 입력된 메소(억) 값만 사용 (없으면 계산에 넣지 않음)
        const shopList = getCreditShopItems();
        tabData.useRows.forEach(row => {
            const countNum = parseNum(row.count);
            if (countNum === null || countNum <= 0) return;
            const shopItem = findShopItemForRow(row, shopList);
            const mesoEok = (shopItem && shopItem.mesoEok !== null && shopItem.mesoEok !== undefined)
                ? parseNum(shopItem.mesoEok)
                : null;
            const cashRate = resolveRowCashRate(row, tabKey, rates);
            if (mesoEok !== null && mesoEok > 0 && cashRate !== null && cashRate > 0) {
                const afterFeeMeso = mesoEok * feeMultiplier;
                totalRecoveredWon += afterFeeMeso * countNum * cashRate;
                hasMesoCalc = true;
            }
        });

        if (!hasMesoCalc) {
            tabData.expectedRecovery = '';
            return '';
        }

        const ratePct = (totalRecoveredWon / usedCashSum) * 100;
        const formatted = formatRecoveryPercentUnit(ratePct);
        tabData.expectedRecovery = formatted;
        return formatted;
    }

    function syncExpectedRecoveryDom(tabData = getCurrentTabData(), tabKey = thirdActiveTab) {
        const cardEl = document.getElementById(THIRD_CARD_ID);
        if (!cardEl) return;
        const val = computeExpectedRecovery(tabData, tabKey);
        const target = cardEl.querySelector('[data-sim-expected-recovery="true"]');
        if (target && target.textContent !== val) {
            target.textContent = val;
        }
    }

    function recalculateEffRow(row, usableCashNum, options = {}) {
        if (!row) return;
        const cashNum = parseNum(row.cash);
        const mesoNum = parseNum(row.mesoEok);
        const feePct = parseNum(options.auctionFee);
        const feeMultiplier = feePct !== null ? Math.max(0, 1 - feePct / 100) : 1;
        const cashRate = parseNum(options.cashRate);

        if (cashNum === null || cashNum <= 0) {
            row.buyableCount = '';
            row.remainAmount = '';
            row.creditPerItem = '';
            row.realPriceWon = '';
            row.recoveryRate = '';
            return;
        }

        row.creditPerItem = String(Math.round(cashNum * EARN_RATE));

        if (usableCashNum !== null && usableCashNum >= 0) {
            const exactCount = usableCashNum / cashNum;
            const roundedOneDecimal = Math.round(exactCount * 10) / 10;
            row.buyableCount = String(roundedOneDecimal);

            const fullUnits = Math.floor(exactCount);
            const remain = Math.max(0, Math.round(usableCashNum - fullUnits * cashNum));
            row.remainAmount = String(remain);
        } else {
            row.buyableCount = '';
            row.remainAmount = '';
        }

        // 실구매가(원) 및 회수율 계산
        if (mesoNum !== null && mesoNum > 0 && cashRate !== null && cashRate > 0) {
            const netMesoEok = mesoNum * feeMultiplier;
            const recoveredWon = netMesoEok * cashRate;
            if (recoveredWon > 0) {
                const eokRatio = cashNum / recoveredWon;
                const realWonPerEok = Math.round(cashRate * eokRatio);
                row.realPriceWon = String(realWonPerEok);

                const recRatePct = (recoveredWon / cashNum) * 100;
                row.recoveryRate = String(Math.round(recRatePct * 10) / 10);
            } else {
                row.realPriceWon = '';
                row.recoveryRate = '';
            }
        } else {
            row.realPriceWon = '';
            row.recoveryRate = '';
        }
    }

    function recalculateAllEffRows(tabData, tabKey = thirdActiveTab) {
        if (!tabData || !Array.isArray(tabData.effRows)) return;
        const usableCashNum = parseNum(tabData.usableCash);
        const rates = getMesoCashRatesFromDom();
        tabData.effRows.forEach((row, idx) => {
            const cashRate = resolveEffRowCashRate(idx, tabKey, rates);
            recalculateEffRow(row, usableCashNum, {
                auctionFee: tabData.auctionFee,
                cashRate
            });
        });
    }

    function syncEffRowsFromCashItemList(cashList = null) {
        const list = Array.isArray(cashList) ? cashList : getCashItemPriceList();
        const rates = getMesoCashRatesFromDom();

        let changed = false;
        ['scania', 'eos', 'mixed'].forEach(tabKey => {
            const tData = thirdCardState.byTab[tabKey];
            if (!tData || !Array.isArray(tData.effRows)) return;

            let tabChanged = false;
            tData.effRows.forEach((row, idx) => {
                const label = String(row.itemLabel || '').trim();
                if (label && list.length) {
                    const matched = findShopItemForRow({ server: '', itemName: '', displayLabel: label }, list);
                    if (matched && matched.price !== null && matched.price !== undefined) {
                        const nextCash = String(matched.price);
                        if (row.cash !== nextCash) {
                            row.cash = nextCash;
                            tabChanged = true;
                            changed = true;
                        }
                    }
                }
                const prevReal = row.realPriceWon;
                const prevRec = row.recoveryRate;
                const cashRate = resolveEffRowCashRate(idx, tabKey, rates);
                recalculateEffRow(row, parseNum(tData.usableCash), {
                    auctionFee: tData.auctionFee,
                    cashRate
                });
                if (row.realPriceWon !== prevReal || row.recoveryRate !== prevRec) {
                    tabChanged = true;
                    changed = true;
                }
                if (tabKey === thirdActiveTab) {
                    syncEffRowDom(idx, row, false);
                }
            });

            if (tabChanged && tabKey === thirdActiveTab) {
                syncAllEffRowsDom(tData);
            }
        });

        return changed;
    }

    function getCurrentTabData() {
        if (!thirdCardState.byTab[thirdActiveTab]) {
            thirdCardState.byTab[thirdActiveTab] = createEmptyTabData();
        }
        return thirdCardState.byTab[thirdActiveTab];
    }

    function loadThirdActiveTab() {
        const saved = localStorage.getItem(THIRD_TAB_STORAGE_KEY);
        if (saved === 'scania' || saved === 'eos' || saved === 'mixed') {
            thirdActiveTab = saved;
        }
    }

    function saveThirdActiveTab() {
        localStorage.setItem(THIRD_TAB_STORAGE_KEY, thirdActiveTab);
    }

    function normalizeTabItem(raw, tabKey = thirdActiveTab) {
        const base = createEmptyTabData();
        if (!raw || typeof raw !== 'object') return base;

        base.expectedRecovery = typeof raw.expectedRecovery === 'string' ? raw.expectedRecovery : '';
        base.usableCash = raw.usableCash !== undefined && raw.usableCash !== null ? String(raw.usableCash) : '';
        base.auctionFee = raw.auctionFee !== undefined && raw.auctionFee !== null ? String(raw.auctionFee) : '';

        const cashList = getCashItemPriceList();
        const shopList = getCreditShopItems();

        if (Array.isArray(raw.earnRows)) {
            base.earnRows = Array.from({ length: EARN_ROW_COUNT }, (_, i) => {
                const r = raw.earnRows[i] && typeof raw.earnRows[i] === 'object' ? raw.earnRows[i] : {};
                const server = normalizeServerName(r.server || '');
                const itemName = typeof r.itemName === 'string' ? r.itemName : '';
                const displayLabel =
                    typeof r.displayLabel === 'string' && r.displayLabel.trim()
                        ? r.displayLabel.trim()
                        : formatShortSelectionLabel(server, itemName) || (typeof r.memo === 'string' ? r.memo : '');
                const rowObj = {
                    server,
                    itemName,
                    displayLabel,
                    count: formatPlainNum(r.count),
                    credit: formatPlainNum(r.credit),
                    unitCash: r.unitCash !== undefined && r.unitCash !== null ? String(r.unitCash) : ''
                };
                if (parseNum(rowObj.count) !== null) {
                    recalculateEarnRowCredit(rowObj, cashList, base);
                }
                return rowObj;
            });
        }

        if (Array.isArray(raw.useRows)) {
            base.useRows = Array.from({ length: USE_ROW_COUNT }, (_, i) => {
                const r = raw.useRows[i] && typeof raw.useRows[i] === 'object' ? raw.useRows[i] : {};
                const server = normalizeServerName(r.server || '');
                const itemName = typeof r.itemName === 'string' ? r.itemName : '';
                const displayLabel =
                    typeof r.displayLabel === 'string' && r.displayLabel.trim()
                        ? r.displayLabel.trim()
                        : formatShortSelectionLabel(server, itemName) || (typeof r.memo === 'string' ? r.memo : '');
                const rowObj = {
                    server,
                    itemName,
                    displayLabel,
                    count: formatPlainNum(r.count),
                    credit: formatPlainNum(r.credit)
                };
                if (findShopItemForRow(rowObj, shopList) && parseNum(rowObj.count) !== null) {
                    recalculateUseRowCredit(rowObj, shopList);
                }
                return rowObj;
            });
        }

        if (Array.isArray(raw.effRows)) {
            base.effRows = Array.from({ length: EFF_ROW_COUNT }, (_, i) => {
                const r = raw.effRows[i] && typeof raw.effRows[i] === 'object' ? raw.effRows[i] : {};
                return {
                    itemLabel: typeof r.itemLabel === 'string' ? r.itemLabel : '',
                    cash: r.cash !== undefined && r.cash !== null ? String(r.cash) : '',
                    mesoEok: r.mesoEok !== undefined && r.mesoEok !== null ? String(r.mesoEok) : '',
                    buyableCount: r.buyableCount !== undefined && r.buyableCount !== null ? String(r.buyableCount) : '',
                    remainAmount: r.remainAmount !== undefined && r.remainAmount !== null ? String(r.remainAmount) : '',
                    realPriceWon: r.realPriceWon !== undefined && r.realPriceWon !== null ? String(r.realPriceWon) : '',
                    recoveryRate: r.recoveryRate !== undefined && r.recoveryRate !== null ? String(r.recoveryRate) : '',
                    creditPerItem: r.creditPerItem !== undefined && r.creditPerItem !== null ? String(r.creditPerItem) : ''
                };
            });
        }

        recalculateAllEffRows(base, tabKey);
        return base;
    }

    function loadThirdCardState() {
        try {
            const raw = localStorage.getItem(THIRD_STORAGE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return;

            if (parsed.byTab && typeof parsed.byTab === 'object') {
                ['scania', 'eos', 'mixed'].forEach(key => {
                    thirdCardState.byTab[key] = normalizeTabItem(parsed.byTab[key], key);
                });
            }
        } catch (err) {
            console.error('3단 카드 데이터 로드 실패:', err);
        }
    }

    function saveThirdCardState() {
        localStorage.setItem(THIRD_STORAGE_KEY, JSON.stringify(thirdCardState));
    }

    function getEarnCashSum(tabData = getCurrentTabData(), cashList = null) {
        const list = Array.isArray(cashList) ? cashList : getCashItemPriceList();
        let sum = 0;
        let hasAny = false;

        tabData.earnRows.forEach(r => {
            const countNum = parseNum(r.count);
            const unitCash = resolveEarnRowCashPrice(r, tabData, list);
            if (countNum !== null && unitCash !== null) {
                sum += unitCash * countNum;
                hasAny = true;
            }
        });

        return hasAny ? Math.round(sum) : null;
    }

    function getEarnCreditSum(tabData = getCurrentTabData()) {
        let sum = 0;
        let hasAny = false;
        tabData.earnRows.forEach(r => {
            const n = parseNum(r.credit);
            if (n !== null) {
                sum += n;
                hasAny = true;
            }
        });
        return hasAny ? Math.round(sum) : null;
    }

    function getUseCreditSum(tabData = getCurrentTabData()) {
        let sum = 0;
        let hasAny = false;
        tabData.useRows.forEach(r => {
            const n = parseNum(r.credit);
            if (n !== null) {
                sum += n;
                hasAny = true;
            }
        });
        return hasAny ? Math.round(sum) : null;
    }

    function closeActiveDropdown() {
        if (openDropdownEl && openDropdownEl.parentNode) {
            openDropdownEl.parentNode.removeChild(openDropdownEl);
        }
        openDropdownEl = null;
    }

    function closeContextMenu() {
        if (openContextMenuEl && openContextMenuEl.parentNode) {
            openContextMenuEl.parentNode.removeChild(openContextMenuEl);
        }
        openContextMenuEl = null;
    }

    function blurActiveCellForCentering() {
        const active = document.activeElement;
        if (active && active.closest && active.closest(`#${THIRD_CARD_ID}`) && typeof active.blur === 'function') {
            active.blur();
        }
        const sel = window.getSelection ? window.getSelection() : null;
        if (sel && sel.rangeCount > 0) {
            sel.removeAllRanges();
        }
    }

    function openRowContextMenu(clientX, clientY, actions) {
        isContextMenuOpening = true;
        suppressDropdownUntil = Date.now() + 400;
        closeActiveDropdown();
        closeContextMenu();

        const menu = document.createElement('div');
        menu.className = 'mvp-row-context-menu';
        menu.setAttribute('role', 'menu');
        menu.style.left = `${Math.round(clientX)}px`;
        menu.style.top = `${Math.round(clientY)}px`;

        actions.forEach(act => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `mvp-row-context-item${act.danger ? ' is-danger' : ''}`;
            btn.setAttribute('role', 'menuitem');
            btn.innerHTML = act.html || escapeHtml(act.label);
            btn.onmousedown = (e) => {
                e.preventDefault();
                e.stopPropagation();
            };
            btn.onclick = (e) => {
                e.stopPropagation();
                closeContextMenu();
                act.onClick();
            };
            menu.appendChild(btn);
        });

        document.body.appendChild(menu);

        const rect = menu.getBoundingClientRect();
        const clampedLeft = Math.min(
            Math.max(8, clientX),
            Math.max(8, window.innerWidth - rect.width - 8)
        );
        const clampedTop = Math.min(
            Math.max(8, clientY),
            Math.max(8, window.innerHeight - rect.height - 8)
        );
        menu.style.left = `${Math.round(clampedLeft)}px`;
        menu.style.top = `${Math.round(clampedTop)}px`;

        openContextMenuEl = menu;
        setTimeout(() => {
            isContextMenuOpening = false;
        }, 0);
    }

    function addEffRowToSimulator(effRow, effRowIdx, tabData) {
        if (!effRow || !tabData || !Array.isArray(tabData.earnRows)) return;

        const baseLabel = String(effRow.itemLabel ?? '').trim();
        let formattedLabel = baseLabel;
        let serverName = '';

        if (thirdActiveTab === 'mixed' && baseLabel) {
            if (effRowIdx >= 0 && effRowIdx <= 4) {
                serverName = '스카니아';
                if (!/^스\s*-\s*/.test(baseLabel)) {
                    formattedLabel = `스 - ${baseLabel}`;
                }
            } else if (effRowIdx >= 6 && effRowIdx <= 9) {
                serverName = '에오스';
                if (!/^에\s*-\s*/.test(baseLabel)) {
                    formattedLabel = `에 - ${baseLabel}`;
                }
            }
        } else if (thirdActiveTab === 'scania') {
            serverName = '스카니아';
        } else if (thirdActiveTab === 'eos') {
            serverName = '에오스';
        }

        let targetIdx = tabData.earnRows.findIndex(
            r => !String(r.displayLabel || r.itemName || '').trim() && parseNum(r.count) === null
        );
        if (targetIdx === -1) {
            targetIdx = tabData.earnRows.length - 1;
        }

        const targetRow = tabData.earnRows[targetIdx];
        const cashVal = parseNum(effRow.cash);

        targetRow.server = serverName;
        targetRow.itemName = stripServerPrefixForLookup(formattedLabel);
        targetRow.displayLabel = formattedLabel;
        targetRow.unitCash = cashVal !== null && cashVal > 0 ? String(cashVal) : '';
        recalculateEarnRowCredit(targetRow, null, tabData);

        saveThirdCardState();
        syncEarnTableRowDom(targetIdx, targetRow, tabData);
    }

    function clearEarnRowAt(idx, tabData) {
        blurActiveCellForCentering();
        const row = tabData.earnRows[idx];
        if (!row) return;
        row.server = '';
        row.itemName = '';
        row.displayLabel = '';
        row.count = '';
        row.credit = '';
        row.unitCash = '';
        saveThirdCardState();
        syncEarnTableRowDom(idx, row, tabData);
    }

    function clearUseRowAt(idx, tabData) {
        blurActiveCellForCentering();
        const row = tabData.useRows[idx];
        if (!row) return;
        row.server = '';
        row.itemName = '';
        row.displayLabel = '';
        row.count = '';
        row.credit = '';
        saveThirdCardState();
        syncUseTableRowDom(idx, row, tabData);
    }

    function clearEffRowAt(idx, tabData) {
        blurActiveCellForCentering();
        const row = tabData.effRows[idx];
        if (!row) return;
        row.itemLabel = '';
        row.cash = '';
        row.mesoEok = '';
        row.buyableCount = '';
        row.remainAmount = '';
        row.realPriceWon = '';
        row.recoveryRate = '';
        row.creditPerItem = '';
        saveThirdCardState();
        syncEffRowDom(idx, row, false);
        refreshEarnCreditsRealtime();
    }

    function setStableText(el, nextText) {
        if (!el) return;
        const val = String(nextText ?? '');
        const inner = el.querySelector('.eff-cell-inner, .sim-cell-inner');
        if (inner) {
            if (inner.textContent !== val) {
                inner.textContent = val;
            }
            return;
        }
        if (el.textContent !== val) {
            el.textContent = val;
        }
    }

    function getEditableTextTarget(el) {
        if (!el) return el;
        return el.querySelector('.eff-cell-inner, .sim-cell-inner') || el;
    }

    function syncEarnTableRowDom(idx, row, tabData, skipCountTd = false) {
        const cardEl = document.getElementById(THIRD_CARD_ID);
        if (!cardEl) return;

        const labelTd = cardEl.querySelector(`td[data-sim-earn-row="${idx}"][data-sim-field="dropdown"]`);
        if (labelTd) {
            const label = row.displayLabel || '';
            setStableText(labelTd, label);
            labelTd.title = label;
        }

        if (!skipCountTd) {
            const countTd = cardEl.querySelector(`td[data-sim-earn-row="${idx}"][data-sim-field="count"]`);
            if (countTd) {
                setStableText(countTd, formatCountUnit(row.count));
            }
        }

        const creditTd = cardEl.querySelector(`td[data-sim-earn-row="${idx}"][data-sim-field="credit"]`);
        if (creditTd) {
            setStableText(creditTd, formatCreditUnit(row.credit));
        }

        const earnCashSumTd = cardEl.querySelector('[data-sim-earn-count-formula="true"]');
        if (earnCashSumTd) {
            const earnCashSum = getEarnCashSum(tabData);
            setStableText(earnCashSumTd, earnCashSum !== null ? formatWonUnit(earnCashSum) : '');
        }

        const earnSumTd = cardEl.querySelector('[data-sim-earn-credit-sum="true"]');
        if (earnSumTd) {
            const earnSum = getEarnCreditSum(tabData);
            setStableText(earnSumTd, earnSum !== null ? formatCreditUnit(earnSum) : '');
        }

        syncExpectedRecoveryDom(tabData, thirdActiveTab);
    }

    function refreshEarnCreditsRealtime() {
        const cashList = getCashItemPriceList();
        const shopList = getCreditShopItems();
        let changed = syncEffRowsFromCashItemList(cashList);

        ['scania', 'eos', 'mixed'].forEach(tabKey => {
            const tData = thirdCardState.byTab[tabKey];
            if (!tData) return;

            if (Array.isArray(tData.earnRows)) {
                tData.earnRows.forEach((row, idx) => {
                    const prevCredit = row.credit;
                    const matched = findShopItemForRow(row, cashList);
                    if (matched && !row.displayLabel) {
                        row.server = matched.server;
                        row.itemName = matched.itemName;
                        row.displayLabel = matched.shortLabel;
                    }
                    recalculateEarnRowCredit(row, cashList, tData);
                    if (row.credit !== prevCredit) {
                        changed = true;
                    }
                    if (tabKey === thirdActiveTab) {
                        syncEarnTableRowDom(idx, row, tData);
                    }
                });
            }

            if (Array.isArray(tData.useRows)) {
                tData.useRows.forEach((row, idx) => {
                    const prevCredit = row.credit;
                    recalculateUseRowCredit(row, shopList);
                    if (row.credit !== prevCredit) {
                        changed = true;
                    }
                    if (tabKey === thirdActiveTab) {
                        syncUseTableRowDom(idx, row, tData);
                    }
                });
            }

            if (tabKey === thirdActiveTab) {
                const cardEl = document.getElementById(THIRD_CARD_ID);
                const earnCashSumTd = cardEl ? cardEl.querySelector('[data-sim-earn-count-formula="true"]') : null;
                if (earnCashSumTd) {
                    const earnCashSum = getEarnCashSum(tData, cashList);
                    setStableText(earnCashSumTd, earnCashSum !== null ? formatWonUnit(earnCashSum) : '');
                }
                syncExpectedRecoveryDom(tData, tabKey);
            }
        });

        if (changed) {
            saveThirdCardState();
        }
    }

    function bindCashItemRealtimeWatcher() {
        const itemBody = document.getElementById('mvpCashItemBody');
        if (itemBody) {
            if (itemBody.dataset.simRealtimeBound !== '1') {
                itemBody.dataset.simRealtimeBound = '1';
                ['input', 'change', 'keyup', 'paste', 'cut', 'blur'].forEach(evtName => {
                    itemBody.addEventListener(evtName, () => {
                        refreshEarnCreditsRealtime();
                    }, true);
                });
            }

            if (cashItemObserver) {
                cashItemObserver.disconnect();
            }

            cashItemObserver = new MutationObserver(() => {
                refreshEarnCreditsRealtime();
            });

            cashItemObserver.observe(itemBody, {
                childList: true,
                subtree: true,
                characterData: true,
                attributes: true,
                attributeFilter: ['value']
            });
        }

        if (!marketWatcherBound) {
            marketWatcherBound = true;
            ['input', 'change', 'keyup', 'paste', 'cut', 'blur'].forEach(evtName => {
                document.addEventListener(evtName, (e) => {
                    if (e.target && e.target.closest && e.target.closest(`#${THIRD_CARD_ID}`)) return;
                    refreshEarnCreditsRealtime();
                }, true);
            });
        }
    }

    function syncUseTableRowDom(idx, row, tabData, skipCountTd = false) {
        const cardEl = document.getElementById(THIRD_CARD_ID);
        if (!cardEl) return;

        const labelTd = cardEl.querySelector(`td[data-sim-use-row="${idx}"][data-sim-field="dropdown"]`);
        if (labelTd) {
            const label = row.displayLabel || '';
            setStableText(labelTd, label);
            labelTd.title = label;
        }

        if (!skipCountTd) {
            const countTd = cardEl.querySelector(`td[data-sim-use-row="${idx}"][data-sim-field="count"]`);
            if (countTd) {
                setStableText(countTd, formatCountUnit(row.count));
            }
        }

        const creditTd = cardEl.querySelector(`td[data-sim-use-row="${idx}"][data-sim-field="credit"]`);
        if (creditTd) {
            setStableText(creditTd, formatCreditUnit(row.credit));
        }

        const useSumTd = cardEl.querySelector('[data-sim-use-credit-sum="true"]');
        if (useSumTd) {
            const useSum = getUseCreditSum(tabData);
            setStableText(useSumTd, useSum !== null ? formatCreditUnit(useSum) : '');
        }

        syncExpectedRecoveryDom(tabData, thirdActiveTab);
    }

    function syncEffRowDom(idx, row, skipCashTd = false) {
        const cardEl = document.getElementById(THIRD_CARD_ID);
        if (!cardEl) return;

        const labelTd = cardEl.querySelector(`td[data-eff-row="${idx}"][data-eff-field="itemLabel"]`);
        if (labelTd) {
            setStableText(labelTd, row.itemLabel || '');
            labelTd.title = row.itemLabel || '';
        }

        if (!skipCashTd) {
            const cashTd = cardEl.querySelector(`td[data-eff-row="${idx}"][data-eff-field="cash"]`);
            if (cashTd) {
                setStableText(cashTd, formatWonUnit(row.cash));
            }
        }

        const mesoTd = cardEl.querySelector(`td[data-eff-row="${idx}"][data-eff-field="mesoEok"]`);
        if (mesoTd) {
            setStableText(mesoTd, formatEokUnit(row.mesoEok));
        }

        const buyableTd = cardEl.querySelector(`td[data-eff-row="${idx}"][data-eff-field="buyableCount"]`);
        if (buyableTd) {
            setStableText(buyableTd, formatCountUnit(row.buyableCount));
        }

        const remainTd = cardEl.querySelector(`td[data-eff-row="${idx}"][data-eff-field="remainAmount"]`);
        if (remainTd) {
            setStableText(remainTd, formatWonUnit(row.remainAmount));
        }

        const realPriceTd = cardEl.querySelector(`td[data-eff-row="${idx}"][data-eff-field="realPriceWon"]`);
        if (realPriceTd) {
            setStableText(realPriceTd, formatWonUnit(row.realPriceWon));
        }

        const recoveryTd = cardEl.querySelector(`td[data-eff-row="${idx}"][data-eff-field="recoveryRate"]`);
        if (recoveryTd) {
            setStableText(recoveryTd, formatRecoveryPercentUnit(row.recoveryRate));
        }

        const creditPerTd = cardEl.querySelector(`td[data-eff-row="${idx}"][data-eff-field="creditPerItem"]`);
        if (creditPerTd) {
            setStableText(creditPerTd, formatCreditUnit(row.creditPerItem));
        }
    }

    function syncAllEffRowsDom(tabData) {
        if (!tabData || !Array.isArray(tabData.effRows)) return;
        tabData.effRows.forEach((row, idx) => syncEffRowDom(idx, row, false));
    }

    function openItemDropdownPopup(anchorEl, row, items, emptyText, onSelectItem) {
        if (isContextMenuOpening || Date.now() < suppressDropdownUntil) return;
        closeActiveDropdown();

        const rect = anchorEl.getBoundingClientRect();
        const popup = document.createElement('div');
        popup.className = 'mvp-sim-dropdown-popup';
        popup.setAttribute('role', 'listbox');
        popup.style.top = `${Math.round(rect.bottom + 6)}px`;
        popup.style.left = `${Math.round(rect.left)}px`;
        popup.style.minWidth = `${Math.max(rect.width, 168)}px`;

        if (!items.length) {
            popup.innerHTML = `<div class="mvp-sim-dropdown-empty">${escapeHtml(emptyText)}</div>`;
        } else {
            popup.innerHTML = items.map((item, itemIdx) => {
                const isSelected =
                    (normalizeServerName(row.server) === item.server && row.itemName === item.itemName) ||
                    row.displayLabel === item.shortLabel ||
                    row.displayLabel === item.fullLabel;
                return `
                    <button
                        type="button"
                        class="mvp-sim-dropdown-option${isSelected ? ' is-selected' : ''}"
                        data-shop-idx="${itemIdx}"
                        role="option"
                        aria-selected="${isSelected}"
                    >
                        <span>${escapeHtml(item.fullLabel)}</span>
                    </button>
                `;
            }).join('');

            popup.querySelectorAll('.mvp-sim-dropdown-option[data-shop-idx]').forEach(optBtn => {
                optBtn.onmousedown = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                };
                optBtn.onclick = (e) => {
                    e.stopPropagation();
                    const picked = items[Number(optBtn.dataset.shopIdx)];
                    if (!picked) return;
                    closeActiveDropdown();
                    onSelectItem(picked);
                };
            });
        }

        document.body.appendChild(popup);
        openDropdownEl = popup;
        lastDropdownOpenedAt = Date.now();
    }

    function applyFreeTextToDropdownRow(row, rawText, items) {
        const trimmed = String(rawText ?? '').trim();
        if (!trimmed) {
            row.server = '';
            row.itemName = '';
            row.displayLabel = '';
            return;
        }
        const matched = findShopItemForRow({ server: '', itemName: '', displayLabel: trimmed }, items);
        if (matched) {
            row.server = matched.server;
            row.itemName = matched.itemName;
            row.displayLabel = matched.shortLabel;
            return;
        }
        const prefixMatch = trimmed.match(/^(스|에)\s*-\s*(.+)$/);
        if (prefixMatch) {
            row.server = normalizeServerName(prefixMatch[1]);
            row.itemName = prefixMatch[2].trim();
            row.displayLabel = formatShortSelectionLabel(row.server, row.itemName);
        } else {
            row.server = '';
            row.itemName = trimmed;
            row.displayLabel = trimmed;
        }
    }

    function bindDropdownTextInputCell(tdEl, opts) {
        if (!tdEl) return;
        const {
            ownerKey,
            getDisplayLabel,
            getItems,
            emptyText,
            onCommitText,
            onSelectItem,
            onClear
        } = opts;

        const targetEl = getEditableTextTarget(tdEl);
        const stripZwsp = (s) => String(s ?? '').replace(/\u200B/g, '');

        const placeCaretAtEnd = (el) => {
            const range = document.createRange();
            range.selectNodeContents(el);
            range.collapse(false);
            const sel = window.getSelection();
            if (sel) {
                sel.removeAllRanges();
                sel.addRange(range);
            }
        };

        const openPopup = () => {
            if (isContextMenuOpening || Date.now() < suppressDropdownUntil) return;
            openItemDropdownPopup(
                tdEl,
                { server: '', itemName: '', displayLabel: getDisplayLabel() },
                getItems(),
                emptyText,
                (picked) => {
                    onSelectItem(picked);
                    targetEl.textContent = getDisplayLabel();
                }
            );
            if (openDropdownEl) {
                openDropdownEl.dataset.ownerKey = ownerKey;
            }
        };

        let armed = false;

        targetEl.onbeforeinput = (e) => {
            if (e.inputType === 'insertParagraph' || e.inputType === 'insertLineBreak') {
                e.preventDefault();
                armed = false;
                targetEl.blur();
            }
        };

        targetEl.onfocus = () => {
            if (isContextMenuOpening || Date.now() < suppressDropdownUntil) {
                targetEl.blur();
                return;
            }
            armed = true;
            const raw = stripZwsp(getDisplayLabel());
            targetEl.textContent = raw !== '' ? raw : '\u200B';
            placeCaretAtEnd(targetEl);
            openPopup();
        };

        tdEl.onmousedown = (e) => {
            if (e.button !== 0) {
                isContextMenuOpening = true;
                suppressDropdownUntil = Date.now() + 400;
                closeActiveDropdown();
                return;
            }
            if (document.activeElement !== targetEl) {
                e.preventDefault();
                targetEl.focus();
            }
        };

        tdEl.onclick = (e) => {
            if (e.button !== 0 || isContextMenuOpening || Date.now() < suppressDropdownUntil) return;
            e.stopPropagation();
            if (Date.now() - lastDropdownOpenedAt < 120) return;
            if (openDropdownEl && openDropdownEl.dataset.ownerKey === ownerKey) {
                closeActiveDropdown();
                return;
            }
            if (document.activeElement !== targetEl) {
                targetEl.focus();
            } else {
                openPopup();
            }
        };

        targetEl.onkeydown = (e) => {
            if (e.key === 'Enter' && !e.isComposing) {
                e.preventDefault();
                armed = false;
                closeActiveDropdown();
                targetEl.blur();
                return;
            }
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                armed = false;
                closeActiveDropdown();
                targetEl.textContent = '';
                onClear();
                targetEl.blur();
                return;
            }
            if (
                armed &&
                !e.ctrlKey &&
                !e.metaKey &&
                !e.altKey &&
                !e.isComposing &&
                e.key.length === 1
            ) {
                armed = false;
                e.preventDefault();
                targetEl.textContent = e.key;
                placeCaretAtEnd(targetEl);
            }
        };

        targetEl.oninput = () => {
            armed = false;
            const rawText = stripZwsp(targetEl.textContent);
            onCommitText(rawText);
        };

        targetEl.onblur = () => {
            armed = false;
            const rawText = stripZwsp(targetEl.textContent);
            onCommitText(rawText);
            targetEl.textContent = getDisplayLabel();
        };
    }

    function resetSimOnly() {
        closeActiveDropdown();
        closeContextMenu();
        const tabData = getCurrentTabData();
        tabData.expectedRecovery = '';
        tabData.earnRows = createEmptyEarnRows();
        tabData.useRows = createEmptyUseRows();
        saveThirdCardState();
        renderThirdCard();
    }

    function resetEffOnly() {
        closeActiveDropdown();
        closeContextMenu();
        const tabData = getCurrentTabData();
        tabData.usableCash = '';
        tabData.auctionFee = '';
        tabData.effRows = createEmptyEffRows();
        saveThirdCardState();
        renderThirdCard();
    }

    function bindEditableCell(tdEl, opts) {
        if (!tdEl) return;
        const { getInitialRaw, onCommit, onLiveInput, onClear, formatDisplay, onAfterChange } = opts;
        const targetEl = getEditableTextTarget(tdEl);
        const stripZwsp = (s) => String(s ?? '').replace(/\u200B/g, '');

        const placeCaretAtEnd = (el) => {
            const range = document.createRange();
            range.selectNodeContents(el);
            range.collapse(false);
            const sel = window.getSelection();
            if (sel) {
                sel.removeAllRanges();
                sel.addRange(range);
            }
        };

        let armed = false;

        targetEl.onbeforeinput = (e) => {
            if (e.inputType === 'insertParagraph' || e.inputType === 'insertLineBreak') {
                e.preventDefault();
                armed = false;
                targetEl.blur();
            }
        };

        targetEl.onfocus = () => {
            armed = true;
            const raw = stripZwsp(getInitialRaw());
            targetEl.textContent = raw !== '' ? raw : '\u200B';
            placeCaretAtEnd(targetEl);
        };

        targetEl.onkeydown = (e) => {
            if (e.key === 'Enter' && !e.isComposing) {
                e.preventDefault();
                armed = false;
                targetEl.blur();
                return;
            }
            if (e.key === 'Escape') {
                e.preventDefault();
                armed = false;
                targetEl.textContent = '';
                onClear();
                if (typeof onAfterChange === 'function') onAfterChange();
                targetEl.blur();
                return;
            }
            if (
                armed &&
                !e.ctrlKey &&
                !e.metaKey &&
                !e.altKey &&
                !e.isComposing &&
                e.key.length === 1
            ) {
                armed = false;
                e.preventDefault();
                targetEl.textContent = e.key;
                placeCaretAtEnd(targetEl);
                if (typeof onLiveInput === 'function') onLiveInput(e.key);
            }
        };

        targetEl.oninput = () => {
            armed = false;
            if (typeof onLiveInput === 'function') {
                onLiveInput(stripZwsp(targetEl.textContent));
            }
        };

        targetEl.onblur = () => {
            armed = false;
            const rawText = stripZwsp(targetEl.textContent);
            const committed = onCommit(rawText);
            targetEl.textContent = formatDisplay(committed);
            if (typeof onAfterChange === 'function') onAfterChange();
        };
    }

    function bindBadgeReplaceOrClearInput(inputEl, opts) {
        if (!inputEl) return;
        const { getRawValue, onSetValue, onLiveValue, onClearValue, formatDisplay, onAfterChange } = opts;

        let armed = false;
        let clearedByEsc = false;

        inputEl.onfocus = () => {
            armed = true;
            clearedByEsc = false;
            const n = parseNum(getRawValue());
            inputEl.value = n !== null ? String(n) : '';
            inputEl.select();
        };

        inputEl.onkeydown = (e) => {
            if (e.key === 'Enter' && !e.isComposing) {
                e.preventDefault();
                armed = false;
                inputEl.blur();
                return;
            }
            if (e.key === 'Escape') {
                e.preventDefault();
                armed = false;
                clearedByEsc = true;
                onClearValue();
                inputEl.value = '';
                if (typeof onAfterChange === 'function') onAfterChange();
                inputEl.blur();
                return;
            }
            if (
                armed &&
                !e.ctrlKey &&
                !e.metaKey &&
                !e.altKey &&
                !e.isComposing &&
                e.key.length === 1
            ) {
                armed = false;
                e.preventDefault();
                inputEl.value = e.key;
                if (typeof onLiveValue === 'function') {
                    const n = parseNum(e.key);
                    onLiveValue(n !== null ? String(n) : '');
                }
            }
        };

        inputEl.oninput = () => {
            armed = false;
            if (typeof onLiveValue === 'function') {
                const n = parseNum(inputEl.value);
                onLiveValue(n !== null ? String(n) : '');
            }
        };

        inputEl.onblur = () => {
            armed = false;
            if (clearedByEsc) {
                clearedByEsc = false;
                inputEl.value = '';
                return;
            }
            const n = parseNum(inputEl.value);
            const nextVal = n !== null ? String(n) : '';
            onSetValue(nextVal);
            inputEl.value = formatDisplay(nextVal);
            if (typeof onAfterChange === 'function') onAfterChange();
        };
    }

    function extendScrollContainers() {
        const cardEl = document.getElementById(THIRD_CARD_ID);
        if (!cardEl) return;

        let spacer = document.getElementById('mvpCalcScrollSpacer');
        if (!spacer) {
            spacer = document.createElement('div');
            spacer.id = 'mvpCalcScrollSpacer';
            spacer.setAttribute('aria-hidden', 'true');
            spacer.style.width = '100%';
            spacer.style.height = `${EXTRA_SCROLL_SPACE}px`;
            spacer.style.minHeight = `${EXTRA_SCROLL_SPACE}px`;
            spacer.style.flexShrink = '0';
            spacer.style.pointerEvents = 'none';
            cardEl.insertAdjacentElement('afterend', spacer);
        } else {
            spacer.style.height = `${EXTRA_SCROLL_SPACE}px`;
            spacer.style.minHeight = `${EXTRA_SCROLL_SPACE}px`;
        }
    }

    function injectThirdCardStyles() {
        if (document.getElementById(THIRD_STYLE_ID)) return;

        const style = document.createElement('style');
        style.id = THIRD_STYLE_ID;
        const innerRowHeight = Math.max(20, Math.round(EFF_ROW_HEIGHT - 1));
        const simInnerTdHeight = Math.max(20, Math.round(SIM_TD_HEIGHT - 1));
        const simInnerTotalHeight = Math.max(20, SIM_TOTAL_TD_HEIGHT - 1);
        style.textContent = `
            #mvpCalcPane {
                gap: 18px !important;
                padding-bottom: ${EXTRA_SCROLL_SPACE}px !important;
            }
            #${THIRD_CARD_ID}.mvp-calc-card-third {
                width: 1100px;
                min-width: 1100px;
                max-width: 1100px;
                min-height: ${WHITE_CARD_MIN_HEIGHT}px;
                padding: 16px;
                margin-top: 0 !important;
                background-color: #ffffff;
                border: none;
                border-radius: 14px;
                box-shadow: 0 4px 16px rgba(130, 108, 45, 0.07);
                color: #5e5242;
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                justify-content: flex-start;
                gap: ${TAB_TO_BEIGE_GAP}px;
                box-sizing: border-box;
            }
            .mvp-calc-third-body {
                display: grid;
                grid-template-columns: 3fr 7fr;
                align-items: stretch;
                gap: 16px;
                width: 100%;
                box-sizing: border-box;
            }
            .mvp-calc-third-beige-card {
                background-color: #faf6ee;
                border: none;
                border-radius: 14px;
                padding: ${BEIGE_TOP_PADDING}px ${BEIGE_SIDE_PADDING}px ${BEIGE_BOTTOM_PADDING}px;
                min-width: 0;
                color: #5e5242;
                box-sizing: border-box;
            }
            .mvp-calc-third-beige-left {
                display: flex;
                flex-direction: column;
                justify-content: flex-start;
                gap: ${TABLE_TO_TABLE_GAP}px;
            }
            .mvp-calc-third-beige-right {
                display: flex;
                flex-direction: column;
                justify-content: flex-start;
                gap: ${TABLE_TO_TABLE_GAP}px;
            }
            .mvp-sim-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                height: 26px;
                margin-bottom: ${SIM_SECTION_GAP - TABLE_TO_TABLE_GAP}px;
            }
            .mvp-sim-title {
                margin: 0;
                font-size: 16.5px;
                font-weight: 700;
                color: #4f4638;
                line-height: 26px;
            }
            .mvp-sim-reset-btn {
                height: 26px;
                padding: 0 10px;
                border: 1px solid #dfd3bc;
                border-radius: 8px;
                background-color: #ffffff;
                color: #5e5242;
                font-size: 11.5px;
                font-weight: 600;
                cursor: pointer;
                white-space: nowrap;
                box-sizing: border-box;
                outline: none;
            }
            .mvp-sim-reset-btn:hover {
                background-color: #f3ead6;
                border-color: #cbb99a;
                color: #4f4638;
            }
            .mvp-sim-recovery-badge {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                height: ${RECOVERY_BADGE_HEIGHT}px;
                padding: 0 14px;
                margin-bottom: ${RECOVERY_TO_TABLE_GAP - TABLE_TO_TABLE_GAP}px;
                background-color: #ffffff;
                border: 1px solid #dfd3bc;
                border-radius: 999px;
                box-sizing: border-box;
                font-size: 12.5px;
                color: #4f4638;
            }
            .mvp-sim-recovery-label {
                font-weight: 700;
                color: #5e5242;
                white-space: nowrap;
            }
            .mvp-sim-recovery-val {
                min-width: 60px;
                text-align: right;
                font-weight: 700;
                color: #4f4638;
                font-variant-numeric: tabular-nums;
                white-space: nowrap;
            }
            .mvp-eff-top-badges {
                display: flex;
                align-items: center;
                justify-content: flex-start;
                gap: 10px;
                height: ${RECOVERY_BADGE_HEIGHT}px;
                width: fit-content;
                margin-left: -4px;
                margin-bottom: ${RECOVERY_TO_TABLE_GAP - TABLE_TO_TABLE_GAP}px;
                box-sizing: border-box;
            }
            .mvp-eff-badge {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                width: 164px;
                height: ${RECOVERY_BADGE_HEIGHT}px;
                padding: 0 6px 0 13px;
                background-color: #ffffff;
                border: 1px solid #dfd3bc;
                border-radius: 999px;
                box-sizing: border-box;
                font-size: 11.5px;
                color: #4f4638;
            }
            .mvp-eff-badge.is-usable-cash {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                width: ${USABLE_CASH_BADGE_WIDTH}px;
                padding: 0 6px 0 13px;
            }
            .mvp-eff-badge-label {
                font-weight: 700;
                color: #4f4638;
                white-space: nowrap;
                letter-spacing: 0.4px;
            }
            .mvp-eff-badge-input {
                width: 58px;
                height: 28px;
                padding: 0 6px;
                border: none;
                border-radius: 999px;
                background-color: #fff6bd;
                color: #4f4638;
                font-size: 11.5px;
                font-weight: 700;
                text-align: center;
                font-variant-numeric: tabular-nums;
                outline: none;
                box-sizing: border-box;
            }
            .mvp-eff-badge.is-usable-cash .mvp-eff-badge-input {
                width: ${USABLE_CASH_INPUT_WIDTH}px;
                flex-shrink: 0;
            }
            .mvp-eff-badge-input:hover,
            .mvp-eff-badge-input:focus {
                background-color: #ffef94;
            }
            .mvp-eff-tables-grid {
                display: grid;
                grid-template-columns: 6.5fr 3.5fr;
                align-items: start;
                gap: 12px;
                width: 100%;
                margin-top: 0;
                box-sizing: border-box;
            }
            .mvp-eff-split-stack {
                display: flex;
                flex-direction: column;
                gap: 0;
                width: 100%;
                box-sizing: border-box;
            }
            .mvp-eff-table-wrap {
                width: 100%;
                border: none;
                border-radius: 10px;
                overflow: hidden;
                box-sizing: border-box;
                display: flex;
                flex-direction: column;
            }
            .mvp-eff-table-wrap.is-second-split-table {
                margin-top: ${MIXED_SECOND_TABLE_EXTRA_GAP}px;
            }
            .mvp-eff-table {
                width: 100%;
                table-layout: fixed;
                border-collapse: separate;
                border-spacing: 0;
                font-size: 11.5px;
                color: #4f4638;
                background-color: #ffffff;
                border-radius: 10px;
            }
            .mvp-eff-table th {
                height: ${EFF_TH_HEIGHT}px;
                line-height: ${EFF_TH_HEIGHT}px;
                padding: 0 4px;
                font-size: 11.5px;
                font-weight: 700;
                color: #ffffff;
                text-align: center;
                background-color: #8c7b65;
                border-right: 1px solid rgba(255, 255, 255, 0.2);
                white-space: nowrap;
                box-sizing: border-box;
            }
            .mvp-eff-table th:last-child {
                border-right: none;
            }
            .mvp-eff-table thead tr th:first-child {
                border-top-left-radius: 10px;
            }
            .mvp-eff-table thead tr th:last-child {
                border-top-right-radius: 10px;
            }
            .mvp-eff-table tbody tr {
                height: ${EFF_ROW_HEIGHT}px;
            }
            .mvp-eff-table td {
                height: ${EFF_ROW_HEIGHT}px;
                min-height: ${EFF_ROW_HEIGHT}px;
                max-height: ${EFF_ROW_HEIGHT}px;
                line-height: ${EFF_ROW_HEIGHT}px;
                padding: 0;
                border-bottom: 1px solid #dfd3bc;
                border-right: 1px solid #e8dec8;
                background-color: #ffffff;
                font-weight: 600;
                font-variant-numeric: tabular-nums;
                text-align: center;
                vertical-align: middle;
                white-space: nowrap;
                overflow: hidden;
                box-sizing: border-box;
            }
            .eff-cell-inner {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 100%;
                height: ${innerRowHeight}px;
                line-height: ${innerRowHeight}px;
                padding: 0 5px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                box-sizing: border-box;
            }
            .mvp-eff-table td:last-child {
                border-right: none;
            }
            .mvp-eff-table tbody tr:last-child td {
                border-bottom: none;
            }
            .mvp-eff-table tbody tr:last-child td:first-child {
                border-bottom-left-radius: 10px;
            }
            .mvp-eff-table tbody tr:last-child td:last-child {
                border-bottom-right-radius: 10px;
            }
            .mvp-eff-table td.eff-label-col {
                background-color: #f3ead6;
                font-weight: 700;
                cursor: text;
                user-select: none;
            }
            .mvp-eff-table td.eff-label-col:hover {
                background-color: #e9dcc2;
            }
            .mvp-eff-table td.eff-editable {
                cursor: text;
                outline: none;
                background-color: #fff8c6;
            }
            .mvp-eff-table td.eff-editable:hover {
                background-color: #fff2a6;
            }
            .eff-cell-inner[contenteditable="true"] {
                outline: none;
            }
            .mvp-sim-table-wrap {
                width: 100%;
                border: none;
                border-radius: 10px;
                overflow: hidden;
                box-sizing: border-box;
            }
            .mvp-sim-table {
                width: 100%;
                table-layout: fixed;
                border-collapse: collapse;
                border-spacing: 0;
                font-size: 11.5px;
                color: #4f4638;
                background-color: transparent;
            }
            .mvp-sim-table th {
                height: ${SIM_TH_HEIGHT}px;
                min-height: ${SIM_TH_HEIGHT}px;
                max-height: ${SIM_TH_HEIGHT}px;
                line-height: ${SIM_TH_HEIGHT}px;
                padding: 0 4px;
                font-size: 11.5px;
                font-weight: 700;
                color: #4f4638;
                text-align: center;
                vertical-align: middle;
                background-color: #efe6d5;
                border-bottom: 1.5px solid #8c7b65;
                white-space: nowrap;
                box-sizing: border-box;
            }
            .mvp-sim-table thead tr th:first-child {
                border-top-left-radius: 10px;
            }
            .mvp-sim-table thead tr th:last-child {
                border-top-right-radius: 10px;
            }
            .mvp-sim-table tbody tr {
                height: ${SIM_TD_HEIGHT}px;
                min-height: ${SIM_TD_HEIGHT}px;
                max-height: ${SIM_TD_HEIGHT}px;
            }
            .mvp-sim-table td {
                height: ${SIM_TD_HEIGHT}px;
                min-height: ${SIM_TD_HEIGHT}px;
                max-height: ${SIM_TD_HEIGHT}px;
                line-height: ${SIM_TD_HEIGHT}px;
                padding: 0;
                vertical-align: middle;
                border-bottom: 1px solid #dfd3bc;
                background-color: transparent;
                font-weight: 600;
                font-variant-numeric: tabular-nums;
                white-space: nowrap;
                overflow: hidden;
                box-sizing: border-box;
            }
            .sim-cell-inner {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 100%;
                height: ${simInnerTdHeight}px;
                min-height: ${simInnerTdHeight}px;
                max-height: ${simInnerTdHeight}px;
                line-height: ${simInnerTdHeight}px;
                padding: 0 5px;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                box-sizing: border-box;
            }
            .mvp-sim-table tbody tr.is-sim-prev-row td {
                border-bottom: 1.5px solid #8c7b65;
            }
            .mvp-sim-table tbody tr.is-sim-total {
                height: ${SIM_TOTAL_TD_HEIGHT}px;
                min-height: ${SIM_TOTAL_TD_HEIGHT}px;
                max-height: ${SIM_TOTAL_TD_HEIGHT}px;
            }
            .mvp-sim-table tbody tr.is-sim-total td {
                background-color: #efe6d5;
                border-top: 1.5px solid #8c7b65;
                border-bottom: none;
                font-weight: 700;
                height: ${SIM_TOTAL_TD_HEIGHT}px;
                min-height: ${SIM_TOTAL_TD_HEIGHT}px;
                max-height: ${SIM_TOTAL_TD_HEIGHT}px;
                line-height: ${SIM_TOTAL_TD_HEIGHT}px;
            }
            .mvp-sim-table tbody tr.is-sim-total .sim-cell-inner {
                height: ${simInnerTotalHeight}px;
                min-height: ${simInnerTotalHeight}px;
                max-height: ${simInnerTotalHeight}px;
                line-height: ${simInnerTotalHeight}px;
            }
            .mvp-sim-table tbody tr.is-sim-total td:first-child {
                border-bottom-left-radius: 10px;
            }
            .mvp-sim-table tbody tr.is-sim-total td:last-child {
                border-bottom-right-radius: 10px;
            }
            .mvp-sim-table td.sim-earn-readonly-cell {
                background-color: #f3ead6;
                text-align: center;
                user-select: none;
                cursor: default;
            }
            .mvp-sim-table td.sim-use-dropdown-cell {
                cursor: text;
                outline: none;
                background-color: #f3ead6;
                text-align: center;
                user-select: none;
            }
            .mvp-sim-table td.sim-use-dropdown-cell:hover {
                background-color: #e9dcc2;
            }
            .sim-cell-inner[contenteditable="true"] {
                outline: none;
            }
            .mvp-sim-table td.sim-num.sim-editable {
                cursor: text;
                outline: none;
                background-color: #fff8c6;
            }
            .mvp-sim-table td.sim-num.sim-editable:hover {
                background-color: #fff2a6;
            }
            .mvp-sim-table td.sim-num,
            .mvp-sim-table td.sim-total-label {
                text-align: center;
            }
            .mvp-sim-dropdown-popup {
                position: fixed;
                z-index: 9999;
                background-color: #ffffff;
                border: 1px solid #dfd3bc;
                border-radius: 12px;
                padding: 8px 6px;
                box-shadow: 0 8px 20px rgba(94, 82, 66, 0.14);
                display: flex;
                flex-direction: column;
                gap: 2px;
                max-height: 220px;
                overflow-y: auto;
                box-sizing: border-box;
            }
            .mvp-sim-dropdown-option {
                width: 100%;
                border: none;
                border-radius: 8px;
                background-color: transparent;
                color: #4f4638;
                font-size: 11.5px;
                font-weight: 600;
                text-align: left;
                padding: 6px 10px;
                cursor: pointer;
                white-space: nowrap;
                box-sizing: border-box;
            }
            .mvp-sim-dropdown-option:hover,
            .mvp-sim-dropdown-option.is-selected {
                background-color: #f3ead6;
                color: #4f4638;
                font-weight: 700;
            }
            .mvp-sim-dropdown-empty {
                padding: 8px 10px;
                font-size: 11.5px;
                color: #8c7b65;
                text-align: center;
                white-space: nowrap;
            }
            .mvp-row-context-menu {
                position: fixed;
                z-index: 10000;
                padding: 6px 10px;
                background-color: #faf6ee;
                border: 1px solid #dfd3bc;
                border-radius: 12px;
                box-shadow: 0 6px 16px rgba(94, 82, 66, 0.14);
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                gap: 2px;
                box-sizing: border-box;
            }
            .mvp-row-context-item {
                width: 100%;
                border: none;
                border-radius: 8px;
                background-color: transparent;
                color: #4f4638;
                font-size: 12px;
                font-weight: 700;
                text-align: left;
                padding: 6px 8px;
                cursor: pointer;
                white-space: nowrap;
                box-sizing: border-box;
                display: flex;
                align-items: center;
                justify-content: flex-start;
                gap: 7px;
            }
            .mvp-row-context-item:hover {
                background-color: #f3ead6;
            }
            .mvp-ctx-plus {
                width: 14px;
                text-align: center;
                flex-shrink: 0;
                color: #7a5af8;
                font-weight: 800;
                font-size: 13px;
                line-height: 1;
            }
            .mvp-ctx-cross {
                width: 14px;
                text-align: center;
                flex-shrink: 0;
                color: #f05285;
                font-weight: 700;
                font-size: 12px;
                line-height: 1;
            }
        `;
        document.head.appendChild(style);
    }

    function renderSimLeftHtml(tabData) {
        const earnRowsHtml = tabData.earnRows.map((row, idx) => {
            const isPrevTotal = idx === tabData.earnRows.length - 1;
            const displayLabel = row.displayLabel || formatShortSelectionLabel(row.server, row.itemName) || '';
            return `
                <tr class="${isPrevTotal ? 'is-sim-prev-row' : ''}" data-sim-earn-tr="${idx}">
                    <td class="sim-earn-readonly-cell" data-sim-earn-row="${idx}" data-sim-field="dropdown" title="${escapeHtml(displayLabel)}"><span class="sim-cell-inner">${escapeHtml(displayLabel)}</span></td>
                    <td class="sim-num sim-editable" data-sim-earn-row="${idx}" data-sim-field="count"><span class="sim-cell-inner" contenteditable="true" spellcheck="false">${escapeHtml(formatCountUnit(row.count))}</span></td>
                    <td class="sim-num" data-sim-earn-row="${idx}" data-sim-field="credit"><span class="sim-cell-inner">${escapeHtml(formatCreditUnit(row.credit))}</span></td>
                </tr>
            `;
        }).join('');

        const earnCashSum = getEarnCashSum(tabData);
        const earnCreditSum = getEarnCreditSum(tabData);

        const useRowsHtml = tabData.useRows.map((row, idx) => {
            const isPrevTotal = idx === tabData.useRows.length - 1;
            const displayLabel = row.displayLabel || formatShortSelectionLabel(row.server, row.itemName) || '';
            return `
                <tr class="${isPrevTotal ? 'is-sim-prev-row' : ''}" data-sim-use-tr="${idx}">
                    <td class="sim-use-dropdown-cell" data-sim-use-row="${idx}" data-sim-field="dropdown" title="${escapeHtml(displayLabel)}"><span class="sim-cell-inner" contenteditable="true" spellcheck="false" role="combobox" aria-haspopup="listbox">${escapeHtml(displayLabel)}</span></td>
                    <td class="sim-num sim-editable" data-sim-use-row="${idx}" data-sim-field="count"><span class="sim-cell-inner" contenteditable="true" spellcheck="false">${escapeHtml(formatCountUnit(row.count))}</span></td>
                    <td class="sim-num" data-sim-use-row="${idx}" data-sim-field="credit"><span class="sim-cell-inner">${escapeHtml(formatCreditUnit(row.credit))}</span></td>
                </tr>
            `;
        }).join('');

        const useCreditSum = getUseCreditSum(tabData);
        const expectedRecoveryText = computeExpectedRecovery(tabData, thirdActiveTab);

        return `
            <div class="mvp-sim-header">
                <h3 class="mvp-sim-title">시뮬레이터</h3>
                <button type="button" class="mvp-sim-reset-btn" id="mvpSimResetBtn">초기화</button>
            </div>

            <div class="mvp-sim-recovery-badge" aria-label="예상회수율">
                <span class="mvp-sim-recovery-label">예상회수율</span>
                <span class="mvp-sim-recovery-val" data-sim-expected-recovery="true">${escapeHtml(expectedRecoveryText)}</span>
            </div>

            <div class="mvp-sim-table-wrap">
                <table class="mvp-sim-table" aria-label="적립 크레딧 시뮬레이터 표">
                    <colgroup>
                        <col style="width: 38%;">
                        <col style="width: 30%;">
                        <col style="width: 32%;">
                    </colgroup>
                    <thead>
                        <tr>
                            <th>캐쉬사용</th>
                            <th>구매개수</th>
                            <th>적립 크레딧</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${earnRowsHtml}
                        <tr class="is-sim-total">
                            <td class="sim-total-label"><span class="sim-cell-inner">합계</span></td>
                            <td class="sim-num" data-sim-earn-count-formula="true"><span class="sim-cell-inner">${escapeHtml(earnCashSum !== null ? formatWonUnit(earnCashSum) : '')}</span></td>
                            <td class="sim-num" data-sim-earn-credit-sum="true"><span class="sim-cell-inner">${escapeHtml(earnCreditSum !== null ? formatCreditUnit(earnCreditSum) : '')}</span></td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div class="mvp-sim-table-wrap">
                <table class="mvp-sim-table" aria-label="사용 크레딧 시뮬레이터 표">
                    <colgroup>
                        <col style="width: 38%;">
                        <col style="width: 30%;">
                        <col style="width: 32%;">
                    </colgroup>
                    <thead>
                        <tr>
                            <th>크레딧사용</th>
                            <th>구매개수</th>
                            <th>사용크레딧</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${useRowsHtml}
                        <tr class="is-sim-total">
                            <td class="sim-total-label"><span class="sim-cell-inner">합계</span></td>
                            <td class="sim-num"><span class="sim-cell-inner"></span></td>
                            <td class="sim-num" data-sim-use-credit-sum="true"><span class="sim-cell-inner">${escapeHtml(useCreditSum !== null ? formatCreditUnit(useCreditSum) : '')}</span></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `;
    }

    function renderEffLeftRowHtml(row, idx) {
        return `
            <tr data-eff-tr="${idx}">
                <td class="eff-label-col" data-eff-row="${idx}" data-eff-field="itemLabel" title="${escapeHtml(row.itemLabel)}"><span class="eff-cell-inner" contenteditable="true" spellcheck="false" role="combobox" aria-haspopup="listbox">${escapeHtml(row.itemLabel)}</span></td>
                <td class="eff-editable" data-eff-row="${idx}" data-eff-field="cash"><span class="eff-cell-inner" contenteditable="true" spellcheck="false">${escapeHtml(formatWonUnit(row.cash))}</span></td>
                <td class="eff-editable" data-eff-row="${idx}" data-eff-field="mesoEok"><span class="eff-cell-inner" contenteditable="true" spellcheck="false">${escapeHtml(formatEokUnit(row.mesoEok))}</span></td>
                <td data-eff-row="${idx}" data-eff-field="buyableCount"><span class="eff-cell-inner">${escapeHtml(formatCountUnit(row.buyableCount))}</span></td>
                <td data-eff-row="${idx}" data-eff-field="remainAmount"><span class="eff-cell-inner">${escapeHtml(formatWonUnit(row.remainAmount))}</span></td>
            </tr>
        `;
    }

    function renderEffRightRowHtml(row, idx) {
        return `
            <tr data-eff-tr="${idx}">
                <td data-eff-row="${idx}" data-eff-field="realPriceWon"><span class="eff-cell-inner">${escapeHtml(formatWonUnit(row.realPriceWon))}</span></td>
                <td data-eff-row="${idx}" data-eff-field="recoveryRate"><span class="eff-cell-inner">${escapeHtml(formatRecoveryPercentUnit(row.recoveryRate))}</span></td>
                <td data-eff-row="${idx}" data-eff-field="creditPerItem"><span class="eff-cell-inner">${escapeHtml(formatCreditUnit(row.creditPerItem))}</span></td>
            </tr>
        `;
    }

    function renderEffLeftTableBlockHtml(rowsWithIndices, ariaLabel, firstHeaderLabel = '', isSecondTable = false) {
        const rowsHtml = rowsWithIndices.map(({ row, idx }) => renderEffLeftRowHtml(row, idx)).join('');
        return `
            <div class="mvp-eff-table-wrap${isSecondTable ? ' is-second-split-table' : ''}">
                <table class="mvp-eff-table" aria-label="${escapeHtml(ariaLabel)}">
                    <colgroup>
                        <col style="width: 24%;">
                        <col style="width: 19%;">
                        <col style="width: 19%;">
                        <col style="width: 19%;">
                        <col style="width: 19%;">
                    </colgroup>
                    <thead>
                        <tr>
                            <th>${escapeHtml(firstHeaderLabel)}</th>
                            <th>캐쉬</th>
                            <th>메소(억)</th>
                            <th>구매가능개수</th>
                            <th>잔여금액</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>
            </div>
        `;
    }

    function renderEffRightTableBlockHtml(rowsWithIndices, ariaLabel, isSecondTable = false) {
        const rowsHtml = rowsWithIndices.map(({ row, idx }) => renderEffRightRowHtml(row, idx)).join('');
        return `
            <div class="mvp-eff-table-wrap${isSecondTable ? ' is-second-split-table' : ''}">
                <table class="mvp-eff-table" aria-label="${escapeHtml(ariaLabel)}">
                    <colgroup>
                        <col style="width: 33%;">
                        <col style="width: 33%;">
                        <col style="width: 33%;">
                    </colgroup>
                    <thead>
                        <tr>
                            <th>실구매가(원)</th>
                            <th>회수율</th>
                            <th>개당크레딧</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>
            </div>
        `;
    }

    function renderEffRightHtml(tabData) {
        const isMixed = thirdActiveTab === 'mixed';

        let leftTablesHtml = '';
        let rightTablesHtml = '';

        if (isMixed) {
            const topRows = [0, 1, 2, 3, 4].map(idx => ({ row: tabData.effRows[idx], idx }));
            const bottomRows = [6, 7, 8, 9].map(idx => ({ row: tabData.effRows[idx], idx }));

            leftTablesHtml = `
                <div class="mvp-eff-split-stack">
                    ${renderEffLeftTableBlockHtml(topRows, '효율계산기 스카니아 캐쉬 및 메소 표', '스카니아', false)}
                    ${renderEffLeftTableBlockHtml(bottomRows, '효율계산기 에오스 캐쉬 및 메소 표', '에오스', true)}
                </div>
            `;
            rightTablesHtml = `
                <div class="mvp-eff-split-stack">
                    ${renderEffRightTableBlockHtml(topRows, '효율계산기 스카니아 회수율 및 크레딧 표', false)}
                    ${renderEffRightTableBlockHtml(bottomRows, '효율계산기 에오스 회수율 및 크레딧 표', true)}
                </div>
            `;
        } else {
            const allRows = tabData.effRows.map((row, idx) => ({ row, idx }));
            leftTablesHtml = renderEffLeftTableBlockHtml(allRows, '효율계산기 캐쉬 및 메소 표', '', false);
            rightTablesHtml = renderEffRightTableBlockHtml(allRows, '효율계산기 회수율 및 크레딧 표', false);
        }

        return `
            <div class="mvp-sim-header">
                <h3 class="mvp-sim-title">효율계산기</h3>
                <button type="button" class="mvp-sim-reset-btn" id="mvpEffResetBtn">초기화</button>
            </div>

            <div class="mvp-eff-top-badges">
                <div class="mvp-eff-badge is-usable-cash" aria-label="사용할캐쉬">
                    <span class="mvp-eff-badge-label">사용할캐쉬</span>
                    <input
                        type="text"
                        class="mvp-eff-badge-input"
                        id="mvpEffUsableCashInput"
                        spellcheck="false"
                        value="${escapeHtml(formatWonUnit(tabData.usableCash))}"
                    >
                </div>
                <div class="mvp-eff-badge" aria-label="경매장수수료">
                    <span class="mvp-eff-badge-label">경매장수수료</span>
                    <input
                        type="text"
                        class="mvp-eff-badge-input"
                        id="mvpEffAuctionFeeInput"
                        spellcheck="false"
                        value="${escapeHtml(formatPercentUnit(tabData.auctionFee))}"
                    >
                </div>
            </div>

            <div class="mvp-eff-tables-grid">
                ${leftTablesHtml}
                ${rightTablesHtml}
            </div>
        `;
    }

    function bindEffRightEvents(rightEl, tabData) {
        if (!rightEl) return;

        const resetBtn = rightEl.querySelector('#mvpEffResetBtn');
        if (resetBtn) {
            resetBtn.onclick = (e) => {
                e.stopPropagation();
                resetEffOnly();
            };
        }

        const usableCashInput = rightEl.querySelector('#mvpEffUsableCashInput');
        if (usableCashInput) {
            bindBadgeReplaceOrClearInput(usableCashInput, {
                getRawValue: () => tabData.usableCash,
                onLiveValue: (nextVal) => {
                    tabData.usableCash = nextVal;
                    recalculateAllEffRows(tabData, thirdActiveTab);
                    syncAllEffRowsDom(tabData);
                },
                onSetValue: (nextVal) => {
                    tabData.usableCash = nextVal;
                    recalculateAllEffRows(tabData, thirdActiveTab);
                    saveThirdCardState();
                },
                onClearValue: () => {
                    tabData.usableCash = '';
                    recalculateAllEffRows(tabData, thirdActiveTab);
                    saveThirdCardState();
                },
                formatDisplay: formatWonUnit,
                onAfterChange: () => {
                    syncAllEffRowsDom(tabData);
                }
            });
        }

        const auctionFeeInput = rightEl.querySelector('#mvpEffAuctionFeeInput');
        if (auctionFeeInput) {
            bindBadgeReplaceOrClearInput(auctionFeeInput, {
                getRawValue: () => tabData.auctionFee,
                onLiveValue: (nextVal) => {
                    tabData.auctionFee = nextVal;
                    recalculateAllEffRows(tabData, thirdActiveTab);
                    syncAllEffRowsDom(tabData);
                    syncExpectedRecoveryDom(tabData, thirdActiveTab);
                },
                onSetValue: (nextVal) => {
                    tabData.auctionFee = nextVal;
                    recalculateAllEffRows(tabData, thirdActiveTab);
                    saveThirdCardState();
                    syncAllEffRowsDom(tabData);
                    syncExpectedRecoveryDom(tabData, thirdActiveTab);
                },
                onClearValue: () => {
                    tabData.auctionFee = '';
                    recalculateAllEffRows(tabData, thirdActiveTab);
                    saveThirdCardState();
                    syncAllEffRowsDom(tabData);
                    syncExpectedRecoveryDom(tabData, thirdActiveTab);
                },
                formatDisplay: formatPercentUnit,
                onAfterChange: () => {
                    syncAllEffRowsDom(tabData);
                    syncExpectedRecoveryDom(tabData, thirdActiveTab);
                }
            });
        }

        rightEl.querySelectorAll('td.eff-label-col[data-eff-row]').forEach(tdEl => {
            const idx = Number(tdEl.dataset.effRow);
            const row = tabData.effRows[idx];
            if (!row) return;

            bindDropdownTextInputCell(tdEl, {
                ownerKey: `eff-memo-${idx}`,
                getDisplayLabel: () => row.itemLabel || '',
                getItems: () => getCashItemPriceList(),
                emptyText: '등록된 캐쉬물품가격 없음',
                onSelectItem: (picked) => {
                    row.itemLabel = picked.shortLabel || picked.fullLabel || picked.itemName;
                    row.cash = picked.price !== null && picked.price !== undefined ? String(picked.price) : '';
                    const rates = getMesoCashRatesFromDom();
                    recalculateEffRow(row, parseNum(tabData.usableCash), {
                        auctionFee: tabData.auctionFee,
                        cashRate: resolveEffRowCashRate(idx, thirdActiveTab, rates)
                    });
                    saveThirdCardState();
                    syncEffRowDom(idx, row, false);
                    refreshEarnCreditsRealtime();
                },
                onCommitText: (rawText) => {
                    const trimmed = String(rawText ?? '').trim();
                    row.itemLabel = trimmed;
                    if (trimmed) {
                        const matched = findShopItemForRow(
                            { server: '', itemName: '', displayLabel: trimmed },
                            getCashItemPriceList()
                        );
                        if (matched) {
                            row.itemLabel = matched.shortLabel || matched.fullLabel || matched.itemName;
                            row.cash = matched.price !== null && matched.price !== undefined ? String(matched.price) : '';
                            const rates = getMesoCashRatesFromDom();
                            recalculateEffRow(row, parseNum(tabData.usableCash), {
                                auctionFee: tabData.auctionFee,
                                cashRate: resolveEffRowCashRate(idx, thirdActiveTab, rates)
                            });
                        }
                    }
                    saveThirdCardState();
                    syncEffRowDom(idx, row, false);
                    refreshEarnCreditsRealtime();
                },
                onClear: () => {
                    row.itemLabel = '';
                    saveThirdCardState();
                    syncEffRowDom(idx, row, false);
                    refreshEarnCreditsRealtime();
                }
            });
        });

        rightEl.querySelectorAll('td.eff-editable[data-eff-row]').forEach(tdEl => {
            const idx = Number(tdEl.dataset.effRow);
            const field = tdEl.dataset.effField;
            const row = tabData.effRows[idx];
            if (!row) return;

            const isCash = field === 'cash';
            const isMeso = field === 'mesoEok';
            const recalcThisRow = () => {
                const rates = getMesoCashRatesFromDom();
                recalculateEffRow(row, parseNum(tabData.usableCash), {
                    auctionFee: tabData.auctionFee,
                    cashRate: resolveEffRowCashRate(idx, thirdActiveTab, rates)
                });
            };

            bindEditableCell(tdEl, {
                getInitialRaw: () => {
                    const n = parseNum(row[field]);
                    return n !== null ? String(n) : '';
                },
                onLiveInput: (raw) => {
                    const n = parseNum(raw);
                    row[field] = n !== null ? String(n) : '';
                    recalcThisRow();
                    if (isCash) {
                        syncEffRowDom(idx, row, true);
                        refreshEarnCreditsRealtime();
                    } else if (isMeso) {
                        syncEffRowDom(idx, row, false);
                        syncExpectedRecoveryDom(tabData, thirdActiveTab);
                    }
                },
                onCommit: (raw) => {
                    const n = parseNum(raw);
                    row[field] = n !== null ? String(n) : '';
                    recalcThisRow();
                    saveThirdCardState();
                    return row[field];
                },
                onClear: () => {
                    row[field] = '';
                    recalcThisRow();
                    saveThirdCardState();
                },
                formatDisplay: isCash ? formatWonUnit : formatEokUnit,
                onAfterChange: () => {
                    if (isCash) {
                        syncEffRowDom(idx, row, true);
                        refreshEarnCreditsRealtime();
                    } else if (isMeso) {
                        syncEffRowDom(idx, row, false);
                        syncExpectedRecoveryDom(tabData, thirdActiveTab);
                    }
                }
            });
        });

        rightEl.querySelectorAll('tr[data-eff-tr]').forEach(trEl => {
            const idx = Number(trEl.dataset.effTr);
            const row = tabData.effRows[idx];
            if (!row) return;

            trEl.oncontextmenu = (e) => {
                e.preventDefault();
                e.stopPropagation();
                openRowContextMenu(e.clientX, e.clientY, [
                    {
                        label: '➕시뮬레이터 추가',
                        html: '<span class="mvp-ctx-plus">➕</span><span>시뮬레이터 추가</span>',
                        onClick: () => addEffRowToSimulator(row, idx, tabData)
                    },
                    {
                        label: '❌행삭제',
                        html: '<span class="mvp-ctx-cross">❌</span><span>행삭제</span>',
                        danger: true,
                        onClick: () => clearEffRowAt(idx, tabData)
                    }
                ]);
            };
        });
    }

    function bindSimLeftEvents(leftEl, tabData) {
        if (!leftEl) return;

        const resetBtn = leftEl.querySelector('#mvpSimResetBtn');
        if (resetBtn) {
            resetBtn.onclick = (e) => {
                e.stopPropagation();
                resetSimOnly();
            };
        }

        leftEl.querySelectorAll('td[data-sim-earn-row]').forEach(tdEl => {
            const idx = Number(tdEl.dataset.simEarnRow);
            const field = tdEl.dataset.simField;
            const row = tabData.earnRows[idx];
            if (!row) return;

            if (field === 'count') {
                bindEditableCell(tdEl, {
                    getInitialRaw: () => row.count ?? '',
                    onLiveInput: (raw) => {
                        row.count = formatPlainNum(raw);
                        recalculateEarnRowCredit(row, null, tabData);
                        syncEarnTableRowDom(idx, row, tabData, true);
                    },
                    onCommit: (raw) => {
                        const formatted = formatPlainNum(raw);
                        row.count = formatted;
                        recalculateEarnRowCredit(row, null, tabData);
                        saveThirdCardState();
                        syncEarnTableRowDom(idx, row, tabData, true);
                        return formatted;
                    },
                    onClear: () => {
                        row.count = '';
                        row.credit = '';
                        saveThirdCardState();
                        syncEarnTableRowDom(idx, row, tabData, true);
                    },
                    formatDisplay: formatCountUnit
                });
            }
        });

        leftEl.querySelectorAll('tr[data-sim-earn-tr]').forEach(trEl => {
            const idx = Number(trEl.dataset.simEarnTr);
            trEl.oncontextmenu = (e) => {
                e.preventDefault();
                e.stopPropagation();
                openRowContextMenu(e.clientX, e.clientY, [
                    {
                        label: '❌행삭제',
                        html: '<span class="mvp-ctx-cross">❌</span><span>행삭제</span>',
                        danger: true,
                        onClick: () => clearEarnRowAt(idx, tabData)
                    }
                ]);
            };
        });

        leftEl.querySelectorAll('td[data-sim-use-row]').forEach(tdEl => {
            const idx = Number(tdEl.dataset.simUseRow);
            const field = tdEl.dataset.simField;
            const row = tabData.useRows[idx];
            if (!row) return;

            if (field === 'dropdown') {
                bindDropdownTextInputCell(tdEl, {
                    ownerKey: `use-${idx}`,
                    getDisplayLabel: () => row.displayLabel || formatShortSelectionLabel(row.server, row.itemName) || '',
                    getItems: () => getCreditShopItems(),
                    emptyText: '등록된 상점 품목 없음',
                    onSelectItem: (picked) => {
                        row.server = picked.server;
                        row.itemName = picked.itemName;
                        row.displayLabel = picked.shortLabel;
                        recalculateUseRowCredit(row);
                        saveThirdCardState();
                        syncUseTableRowDom(idx, row, tabData);
                    },
                    onCommitText: (rawText) => {
                        applyFreeTextToDropdownRow(row, rawText, getCreditShopItems());
                        recalculateUseRowCredit(row);
                        saveThirdCardState();
                        syncUseTableRowDom(idx, row, tabData);
                    },
                    onClear: () => {
                        row.server = '';
                        row.itemName = '';
                        row.displayLabel = '';
                        row.credit = '';
                        saveThirdCardState();
                        syncUseTableRowDom(idx, row, tabData);
                    }
                });
            } else if (field === 'count') {
                bindEditableCell(tdEl, {
                    getInitialRaw: () => row.count ?? '',
                    onLiveInput: (raw) => {
                        row.count = formatPlainNum(raw);
                        recalculateUseRowCredit(row);
                        syncUseTableRowDom(idx, row, tabData, true);
                    },
                    onCommit: (raw) => {
                        const formatted = formatPlainNum(raw);
                        row.count = formatted;
                        recalculateUseRowCredit(row);
                        saveThirdCardState();
                        syncUseTableRowDom(idx, row, tabData, true);
                        return formatted;
                    },
                    onClear: () => {
                        row.count = '';
                        row.credit = '';
                        saveThirdCardState();
                        syncUseTableRowDom(idx, row, tabData, true);
                    },
                    formatDisplay: formatCountUnit
                });
            }
        });

        leftEl.querySelectorAll('tr[data-sim-use-tr]').forEach(trEl => {
            const idx = Number(trEl.dataset.simUseTr);
            trEl.oncontextmenu = (e) => {
                e.preventDefault();
                e.stopPropagation();
                openRowContextMenu(e.clientX, e.clientY, [
                    {
                        label: '❌행삭제',
                        html: '<span class="mvp-ctx-cross">❌</span><span>행삭제</span>',
                        danger: true,
                        onClick: () => clearUseRowAt(idx, tabData)
                    }
                ]);
            };
        });
    }

    if (!window.__mvpSimDropdownOutsideBound) {
        window.__mvpSimDropdownOutsideBound = true;
        document.addEventListener('mousedown', (e) => {
            if (e.button !== 0 && e.target && e.target.closest && e.target.closest(`#${THIRD_CARD_ID}`)) {
                isContextMenuOpening = true;
                suppressDropdownUntil = Date.now() + 400;
                closeActiveDropdown();
            }
        }, true);
        document.addEventListener('contextmenu', (e) => {
            if (e.target && e.target.closest && e.target.closest(`#${THIRD_CARD_ID}`)) {
                isContextMenuOpening = true;
                suppressDropdownUntil = Date.now() + 400;
                closeActiveDropdown();
            }
        }, true);
        document.addEventListener('click', (e) => {
            if (openContextMenuEl && !openContextMenuEl.contains(e.target)) {
                closeContextMenu();
            }
            if (!openDropdownEl) return;
            if (Date.now() - lastDropdownOpenedAt < 120) return;
            if (openDropdownEl.contains(e.target)) return;
            if (e.target && e.target.closest && e.target.closest('.sim-use-dropdown-cell, .eff-label-col')) return;
            closeActiveDropdown();
        });
        window.addEventListener('scroll', () => {
            closeActiveDropdown();
            closeContextMenu();
        }, true);
        window.addEventListener('resize', () => {
            closeActiveDropdown();
            closeContextMenu();
        });
    }

    function bindThirdCardTabEvents(cardEl) {
        cardEl.querySelectorAll('.mvp-calc-bottom-tab-btn[data-third-tab]').forEach(btnEl => {
            btnEl.onclick = (e) => {
                e.stopPropagation();
                const nextTab = btnEl.dataset.thirdTab;
                if (!nextTab || nextTab === thirdActiveTab) return;
                closeActiveDropdown();
                closeContextMenu();
                thirdActiveTab = nextTab;
                saveThirdActiveTab();
                renderThirdCard();
            };
        });
    }

    function renderThirdCard() {
        const cardEl = document.getElementById(THIRD_CARD_ID);
        if (!cardEl) return;

        injectThirdCardStyles();
        loadThirdActiveTab();
        loadThirdCardState();

        const tabData = getCurrentTabData();

        const tabButtonsHtml = TABS.map(tab => `
            <button
                type="button"
                class="mvp-calc-bottom-tab-btn${thirdActiveTab === tab.key ? ' is-active' : ''}"
                data-third-tab="${tab.key}"
                aria-pressed="${thirdActiveTab === tab.key}"
            >${tab.label}</button>
        `).join('');

        cardEl.innerHTML = `
            <div class="mvp-calc-bottom-tab-bar" role="tablist" aria-label="3단 계산기 모드 선택">
                <div class="mvp-calc-bottom-tab-left">
                    ${tabButtonsHtml}
                </div>
            </div>
            <div class="mvp-calc-third-body" data-third-active-mode="${thirdActiveTab}">
                <div class="mvp-calc-third-beige-card mvp-calc-third-beige-left" id="mvpCalcThirdBeigeLeft">${renderSimLeftHtml(tabData)}</div>
                <div class="mvp-calc-third-beige-card mvp-calc-third-beige-right" id="mvpCalcThirdBeigeRight">${renderEffRightHtml(tabData)}</div>
            </div>
        `;

        extendScrollContainers();
        bindThirdCardTabEvents(cardEl);
        bindSimLeftEvents(document.getElementById('mvpCalcThirdBeigeLeft'), tabData);
        bindEffRightEvents(document.getElementById('mvpCalcThirdBeigeRight'), tabData);
        bindCashItemRealtimeWatcher();
        refreshEarnCreditsRealtime();
    }

    function tryMountThirdCard() {
        bindCashItemRealtimeWatcher();
        if (document.getElementById(THIRD_CARD_ID)) {
            renderThirdCard();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', tryMountThirdCard);
    } else {
        tryMountThirdCard();
    }

    window.addEventListener('load', tryMountThirdCard);
})();