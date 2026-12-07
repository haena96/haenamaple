/* =========================================================
    [MVP작 모듈] MVP계산기(#mvpCalcPane) 1단 2열 카드(30:70) & 자연스러운 아래 펼침
   ========================================================= */
(function initMvpCalcLayout() {
    const CALC_ROW_WIDTH = 1100;
    const CALC_ROW_GAP = 18;
    const CALC_LEFT_RATIO = 0.30; // 30:70 비율
    const CALC_CARD_HEIGHT = 317; // 표-차트 간격 15px 축소에 맞춰 카드 높이도 15px 축소
    const CALC_BOTTOM_CARD_MIN_HEIGHT = 400; // ← 2단 흰색 카드 기본 최소 높이(px)
    const CALC_BOTTOM_BOTTOM_PADDING = 16; // ← 2단 카드 하단 여백(px)
    const CALC_BOTTOM_TAB_TO_CONTENT_GAP = 28; // ← 기본 간격 20px
    const CALC_BOTTOM_TAB_TO_CONTENT_GAP_SCALE = 2; // ← 1.5배 적용 시 실제 간격 30px (+16px만큼 흰색 카드 최소 높이 증가)
    const CALC_BOTTOM_BEIGE_CARD_GAP = 10; // ← 2단 베이지색 카드 2개 사이 가로 간격(px, 줄임)
    const CALC_BOTTOM_TAB_GAP = 8; // ← 상단 버튼 3개 사이 가로 간격(px)
    const CALC_BOTTOM_TAB_HEIGHT = 32; // ← 상단 버튼 3개 높이(px)
    const CALC_BOTTOM_TAB_WIDTH = 86; // ← 상단 버튼 3개 개별 너비(px)
    const CALC_PIE_SIDE_GAP = 18; // 원형차트 좌·우 여백(px)
    const CALC_CHARGE_TO_BEIGE_GAP = 18; // 충전금액표와 첫 번째 베이지 카드 사이 간격(px)
    const CALC_BOTTOM_SET_OFFSET_X = -10; // ← 원형차트+충전금액표 한 세트 가로 이동(px, 음수=왼쪽, 베이지카드 위치 고정)
    const CALC_BOTTOM_SET_OFFSET_Y = 0;   // ← 원형차트+충전금액표 한 세트 추가 세로 이동(px)
    const CALC_BOTTOM_CHART_TO_TABLE_GAP = 10; // ← 위쪽 원형차트와 아래쪽 충전금액표 사이 세로 간격(px)
    const CALC_BOTTOM_PIE_RADIUS = 60;    // ← 원형차트 반지름(px)
    const CALC_BOTTOM_PIE_SIZE = 132;     // ← r=60이 잘리지 않도록 확보한 SVG 영역 크기(px)
    const CALC_BOTTOM_TABLE_FONT_SIZE = 13;    // ← 충전금액표 폰트 크기(px)
    const CALC_BOTTOM_TABLE_ROW_HEIGHT = 40; // ← 충전금액표 각 행 높이(px)
    // 2단 베이지 카드 2개 개별 너비 직접 조절(px) — null로 두면 아래 비율로 자동 배분
    const CALC_BOTTOM_BEIGE_CARD_WIDTHS = {
        left: null,      // 첫 번째 베이지 카드 너비(px), 예: 320
        right: null      // 두 번째 베이지 카드 너비(px), 예: 340
    };
    const CALC_BOTTOM_BEIGE_LEFT_RATIO = 0.45; // ← 베이지 카드 2개 너비 비율 (0.45 = 4.5 : 5.5)
    const CALC_GAUGE_PCT_SIZE = 38; // 반원 안쪽 퍼센트 글자 크기
    const CALC_TOP_HEADER_FONT_SIZE = 13; // ← 1단 베이지 카드 제목행 폰트 크기(px)
    const CALC_TOP_HEADER_OFFSET_Y = -3; // ← 1단 제목행 세로 위치(음수 = 위로 이동, 아래 표 위치 고정)
    const CALC_MARKET_COL_WIDTHS = {
        server: 74,      // 첫 번째 열(스카니아 / 에오스) 너비(px)
        mesoMarket: 74,  // 두 번째 열(메소마켓) 너비(px)
        cashRate: 74     // 세 번째 열(현금시세) 너비(px)
    };
    // 충전금액표 열별 너비 직접 조절(px) — 전체 너비는 label + value 합계로 늘어남
    const CALC_BOTTOM_TABLE_COL_WIDTHS = {
        label: 88,       // 1열(항목명) 너비(px)
        value: 112       // 2열(값) 너비(px)
    };
    const CALC_STORAGE_KEY = 'mapleMvpCalcEntriesData';
    const CALC_MARKET_STORAGE_KEY = 'mapleMvpCalcMarketRatesData';
    const CALC_HOLDING_STORAGE_KEY = 'mapleMvpCalcHoldingMesoData';
    const CALC_FARMING_STORAGE_KEY = 'mapleMvpCalcFarmingMesoData';
    const CALC_FARMING_LABELS_STORAGE_KEY = 'mapleMvpCalcFarmingLabelsData';
    const CALC_CASH_MESO_STORAGE_KEY = 'mapleMvpCalcCashMesoData';
    const CALC_BEIGE_LEFT_TABLE_STORAGE_KEY = 'mapleMvpCalcBeigeLeftTableData';
    const CALC_BEIGE_RIGHT_TABLE_STORAGE_KEY = 'mapleMvpCalcBeigeRightTableData';
    const CALC_BOTTOM_TAB_STORAGE_KEY = 'mapleMvpCalcBottomActiveTab';
    const CALC_CREDIT_SHOP_STORAGE_KEY = 'mapleMvpCalcCreditShopData';
    const CALC_SHARED_FEE_STORAGE_KEY = 'mapleMvpCalcSharedFeeRate';
    const CALC_MIXED_ROWS_STORAGE_KEY = 'mapleMvpCalcMixedSelectedRows';

    const TAB_KEYS = ['scania', 'eos', 'mixed'];

    function createEmptyLeftRows() {
        return Array.from({ length: 5 }, (_, idx) => ({
            id: `row-${idx + 1}`,
            category: '',
            charge: '',
            discount: '',
            used: ''
        }));
    }

    function createEmptyRightRows() {
        return Array.from({ length: 7 }, (_, idx) => ({
            id: `right-row-${idx + 1}`,
            itemName: '',
            usedCash: '',
            sellMeso: '',
            count: '',
            total: ''
        }));
    }

    function createTabState() {
        return {
            leftRows: createEmptyLeftRows(),
            leftTotals: {
                totalCharge: '',
                totalDiscountDiff: '',
                totalUsed: ''
            },
            rightRows: createEmptyRightRows(),
            bottomTotal: '',
            pieCardData: {
                rightSharePercent: 0,
                chargeAmount: '',
                usedAmount: '',
                recoveredMeso: '',
                recoveredSubValue: ''
            }
        };
    }

    let bottomActiveTab = 'scania';
    let sharedFeeRate = '';
    let mixedSelectedRows = [];

    let tabStatesByMode = {
        scania: createTabState(),
        eos: createTabState(),
        mixed: createTabState()
    };

    function getCurrentTabState() {
        if (!tabStatesByMode[bottomActiveTab]) {
            tabStatesByMode[bottomActiveTab] = createTabState();
        }
        return tabStatesByMode[bottomActiveTab];
    }

    let isCreditShopOpen = false;
    let creditShopData = {
        monthlyEarned: '',
        prevRemainingCredit: '',
        monthlyUsed: '',
        remainingCredit: '',
        purchaseHistory: [],
        scaniaRows: Array.from({ length: 9 }, () => ({
            label: '목록',
            price: '',
            meso: '',
            rate: ''
        })),
        eosRows: Array.from({ length: 9 }, () => ({
            label: '목록',
            price: '',
            meso: '',
            rate: ''
        }))
    };

    let marketRateData = {
        scania: {
            mesoMarket: '',
            cashRate: ''
        },
        eos: {
            mesoMarket: '',
            cashRate: ''
        }
    };

    let cashMesoData = {
        scania: '',
        eos: '',
        total: ''
    };

    let holdingMesoData = {
        scania: '',
        eos: ''
    };

    let farmingLabelsData = {
        sinnagong: (window.MapleMode&&window.MapleMode.isChoung) ? '초웅' : '신나공',
        gaesseuregi: (window.MapleMode&&window.MapleMode.isChoung) ? '캐릭터2' : '개쓰레기',
        seogieotdeon: (window.MapleMode&&window.MapleMode.isChoung) ? '캐릭터3' : '서기였던'
    };

    let farmingMesoData = {
        sinnagong: '',
        gaesseuregi: '',
        seogieotdeon: ''
    };

    let computedCardValues = {
        scania: {
            mepo: '',
            cash: '',
            transfer: ''
        },
        eos: {
            mepo: '',
            cash: '',
            transfer: ''
        },
        result: {
            scaniaExchange: '',
            auctionExchange: '',
            cashOut: ''
        },
        cashConversion: {
            scania: { cash: '' },
            eos: { cash: '' },
            total: { meso: '', cash: '' }
        }
    };

    let calcState = {
        isExpanded: false,
        editingCell: null,
        entries: []
    };

    let outsideClickBound = false;
    let itemPopupEl = null;
    let itemPopupHideTimer = null;
    let activeItemPopupCell = null;
    let creditShopPopupEl = null;
    let creditShopBuyPopupEl = null;
    let creditShopHistoryPopupEl = null;
    let creditShopPrevCarryPopupEl = null;
    let pendingBuyTarget = null;
    let mixedContextPopupEl = null;
    let pendingMixedContextAction = null;

    function escapeCalcHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function loadBottomActiveTab() {
        const saved = localStorage.getItem(CALC_BOTTOM_TAB_STORAGE_KEY);
        if (saved === 'scania' || saved === 'eos' || saved === 'mixed') {
            bottomActiveTab = saved;
        }
    }

    function saveBottomActiveTab() {
        localStorage.setItem(CALC_BOTTOM_TAB_STORAGE_KEY, bottomActiveTab);
    }

    function loadSharedFeeRate() {
        const saved = localStorage.getItem(CALC_SHARED_FEE_STORAGE_KEY);
        if (saved !== null) {
            sharedFeeRate = formatPlainNumber(saved);
        }
    }

    function saveSharedFeeRate() {
        localStorage.setItem(CALC_SHARED_FEE_STORAGE_KEY, sharedFeeRate);
    }

    function loadMixedSelectedRows() {
        const saved = localStorage.getItem(CALC_MIXED_ROWS_STORAGE_KEY);
        if (!saved) {
            mixedSelectedRows = [];
            return;
        }
        try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) {
                mixedSelectedRows = parsed
                    .filter(item => item && typeof item === 'object')
                    .map((item, idx) => ({
                        id: item.id || `mixed-row-${idx}-${Date.now()}`,
                        sourceServer: item.sourceServer === 'eos' ? 'eos' : 'scania',
                        sourceRowId: typeof item.sourceRowId === 'string' ? item.sourceRowId : '',
                        itemName: typeof item.itemName === 'string' ? item.itemName : '',
                        usedCash: formatPlainNumber(item.usedCash),
                        sellMeso: formatPlainNumber(item.sellMeso),
                        count: formatPlainNumber(item.count),
                        total: typeof item.total === 'string' ? item.total : ''
                    }));
            } else {
                mixedSelectedRows = [];
            }
        } catch (err) {
            console.error('혼합 아이템 목록 로드 실패:', err);
            mixedSelectedRows = [];
        }
    }

    function saveMixedSelectedRows() {
        localStorage.setItem(CALC_MIXED_ROWS_STORAGE_KEY, JSON.stringify(mixedSelectedRows));
    }

    function loadCreditShopData() {
        const saved = localStorage.getItem(CALC_CREDIT_SHOP_STORAGE_KEY);
        if (!saved) return;
        try {
            const parsed = JSON.parse(saved);
            if (parsed && typeof parsed === 'object') {
                creditShopData.monthlyEarned = formatPlainNumber(parsed.monthlyEarned);
                creditShopData.prevRemainingCredit = formatPlainNumber(parsed.prevRemainingCredit);
                creditShopData.monthlyUsed = formatPlainNumber(parsed.monthlyUsed);
                creditShopData.remainingCredit = formatPlainNumber(parsed.remainingCredit);

                if (Array.isArray(parsed.purchaseHistory)) {
                    creditShopData.purchaseHistory = parsed.purchaseHistory
                        .filter(item => item && typeof item === 'object')
                        .map((item, idx) => ({
                            id: item.id || `cs-buy-${idx}-${Date.now()}`,
                            serverName: typeof item.serverName === 'string' ? item.serverName : '스카니아',
                            label: typeof item.label === 'string' ? item.label : '목록',
                            price: parseNumericValue(item.price) ?? 0
                        }));
                } else {
                    creditShopData.purchaseHistory = [];
                }

                if (Array.isArray(parsed.scaniaRows)) {
                    creditShopData.scaniaRows = Array.from({ length: 9 }, (_, idx) => {
                        const r = parsed.scaniaRows[idx] && typeof parsed.scaniaRows[idx] === 'object' ? parsed.scaniaRows[idx] : {};
                        return {
                            label: typeof r.label === 'string' && r.label.trim() ? r.label : '목록',
                            price: formatPlainNumber(r.price),
                            meso: formatPlainNumber(r.meso),
                            rate: formatPlainNumber(r.rate)
                        };
                    });
                }

                if (Array.isArray(parsed.eosRows)) {
                    creditShopData.eosRows = Array.from({ length: 9 }, (_, idx) => {
                        const r = parsed.eosRows[idx] && typeof parsed.eosRows[idx] === 'object' ? parsed.eosRows[idx] : {};
                        return {
                            label: typeof r.label === 'string' && r.label.trim() ? r.label : '목록',
                            price: formatPlainNumber(r.price),
                            meso: formatPlainNumber(r.meso),
                            rate: formatPlainNumber(r.rate)
                        };
                    });
                }
            }
        } catch (err) {
            console.error('크레딧상점 데이터 로드 실패:', err);
        }
    }

    function saveCreditShopData() {
        localStorage.setItem(CALC_CREDIT_SHOP_STORAGE_KEY, JSON.stringify(creditShopData));
    }

    function parseAmount(val) {
        if (typeof val === 'number') {
            return Number.isFinite(val) ? Math.round(val) : 0;
        }
        const cleaned = String(val ?? '').replace(/[^0-9.-]/g, '').trim();
        if (!cleaned || cleaned === '-' || cleaned === '.') return 0;
        const num = Number(cleaned);
        return Number.isFinite(num) ? Math.round(num) : 0;
    }

    function parseNumericValue(val) {
        if (val === null || val === undefined) return null;
        if (typeof val === 'number') {
            return Number.isFinite(val) ? val : null;
        }
        const text = String(val).replace(/(원|억|%|C|,)/g, '').trim();
        if (!text) return null;
        const num = Number(text);
        return Number.isFinite(num) ? num : null;
    }

    function formatWon(num) {
        const safe = Math.round(Number.isFinite(num) ? num : 0);
        return `${safe.toLocaleString('ko-KR')}원`;
    }

    function formatSignedDiffWon(diff) {
        const safe = Math.round(Number.isFinite(diff) ? diff : 0);
        if (safe < 0) {
            return `-${Math.abs(safe).toLocaleString('ko-KR')}원`;
        }
        if (safe > 0) {
            return `+${safe.toLocaleString('ko-KR')}원`;
        }
        return '0원';
    }

    function formatGaugeRateLabel(rate) {
        const safe = Math.max(0, Math.round(Number.isFinite(rate) ? rate : 0));
        return `${safe}%`;
    }

    function formatLiveWonInput(rawVal) {
        const digitsOnly = String(rawVal ?? '').replace(/[^0-9]/g, '');
        if (!digitsOnly) return '';
        const num = Number(digitsOnly);
        if (!Number.isFinite(num)) return '';
        return `${num.toLocaleString('ko-KR')}원`;
    }

    function formatPlainNumber(val) {
        if (val === null || val === undefined) return '';
        const text = String(val).replace(/(원|억|%|C)/g, '').trim();
        if (!text) return '';
        const cleaned = text.replace(/[^0-9.-]/g, '');
        if (!cleaned || cleaned === '-' || cleaned === '.') return text;
        const num = Number(cleaned);
        if (!Number.isFinite(num)) return text;

        const roundedOneDecimal = Math.round(num * 10) / 10;
        return roundedOneDecimal.toLocaleString('ko-KR', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 1
        });
    }

    function formatEokCell(val) {
        const formatted = formatPlainNumber(val);
        if (!formatted) return '';
        return `${formatted}억`;
    }

    function formatWonCell(val) {
        const formatted = formatPlainNumber(val);
        if (!formatted) return '';
        return `${formatted}원`;
    }

    function formatCreditCCell(val) {
        const formatted = formatPlainNumber(val);
        if (!formatted) return '';
        return `${formatted}C`;
    }

    function formatPercentCell(val) {
        const formatted = formatPlainNumber(val);
        if (!formatted) return '';
        return `${formatted}%`;
    }

    function formatCashUnitCell(val, rowIdx) {
        const formatted = formatPlainNumber(val);
        if (!formatted) return '';
        return rowIdx >= 5 ? `${formatted}C` : `${formatted}원`;
    }

    function formatCountCell(val) {
        const formatted = formatPlainNumber(val);
        if (!formatted) return '';
        return `${formatted}개`;
    }

    function formatBottomTableCell(val, unitType) {
        if (unitType === 'eok') return formatEokCell(val);
        return formatWonCell(val);
    }

    function formatMesoPointCell(val) {
        return formatPlainNumber(val);
    }

    /* =========================================================
        [크레딧상점 수식] 회수율 / 적립 / 잔여 크레딧 계산
       ========================================================= */
    function getFeeNetRatio() {
        const feeRateNum = parseNumericValue(sharedFeeRate) ?? 0;
        return Math.max(0, 1 - feeRateNum / 100);
    }

    function calculateCreditShopRowRate(serverKey, rowItem) {
        if (!rowItem) return '';
        const priceNum = parseNumericValue(rowItem.price);
        const mesoNum = parseNumericValue(rowItem.meso);
        const cashRateNum = serverKey === 'eos'
            ? parseNumericValue(marketRateData.eos?.cashRate)
            : parseNumericValue(marketRateData.scania?.cashRate);

        if (priceNum === null || priceNum <= 0 || mesoNum === null || cashRateNum === null) {
            return '';
        }

        const netRatio = getFeeNetRatio();
        const recoveredWon = mesoNum * cashRateNum * netRatio;
        const ratePct = (recoveredWon / priceNum) * 100;

        if (!Number.isFinite(ratePct)) return '';
        const roundedRate = Math.round(ratePct * 10) / 10;
        return String(Math.max(0, roundedRate));
    }

    function recalculateCreditShopRates() {
        (creditShopData.scaniaRows || []).forEach(row => {
            row.rate = calculateCreditShopRowRate('scania', row);
        });
        (creditShopData.eosRows || []).forEach(row => {
            row.rate = calculateCreditShopRowRate('eos', row);
        });
    }

    function refreshCreditShopRatesDom() {
        recalculateCreditShopRates();
        if (!creditShopPopupEl) return;

        ['scania', 'eos'].forEach(serverKey => {
            const rowsArr = serverKey === 'eos' ? creditShopData.eosRows : creditShopData.scaniaRows;
            (rowsArr || []).forEach((rowItem, idx) => {
                const rateCell = creditShopPopupEl.querySelector(
                    `tr[data-cs-row-server="${serverKey}"][data-cs-row-index="${idx}"] td.cs-col-rate`
                );
                if (rateCell) {
                    rateCell.textContent = formatPercentCell(rowItem.rate);
                }
            });
        });
    }

    function getBaseEarnedFromUsedAmountNumber() {
        const tabState = getCurrentTabState();
        const usedNum = parseNumericValue(tabState.pieCardData.usedAmount);
        if (usedNum === null) return 0;
        return Math.round(usedNum * 0.05 * 10) / 10;
    }

    function getPrevRemainingCreditNumber() {
        const prevNum = parseNumericValue(creditShopData.prevRemainingCredit);
        return prevNum !== null ? Math.max(0, prevNum) : 0;
    }

    function getEffectiveMonthlyEarnedNumber() {
        const baseEarned = getBaseEarnedFromUsedAmountNumber();
        const prevCarry = getPrevRemainingCreditNumber();
        return Math.round((baseEarned + prevCarry) * 10) / 10;
    }

    function getEffectiveMonthlyEarnedDisplay() {
        const earned = getEffectiveMonthlyEarnedNumber();
        return formatCreditCCell(earned);
    }

    function getEffectiveMonthlyUsedNumber() {
        const manualUsed = parseNumericValue(creditShopData.monthlyUsed) ?? 0;
        const historyTotal = getCreditShopHistoryTotal();
        return Math.round((manualUsed + historyTotal) * 10) / 10;
    }

    function getEffectiveRemainingCreditNumber() {
        const earned = getEffectiveMonthlyEarnedNumber();
        const used = getEffectiveMonthlyUsedNumber();
        const diff = earned - used;
        return diff < 0 ? 0 : Math.round(diff * 10) / 10;
    }

    function getEffectiveRemainingCreditDisplay() {
        return formatCreditCCell(getEffectiveRemainingCreditNumber());
    }

    function syncCreditShopSummaryDom() {
        recalculateCreditShopRates();
        const earnedNum = getEffectiveMonthlyEarnedNumber();
        const remainingNum = getEffectiveRemainingCreditNumber();

        creditShopData.monthlyEarned = earnedNum > 0 ? String(earnedNum) : '0';
        creditShopData.remainingCredit = String(remainingNum);

        if (!creditShopPopupEl) return;

        const earnedEl = creditShopPopupEl.querySelector('[data-cs-earned-display="true"]');
        if (earnedEl) {
            earnedEl.textContent = getEffectiveMonthlyEarnedDisplay();
        }

        const usedEl = creditShopPopupEl.querySelector('[data-cs-used-display="true"]');
        if (usedEl) {
            usedEl.textContent = getEffectiveMonthlyUsedDisplay();
        }

        const remainingEl = creditShopPopupEl.querySelector('[data-cs-remaining-display="true"]');
        if (remainingEl) {
            remainingEl.textContent = getEffectiveRemainingCreditDisplay();
        }

        refreshCreditShopRatesDom();
    }

    function getCreditShopUsedWonNumber() {
        const list = Array.isArray(creditShopData.purchaseHistory) ? creditShopData.purchaseHistory : [];
        if (!list.length) return null;

        const netRatio = getFeeNetRatio();
        const scaniaCashRate = parseNumericValue(marketRateData.scania?.cashRate);
        const eosCashRate = parseNumericValue(marketRateData.eos?.cashRate);

        let scaniaMesoSum = 0;
        let eosMesoSum = 0;
        let matchedAny = false;

        list.forEach(item => {
            const isEos = String(item.serverName ?? '').includes('에오스') || String(item.serverName ?? '').toLowerCase() === 'eos';
            const rows = isEos ? creditShopData.eosRows : creditShopData.scaniaRows;
            const targetLabel = String(item.label ?? '').trim();
            if (!targetLabel || !Array.isArray(rows)) return;

            const foundRow = rows.find(r => String(r.label ?? '').trim() === targetLabel);
            if (!foundRow) return;

            const mesoNum = parseNumericValue(foundRow.meso);
            if (mesoNum !== null) {
                if (isEos) {
                    eosMesoSum += mesoNum;
                } else {
                    scaniaMesoSum += mesoNum;
                }
                matchedAny = true;
            }
        });

        if (!matchedAny) return null;

        const scaniaWon = (scaniaCashRate !== null)
            ? (scaniaMesoSum * netRatio * scaniaCashRate)
            : 0;
        const eosWon = (eosCashRate !== null)
            ? (eosMesoSum * netRatio * eosCashRate)
            : 0;

        return Math.round(scaniaWon + eosWon);
    }

    function getCreditShopUsedWonTotal() {
        const wonNum = getCreditShopUsedWonNumber();
        if (wonNum === null) return '';
        return formatWonCell(wonNum);
    }

    function calculateBeigeRightRowTotal(rowItem) {
        if (!rowItem) return '';
        const sellMesoNum = parseNumericValue(rowItem.sellMeso);
        const countNum = parseNumericValue(rowItem.count);
        if (sellMesoNum === null || countNum === null) return '';

        const netRatio = getFeeNetRatio();
        const rawTotal = sellMesoNum * countNum * netRatio;
        const rounded = Math.round(rawTotal * 10) / 10;
        return String(rounded);
    }

    function recalculateBeigeRightRows(tabState = getCurrentTabState()) {
        tabState.rightRows.forEach(row => {
            row.total = calculateBeigeRightRowTotal(row);
        });
    }

    function findSourceRowForMixedItem(mixedItem) {
        if (!mixedItem || !mixedItem.sourceRowId) return null;
        const srv = mixedItem.sourceServer === 'eos' ? 'eos' : 'scania';
        const srcRows = tabStatesByMode[srv]?.rightRows;
        if (!Array.isArray(srcRows)) return null;
        return srcRows.find(r => r.id === mixedItem.sourceRowId) || null;
    }

    function syncMixedRowsFromSources() {
        let changed = false;
        mixedSelectedRows.forEach(mRow => {
            const srcRow = findSourceRowForMixedItem(mRow);
            if (srcRow) {
                const nextName = String(srcRow.itemName ?? '');
                const nextCash = formatPlainNumber(srcRow.usedCash);
                const nextSell = formatPlainNumber(srcRow.sellMeso);
                const nextCount = formatPlainNumber(srcRow.count);
                const nextTotal = calculateBeigeRightRowTotal(srcRow);

                if (
                    mRow.itemName !== nextName ||
                    mRow.usedCash !== nextCash ||
                    mRow.sellMeso !== nextSell ||
                    mRow.count !== nextCount ||
                    mRow.total !== nextTotal
                ) {
                    mRow.itemName = nextName;
                    mRow.usedCash = nextCash;
                    mRow.sellMeso = nextSell;
                    mRow.count = nextCount;
                    mRow.total = nextTotal;
                    changed = true;
                }
            } else {
                const nextTotal = calculateBeigeRightRowTotal(mRow);
                if (mRow.total !== nextTotal) {
                    mRow.total = nextTotal;
                    changed = true;
                }
            }
        });
        if (changed) {
            saveMixedSelectedRows();
        }
    }

    function recalculateMixedSelectedRows() {
        syncMixedRowsFromSources();
    }

    function getMixedServerTotalsNumber() {
        recalculateMixedSelectedRows();
        let scaniaSum = 0;
        let eosSum = 0;
        let hasScania = false;
        let hasEos = false;

        mixedSelectedRows.forEach(row => {
            const num = parseNumericValue(row.total);
            if (num === null) return;
            if (row.sourceServer === 'eos') {
                eosSum += num;
                hasEos = true;
            } else {
                scaniaSum += num;
                hasScania = true;
            }
        });

        return {
            scaniaNum: hasScania ? Math.round(scaniaSum * 10) / 10 : null,
            eosNum: hasEos ? Math.round(eosSum * 10) / 10 : null
        };
    }

    function addRowToMixedFromServer(sourceServer, rowIdx) {
        const normalizedServer = sourceServer === 'eos' ? 'eos' : 'scania';
        const srcState = tabStatesByMode[normalizedServer];
        const srcRow = srcState?.rightRows?.[rowIdx];
        if (!srcRow) return;

        const hasAnyData = Boolean(
            String(srcRow.itemName ?? '').trim() ||
            parseNumericValue(srcRow.usedCash) !== null ||
            parseNumericValue(srcRow.sellMeso) !== null ||
            parseNumericValue(srcRow.count) !== null
        );
        if (!hasAnyData) return;

        mixedSelectedRows.push({
            id: `mixed-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            sourceServer: normalizedServer,
            sourceRowId: srcRow.id || '',
            itemName: String(srcRow.itemName ?? ''),
            usedCash: formatPlainNumber(srcRow.usedCash),
            sellMeso: formatPlainNumber(srcRow.sellMeso),
            count: formatPlainNumber(srcRow.count),
            total: calculateBeigeRightRowTotal(srcRow)
        });

        saveMixedSelectedRows();

        if (bottomActiveTab === 'mixed') {
            renderBottomCardContent();
        }
    }

    function deleteRowFromMixedAt(index) {
        if (index < 0 || index >= mixedSelectedRows.length) return;
        mixedSelectedRows.splice(index, 1);
        saveMixedSelectedRows();

        if (bottomActiveTab === 'mixed') {
            renderBottomCardContent();
        }
    }

    function ensureMixedContextPopup() {
        if (mixedContextPopupEl) return mixedContextPopupEl;

        const popup = document.createElement('div');
        popup.id = 'mvpMixedContextPopup';
        popup.className = 'mvp-cs-buy-popup';
        popup.style.display = 'none';
        popup.innerHTML = `<button type="button" class="mvp-cs-buy-btn" id="mvpMixedContextBtn"></button>`;

        popup.addEventListener('click', (e) => {
            e.stopPropagation();
            const btn = e.target.closest('#mvpMixedContextBtn');
            if (!btn || !pendingMixedContextAction) return;

            if (pendingMixedContextAction.type === 'add') {
                addRowToMixedFromServer(
                    pendingMixedContextAction.serverKey,
                    pendingMixedContextAction.rowIdx
                );
            } else if (pendingMixedContextAction.type === 'delete') {
                deleteRowFromMixedAt(pendingMixedContextAction.mixedIdx);
            }
            hideMixedContextPopup();
        });

        document.body.appendChild(popup);
        mixedContextPopupEl = popup;
        return popup;
    }

    function showMixedContextPopup(clientX, clientY, actionObj) {
        const popup = ensureMixedContextPopup();
        const btn = popup.querySelector('#mvpMixedContextBtn');
        if (!btn) return;

        pendingMixedContextAction = actionObj;
        btn.textContent = actionObj.type === 'add' ? '➕혼합추가' : '❌삭제';

        popup.style.display = 'block';
        const left = Math.max(8, Math.min(window.innerWidth - popup.offsetWidth - 8, Math.round(clientX)));
        const top = Math.max(8, Math.min(window.innerHeight - popup.offsetHeight - 8, Math.round(clientY)));
        popup.style.left = `${left}px`;
        popup.style.top = `${top}px`;
    }

    function hideMixedContextPopup() {
        pendingMixedContextAction = null;
        if (mixedContextPopupEl) {
            mixedContextPopupEl.style.display = 'none';
        }
    }

    function getBeigeRightBottomColumnNumber(tabState = getCurrentTabState()) {
        recalculateBeigeRightRows(tabState);
        let sum = 0;
        let hasAny = false;

        tabState.rightRows.slice(0, 7).forEach(row => {
            const num = parseNumericValue(row.total);
            if (num !== null) {
                sum += num;
                hasAny = true;
            }
        });

        if (!hasAny) return null;
        return Math.round(sum * 10) / 10;
    }

    function getBeigeRightBottomColumnTotal(tabState = getCurrentTabState()) {
        const num = getBeigeRightBottomColumnNumber(tabState);
        if (num === null) return '';
        return formatEokCell(num);
    }

    function getBeigeRightUsedCashNumber(tabState = getCurrentTabState()) {
        if (bottomActiveTab === 'mixed') {
            recalculateMixedSelectedRows();
            let sum = 0;
            let hasAny = false;
            mixedSelectedRows.forEach(row => {
                const num = parseNumericValue(row.usedCash);
                if (num !== null) {
                    sum += num;
                    hasAny = true;
                }
            });
            return hasAny ? Math.round(sum) : null;
        }

        const itemRows = tabState.rightRows.slice(0, 7);
        let sum = 0;
        let hasAny = false;

        itemRows.forEach(row => {
            const num = parseNumericValue(row.usedCash);
            if (num !== null) {
                sum += num;
                hasAny = true;
            }
        });

        if (!hasAny) return null;
        return Math.round(sum);
    }

    function syncBottomPieTableFormulas(tabState = getCurrentTabState()) {
        const chargeSumNum = parseNumericValue(tabState.leftTotals.totalCharge);
        const usedCashSumNum = getBeigeRightUsedCashNumber(tabState);
        const creditWonNum = getCreditShopUsedWonNumber();

        tabState.pieCardData.chargeAmount = chargeSumNum !== null ? String(Math.round(chargeSumNum)) : '';
        tabState.pieCardData.usedAmount = usedCashSumNum !== null ? String(Math.round(usedCashSumNum)) : '';

        if (bottomActiveTab === 'mixed') {
            tabState.pieCardData.recoveredSubValue = '';

            const { scaniaNum, eosNum } = getMixedServerTotalsNumber();
            const scaniaCashRate = parseNumericValue(marketRateData.scania.cashRate);
            const eosCashRate = parseNumericValue(marketRateData.eos.cashRate);

            let mixedItemWonNum = null;
            if (scaniaNum !== null && scaniaCashRate !== null) {
                mixedItemWonNum = (mixedItemWonNum ?? 0) + (scaniaNum * scaniaCashRate);
            }
            if (eosNum !== null && eosCashRate !== null) {
                mixedItemWonNum = (mixedItemWonNum ?? 0) + (eosNum * eosCashRate);
            }

            const roundedMixedWon = mixedItemWonNum !== null ? Math.round(mixedItemWonNum) : null;

            if (roundedMixedWon === null && creditWonNum === null) {
                tabState.pieCardData.recoveredMeso = '';
            } else {
                tabState.pieCardData.recoveredMeso = String((roundedMixedWon ?? 0) + (creditWonNum ?? 0));
            }
        } else {
            const itemRecoveredEokNum = getBeigeRightBottomColumnNumber(tabState);
            tabState.pieCardData.recoveredSubValue = itemRecoveredEokNum !== null ? String(itemRecoveredEokNum) : '';

            let itemRecoveredWonNum = null;
            if (itemRecoveredEokNum !== null) {
                if (bottomActiveTab === 'scania') {
                    const scaniaCashRate = parseNumericValue(marketRateData.scania.cashRate);
                    if (scaniaCashRate !== null) {
                        itemRecoveredWonNum = Math.round(itemRecoveredEokNum * scaniaCashRate);
                    }
                } else if (bottomActiveTab === 'eos') {
                    const eosCashRate = parseNumericValue(marketRateData.eos.cashRate);
                    if (eosCashRate !== null) {
                        itemRecoveredWonNum = Math.round(itemRecoveredEokNum * eosCashRate);
                    }
                }
            }

            if (itemRecoveredWonNum === null && creditWonNum === null) {
                tabState.pieCardData.recoveredMeso = '';
            } else {
                tabState.pieCardData.recoveredMeso = String((itemRecoveredWonNum ?? 0) + (creditWonNum ?? 0));
            }
        }

        let recoveryRatePct = 0;
        if (usedCashSumNum !== null && usedCashSumNum > 0 && tabState.pieCardData.recoveredMeso !== '') {
            const recoveredWonNum = parseNumericValue(tabState.pieCardData.recoveredMeso);
            if (recoveredWonNum !== null) {
                const rawRate = (recoveredWonNum / usedCashSumNum) * 100;
                recoveryRatePct = Math.max(0, Math.round(rawRate * 10) / 10);
            }
        }
        tabState.pieCardData.rightSharePercent = recoveryRatePct;

        const bottomCard = document.getElementById('mvpCalcBottomCard');
        if (bottomCard) {
            const pieSlot = bottomCard.querySelector('[data-bottom-slot="pie-chart"]');
            if (pieSlot) {
                pieSlot.innerHTML = buildBottomPieChartSvg(tabState.pieCardData.rightSharePercent);
            }

            const chargeSlot = bottomCard.querySelector('[data-bottom-slot="charge-amount"]');
            if (chargeSlot) {
                chargeSlot.textContent = formatBottomTableCell(tabState.pieCardData.chargeAmount, 'won');
            }
            const usedSlot = bottomCard.querySelector('[data-bottom-slot="used-amount"]');
            if (usedSlot) {
                usedSlot.textContent = formatBottomTableCell(tabState.pieCardData.usedAmount, 'won');
            }
            const recoveredWonSlot = bottomCard.querySelector('[data-bottom-slot="recovered-meso"]');
            if (recoveredWonSlot) {
                recoveredWonSlot.textContent = formatBottomTableCell(tabState.pieCardData.recoveredMeso, 'won');
            }
            const recoveredEokSlot = bottomCard.querySelector('[data-bottom-slot="recovered-sub-val"]');
            if (recoveredEokSlot) {
                recoveredEokSlot.textContent = bottomActiveTab === 'mixed'
                    ? ''
                    : formatBottomTableCell(tabState.pieCardData.recoveredSubValue, 'eok');
            }
        }

        syncCreditShopSummaryDom();
    }

    function syncMixedTabDomRealtime() {
        recalculateMixedSelectedRows();
        const tabState = getCurrentTabState();

        if (bottomActiveTab === 'mixed') {
            const rightBeigeCard = document.getElementById('mvpCalcBottomBeigeRight');
            if (rightBeigeCard) {
                for (let idx = 0; idx < 7; idx++) {
                    const mRow = mixedSelectedRows[idx] || null;
                    const trEl = rightBeigeCard.querySelector(`tbody tr[data-mixed-row-idx="${idx}"]`);
                    if (trEl) {
                        trEl.dataset.hasMixedRow = mRow ? '1' : '0';
                        const tds = trEl.querySelectorAll('td');
                        if (tds.length >= 5) {
                            const nameVal = mRow?.itemName ?? '';
                            tds[0].textContent = nameVal;
                            tds[0].title = nameVal;
                            tds[1].textContent = formatCashUnitCell(mRow?.usedCash ?? '', idx);
                            tds[2].textContent = formatEokCell(mRow?.sellMeso ?? '');
                            tds[3].textContent = formatCountCell(mRow?.count ?? '');
                            tds[4].textContent = formatEokCell(mRow?.total ?? '');
                        }
                    }
                }

                const mixedTotals = getMixedServerTotalsNumber();
                const scaniaTotalCell = rightBeigeCard.querySelector('[data-mixed-total="scania"]');
                if (scaniaTotalCell) {
                    scaniaTotalCell.textContent = mixedTotals.scaniaNum !== null
                        ? formatEokCell(mixedTotals.scaniaNum)
                        : '';
                }
                const eosTotalCell = rightBeigeCard.querySelector('[data-mixed-total="eos"]');
                if (eosTotalCell) {
                    eosTotalCell.textContent = mixedTotals.eosNum !== null
                        ? formatEokCell(mixedTotals.eosNum)
                        : '';
                }
            }
        }

        syncBottomPieTableFormulas(tabState);
    }

    function refreshRightBottomTotalDom() {
        const tabState = getCurrentTabState();
        const rightBeigeCard = document.getElementById('mvpCalcBottomBeigeRight');
        if (!rightBeigeCard) return;
        const cell = rightBeigeCard.querySelector('[data-right-bottom-total="true"]');
        if (cell) {
            cell.textContent = getBeigeRightBottomColumnTotal(tabState);
        }
        syncBottomPieTableFormulas(tabState);
    }

    function refreshRightCreditSumWonDom() {
        const tabState = getCurrentTabState();
        const rightBeigeCard = document.getElementById('mvpCalcBottomBeigeRight');
        if (!rightBeigeCard) return;
        const creditSumEl = rightBeigeCard.querySelector('[data-right-credit-sum-won="true"]');
        if (creditSumEl) {
            creditSumEl.textContent = getCreditShopUsedWonTotal();
        }
        syncBottomPieTableFormulas(tabState);
    }

    function refreshRightRowTotalsDom() {
        const tabState = getCurrentTabState();
        recalculateBeigeRightRows(tabState);
        recalculateMixedSelectedRows();
        const rightBeigeCard = document.getElementById('mvpCalcBottomBeigeRight');
        if (!rightBeigeCard) return;

        if (bottomActiveTab === 'mixed') {
            syncMixedTabDomRealtime();
        } else {
            for (let idx = 0; idx < 7; idx++) {
                const rowItem = tabState.rightRows[idx];
                const totalCell = rightBeigeCard.querySelector(
                    `td[data-right-row="${idx}"][data-right-field="total"]`
                );
                if (totalCell) {
                    totalCell.textContent = formatEokCell(rowItem?.total);
                }
            }
            refreshRightBottomTotalDom();
            syncMixedTabDomRealtime();
        }
        refreshRightCreditSumWonDom();
        refreshCreditShopRatesDom();
    }

    function refreshRightCreditMesoTotalDom() {
        refreshRightCreditSumWonDom();
        refreshCreditShopRatesDom();
    }

    function refreshRightUsedCashTotalDom() {
        const tabState = getCurrentTabState();
        syncBottomPieTableFormulas(tabState);
    }

    function getMvpCashPriceCatalog() {
        const itemBody = document.getElementById('mvpCashItemBody');
        const results = [];
        const seen = new Set();

        if (itemBody) {
            itemBody.querySelectorAll('tr').forEach(tr => {
                const nameInput = tr.querySelector('td:first-child input');
                const priceInput = tr.querySelector('td:nth-child(2) input');
                const name = nameInput ? String(nameInput.value ?? '').trim() : '';
                if (!name || seen.has(name)) return;

                seen.add(name);
                const rawPrice = priceInput ? String(priceInput.value ?? '').trim() : '';
                const formattedCash = rawPrice ? formatPlainNumber(rawPrice) : '';
                results.push({ name, cash: formattedCash });
            });
        }

        return results;
    }

    function findMatchingCashItem(itemName) {
        const target = String(itemName ?? '').trim();
        if (!target) return null;
        const catalog = getMvpCashPriceCatalog();
        if (!catalog.length) return null;

        const exact = catalog.find(item => item.name === target);
        if (exact) return exact;

        const lowerTarget = target.toLowerCase();
        return catalog.find(item => item.name.toLowerCase() === lowerTarget) || null;
    }

    function applyCashPriceForRow(rowIdx, itemName) {
        if (rowIdx < 0 || rowIdx >= 7) return;
        const tabState = getCurrentTabState();
        const rowItem = tabState.rightRows[rowIdx];
        if (!rowItem) return;

        const matched = findMatchingCashItem(itemName);
        if (!matched || !matched.cash) return;

        rowItem.usedCash = matched.cash;
        const rightBeigeCard = document.getElementById('mvpCalcBottomBeigeRight');
        if (rightBeigeCard) {
            const usedCashTd = rightBeigeCard.querySelector(
                `td.editable-beige-right-cell[data-right-row="${rowIdx}"][data-right-field="usedCash"]`
            );
            if (usedCashTd) {
                usedCashTd.textContent = formatCashUnitCell(rowItem.usedCash, rowIdx);
            }
        }
        saveBeigeRightTable();
        refreshRightUsedCashTotalDom();
        syncMixedTabDomRealtime();
    }

    function bindMvpMainCashItemSync() {
        const itemBody = document.getElementById('mvpCashItemBody');
        if (!itemBody || itemBody.dataset.calcSyncBound === '1') return;
        itemBody.dataset.calcSyncBound = '1';

        const syncAllRows = () => {
            const tabState = getCurrentTabState();
            for (let i = 0; i < 7; i++) {
                const name = tabState.rightRows[i]?.itemName;
                if (name) {
                    applyCashPriceForRow(i, name);
                }
            }
            if (activeItemPopupCell && itemPopupEl && itemPopupEl.style.display !== 'none') {
                renderItemDropdownPopup(activeItemPopupCell, true);
            }
        };

        itemBody.addEventListener('input', syncAllRows);
        itemBody.addEventListener('change', syncAllRows);
    }

    function ensureItemDropdownPopup() {
        if (itemPopupEl) return itemPopupEl;

        const popup = document.createElement('div');
        popup.id = 'mvpRightItemDropdownPopup';
        popup.className = 'mvp-right-item-popup';
        popup.setAttribute('role', 'listbox');
        popup.style.display = 'none';

        document.body.appendChild(popup);
        itemPopupEl = popup;
        return popup;
    }

    function hideItemDropdownPopup(force = false) {
        if (itemPopupHideTimer) {
            clearTimeout(itemPopupHideTimer);
            itemPopupHideTimer = null;
        }
        if (itemPopupEl) {
            itemPopupEl.style.display = 'none';
            itemPopupEl.innerHTML = '';
        }
        if (force || !activeItemPopupCell) {
            activeItemPopupCell = null;
        }
    }

    function scheduleHideItemDropdownPopup(delay = 180) {
        if (itemPopupHideTimer) {
            clearTimeout(itemPopupHideTimer);
        }
        itemPopupHideTimer = setTimeout(() => {
            const focusedCell = activeItemPopupCell && document.activeElement === activeItemPopupCell;
            if (!focusedCell) {
                hideItemDropdownPopup(true);
            }
        }, delay);
    }

    function positionItemDropdownPopup(cellEl) {
        if (!itemPopupEl || !cellEl) return;
        const rect = cellEl.getBoundingClientRect();
        const popupW = Math.max(150, Math.round(rect.width));
        const left = Math.max(8, Math.min(window.innerWidth - popupW - 8, Math.round(rect.left)));
        const top = Math.min(window.innerHeight - 12, Math.round(rect.bottom + 4));

        itemPopupEl.style.width = `${popupW}px`;
        itemPopupEl.style.left = `${left}px`;
        itemPopupEl.style.top = `${top}px`;
    }

    function renderItemDropdownPopup(cellEl, filterByTyped = false) {
        const popup = ensureItemDropdownPopup();
        if (!popup || !cellEl) return;

        const tabState = getCurrentTabState();
        const rowIdx = Number(cellEl.dataset.rightRow);
        const rowItem = tabState.rightRows[rowIdx];
        if (!rowItem || rowIdx >= 7) {
            hideItemDropdownPopup(true);
            return;
        }

        activeItemPopupCell = cellEl;
        const catalog = getMvpCashPriceCatalog();
        const typedText = filterByTyped
            ? String(cellEl.textContent ?? '').trim().toLowerCase()
            : '';

        const filtered = typedText
            ? catalog.filter(item => item.name.toLowerCase().includes(typedText))
            : catalog;

        if (!filtered.length) {
            popup.innerHTML = `<div class="mvp-right-item-empty">${catalog.length ? '일치하는 물품이 없습니다.' : '등록된 물품이 없습니다.'}</div>`;
        } else {
            popup.innerHTML = filtered.map((item, idx) => `
                <button
                    type="button"
                    class="mvp-right-item-option"
                    data-item-idx="${idx}"
                    role="option"
                >
                    <span class="mvp-right-item-name">${escapeCalcHtml(item.name)}</span>
                    ${item.cash ? `<span class="mvp-right-item-cash">${escapeCalcHtml(formatCashUnitCell(item.cash, rowIdx))}</span>` : ''}
                </button>
            `).join('');

            popup.querySelectorAll('.mvp-right-item-option').forEach((btnEl, idx) => {
                const chosen = filtered[idx];

                const commitPick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();

                    if (itemPopupHideTimer) {
                        clearTimeout(itemPopupHideTimer);
                        itemPopupHideTimer = null;
                    }

                    const targetCell = activeItemPopupCell || cellEl;
                    rowItem.itemName = chosen.name;
                    if (chosen.cash) {
                        rowItem.usedCash = chosen.cash;
                    }

                    saveBeigeRightTable();
                    refreshRightUsedCashTotalDom();
                    syncMixedTabDomRealtime();

                    if (targetCell) {
                        targetCell.textContent = chosen.name;
                        targetCell.title = chosen.name;
                    }

                    const rightBeigeCard = document.getElementById('mvpCalcBottomBeigeRight');
                    if (rightBeigeCard && chosen.cash) {
                        const usedCashTd = rightBeigeCard.querySelector(
                            `td.editable-beige-right-cell[data-right-row="${rowIdx}"][data-right-field="usedCash"]`
                        );
                        if (usedCashTd) {
                            usedCashTd.textContent = formatCashUnitCell(rowItem.usedCash, rowIdx);
                        }
                    }

                    hideItemDropdownPopup(true);
                    if (targetCell && typeof targetCell.blur === 'function') {
                        targetCell.blur();
                    }
                };

                btnEl.addEventListener('pointerdown', commitPick, true);
                btnEl.addEventListener('mousedown', commitPick, true);
                btnEl.addEventListener('click', commitPick, true);
            });
        }

        popup.style.display = 'block';
        positionItemDropdownPopup(cellEl);
    }

    function getCreditShopHistoryTotal() {
        if (!Array.isArray(creditShopData.purchaseHistory)) return 0;
        return creditShopData.purchaseHistory.reduce((acc, item) => {
            const n = parseNumericValue(item.price);
            return acc + (n !== null ? n : 0);
        }, 0);
    }

    function getEffectiveMonthlyUsedDisplay() {
        const sum = getEffectiveMonthlyUsedNumber();
        if (sum <= 0 && !String(creditShopData.monthlyUsed ?? '').trim()) return '';
        return formatCreditCCell(sum);
    }

    function refreshMonthlyUsedDisplay() {
        syncCreditShopSummaryDom();
        refreshRightCreditMesoTotalDom();
    }

    function ensureCreditShopPrevCarryPopup() {
        if (creditShopPrevCarryPopupEl) return creditShopPrevCarryPopupEl;

        const popup = document.createElement('div');
        popup.id = 'mvpCreditShopPrevCarryPopup';
        popup.className = 'mvp-cs-carry-popup';
        popup.style.display = 'none';
        popup.addEventListener('click', (e) => e.stopPropagation());

        document.body.appendChild(popup);
        creditShopPrevCarryPopupEl = popup;
        return popup;
    }

    function hideCreditShopPrevCarryPopup() {
        if (creditShopPrevCarryPopupEl) {
            creditShopPrevCarryPopupEl.style.display = 'none';
        }
    }

    function toggleCreditShopPrevCarryPopup(anchorEl) {
        const popup = ensureCreditShopPrevCarryPopup();
        if (popup.style.display === 'block') {
            popup.style.display = 'none';
            return;
        }

        const currentPrevRaw = formatPlainNumber(creditShopData.prevRemainingCredit);
        popup.innerHTML = `
            <div class="mvp-cs-carry-header">
                <span class="mvp-cs-carry-title">저번 달 잔여 크레딧</span>
                <button type="button" class="mvp-cs-carry-clear" id="mvpCsPrevCarryClearBtn">초기화</button>
            </div>
            <div class="mvp-cs-carry-body">
                <input
                    type="text"
                    inputmode="numeric"
                    class="mvp-cs-carry-input"
                    id="mvpCsPrevCarryInput"
                    placeholder=""
                    value="${escapeCalcHtml(currentPrevRaw)}"
                />
                <span class="mvp-cs-carry-unit">C</span>
            </div>
        `;

        popup.style.display = 'block';
        const rect = anchorEl.getBoundingClientRect();
        const left = Math.max(8, Math.min(window.innerWidth - popup.offsetWidth - 8, Math.round(rect.left)));
        const top = Math.max(8, Math.min(window.innerHeight - popup.offsetHeight - 8, Math.round(rect.bottom + 6)));
        popup.style.left = `${left}px`;
        popup.style.top = `${top}px`;

        const inputEl = popup.querySelector('#mvpCsPrevCarryInput');
        const clearBtn = popup.querySelector('#mvpCsPrevCarryClearBtn');

        const applyCarryValue = (rawVal) => {
            const cleaned = String(rawVal ?? '').replace(/C/gi, '').trim();
            const num = parseNumericValue(cleaned);
            creditShopData.prevRemainingCredit = (num !== null && num > 0)
                ? formatPlainNumber(num)
                : '';
            saveCreditShopData();
            syncCreditShopSummaryDom();
        };

        if (inputEl) {
            inputEl.addEventListener('input', () => {
                applyCarryValue(inputEl.value);
            });
            inputEl.addEventListener('change', () => {
                applyCarryValue(inputEl.value);
                inputEl.value = formatPlainNumber(creditShopData.prevRemainingCredit);
            });
            inputEl.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.isComposing) {
                    e.preventDefault();
                    applyCarryValue(inputEl.value);
                    hideCreditShopPrevCarryPopup();
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    hideCreditShopPrevCarryPopup();
                }
            });
            setTimeout(() => {
                inputEl.focus();
                inputEl.select();
            }, 0);
        }

        if (clearBtn) {
            clearBtn.onclick = (e) => {
                e.stopPropagation();
                creditShopData.prevRemainingCredit = '';
                saveCreditShopData();
                syncCreditShopSummaryDom();
                if (inputEl) {
                    inputEl.value = '';
                    inputEl.focus();
                }
            };
        }
    }

    function getRowCurrentPriceNumber(serverKey, rowIdx, trEl) {
        const rowsArr = serverKey === 'eos' ? creditShopData.eosRows : creditShopData.scaniaRows;
        const rowItem = rowsArr ? rowsArr[rowIdx] : null;
        if (trEl) {
            const priceCell = trEl.querySelector('td[data-cs-field="price"]');
            if (priceCell) {
                const liveNum = parseNumericValue(priceCell.textContent);
                if (liveNum !== null) {
                    if (rowItem) {
                        rowItem.price = formatPlainNumber(liveNum);
                    }
                    return liveNum;
                }
            }
        }
        return rowItem ? parseNumericValue(rowItem.price) : null;
    }

    function getRowCurrentLabel(serverKey, rowIdx, trEl) {
        const rowsArr = serverKey === 'eos' ? creditShopData.eosRows : creditShopData.scaniaRows;
        const rowItem = rowsArr ? rowsArr[rowIdx] : null;
        if (trEl) {
            const labelCell = trEl.querySelector('td[data-cs-field="label"]');
            if (labelCell) {
                const liveText = String(labelCell.textContent ?? '').trim();
                if (liveText) {
                    if (rowItem) {
                        rowItem.label = liveText;
                    }
                    return liveText;
                }
            }
        }
        return (rowItem && rowItem.label) ? rowItem.label : '목록';
    }

    function ensureCreditShopBuyPopup() {
        if (creditShopBuyPopupEl) return creditShopBuyPopupEl;

        const popup = document.createElement('div');
        popup.id = 'mvpCreditShopBuyPopup';
        popup.className = 'mvp-cs-buy-popup';
        popup.style.display = 'none';
        popup.innerHTML = `<button type="button" class="mvp-cs-buy-btn" id="mvpCreditShopBuyBtn">➕구매</button>`;

        popup.addEventListener('click', (e) => {
            e.stopPropagation();
            if (e.target && e.target.id === 'mvpCreditShopBuyBtn' && pendingBuyTarget) {
                const { serverKey, rowIdx, trEl } = pendingBuyTarget;
                const priceNum = getRowCurrentPriceNumber(serverKey, rowIdx, trEl);
                const labelText = getRowCurrentLabel(serverKey, rowIdx, trEl);

                if (priceNum !== null && priceNum > 0) {
                    if (!Array.isArray(creditShopData.purchaseHistory)) {
                        creditShopData.purchaseHistory = [];
                    }
                    creditShopData.purchaseHistory.push({
                        id: `cs-buy-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                        serverName: serverKey === 'eos' ? '에오스' : '스카니아',
                        label: labelText,
                        price: priceNum
                    });
                    saveCreditShopData();
                    refreshMonthlyUsedDisplay();
                    if (creditShopHistoryPopupEl && creditShopHistoryPopupEl.style.display !== 'none') {
                        renderCreditShopHistoryPopup();
                    }
                }
                hideCreditShopBuyPopup();
            }
        });

        document.body.appendChild(popup);
        creditShopBuyPopupEl = popup;
        return popup;
    }

    function showCreditShopBuyPopup(clientX, clientY, serverKey, rowIdx, trEl) {
        const popup = ensureCreditShopBuyPopup();
        pendingBuyTarget = { serverKey, rowIdx, trEl };
        popup.style.display = 'block';
        const left = Math.max(8, Math.min(window.innerWidth - popup.offsetWidth - 8, Math.round(clientX)));
        const top = Math.max(8, Math.min(window.innerHeight - popup.offsetHeight - 8, Math.round(clientY)));
        popup.style.left = `${left}px`;
        popup.style.top = `${top}px`;
    }

    function hideCreditShopBuyPopup() {
        pendingBuyTarget = null;
        if (creditShopBuyPopupEl) {
            creditShopBuyPopupEl.style.display = 'none';
        }
    }

    function ensureCreditShopHistoryPopup() {
        if (creditShopHistoryPopupEl) return creditShopHistoryPopupEl;

        const popup = document.createElement('div');
        popup.id = 'mvpCreditShopHistoryPopup';
        popup.className = 'mvp-cs-history-popup';
        popup.style.display = 'none';
        popup.addEventListener('click', (e) => e.stopPropagation());

        document.body.appendChild(popup);
        creditShopHistoryPopupEl = popup;
        return popup;
    }

    function renderCreditShopHistoryPopup() {
        const popup = ensureCreditShopHistoryPopup();
        const list = Array.isArray(creditShopData.purchaseHistory) ? creditShopData.purchaseHistory : [];

        const rowsHtml = list.length
            ? list.map(item => `
                <div class="mvp-cs-history-row" data-history-id="${escapeCalcHtml(item.id)}">
                    <div class="mvp-cs-history-info">
                        <span class="mvp-cs-history-name">${escapeCalcHtml(item.label)}</span>
                        <span class="mvp-cs-history-sub">${escapeCalcHtml(item.serverName)}</span>
                    </div>
                    <span class="mvp-cs-history-price">${escapeCalcHtml(formatCreditCCell(item.price))}</span>
                    <button type="button" class="mvp-cs-history-del" data-del-id="${escapeCalcHtml(item.id)}" title="삭제">✕</button>
                </div>
            `).join('')
            : `<div class="mvp-cs-history-empty">추가된 구매 내역이 없습니다.</div>`;

        popup.innerHTML = `
            <div class="mvp-cs-history-header">
                <span class="mvp-cs-history-title">이번 달 사용 내역</span>
                <button type="button" class="mvp-cs-history-reset" id="mvpCreditShopHistoryResetBtn">초기화</button>
            </div>
            <div class="mvp-cs-history-list">${rowsHtml}</div>
        `;

        const historyResetBtn = popup.querySelector('#mvpCreditShopHistoryResetBtn');
        if (historyResetBtn) {
            historyResetBtn.onclick = (e) => {
                e.stopPropagation();
                creditShopData.purchaseHistory = [];
                saveCreditShopData();
                refreshMonthlyUsedDisplay();
                renderCreditShopHistoryPopup();
            };
        }

        popup.querySelectorAll('.mvp-cs-history-del').forEach(btn => {
            btn.onclick = (e) => {
                e.stopPropagation();
                const targetId = btn.dataset.delId;
                creditShopData.purchaseHistory = (creditShopData.purchaseHistory || []).filter(x => x.id !== targetId);
                saveCreditShopData();
                refreshMonthlyUsedDisplay();
                renderCreditShopHistoryPopup();
            };
        });
    }

    function toggleCreditShopHistoryPopup(anchorEl) {
        const popup = ensureCreditShopHistoryPopup();
        if (popup.style.display === 'block') {
            popup.style.display = 'none';
            return;
        }
        renderCreditShopHistoryPopup();
        popup.style.display = 'block';
        const rect = anchorEl.getBoundingClientRect();
        const left = Math.max(8, Math.min(window.innerWidth - popup.offsetWidth - 8, Math.round(rect.left)));
        const top = Math.max(8, Math.min(window.innerHeight - popup.offsetHeight - 8, Math.round(rect.bottom + 6)));
        popup.style.left = `${left}px`;
        popup.style.top = `${top}px`;
    }

    function hideCreditShopHistoryPopup() {
        if (creditShopHistoryPopupEl) {
            creditShopHistoryPopupEl.style.display = 'none';
        }
    }

    function ensureCreditShopPopup() {
        if (creditShopPopupEl) return creditShopPopupEl;

        const box = document.createElement('div');
        box.id = 'mvpCreditShopPopup';
        box.className = 'mvp-credit-shop-popup';
        box.style.display = 'none';
        box.setAttribute('role', 'dialog');
        box.setAttribute('aria-label', '크레딧상점');

        box.addEventListener('click', (e) => {
            e.stopPropagation();
            hideCreditShopBuyPopup();

            const earnedBox = box.querySelector('[data-cs-earned-box="true"]');
            if (!(earnedBox && earnedBox.contains(e.target))) {
                hideCreditShopPrevCarryPopup();
            }

            const usedBox = box.querySelector('[data-cs-used-box="true"]');
            if (!(usedBox && usedBox.contains(e.target))) {
                hideCreditShopHistoryPopup();
            }
        });

        document.body.appendChild(box);
        creditShopPopupEl = box;
        return box;
    }

    function positionCreditShopPopup() {
        if (!creditShopPopupEl) return;
        const btnEl = document.getElementById('mvpCreditShopBtn');
        const boxW = 620;
        const boxH = creditShopPopupEl.offsetHeight || 500;

        if (btnEl) {
            const rect = btnEl.getBoundingClientRect();
            const left = Math.max(12, Math.min(window.innerWidth - boxW - 12, Math.round(rect.right - boxW)));
            const belowTop = Math.round(rect.bottom + 8);
            const aboveTop = Math.round(rect.top - boxH - 8);
            const top = (belowTop + boxH <= window.innerHeight - 12)
                ? belowTop
                : Math.max(12, aboveTop);

            creditShopPopupEl.style.width = `${boxW}px`;
            creditShopPopupEl.style.left = `${left}px`;
            creditShopPopupEl.style.top = `${top}px`;
        } else {
            creditShopPopupEl.style.width = `${boxW}px`;
            creditShopPopupEl.style.left = `${Math.max(12, Math.round((window.innerWidth - boxW) / 2))}px`;
            creditShopPopupEl.style.top = '90px';
        }
    }

    function resetCreditShopMesoOnly() {
        creditShopData.scaniaRows.forEach(row => {
            row.meso = '';
            row.rate = '';
        });
        creditShopData.eosRows.forEach(row => {
            row.meso = '';
            row.rate = '';
        });
        saveCreditShopData();

        const box = ensureCreditShopPopup();
        box.querySelectorAll('td.cs-editable[data-cs-field="meso"]').forEach(tdEl => {
            tdEl.textContent = '';
        });
        refreshRightCreditMesoTotalDom();
    }

    function renderCreditShopServerTableHtml(serverKey, serverTitle, rows) {
        const rowsHtml = rows.map((row, idx) => {
            const computedRate = calculateCreditShopRowRate(serverKey, row);
            row.rate = computedRate;
            return `
                <tr data-cs-row-server="${serverKey}" data-cs-row-index="${idx}">
                    <td class="cs-col-label cs-editable" contenteditable="true" spellcheck="false" data-cs-server="${serverKey}" data-cs-row="${idx}" data-cs-field="label" title="${escapeCalcHtml(row.label)}">${escapeCalcHtml(row.label)}</td>
                    <td class="cs-col-price cs-editable" contenteditable="true" spellcheck="false" data-cs-server="${serverKey}" data-cs-row="${idx}" data-cs-field="price">${escapeCalcHtml(formatCreditCCell(row.price))}</td>
                    <td class="cs-col-meso cs-editable cs-highlight" contenteditable="true" spellcheck="false" data-cs-server="${serverKey}" data-cs-row="${idx}" data-cs-field="meso">${escapeCalcHtml(formatEokCell(row.meso))}</td>
                    <td class="cs-col-rate">${escapeCalcHtml(formatPercentCell(computedRate))}</td>
                </tr>
            `;
        }).join('');

        return `
            <table class="mvp-cs-server-table" aria-label="${escapeCalcHtml(serverTitle)} 크레딧 목록">
                <colgroup>
                    <col style="width: 31%;">
                    <col style="width: 23%;">
                    <col style="width: 23%;">
                    <col style="width: 23%;">
                </colgroup>
                <thead>
                    <tr>
                        <th>${escapeCalcHtml(serverTitle)}</th>
                        <th>가격</th>
                        <th>메소</th>
                        <th>회수율</th>
                    </tr>
                </thead>
                <tbody>
                    ${rowsHtml}
                </tbody>
            </table>
        `;
    }

    function bindCreditShopEvents() {
        const box = ensureCreditShopPopup();
        if (!box) return;

        const resetBtn = box.querySelector('#mvpCreditShopResetBtn');
        if (resetBtn) {
            resetBtn.onclick = (e) => {
                e.stopPropagation();
                hideCreditShopBuyPopup();
                hideCreditShopPrevCarryPopup();
                resetCreditShopMesoOnly();
            };
        }

        const earnedBox = box.querySelector('[data-cs-earned-box="true"]');
        if (earnedBox) {
            earnedBox.onclick = (e) => {
                e.stopPropagation();
                hideCreditShopBuyPopup();
                hideCreditShopHistoryPopup();
                toggleCreditShopPrevCarryPopup(earnedBox);
            };
        }

        const usedBox = box.querySelector('[data-cs-used-box="true"]');
        if (usedBox) {
            usedBox.onclick = (e) => {
                e.stopPropagation();
                hideCreditShopBuyPopup();
                hideCreditShopPrevCarryPopup();
                toggleCreditShopHistoryPopup(usedBox);
            };
        }

        box.querySelectorAll('.mvp-cs-server-table tbody tr[data-cs-row-server][data-cs-row-index]').forEach(trEl => {
            const serverKey = trEl.dataset.csRowServer;
            const rowIdx = Number(trEl.dataset.csRowIndex);
            if (!serverKey || Number.isNaN(rowIdx)) return;

            trEl.oncontextmenu = (e) => {
                e.preventDefault();
                e.stopPropagation();
                hideCreditShopHistoryPopup();
                hideCreditShopPrevCarryPopup();
                showCreditShopBuyPopup(e.clientX, e.clientY, serverKey, rowIdx, trEl);
            };
        });

        box.querySelectorAll('td.cs-editable[data-cs-server][data-cs-row][data-cs-field]').forEach(tdEl => {
            const serverKey = tdEl.dataset.csServer;
            const rowIdx = Number(tdEl.dataset.csRow);
            const field = tdEl.dataset.csField;
            const rowsArr = serverKey === 'eos' ? creditShopData.eosRows : creditShopData.scaniaRows;
            const rowItem = rowsArr[rowIdx];
            if (!rowItem) return;

            if (field === 'label') {
                bindReplaceOrClearCell(tdEl, {
                    getInitialRaw: () => rowItem.label ?? '',
                    onCommit: (rawText) => {
                        const entered = rawText.trim();
                        rowItem.label = entered;
                        tdEl.title = entered;
                        saveCreditShopData();
                        refreshRightCreditMesoTotalDom();
                        return entered;
                    },
                    onClear: () => {
                        rowItem.label = '';
                        tdEl.title = '';
                        saveCreditShopData();
                        refreshRightCreditMesoTotalDom();
                    },
                    formatDisplay: (val) => val
                });
            } else if (field === 'price') {
                bindReplaceOrClearCell(tdEl, {
                    getInitialRaw: () => String(rowItem.price ?? '').replace(/C/g, '').trim(),
                    onInput: (rawText) => {
                        rowItem.price = formatPlainNumber(rawText.replace(/C/g, '').trim());
                        refreshCreditShopRatesDom();
                    },
                    onCommit: (rawText) => {
                        const entered = rawText.replace(/C/g, '').trim();
                        const formatted = formatPlainNumber(entered);
                        rowItem.price = formatted;
                        refreshCreditShopRatesDom();
                        saveCreditShopData();
                        return formatted;
                    },
                    onClear: () => {
                        rowItem.price = '';
                        refreshCreditShopRatesDom();
                        saveCreditShopData();
                    },
                    formatDisplay: (formatted) => formatCreditCCell(formatted)
                });
            } else if (field === 'meso') {
                bindReplaceOrClearCell(tdEl, {
                    getInitialRaw: () => String(rowItem.meso ?? '').replace(/억/g, '').trim(),
                    onInput: (rawText) => {
                        const entered = rawText.replace(/억/g, '').trim();
                        rowItem.meso = formatPlainNumber(entered);
                        refreshCreditShopRatesDom();
                    },
                    onCommit: (rawText) => {
                        const entered = rawText.replace(/억/g, '').trim();
                        const formatted = formatPlainNumber(entered);
                        rowItem.meso = formatted;
                        refreshCreditShopRatesDom();
                        saveCreditShopData();
                        refreshRightCreditMesoTotalDom();
                        return formatted;
                    },
                    onClear: () => {
                        rowItem.meso = '';
                        refreshCreditShopRatesDom();
                        saveCreditShopData();
                        refreshRightCreditMesoTotalDom();
                    },
                    formatDisplay: (formatted) => formatEokCell(formatted)
                });
            }
        });
    }

    function openCreditShopPopup() {
        syncCreditShopSummaryDom();
        const box = ensureCreditShopPopup();
        box.innerHTML = `
            <div class="mvp-cs-top-grid">
                <div class="mvp-cs-summary-pair">
                    <div class="mvp-cs-summary-box is-clickable" data-cs-earned-box="true" title="클릭하여 저번 달 잔여 크레딧 입력">
                        <span class="mvp-cs-summary-label">이번 달 적립</span>
                        <span class="mvp-cs-summary-val" data-cs-earned-display="true">${escapeCalcHtml(getEffectiveMonthlyEarnedDisplay())}</span>
                    </div>
                    <div class="mvp-cs-summary-box is-clickable" data-cs-used-box="true" title="클릭하여 구매 내역 보기/삭제">
                        <span class="mvp-cs-summary-label">이번 달 사용</span>
                        <span class="mvp-cs-summary-val" data-cs-used-display="true">${escapeCalcHtml(getEffectiveMonthlyUsedDisplay())}</span>
                    </div>
                </div>

                <div class="mvp-cs-summary-right-col">
                    <button type="button" class="mvp-cs-reset-btn" id="mvpCreditShopResetBtn">초기화</button>
                    <div class="mvp-cs-summary-box is-right">
                        <span class="mvp-cs-summary-label">잔여 크레딧</span>
                        <span class="mvp-cs-summary-val" data-cs-remaining-display="true">${escapeCalcHtml(getEffectiveRemainingCreditDisplay())}</span>
                    </div>
                </div>
            </div>

            <div class="mvp-cs-tables-row">
                <div class="mvp-cs-table-card">
                    ${renderCreditShopServerTableHtml('scania', '스카니아', creditShopData.scaniaRows)}
                </div>
                <div class="mvp-cs-table-card">
                    ${renderCreditShopServerTableHtml('eos', '에오스', creditShopData.eosRows)}
                </div>
            </div>
        `;

        isCreditShopOpen = true;
        box.style.display = 'block';
        bindCreditShopEvents();
        positionCreditShopPopup();
    }

    function closeCreditShopPopup() {
        isCreditShopOpen = false;
        hideCreditShopBuyPopup();
        hideCreditShopPrevCarryPopup();
        hideCreditShopHistoryPopup();
        if (creditShopPopupEl) {
            creditShopPopupEl.style.display = 'none';
        }
    }

    function resetCurrentTabBeigeTables() {
        const tabState = getCurrentTabState();
        tabState.leftRows = createEmptyLeftRows();
        tabState.leftTotals = {
            totalCharge: '',
            totalDiscountDiff: '',
            totalUsed: ''
        };

        if (bottomActiveTab === 'mixed') {
            mixedSelectedRows = [];
            saveMixedSelectedRows();
        }

        tabState.rightRows = createEmptyRightRows();
        tabState.bottomTotal = '';
        tabState.pieCardData.chargeAmount = '';
        tabState.pieCardData.usedAmount = '';
        tabState.pieCardData.recoveredMeso = '';
        tabState.pieCardData.recoveredSubValue = '';

        recalculateBeigeLeftTable(tabState);
        recalculateBeigeRightRows(tabState);
        saveBeigeLeftTable();
        saveBeigeRightTable();
        renderBottomCardContent();
        refreshRightUsedCashTotalDom();
        refreshRightBottomTotalDom();
    }

    function parseTabStateFromSaved(parsed) {
        const next = createTabState();
        if (!parsed || typeof parsed !== 'object') return next;

        if (Array.isArray(parsed.leftRows)) {
            next.leftRows = Array.from({ length: 5 }, (_, idx) => {
                const item = parsed.leftRows[idx] && typeof parsed.leftRows[idx] === 'object' ? parsed.leftRows[idx] : {};
                return {
                    id: item.id || `row-${idx + 1}`,
                    category: typeof item.category === 'string' ? item.category : '',
                    charge: formatPlainNumber(item.charge),
                    discount: formatPlainNumber(item.discount),
                    used: typeof item.used === 'string' ? item.used : ''
                };
            });
        }

        if (Array.isArray(parsed.rightRows)) {
            next.rightRows = Array.from({ length: 7 }, (_, idx) => {
                const item = parsed.rightRows[idx] && typeof parsed.rightRows[idx] === 'object' ? parsed.rightRows[idx] : {};
                return {
                    id: item.id || `right-row-${idx + 1}`,
                    itemName: typeof item.itemName === 'string' ? item.itemName : '',
                    usedCash: formatPlainNumber(item.usedCash),
                    sellMeso: formatPlainNumber(item.sellMeso),
                    count: formatPlainNumber(item.count),
                    total: typeof item.total === 'string' ? item.total : ''
                };
            });
        }

        next.bottomTotal = typeof parsed.bottomTotal === 'string' ? parsed.bottomTotal : '';
        if (parsed.pieCardData && typeof parsed.pieCardData === 'object') {
            const shareNum = Number(parsed.pieCardData.rightSharePercent);
            if (Number.isFinite(shareNum)) {
                next.pieCardData.rightSharePercent = shareNum;
            }
        }

        recalculateBeigeLeftTable(next);
        recalculateBeigeRightRows(next);
        return next;
    }

    function loadAllTabStates() {
        tabStatesByMode = {
            scania: createTabState(),
            eos: createTabState(),
            mixed: createTabState()
        };

        const savedLeft = localStorage.getItem(CALC_BEIGE_LEFT_TABLE_STORAGE_KEY);
        const savedRight = localStorage.getItem(CALC_BEIGE_RIGHT_TABLE_STORAGE_KEY);

        let parsedLeft = null;
        let parsedRight = null;

        if (savedLeft) {
            try {
                parsedLeft = JSON.parse(savedLeft);
            } catch (err) {
                console.error('2단 좌측 베이지 표 데이터 로드 실패:', err);
            }
        }

        if (savedRight) {
            try {
                parsedRight = JSON.parse(savedRight);
            } catch (err) {
                console.error('2단 우측 베이지 표 데이터 로드 실패:', err);
            }
        }

        const isNewLeftByTab = parsedLeft && typeof parsedLeft === 'object' && !Array.isArray(parsedLeft) && parsedLeft.byTab;
        const isNewRightByTab = parsedRight && typeof parsedRight === 'object' && !Array.isArray(parsedRight) && parsedRight.byTab;

        if (isNewLeftByTab || isNewRightByTab) {
            TAB_KEYS.forEach(mode => {
                const lSrc = isNewLeftByTab && parsedLeft.byTab[mode] ? parsedLeft.byTab[mode] : {};
                const rSrc = isNewRightByTab && parsedRight.byTab[mode] ? parsedRight.byTab[mode] : {};
                if (!sharedFeeRate && rSrc.feeRate) {
                    sharedFeeRate = formatPlainNumber(rSrc.feeRate);
                }
                tabStatesByMode[mode] = parseTabStateFromSaved({
                    leftRows: lSrc.leftRows || lSrc,
                    rightRows: rSrc.rows || rSrc.rightRows,
                    bottomTotal: rSrc.bottomTotal,
                    pieCardData: rSrc.pieCardData || lSrc.pieCardData
                });
            });
        } else {
            if (!sharedFeeRate && parsedRight && parsedRight.feeRate) {
                sharedFeeRate = formatPlainNumber(parsedRight.feeRate);
            }
            const legacyState = parseTabStateFromSaved({
                leftRows: Array.isArray(parsedLeft) ? parsedLeft : null,
                rightRows: parsedRight && Array.isArray(parsedRight.rows) ? parsedRight.rows : null,
                bottomTotal: parsedRight ? parsedRight.bottomTotal : ''
            });
            tabStatesByMode.scania = legacyState;
        }
        saveSharedFeeRate();
        recalculateMixedSelectedRows();
        recalculateCreditShopRates();
    }

    function saveBeigeLeftTable() {
        const payload = {
            byTab: {}
        };
        TAB_KEYS.forEach(mode => {
            payload.byTab[mode] = {
                leftRows: tabStatesByMode[mode].leftRows
            };
        });
        localStorage.setItem(CALC_BEIGE_LEFT_TABLE_STORAGE_KEY, JSON.stringify(payload));
    }

    function saveBeigeRightTable() {
        saveSharedFeeRate();
        saveMixedSelectedRows();
        const payload = {
            sharedFeeRate,
            byTab: {}
        };
        TAB_KEYS.forEach(mode => {
            const st = tabStatesByMode[mode];
            recalculateBeigeRightRows(st);
            payload.byTab[mode] = {
                rows: st.rightRows,
                bottomTotal: st.bottomTotal,
                pieCardData: st.pieCardData
            };
        });
        localStorage.setItem(CALC_BEIGE_RIGHT_TABLE_STORAGE_KEY, JSON.stringify(payload));
    }

    function recalculateBeigeLeftTable(tabState = getCurrentTabState()) {
        let chargeSum = 0;
        let usedSum = 0;
        let hasAnyCharge = false;

        tabState.leftRows.forEach(row => {
            const chargeNum = parseNumericValue(row.charge);
            const discountNum = parseNumericValue(row.discount) ?? 0;

            if (chargeNum !== null) {
                hasAnyCharge = true;
                const usedNum = Math.round(chargeNum * (1 - discountNum / 100));
                row.used = String(usedNum);
                chargeSum += chargeNum;
                usedSum += usedNum;
            } else {
                row.used = '';
            }
        });

        if (hasAnyCharge) {
            tabState.leftTotals.totalCharge = String(Math.round(chargeSum));
            tabState.leftTotals.totalUsed = String(Math.round(usedSum));
            tabState.leftTotals.totalDiscountDiff = String(Math.round(chargeSum - usedSum));
        } else {
            tabState.leftTotals.totalCharge = '';
            tabState.leftTotals.totalUsed = '';
            tabState.leftTotals.totalDiscountDiff = '';
        }
    }

    function updateBeigeLeftTableDom() {
        const tabState = getCurrentTabState();
        recalculateBeigeLeftTable(tabState);
        const leftBeigeCard = document.getElementById('mvpCalcBottomBeigeLeft');
        if (leftBeigeCard) {
            tabState.leftRows.forEach((row, idx) => {
                const usedCell = leftBeigeCard.querySelector(`td[data-row-idx="${idx}"][data-col-field="used"]`);
                if (usedCell) {
                    usedCell.textContent = formatWonCell(row.used);
                }
            });

            const totalChargeCell = leftBeigeCard.querySelector('[data-beige-left-total="charge"]');
            if (totalChargeCell) {
                totalChargeCell.textContent = formatWonCell(tabState.leftTotals.totalCharge);
            }

            const totalDiscountCell = leftBeigeCard.querySelector('[data-beige-left-total="discount"]');
            if (totalDiscountCell) {
                totalDiscountCell.textContent = formatWonCell(tabState.leftTotals.totalDiscountDiff);
            }

            const totalUsedCell = leftBeigeCard.querySelector('[data-beige-left-total="used"]');
            if (totalUsedCell) {
                totalUsedCell.textContent = formatWonCell(tabState.leftTotals.totalUsed);
            }
        }

        syncBottomPieTableFormulas(tabState);
    }

    function recalculateRightCardFormulas() {
        const scaniaMesoRate = parseNumericValue(marketRateData.scania.mesoMarket);
        const scaniaCashRate = parseNumericValue(marketRateData.scania.cashRate);
        const eosMesoRate = parseNumericValue(marketRateData.eos.mesoMarket);
        const eosCashRate = parseNumericValue(marketRateData.eos.cashRate);

        const scaniaCashMeso = parseNumericValue(cashMesoData.scania);
        const eosCashMeso = parseNumericValue(cashMesoData.eos);

        let totalMesoNum = null;
        if (scaniaCashMeso !== null || eosCashMeso !== null) {
            totalMesoNum = Math.round(((scaniaCashMeso ?? 0) + (eosCashMeso ?? 0)) * 10) / 10;
        }

        let scaniaCashConvNum = null;
        if (scaniaCashRate !== null && scaniaCashMeso !== null) {
            const product = Math.round(scaniaCashRate * scaniaCashMeso);
            if (product !== 0) scaniaCashConvNum = product;
        }

        let eosCashConvNum = null;
        if (eosCashRate !== null && eosCashMeso !== null) {
            const product = Math.round(eosCashRate * eosCashMeso);
            if (product !== 0) eosCashConvNum = product;
        }

        let totalCashConvNum = null;
        if (scaniaCashConvNum !== null || eosCashConvNum !== null) {
            totalCashConvNum = (scaniaCashConvNum ?? 0) + (eosCashConvNum ?? 0);
        }

        computedCardValues.cashConversion.scania.cash = scaniaCashConvNum !== null ? String(scaniaCashConvNum) : '';
        computedCardValues.cashConversion.eos.cash = eosCashConvNum !== null ? String(eosCashConvNum) : '';
        computedCardValues.cashConversion.total.meso = totalMesoNum !== null ? String(totalMesoNum) : '';
        computedCardValues.cashConversion.total.cash = totalCashConvNum !== null ? String(totalCashConvNum) : '';

        const scaniaHolding = parseNumericValue(holdingMesoData.scania);

        let scaniaMepoNum = null;
        if (scaniaHolding !== null && scaniaMesoRate !== null) {
            scaniaMepoNum = Math.round(scaniaHolding * scaniaMesoRate * 0.99);
        }

        let scaniaCashNum = null;
        if (scaniaHolding !== null && scaniaCashRate !== null) {
            scaniaCashNum = Math.round(scaniaHolding * scaniaCashRate);
        }

        let scaniaTransferNum = null;
        if (
            scaniaCashNum !== null &&
            eosCashRate !== null && eosCashRate !== 0 &&
            eosMesoRate !== null &&
            scaniaMesoRate !== null && scaniaMesoRate !== 0
        ) {
            const rawVal = (scaniaCashNum / eosCashRate) * 0.97 * (eosMesoRate / scaniaMesoRate) * 0.99;
            scaniaTransferNum = Math.round(rawVal * 10) / 10;
        }

        computedCardValues.scania.mepo = scaniaMepoNum !== null ? String(scaniaMepoNum) : '';
        computedCardValues.scania.cash = scaniaCashNum !== null ? String(scaniaCashNum) : '';
        computedCardValues.scania.transfer = scaniaTransferNum !== null ? String(scaniaTransferNum) : '';

        const eosHolding = parseNumericValue(holdingMesoData.eos);

        let eosMepoNum = null;
        if (eosHolding !== null && eosMesoRate !== null) {
            eosMepoNum = Math.round(eosHolding * eosMesoRate * 0.99);
        }

        let eosCashNum = null;
        if (eosHolding !== null && eosCashRate !== null) {
            eosCashNum = Math.round(eosHolding * eosCashRate);
        }

        let eosTransferNum = null;
        if (
            eosCashNum !== null &&
            scaniaCashRate !== null && scaniaCashRate !== 0 &&
            scaniaMesoRate !== null &&
            eosMesoRate !== null && eosMesoRate !== 0
        ) {
            const rawVal = (eosCashNum / scaniaCashRate) * 0.97 * (scaniaMesoRate / eosMesoRate) * 0.99;
            eosTransferNum = Math.round(rawVal * 10) / 10;
        }

        computedCardValues.eos.mepo = eosMepoNum !== null ? String(eosMepoNum) : '';
        computedCardValues.eos.cash = eosCashNum !== null ? String(eosCashNum) : '';
        computedCardValues.eos.transfer = eosTransferNum !== null ? String(eosTransferNum) : '';

        let scaniaExchangeNum = null;
        let auctionExchangeNum = null;
        let cashOutNum = null;

        if (eosMepoNum !== null && scaniaMesoRate !== null && scaniaMesoRate !== 0) {
            const rawExchange = eosMepoNum / scaniaMesoRate;
            scaniaExchangeNum = Math.round(rawExchange * 10) / 10;
            auctionExchangeNum = Math.round((rawExchange * 0.97) * 10) / 10;

            if (scaniaCashRate !== null) {
                const scaniaExchangeFloor = Math.trunc(scaniaExchangeNum);
                cashOutNum = Math.round(scaniaExchangeFloor * scaniaCashRate);
            }
        }

        computedCardValues.result.scaniaExchange = scaniaExchangeNum !== null ? String(scaniaExchangeNum) : '';
        computedCardValues.result.auctionExchange = auctionExchangeNum !== null ? String(auctionExchangeNum) : '';
        computedCardValues.result.cashOut = cashOutNum !== null ? String(cashOutNum) : '';
    }

    function updateCalculatedSlotsDom() {
        recalculateRightCardFormulas();
        const rightStack = document.getElementById('mvpCalcRightStack');
        if (!rightStack) return;

        const scaniaSlot = rightStack.querySelector('[data-calc-slot="cash-scania-cash"]');
        if (scaniaSlot) {
            scaniaSlot.textContent = formatWonCell(computedCardValues.cashConversion.scania.cash);
        }

        const eosSlot = rightStack.querySelector('[data-calc-slot="cash-eos-cash"]');
        if (eosSlot) {
            eosSlot.textContent = formatWonCell(computedCardValues.cashConversion.eos.cash);
        }

        const totalMesoSlot = rightStack.querySelector('[data-calc-slot="cash-total-meso"]');
        if (totalMesoSlot) {
            totalMesoSlot.textContent = formatEokCell(computedCardValues.cashConversion.total.meso);
        }

        const totalSlot = rightStack.querySelector('[data-calc-slot="cash-total-cash"]');
        if (totalSlot) {
            totalSlot.textContent = formatWonCell(computedCardValues.cashConversion.total.cash);
        }

        const scaniaMepoSlot = rightStack.querySelector('[data-calc-slot="scania-mepo"]');
        if (scaniaMepoSlot) {
            scaniaMepoSlot.textContent = formatMesoPointCell(computedCardValues.scania.mepo);
        }

        const scaniaCashSlot = rightStack.querySelector('[data-calc-slot="scania-cash"]');
        if (scaniaCashSlot) {
            scaniaCashSlot.textContent = formatWonCell(computedCardValues.scania.cash);
        }

        const scaniaTransferSlot = rightStack.querySelector('[data-calc-slot="scania-transfer"]');
        if (scaniaTransferSlot) {
            scaniaTransferSlot.textContent = formatEokCell(computedCardValues.scania.transfer);
        }

        const eosMepoSlot = rightStack.querySelector('[data-calc-slot="eos-mepo"]');
        if (eosMepoSlot) {
            eosMepoSlot.textContent = formatMesoPointCell(computedCardValues.eos.mepo);
        }

        const eosCashSlot = rightStack.querySelector('[data-calc-slot="eos-cash"]');
        if (eosCashSlot) {
            eosCashSlot.textContent = formatWonCell(computedCardValues.eos.cash);
        }

        const eosTransferSlot = rightStack.querySelector('[data-calc-slot="eos-transfer"]');
        if (eosTransferSlot) {
            eosTransferSlot.textContent = formatEokCell(computedCardValues.eos.transfer);
        }

        const scaniaExSlot = rightStack.querySelector('[data-calc-slot="scania-exchange"]');
        if (scaniaExSlot) {
            scaniaExSlot.textContent = formatEokCell(computedCardValues.result.scaniaExchange);
        }

        const auctionExSlot = rightStack.querySelector('[data-calc-slot="auction-exchange"]');
        if (auctionExSlot) {
            auctionExSlot.textContent = formatEokCell(computedCardValues.result.auctionExchange);
        }

        const cashOutSlot = rightStack.querySelector('[data-calc-slot="cash-out"]');
        if (cashOutSlot) {
            cashOutSlot.textContent = formatWonCell(computedCardValues.result.cashOut);
        }

        refreshRightCreditSumWonDom();
        syncMixedTabDomRealtime();
        refreshCreditShopRatesDom();
    }

    function bindReplaceOrClearCell(tdEl, options) {
        if (!tdEl) return;
        const {
            getInitialRaw,
            onCommit,
            onClear,
            formatDisplay,
            onInput,
            onFocus
        } = options;

        const stripZwsp = (str) => String(str ?? '').replace(/\u200B/g, '');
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

        tdEl.onbeforeinput = (e) => {
            if (e.inputType === 'insertParagraph' || e.inputType === 'insertLineBreak') {
                e.preventDefault();
                armed = false;
                tdEl.blur();
            }
        };

        tdEl.onpaste = (e) => {
            e.preventDefault();
            const text = (e.clipboardData && e.clipboardData.getData('text/plain')) || '';
            const cleanText = stripZwsp(text).replace(/[\r\n]+/g, ' ');
            document.execCommand('insertText', false, cleanText);
        };

        tdEl.onfocus = () => {
            armed = true;
            const initialRaw = stripZwsp(getInitialRaw());
            if (initialRaw !== '') {
                tdEl.textContent = initialRaw;
                placeCaretAtEnd(tdEl);
            } else {
                tdEl.textContent = '\u200B';
                placeCaretAtEnd(tdEl);
            }

            if (typeof onFocus === 'function') {
                onFocus();
            }
            if (typeof onInput === 'function') {
                onInput(stripZwsp(tdEl.textContent));
            }
        };

        tdEl.oninput = () => {
            const cleanVal = stripZwsp(tdEl.textContent);
            if (typeof onInput === 'function') {
                onInput(cleanVal);
            }
        };

        tdEl.onkeydown = (e) => {
            if (e.key === 'Enter' && !e.isComposing) {
                e.preventDefault();
                armed = false;
                tdEl.blur();
                return;
            }

            if (e.key === 'Escape') {
                e.preventDefault();
                armed = false;
                tdEl.textContent = '';
                onClear();
                if (typeof onInput === 'function') {
                    onInput('');
                }
                tdEl.blur();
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
                tdEl.textContent = e.key;
                placeCaretAtEnd(tdEl);
                if (typeof onInput === 'function') {
                    onInput(stripZwsp(tdEl.textContent));
                }
            }
        };

        tdEl.onblur = () => {
            armed = false;
            const rawText = stripZwsp(tdEl.textContent);
            const nextFormatted = onCommit(rawText);
            tdEl.textContent = formatDisplay(nextFormatted);
            scheduleHideItemDropdownPopup(180);
        };
    }

    function loadMarketRates() {
        const saved = localStorage.getItem(CALC_MARKET_STORAGE_KEY);
        if (!saved) return;
        try {
            const parsed = JSON.parse(saved);
            if (parsed && typeof parsed === 'object') {
                if (parsed.scania && typeof parsed.scania === 'object') {
                    marketRateData.scania.mesoMarket = formatPlainNumber(parsed.scania.mesoMarket);
                    marketRateData.scania.cashRate = formatPlainNumber(parsed.scania.cashRate);
                }
                if (parsed.eos && typeof parsed.eos === 'object') {
                    marketRateData.eos.mesoMarket = formatPlainNumber(parsed.eos.mesoMarket);
                    marketRateData.eos.cashRate = formatPlainNumber(parsed.eos.cashRate);
                }
            }
        } catch (err) {
            console.error('시세표 데이터 로드 실패:', err);
        }
    }

    function saveMarketRates() {
        localStorage.setItem(CALC_MARKET_STORAGE_KEY, JSON.stringify(marketRateData));
    }

    function loadCashMeso() {
        const saved = localStorage.getItem(CALC_CASH_MESO_STORAGE_KEY);
        if (!saved) return;
        try {
            const parsed = JSON.parse(saved);
            if (parsed && typeof parsed === 'object') {
                cashMesoData.scania = formatPlainNumber(parsed.scania);
                cashMesoData.eos = formatPlainNumber(parsed.eos);
                cashMesoData.total = formatPlainNumber(parsed.total);
            }
        } catch (err) {
            console.error('현금화 메소 데이터 로드 실패:', err);
        }
    }

    function saveCashMeso() {
        localStorage.setItem(CALC_CASH_MESO_STORAGE_KEY, JSON.stringify(cashMesoData));
    }

    function loadHoldingMeso() {
        const saved = localStorage.getItem(CALC_HOLDING_STORAGE_KEY);
        if (!saved) return;
        try {
            const parsed = JSON.parse(saved);
            if (parsed && typeof parsed === 'object') {
                holdingMesoData.scania = formatPlainNumber(parsed.scania);
                holdingMesoData.eos = formatPlainNumber(parsed.eos);
            }
        } catch (err) {
            console.error('보유메소 데이터 로드 실패:', err);
        }
    }

    function saveHoldingMeso() {
        localStorage.setItem(CALC_HOLDING_STORAGE_KEY, JSON.stringify(holdingMesoData));
    }

    function loadFarmingLabels() {
        const saved = localStorage.getItem(CALC_FARMING_LABELS_STORAGE_KEY);
        if (!saved) return;
        try {
            const parsed = JSON.parse(saved);
            if (parsed && typeof parsed === 'object') {
                if (typeof parsed.sinnagong === 'string') farmingLabelsData.sinnagong = parsed.sinnagong;
                if (typeof parsed.gaesseuregi === 'string') farmingLabelsData.gaesseuregi = parsed.gaesseuregi;
                if (typeof parsed.seogieotdeon === 'string') farmingLabelsData.seogieotdeon = parsed.seogieotdeon;
            }
        } catch (err) {
            console.error('파밍메소 라벨 데이터 로드 실패:', err);
        }
    }

    function saveFarmingLabels() {
        localStorage.setItem(CALC_FARMING_LABELS_STORAGE_KEY, JSON.stringify(farmingLabelsData));
    }

    function loadFarmingMeso() {
        const saved = localStorage.getItem(CALC_FARMING_STORAGE_KEY);
        if (!saved) return;
        try {
            const parsed = JSON.parse(saved);
            if (parsed && typeof parsed === 'object') {
                farmingMesoData.sinnagong = formatPlainNumber(parsed.sinnagong);
                farmingMesoData.gaesseuregi = formatPlainNumber(parsed.gaesseuregi);
                farmingMesoData.seogieotdeon = formatPlainNumber(parsed.seogieotdeon);
            }
        } catch (err) {
            console.error('파밍메소 데이터 로드 실패:', err);
        }
    }

    function saveFarmingMeso() {
        localStorage.setItem(CALC_FARMING_STORAGE_KEY, JSON.stringify(farmingMesoData));
    }

    function getTodayIsoDate() {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const d = String(now.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    function sortEntriesLatestFirst(list) {
        return [...list].sort((a, b) => {
            const da = String(a.date || '');
            const db = String(b.date || '');
            if (db !== da) return db.localeCompare(da);
            return String(b.id || '').localeCompare(String(a.id || ''));
        });
    }

    function loadCalcEntries() {
        calcState.isExpanded = false;
        const saved = localStorage.getItem(CALC_STORAGE_KEY);
        if (!saved) return;
        try {
            const parsed = JSON.parse(saved);
            if (parsed && typeof parsed === 'object') {
                if (Array.isArray(parsed.entries)) {
                    calcState.entries = sortEntriesLatestFirst(
                        parsed.entries.map((item, idx) => ({
                            id: item.id || `entry-${idx}-${Date.now()}`,
                            date: item.date || getTodayIsoDate(),
                            charge: parseAmount(item.charge),
                            sell: parseAmount(item.sell)
                        }))
                    );
                }
            }
        } catch (err) {
            console.error('MVP 계산기 내역 로드 실패:', err);
        }
    }

    function saveCalcEntries() {
        localStorage.setItem(CALC_STORAGE_KEY, JSON.stringify({
            isExpanded: calcState.isExpanded,
            entries: calcState.entries
        }));
    }

    function getSummaryTotals() {
        let chargeSum = 0;
        let sellSum = 0;
        calcState.entries.forEach(item => {
            chargeSum += parseAmount(item.charge);
            sellSum += parseAmount(item.sell);
        });
        const diff = sellSum - chargeSum;
        return { chargeSum, sellSum, diff };
    }

    function getRecoveryRate() {
        const { chargeSum, sellSum } = getSummaryTotals();
        if (chargeSum <= 0) return 0;
        return Math.max(0, Math.round((sellSum / chargeSum) * 100));
    }

    function getGaugeFillPercent() {
        const { chargeSum } = getSummaryTotals();
        if (chargeSum <= 0) return 0;
        const rate = getRecoveryRate();
        return Math.max(0, Math.min(100, rate));
    }

    function getDiffColorClass(diff) {
        if (diff < 0) return 'mvp-calc-diff-negative';
        if (diff > 0) return 'mvp-calc-diff-positive';
        return 'mvp-calc-diff-zero';
    }

    function injectMvpCalcLayoutStyles() {
        if (document.getElementById('mvpCalcBaseLayoutStyle')) return;

        const leftWidth = Math.round((CALC_ROW_WIDTH - CALC_ROW_GAP) * CALC_LEFT_RATIO);
        const rightWidth = CALC_ROW_WIDTH - CALC_ROW_GAP - leftWidth;
        const bottomInnerW = CALC_ROW_WIDTH - 32;

        const baseTabToContentGap = Math.max(0, Number(CALC_BOTTOM_TAB_TO_CONTENT_GAP) ?? 14);
        const tabToContentScale = Math.max(0.1, Number(CALC_BOTTOM_TAB_TO_CONTENT_GAP_SCALE) || 1.3);
        const tabToContentGap = Math.round(baseTabToContentGap * tabToContentScale);
        const tabGapIncrease = Math.max(0, tabToContentGap - baseTabToContentGap);

        const bottomCardMinH = Math.max(200, Number(CALC_BOTTOM_CARD_MIN_HEIGHT) || 400) + tabGapIncrease + 5;
        const bottomPad = Math.max(0, Number(CALC_BOTTOM_BOTTOM_PADDING) ?? 16);
        const tabGap = Math.max(0, Number(CALC_BOTTOM_TAB_GAP) ?? 8);
        const tabHeight = Math.max(24, Number(CALC_BOTTOM_TAB_HEIGHT) || 32);
        const tabWidth = Math.max(54, Number(CALC_BOTTOM_TAB_WIDTH) || 86);

        const chartToTableGap = Math.max(0, Number(CALC_BOTTOM_CHART_TO_TABLE_GAP) ?? 10);
        const beigeCardGap = Math.max(0, Number(CALC_BOTTOM_BEIGE_CARD_GAP) ?? 10);
        const pieSideGap = Math.max(0, Number(CALC_PIE_SIDE_GAP) || 18);
        const chargeToBeigeGap = Math.max(0, Number(CALC_CHARGE_TO_BEIGE_GAP) || 18);
        const setOffsetX = Number(CALC_BOTTOM_SET_OFFSET_X) || 0;
        const setOffsetY = Number(CALC_BOTTOM_SET_OFFSET_Y) || 0;
        const pieRadius = Math.max(20, Number(CALC_BOTTOM_PIE_RADIUS) || 60);
        const pieSize = Math.max(pieRadius * 2 + 12, Number(CALC_BOTTOM_PIE_SIZE) || 132);
        const bottomTableFontSize = Math.max(9, Number(CALC_BOTTOM_TABLE_FONT_SIZE) || 13);
        const bottomTableRowHeight = Math.max(20, Number(CALC_BOTTOM_TABLE_ROW_HEIGHT) || 40);

        const chargeLabelColW = Math.max(24, Number(CALC_BOTTOM_TABLE_COL_WIDTHS.label) || 88);
        const chargeValueColW = Math.max(24, Number(CALC_BOTTOM_TABLE_COL_WIDTHS.value) || 112);
        const chargeTableW = chargeLabelColW + chargeValueColW;

        const bottomTableLastRowH = 25;
        const bottomTableTopRowH = Math.round((bottomTableRowHeight * 4 - bottomTableLastRowH) / 3);
        const chargeTableTotalH = bottomTableTopRowH * 3 + bottomTableLastRowH;
        const bottomZoneH = Math.max(120, pieSize + chartToTableGap + chargeTableTotalH) + 5;

        const stackContentW = Math.max(pieSize, chargeTableW);
        const pieAreaW = pieSideGap + stackContentW + pieSideGap;
        const bottomZoneW = pieAreaW + chargeToBeigeGap;
        const bottomRightTotalW = Math.max(120, bottomInnerW - bottomZoneW);

        const customBeigeLeft = CALC_BOTTOM_BEIGE_CARD_WIDTHS.left != null
            ? Math.max(40, Number(CALC_BOTTOM_BEIGE_CARD_WIDTHS.left))
            : null;
        const customBeigeRight = CALC_BOTTOM_BEIGE_CARD_WIDTHS.right != null
            ? Math.max(40, Number(CALC_BOTTOM_BEIGE_CARD_WIDTHS.right))
            : null;

        let bottomBeigeLeftW;
        let bottomBeigeRightW;
        if (customBeigeLeft !== null && customBeigeRight !== null) {
            bottomBeigeLeftW = customBeigeLeft;
            bottomBeigeRightW = customBeigeRight;
        } else if (customBeigeLeft !== null) {
            bottomBeigeLeftW = customBeigeLeft;
            bottomBeigeRightW = Math.max(40, bottomRightTotalW - beigeCardGap - bottomBeigeLeftW);
        } else if (customBeigeRight !== null) {
            bottomBeigeRightW = Math.min(customBeigeRight, Math.max(40, bottomRightTotalW - beigeCardGap - 80));
            bottomBeigeLeftW = Math.max(80, bottomRightTotalW - beigeCardGap - bottomBeigeRightW);
        } else {
            const availPairW = Math.max(80, bottomRightTotalW - beigeCardGap);
            const leftRatio = Math.max(0.1, Math.min(0.9, Number(CALC_BOTTOM_BEIGE_LEFT_RATIO) || 0.45));
            bottomBeigeLeftW = Math.round(availPairW * leftRatio);
            bottomBeigeRightW = Math.max(40, availPairW - bottomBeigeLeftW);
        }

        const serverColW = Math.max(20, Number(CALC_MARKET_COL_WIDTHS.server) || 74);
        const mesoColW = Math.max(20, Number(CALC_MARKET_COL_WIDTHS.mesoMarket) || 74);
        const cashColW = Math.max(20, Number(CALC_MARKET_COL_WIDTHS.cashRate) || 74);
        const marketTableW = serverColW + mesoColW + cashColW;
        const topHeaderFontSize = Math.max(8, Number(CALC_TOP_HEADER_FONT_SIZE) || 13);
        const topHeaderOffsetY = Number(CALC_TOP_HEADER_OFFSET_Y) || 0;

        const beigeHeaderH = 26;
        const beigeFooterH = 34;

        const style = document.createElement('style');
        style.id = 'mvpCalcBaseLayoutStyle';
        style.textContent = `
            /* 편집 가능 셀 단일 라인 고정 */
            #mvpCalcPane [contenteditable="true"] {
                white-space: nowrap;
                line-height: 1.2;
                overflow-y: hidden;
                caret-color: #4f4638;
            }

            .mvp-calc-row {
                position: relative;
                display: flex;
                flex-direction: row;
                align-items: flex-start;
                justify-content: space-between;
                height: ${CALC_CARD_HEIGHT}px;
                min-height: ${CALC_CARD_HEIGHT}px;
                max-height: ${CALC_CARD_HEIGHT}px;
                gap: ${CALC_ROW_GAP}px;
                width: ${CALC_ROW_WIDTH}px;
                min-width: ${CALC_ROW_WIDTH}px;
                max-width: ${CALC_ROW_WIDTH}px;
                box-sizing: border-box;
                background-color: transparent;
                flex-shrink: 0;
            }

            .mvp-calc-card {
                background-color: #ffffff;
                border: none;
                border-radius: 14px;
                padding: 15px;
                box-shadow: 0 4px 16px rgba(130, 108, 45, 0.07);
                box-sizing: border-box;
                color: #5e5242;
                flex-shrink: 0;
                outline: none;
            }

            .mvp-calc-card:active,
            .mvp-calc-card:focus,
            .mvp-calc-card:focus-visible {
                background-color: #ffffff;
                outline: none;
            }

            .mvp-calc-card-bottom {
                width: ${CALC_ROW_WIDTH}px;
                min-width: ${CALC_ROW_WIDTH}px;
                max-width: ${CALC_ROW_WIDTH}px;
                min-height: ${bottomCardMinH}px;
                padding: 16px 16px ${bottomPad}px;
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                justify-content: flex-start;
                gap: ${tabToContentGap}px;
                background-color: #ffffff;
            }

            .mvp-calc-bottom-tab-bar {
                display: flex;
                flex-direction: row;
                align-items: center;
                justify-content: space-between;
                gap: ${tabGap}px;
                width: ${bottomInnerW}px;
                flex-shrink: 0;
            }

            .mvp-calc-bottom-tab-left {
                display: flex;
                flex-direction: row;
                align-items: center;
                gap: ${tabGap}px;
            }

            .mvp-calc-bottom-tab-right {
                display: flex;
                flex-direction: row;
                align-items: center;
                gap: ${tabGap}px;
                margin-left: auto;
            }

            .mvp-calc-bottom-tab-btn {
                width: ${tabWidth}px;
                height: ${tabHeight}px;
                padding: 0 12px;
                border: 1px solid #dfd3bc;
                border-radius: 8px;
                background-color: #faf6ee;
                color: #6f604b;
                font-size: 12.5px;
                font-weight: 600;
                line-height: 1;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                white-space: nowrap;
                box-sizing: border-box;
                transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
                outline: none;
            }

            .mvp-calc-bottom-tab-btn:hover {
                background-color: #f3ead6;
                border-color: #cbb99a;
                color: #4f4638;
            }

            .mvp-calc-bottom-tab-btn.is-active {
                background-color: #8c7c64;
                border-color: #8c7c64;
                color: #ffffff;
                font-weight: 700;
            }

            .mvp-calc-bottom-tab-btn.is-active:hover {
                background-color: #796a54;
                border-color: #796a54;
                color: #ffffff;
            }

            .mvp-calc-bottom-action-btn {
                height: ${tabHeight}px;
                padding: 0 13px;
                border: 1px solid #dfd3bc;
                border-radius: 8px;
                background-color: #faf6ee;
                color: #5e5242;
                font-size: 12.5px;
                font-weight: 600;
                line-height: 1;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                white-space: nowrap;
                box-sizing: border-box;
                transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
                outline: none;
            }

            .mvp-calc-bottom-action-btn:hover {
                background-color: #f3ead6;
                border-color: #cbb99a;
                color: #4f4638;
            }

            .mvp-calc-bottom-action-btn.is-open {
                background-color: #8c7c64;
                border-color: #8c7c64;
                color: #ffffff;
                font-weight: 700;
            }

            .mvp-credit-shop-popup {
                position: fixed;
                z-index: 10000;
                background-color: #ffffff;
                border: 1px solid #dfd3bc;
                border-radius: 14px;
                padding: 16px;
                box-shadow: 0 12px 32px rgba(94, 82, 66, 0.18);
                box-sizing: border-box;
                color: #4f4638;
            }

            .mvp-cs-top-grid {
                display: flex;
                align-items: stretch;
                justify-content: space-between;
                gap: 12px;
                margin-bottom: 12px;
            }

            .mvp-cs-summary-pair {
                display: flex;
                flex-direction: column;
                gap: 8px;
                width: 48%;
            }

            .mvp-cs-summary-right-col {
                width: 50%;
                display: flex;
                flex-direction: column;
                justify-content: flex-end;
                gap: 8px;
            }

            .mvp-cs-reset-btn {
                align-self: flex-end;
                height: 28px;
                padding: 0 12px;
                border: 1px solid #dfd3bc;
                border-radius: 7px;
                background-color: #faf6ee;
                color: #5e5242;
                font-size: 12px;
                font-weight: 600;
                cursor: pointer;
                outline: none;
            }

            .mvp-cs-reset-btn:hover {
                background-color: #f3ead6;
                border-color: #cbb99a;
            }

            .mvp-cs-summary-box {
                background-color: #faf6ee;
                border-radius: 10px;
                height: 36px;
                min-height: 36px;
                max-height: 36px;
                padding: 0 12px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                box-sizing: border-box;
                width: 100%;
                flex-shrink: 0;
            }

            .mvp-cs-summary-box.is-clickable {
                cursor: pointer;
            }

            .mvp-cs-summary-box.is-clickable:hover {
                background-color: #f3ead6;
            }

            .mvp-cs-summary-label {
                font-size: 12px;
                font-weight: 700;
                color: #5e5242;
                white-space: nowrap;
            }

            .mvp-cs-summary-val {
                min-width: 72px;
                text-align: right;
                font-size: 12px;
                font-weight: 600;
                color: #4f4638;
                background-color: transparent;
                padding: 2px 4px;
                white-space: nowrap;
                font-variant-numeric: tabular-nums;
            }

            .mvp-cs-carry-popup {
                position: fixed;
                z-index: 10002;
                width: 230px;
                background-color: #ffffff;
                border: 1px solid #dfd3bc;
                border-radius: 12px;
                padding: 10px 12px;
                box-shadow: 0 10px 26px rgba(94, 82, 66, 0.18);
                box-sizing: border-box;
                color: #4f4638;
            }

            .mvp-cs-carry-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                padding-bottom: 6px;
                margin-bottom: 8px;
                border-bottom: 1px solid #dfd3bc;
            }

            .mvp-cs-carry-title {
                font-size: 12px;
                font-weight: 700;
                color: #5e5242;
            }

            .mvp-cs-carry-clear {
                border: 1px solid #dfd3bc;
                background-color: #faf6ee;
                color: #5e5242;
                border-radius: 6px;
                padding: 2px 7px;
                font-size: 11px;
                font-weight: 600;
                cursor: pointer;
            }

            .mvp-cs-carry-clear:hover {
                background-color: #f3ead6;
                border-color: #cbb99a;
            }

            .mvp-cs-carry-body {
                display: flex;
                align-items: center;
                gap: 6px;
            }

            .mvp-cs-carry-input {
                flex: 1;
                min-width: 0;
                height: 30px;
                padding: 0 8px;
                border: 1px solid #d5c4a1;
                border-radius: 7px;
                background-color: #fff8c6;
                color: #4f4638;
                font-size: 12.5px;
                font-weight: 700;
                text-align: right;
                outline: none;
                box-sizing: border-box;
                font-variant-numeric: tabular-nums;
            }

            .mvp-cs-carry-input:focus {
                border-color: #8c7c64;
                background-color: #fff2a6;
            }

            .mvp-cs-carry-unit {
                font-size: 12px;
                font-weight: 700;
                color: #5e5242;
                flex-shrink: 0;
            }

            .mvp-cs-tables-row {
                display: flex;
                align-items: flex-start;
                justify-content: space-between;
                gap: 12px;
            }

            .mvp-cs-table-card {
                flex: 1;
                min-width: 0;
                background-color: #faf6ee;
                border-radius: 12px;
                padding: 10px 12px;
                box-sizing: border-box;
            }

            .mvp-cs-server-table {
                width: 100%;
                table-layout: fixed;
                border-collapse: collapse;
                border-spacing: 0;
                font-size: 11.5px;
                color: #4f4638;
                background-color: transparent;
            }

            .mvp-cs-server-table th {
                height: 26px;
                line-height: 26px;
                padding: 0 4px;
                font-size: 12.5px;
                font-weight: 700;
                color: #5e5242;
                text-align: center;
                border-bottom: 1.5px solid #8c7b65;
                background-color: transparent;
                white-space: nowrap;
            }

            .mvp-cs-server-table td {
                height: 29px;
                line-height: 29px;
                padding: 0 5px;
                border-bottom: 1px solid #dfd3bc;
                background-color: transparent;
                font-weight: 600;
                font-variant-numeric: tabular-nums;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                box-sizing: border-box;
            }

            .mvp-cs-server-table tbody tr:last-child td {
                border-bottom: none;
            }

            .mvp-cs-server-table td.cs-col-label {
                text-align: center;
            }

            .mvp-cs-server-table td.cs-col-price {
                text-align: center;
            }

            .mvp-cs-server-table td.cs-col-meso,
            .mvp-cs-server-table td.cs-col-rate {
                text-align: right;
            }

            .mvp-cs-server-table td.cs-editable {
                cursor: text;
                outline: none;
            }

            .mvp-cs-server-table td.cs-highlight {
                background-color: #fff8c6;
            }

            .mvp-cs-server-table td.cs-highlight:hover {
                background-color: #fff2a6;
            }

            .mvp-cs-buy-popup {
                position: fixed;
                z-index: 10002;
                background-color: #faf6ee;
                border: 1px solid #d5c4a1;
                border-radius: 8px;
                padding: 3px;
                box-shadow: 0 6px 18px rgba(94, 82, 66, 0.18);
                box-sizing: border-box;
            }

            .mvp-cs-buy-btn {
                border: none;
                background-color: #faf6ee;
                color: #4f4638;
                border-radius: 6px;
                padding: 6px 11px;
                font-size: 12px;
                font-weight: 700;
                cursor: pointer;
                white-space: nowrap;
            }

            .mvp-cs-buy-btn:hover {
                background-color: #efe4ce;
            }

            .mvp-cs-history-popup {
                position: fixed;
                z-index: 10002;
                width: 295px;
                max-height: 260px;
                overflow-y: auto;
                background-color: #ffffff;
                border: 1px solid #dfd3bc;
                border-radius: 12px;
                padding: 10px 12px;
                box-shadow: 0 10px 26px rgba(94, 82, 66, 0.18);
                box-sizing: border-box;
                color: #4f4638;
            }

            .mvp-cs-history-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                padding-bottom: 6px;
                margin-bottom: 6px;
                border-bottom: 1px solid #dfd3bc;
            }

            .mvp-cs-history-title {
                font-size: 12px;
                font-weight: 700;
                color: #5e5242;
            }

            .mvp-cs-history-reset {
                border: 1px solid #dfd3bc;
                background-color: #faf6ee;
                color: #5e5242;
                border-radius: 6px;
                padding: 2px 8px;
                font-size: 11px;
                font-weight: 600;
                cursor: pointer;
            }

            .mvp-cs-history-reset:hover {
                background-color: #f3ead6;
                border-color: #cbb99a;
            }

            .mvp-cs-history-empty {
                padding: 10px 4px;
                text-align: center;
                font-size: 11.5px;
                color: #7c6d58;
            }

            .mvp-cs-history-row {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                padding: 6px 4px;
                border-bottom: 1px solid #f0e8d8;
                font-size: 11.5px;
            }

            .mvp-cs-history-row:last-child {
                border-bottom: none;
            }

            .mvp-cs-history-info {
                display: flex;
                flex-direction: column;
                gap: 2px;
                min-width: 0;
                flex: 1;
            }

            .mvp-cs-history-name {
                font-weight: 600;
                color: #4f4638;
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }

            .mvp-cs-history-sub {
                font-size: 10.5px;
                color: #7c6d58;
            }

            .mvp-cs-history-price {
                font-weight: 700;
                color: #4f4638;
                white-space: nowrap;
                font-variant-numeric: tabular-nums;
            }

            .mvp-cs-history-del {
                border: none;
                background: transparent;
                color: #c96a66;
                font-size: 13px;
                font-weight: 700;
                cursor: pointer;
                padding: 2px 4px;
                line-height: 1;
            }

            .mvp-cs-history-del:hover {
                color: #b53d38;
            }

            .mvp-calc-bottom-top-row {
                display: flex;
                flex-direction: row;
                align-items: flex-end;
                justify-content: flex-start;
                gap: 0px;
                margin-top: auto;
                width: ${bottomInnerW}px;
                box-sizing: border-box;
            }

            .mvp-calc-bottom-zone {
                width: ${bottomZoneW}px;
                min-width: ${bottomZoneW}px;
                max-width: ${bottomZoneW}px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: flex-end;
                gap: ${chartToTableGap}px;
                padding: 0 ${chargeToBeigeGap}px 0 ${pieSideGap}px;
                transform: translate(${setOffsetX}px, ${setOffsetY}px);
                box-sizing: border-box;
                background-color: transparent;
                border: none;
                flex-shrink: 0;
            }

            .mvp-calc-pie-wrap {
                display: flex;
                align-items: center;
                justify-content: center;
                width: ${pieSize}px;
                height: ${pieSize}px;
                flex-shrink: 0;
                background-color: transparent;
                border: none;
            }

            .mvp-calc-pie-svg {
                width: ${pieSize}px;
                height: ${pieSize}px;
                overflow: visible;
                display: block;
            }

            .mvp-calc-pie-pct-label {
                font-size: 14px;
                font-weight: 700;
                fill: #7f6f58;
                font-variant-numeric: tabular-nums;
            }

            .mvp-calc-bottom-table {
                width: ${chargeTableW}px;
                min-width: ${chargeTableW}px;
                max-width: ${chargeTableW}px;
                flex-shrink: 0;
                border-collapse: collapse;
                table-layout: fixed;
                border: none;
                background-color: transparent;
                color: #4f4638;
                font-size: ${bottomTableFontSize}px;
                box-sizing: border-box;
            }

            .mvp-calc-bottom-table col.col-charge-label {
                width: ${chargeLabelColW}px;
            }

            .mvp-calc-bottom-table col.col-charge-val {
                width: ${chargeValueColW}px;
            }

            .mvp-calc-bottom-table tr {
                height: ${bottomTableTopRowH}px;
            }

            .mvp-calc-bottom-table th,
            .mvp-calc-bottom-table td {
                border: none;
                background-color: transparent;
                height: ${bottomTableTopRowH}px;
                padding: 4px 7px;
                vertical-align: middle;
                font-size: ${bottomTableFontSize}px;
                font-variant-numeric: tabular-nums;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                box-sizing: border-box;
            }

            .mvp-calc-bottom-table th.mvp-calc-bottom-th {
                font-weight: 600;
                color: #4f4638;
                text-align: left;
                background-color: transparent;
            }

            .mvp-calc-bottom-table td.mvp-calc-bottom-td {
                font-weight: 600;
                color: #3f372c;
                text-align: right;
                background-color: transparent;
            }

            .mvp-calc-bottom-table td.mvp-calc-bottom-sub-td {
                font-weight: 500;
                color: #5e5242;
                text-align: right;
                background-color: transparent;
                transform: translateY(-8px);
            }

            .mvp-calc-bottom-table tbody tr:last-child,
            .mvp-calc-bottom-table tbody tr:last-child th,
            .mvp-calc-bottom-table tbody tr:last-child td {
                height: ${bottomTableLastRowH}px;
                vertical-align: top;
                padding-top: 0;
                padding-bottom: 0;
            }

            .mvp-calc-bottom-beige-pair {
                display: flex;
                flex-direction: row;
                align-items: stretch;
                justify-content: space-between;
                gap: ${beigeCardGap}px;
                width: ${bottomRightTotalW}px;
                min-width: ${bottomRightTotalW}px;
                max-width: ${bottomRightTotalW}px;
                height: ${bottomZoneH}px;
                min-height: ${bottomZoneH}px;
                box-sizing: border-box;
                flex-shrink: 0;
            }

            .mvp-calc-bottom-beige-card {
                background-color: #faf6ee;
                border: none;
                border-radius: 14px;
                height: 100%;
                padding: 12px 14px;
                box-sizing: border-box;
                color: #5e5242;
            }

            .mvp-calc-bottom-beige-left {
                width: ${bottomBeigeLeftW}px;
                min-width: ${bottomBeigeLeftW}px;
                max-width: ${bottomBeigeLeftW}px;
                flex-shrink: 0;
                display: flex;
                align-items: stretch;
                justify-content: stretch;
                overflow: visible;
            }

            .mvp-calc-bottom-beige-right {
                position: relative;
                width: ${bottomBeigeRightW}px;
                min-width: ${bottomBeigeRightW}px;
                max-width: ${bottomBeigeRightW}px;
                flex-shrink: 0;
                display: flex;
                align-items: stretch;
                justify-content: stretch;
                overflow: visible;
            }

            .mvp-right-top-floating-row {
                position: absolute;
                top: -34px;
                right: 0;
                display: inline-flex;
                align-items: center;
                gap: 8px;
                z-index: 5;
            }

            .mvp-right-fee-floating-ui {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                height: 26px;
                padding: 0 10px;
                background-color: #faf6ee;
                border: 1px solid #dfd3bc;
                border-radius: 8px;
                box-shadow: 0 2px 8px rgba(94, 82, 66, 0.08);
                font-size: 11.5px;
                color: #5e5242;
            }

            .mvp-right-fee-floating-label {
                font-weight: 700;
                color: #5e5242;
                white-space: nowrap;
            }

            .mvp-right-fee-floating-val {
                min-width: 38px;
                padding: 1px 6px;
                background-color: #fff8c6;
                border-radius: 4px;
                font-weight: 700;
                color: #4f4638;
                text-align: right;
                cursor: text;
                outline: none;
                font-variant-numeric: tabular-nums;
            }

            .mvp-right-fee-floating-val:hover {
                background-color: #fff2a6;
            }

            .mvp-right-credit-sum-val {
                min-width: 64px;
                padding: 1px 0 1px 6px;
                font-weight: 700;
                color: #4f4638;
                text-align: right;
                font-variant-numeric: tabular-nums;
                white-space: nowrap;
            }

            /* 2단 좌측 베이지 카드(구분표) */
            .mvp-beige-left-table {
                display: flex;
                flex-direction: column;
                width: 100%;
                height: 100%;
                border-collapse: collapse;
                border-spacing: 0;
                border: none;
                background-color: transparent;
                color: #4f4638;
                font-size: 11.5px;
                box-sizing: border-box;
            }

            .mvp-beige-left-table thead {
                display: block;
                width: 100%;
                height: ${beigeHeaderH}px;
                flex-shrink: 0;
            }

            .mvp-beige-left-table thead tr {
                display: flex;
                align-items: center;
                width: 100%;
                height: 100%;
            }

            .mvp-beige-left-table th {
                flex: 1 1 0;
                display: flex;
                align-items: center;
                justify-content: center;
                background-color: transparent;
                color: #5e5242;
                font-size: ${topHeaderFontSize}px;
                font-weight: 700;
                height: ${beigeHeaderH}px;
                line-height: 1.2;
                padding: 0 4px;
                margin: 0;
                text-align: center;
                border: none;
                border-bottom: 1.5px solid #8c7b65;
                box-sizing: border-box;
                white-space: nowrap;
                transform: translateY(${topHeaderOffsetY}px);
            }

            .mvp-beige-left-table tbody {
                display: flex;
                flex-direction: column;
                flex: 1 1 auto;
                width: 100%;
                min-height: 0;
            }

            .mvp-beige-left-table tbody tr:not(.is-total-row) {
                display: flex;
                align-items: stretch;
                width: 100%;
                flex: 1 1 0;
                min-height: 0;
            }

            .mvp-beige-left-table tbody tr.is-body-last td {
                border-bottom: none;
            }

            .mvp-beige-left-table tbody tr.is-total-row {
                display: flex;
                align-items: center;
                width: 100%;
                height: ${beigeFooterH}px;
                min-height: ${beigeFooterH}px;
                flex-shrink: 0;
                margin-top: auto;
            }

            .mvp-beige-left-table tbody tr.is-total-row td {
                flex: 1 1 0;
                display: flex;
                align-items: center;
                justify-content: center;
                height: 100%;
                line-height: 1.2;
                padding: 0 5px;
                margin: 0;
                font-size: 13px;
                border: none;
                border-top: 1.5px solid #8c7b65;
                background-color: transparent;
                box-sizing: border-box;
                font-variant-numeric: tabular-nums;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .mvp-beige-left-table td.col-1-center,
            .mvp-beige-left-table td.col-num-right {
                text-align: center;
                font-weight: 600;
            }

            .mvp-beige-left-table td.editable-beige-cell {
                cursor: text;
                outline: none;
                border-radius: 0;
            }

            .mvp-beige-left-table tr.is-total-row td.col-1-center {
                font-weight: 700;
            }

            /* 2단 우측 베이지 카드(아이템이름표) */
            .mvp-beige-right-table {
                display: flex;
                flex-direction: column;
                width: 100%;
                height: 100%;
                border-collapse: collapse;
                border-spacing: 0;
                border: none;
                background-color: transparent;
                color: #4f4638;
                font-size: 11.5px;
                box-sizing: border-box;
            }

            .mvp-beige-right-table thead {
                display: block;
                width: 100%;
                height: ${beigeHeaderH}px;
                flex-shrink: 0;
            }

            .mvp-beige-right-table thead tr {
                display: flex;
                align-items: center;
                width: 100%;
                height: 100%;
            }

            .mvp-beige-right-table th {
                flex: 1 1 0;
                display: flex;
                align-items: center;
                justify-content: center;
                background-color: transparent;
                color: #5e5242;
                font-size: ${topHeaderFontSize}px;
                font-weight: 700;
                height: ${beigeHeaderH}px;
                line-height: 1.2;
                padding: 0 3px;
                margin: 0;
                text-align: center;
                border: none;
                border-bottom: 1.5px solid #8c7b65;
                box-sizing: border-box;
                white-space: nowrap;
                transform: translateY(${topHeaderOffsetY}px);
            }

            .mvp-beige-right-table tbody {
                display: flex;
                flex-direction: column;
                flex: 1 1 auto;
                width: 100%;
                min-height: 0;
            }

            .mvp-beige-right-table tbody tr:not(.is-right-total-row) {
                display: flex;
                align-items: stretch;
                width: 100%;
                flex: 1 1 0;
                min-height: 0;
            }

            .mvp-beige-right-table tbody tr[data-has-mixed-row="1"] {
                cursor: context-menu;
            }

            .mvp-beige-right-table tbody tr[data-has-mixed-row="1"]:hover td {
                background-color: #f3ead6;
            }

            .mvp-beige-right-table tbody tr[data-server-right-row] {
                cursor: context-menu;
            }

            .mvp-beige-left-table tbody tr:not(.is-total-row) td,
.mvp-beige-right-table tbody tr:not(.is-right-total-row) td {
    flex: 1 1 0;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    min-height: 28px;
    line-height: 28px;
    padding: 0 4px;
    margin: 0;
    border: none;
    border-bottom: 1px solid #dfd3bc;
    background-color: transparent;
    box-sizing: border-box;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.mvp-beige-left-table td[contenteditable="true"],
.mvp-beige-right-table td[contenteditable="true"] {
    align-items: center;
    min-height: 28px;
    line-height: 28px;
}

.mvp-beige-right-table tbody tr.is-body-last td {
    border-bottom: none;
}

            .mvp-beige-right-table tbody tr.is-right-total-row {
                display: flex;
                align-items: center;
                width: 100%;
                height: ${beigeFooterH}px;
                min-height: ${beigeFooterH}px;
                flex-shrink: 0;
                margin-top: auto;
            }

            .mvp-beige-right-table tbody tr.is-right-total-row td {
                flex: 1 1 0;
                display: flex;
                align-items: center;
                justify-content: center;
                height: 100%;
                line-height: 1.2;
                padding: 0 4px;
                margin: 0;
                font-size: 13px;
                font-weight: 700;
                text-align: center;
                border: none;
                border-top: 1.5px solid #8c7b65;
                background-color: transparent;
                box-sizing: border-box;
                font-variant-numeric: tabular-nums;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .mvp-beige-right-table td.col-right-text,
            .mvp-beige-right-table td.col-right-num,
            .mvp-beige-right-table td.col-right-summary-label {
                text-align: center;
                font-weight: 600;
            }

            .mvp-beige-right-table td.col-right-summary-label {
                font-weight: 700;
            }

            .mvp-beige-right-table td.editable-beige-right-cell {
                cursor: text;
                outline: none;
                border-radius: 0;
            }

            .mvp-right-item-popup {
                position: fixed;
                z-index: 9999;
                min-width: 150px;
                max-height: 196px;
                overflow-y: auto;
                background-color: #faf6ee;
                border: 1px solid #d5c4a1;
                border-radius: 10px;
                padding: 5px;
                box-shadow: 0 8px 20px rgba(94, 82, 66, 0.15);
                box-sizing: border-box;
                color: #5e5242;
                font-size: 12px;
            }

            .mvp-right-item-empty {
                padding: 12px 10px;
                text-align: center;
                line-height: 1.45;
                color: #7c6d58;
                font-size: 11.5px;
                font-weight: 500;
            }

            .mvp-right-item-option {
                width: 100%;
                border: none;
                background: transparent;
                border-radius: 6px;
                padding: 6px 8px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                cursor: pointer;
                color: #4f4638;
                font-size: 12px;
                font-weight: 600;
                text-align: left;
                box-sizing: border-box;
            }

            .mvp-right-item-option:hover {
                background-color: #efe4ce;
            }

            .mvp-right-item-name {
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }

            .mvp-right-item-cash {
                flex-shrink: 0;
                font-size: 11px;
                color: #7c6d58;
                font-weight: 500;
            }

            .mvp-calc-card-left {
                position: relative;
                z-index: 20;
                width: ${leftWidth}px;
                min-width: ${leftWidth}px;
                max-width: ${leftWidth}px;
                min-height: ${CALC_CARD_HEIGHT}px;
                height: ${CALC_CARD_HEIGHT}px;
                padding: 15px 6px 15px 15px;
                display: flex;
                flex-direction: column;
                justify-content: flex-start;
                gap: 4px;
                cursor: pointer;
                user-select: none;
                -webkit-user-select: none;
                background-color: #ffffff;
                will-change: transform;
                backface-visibility: hidden;
            }

            .mvp-calc-card-left:active,
            .mvp-calc-card-left:focus {
                background-color: #ffffff;
            }

            .mvp-calc-card-left.expanded {
                position: absolute;
                top: 0;
                left: 0;
                z-index: 30;
                height: auto;
                min-height: ${CALC_CARD_HEIGHT}px;
                background-color: #ffffff;
                box-shadow: 0 10px 28px rgba(94, 82, 66, 0.16);
            }

            .mvp-calc-right-stack {
                margin-left: auto;
                width: ${rightWidth}px;
                min-width: ${rightWidth}px;
                max-width: ${rightWidth}px;
                height: ${CALC_CARD_HEIGHT}px;
                min-height: ${CALC_CARD_HEIGHT}px;
                background-color: #ffffff;
                border: none;
                border-radius: 14px;
                padding: 16px;
                box-shadow: 0 4px 16px rgba(130, 108, 45, 0.07);
                display: flex;
                flex-direction: column;
                justify-content: flex-start;
                gap: 16px;
                box-sizing: border-box;
                flex-shrink: 0;
            }

            .mvp-calc-top-cards-row {
                display: flex;
                flex-direction: row;
                align-items: stretch;
                justify-content: space-between;
                gap: 18px;
                width: 100%;
                box-sizing: border-box;
                flex-shrink: 0;
            }

            .mvp-calc-inner-card {
                background-color: #faf6ee;
                border: none;
                border-radius: 11px;
                padding: 10px 14px;
                box-sizing: border-box;
                color: #5e5242;
                overflow: visible;
            }

            .mvp-calc-sub-card-market {
                flex: 0 0 auto;
                height: 120px;
                display: flex;
                align-items: flex-start;
                justify-content: center;
                padding: 10px 14px 8px;
            }

            .mvp-calc-sub-card-side {
                flex: 1;
                min-width: 0;
                height: 120px;
                display: flex;
                align-items: flex-start;
                justify-content: space-between;
                gap: 16px;
                padding: 10px 14px 8px;
            }

            .mvp-calc-sub-card-bottom {
                width: 100%;
                flex: 0 0 auto;
                height: 149px;
                padding: 10px 16px 12px;
                display: flex;
                align-items: flex-start;
                box-sizing: border-box;
            }

            .mvp-rate-market-table {
                display: table;
                border-collapse: collapse;
                border-spacing: 0;
                table-layout: fixed;
                width: ${marketTableW}px;
                min-width: ${marketTableW}px;
                max-width: ${marketTableW}px;
                font-size: 11.5px;
                color: #4f4638;
                background-color: transparent;
                border: none;
                box-sizing: border-box;
                flex-shrink: 0;
            }

            .mvp-rate-market-table col.col-server {
                width: ${serverColW}px;
            }

            .mvp-rate-market-table col.col-meso {
                width: ${mesoColW}px;
            }

            .mvp-rate-market-table col.col-cash {
                width: ${cashColW}px;
            }

            .mvp-rate-market-table th {
                background-color: transparent;
                color: #5e5242;
                font-size: ${topHeaderFontSize}px;
                font-weight: 700;
                padding: 0 6px;
                height: 26px;
                line-height: 26px;
                text-align: center;
                vertical-align: middle;
                border: none;
                border-bottom: 1.5px solid #8c7b65;
                box-sizing: border-box;
                white-space: nowrap;
                transform: translateY(${topHeaderOffsetY}px);
            }

            .mvp-rate-market-table tbody tr:nth-child(1) td {
                height: 36px;
                padding-top: 3px;
            }

            .mvp-rate-market-table tbody tr:nth-child(2) td {
                height: 36px;
                padding-top: 2px;
            }

            .mvp-rate-market-table td {
                padding: 0 6px;
                vertical-align: middle;
                border: none;
                background-color: transparent;
                box-sizing: border-box;
                font-weight: 700;
                overflow: hidden;
                text-overflow: ellipsis;
                max-width: 0;
            }

            .mvp-rate-market-table td.server-label {
                background-color: transparent;
                font-weight: 600;
                text-align: center;
                white-space: nowrap;
            }

            .mvp-rate-market-table tbody tr:first-child td.server-label,
            .mvp-rate-market-table tbody tr:first-child td.num-val {
                border-bottom: 1px solid #dfd3bc;
            }

            .mvp-rate-market-table td.num-val {
                background-color: #fff8c6;
                text-align: right;
                cursor: text;
                white-space: nowrap;
                outline: none;
                border-radius: 0;
                box-shadow: none;
            }

            .mvp-rate-market-table td.num-val:hover {
                background-color: #fff2a6;
            }

            .mvp-rate-market-table td.num-val:focus {
                background-color: #fff8c6;
                outline: none;
                text-overflow: clip;
            }

            .mvp-rate-side-table {
                display: table;
                border-collapse: collapse;
                border-spacing: 0;
                table-layout: fixed;
                font-size: 11.5px;
                color: #4f4638;
                background-color: transparent;
                border: none;
                box-sizing: border-box;
                min-width: 0;
            }

            .mvp-rate-side-table.cash-table {
                flex: 1 1 0;
            }

            .mvp-rate-side-table.period-table {
                flex: 0 0 138px;
            }

            .mvp-rate-side-table.cash-table th,
            .mvp-rate-side-table.period-table th {
                background-color: transparent;
                color: #5e5242;
                font-size: ${topHeaderFontSize}px;
                font-weight: 700;
                height: 26px;
                line-height: 26px;
                padding: 0 5px;
                text-align: center;
                vertical-align: middle;
                border: none;
                border-bottom: 1.5px solid #8c7b65;
                box-sizing: border-box;
                white-space: nowrap;
                transform: translateY(${topHeaderOffsetY}px);
            }

            .mvp-rate-side-table tbody tr:first-child td {
                padding-top: 3px;
            }

            .mvp-rate-side-table.cash-table td {
                padding: 3px 6px;
                border: none;
                background-color: transparent;
                box-sizing: border-box;
                text-align: right;
                font-variant-numeric: tabular-nums;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                max-width: 0;
            }

            .mvp-rate-side-table.cash-table tbody tr:nth-child(1) td,
            .mvp-rate-side-table.cash-table tbody tr:nth-child(2) td {
                height: 26px;
            }
            .mvp-rate-side-table.cash-table tbody tr:nth-child(3) td {
                height: 25px;
            }

            .mvp-rate-side-table.cash-table tbody tr:not(:last-child) td.cash-meso-col {
                background-color: #fff8c6;
                font-weight: 600;
                cursor: text;
                outline: none;
                border-radius: 0;
            }

            .mvp-rate-side-table.cash-table tbody tr:not(:last-child) td.cash-meso-col:hover {
                background-color: #fff2a6;
            }

            .mvp-rate-side-table.cash-table tbody tr:not(:last-child) td.cash-meso-col:focus {
                background-color: #fff8c6;
                outline: none;
                text-overflow: clip;
            }

            .mvp-rate-side-table.cash-table tbody tr:not(:last-child) td.side-label,
            .mvp-rate-side-table.cash-table tbody tr:not(:last-child) td.cash-meso-col,
            .mvp-rate-side-table.cash-table tbody tr:not(:last-child) td.cash-line-col {
                border-bottom: 1px solid #dfd3bc;
            }

            .mvp-rate-side-table.period-table td {
                padding: 3px 6px;
                border: none;
                background-color: transparent;
                box-sizing: border-box;
                text-align: right;
                font-variant-numeric: tabular-nums;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                max-width: 0;
            }

            .mvp-rate-side-table.period-table tbody tr:nth-child(1) td,
            .mvp-rate-side-table.period-table tbody tr:nth-child(2) td {
                height: 26px;
            }
            .mvp-rate-side-table.period-table tbody tr:nth-child(3) td {
                height: 25px;
            }

            .mvp-rate-side-table.period-table tbody tr:not(:last-child) td.side-label,
            .mvp-rate-side-table.period-table tbody tr:not(:last-child) td.farming-editable-val {
                border-bottom: 1px solid #dfd3bc;
            }

            .mvp-rate-side-table td.side-label {
                background-color: transparent;
                font-weight: 600;
                text-align: center;
                white-space: nowrap;
            }

            .mvp-rate-side-table td.side-label.editable-label {
                cursor: text;
                outline: none;
                border-radius: 0;
            }

            .mvp-rate-side-table td.side-arrow {
                background-color: transparent;
                color: #8c7b64;
                font-weight: 700;
                text-align: center;
                padding: 3px 2px;
            }

            .mvp-rate-side-table td.farming-editable-val {
                background-color: #fff8c6;
                font-weight: 600;
                cursor: text;
                outline: none;
                border-radius: 0;
            }

            .mvp-rate-side-table td.farming-editable-val:hover {
                background-color: #fff2a6;
            }

            .mvp-rate-side-table td.farming-editable-val:focus {
                background-color: #fff8c6;
                outline: none;
                text-overflow: clip;
            }

            .mvp-rate-bottom-row {
                display: flex;
                align-items: flex-start;
                justify-content: space-between;
                gap: 16px;
                width: 100%;
            }

            .mvp-rate-group {
                display: flex;
                flex-direction: column;
                justify-content: flex-start;
                gap: 0;
                flex: 1;
                min-width: 0;
                background-color: transparent;
                border: none;
                padding: 0;
                box-sizing: border-box;
            }

            .mvp-rate-group-title {
                flex: 0 0 auto;
                height: 25px;
                font-size: 14.5px;
                font-weight: 700;
                color: #5e5242;
                padding: 0 2px 5px;
                line-height: 1.2;
                border-bottom: 1.5px solid #8c7b65;
                box-sizing: border-box;
            }

            .mvp-rate-card-table {
                display: table;
                width: 100%;
                table-layout: fixed;
                border-collapse: collapse;
                border-spacing: 0;
                font-size: 12.5px;
                color: #4f4638;
                background-color: transparent;
                border: none;
            }

            .mvp-rate-card-table tbody {
                display: table-row-group;
                width: 100%;
            }

            .mvp-rate-card-table tbody tr {
                display: table-row;
                height: 27px;
                width: 100%;
            }

            .mvp-rate-card-table th.row-head,
            .mvp-rate-card-table td.row-head {
                background-color: transparent;
                color: #4f4638;
                font-weight: 600;
                text-align: left;
                padding: 2px 8px;
                width: 55%;
                border: none;
                white-space: nowrap;
                box-sizing: border-box;
                vertical-align: middle;
                line-height: 1.25;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .mvp-rate-card-table td.row-val {
                background-color: transparent;
                text-align: right;
                padding: 2px 8px;
                width: 45%;
                border: none;
                font-variant-numeric: tabular-nums;
                white-space: nowrap;
                box-sizing: border-box;
                vertical-align: middle;
                line-height: 1.25;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .mvp-rate-result-wrap .mvp-rate-card-table tbody tr:not(:last-child) th.row-head,
            .mvp-rate-result-wrap .mvp-rate-card-table tbody tr:not(:last-child) td.row-val {
                border-bottom: 1px solid #dfd3bc;
            }

            .mvp-rate-card-table td.row-val.is-pastel-red {
                color: #e06c68;
                font-weight: 600;
            }

            .mvp-rate-card-table td.row-val.highlight-yellow {
                background-color: #fff8c6;
                font-weight: 600;
                cursor: text;
                outline: none;
                border-radius: 0;
            }

            .mvp-rate-card-table td.row-val.highlight-yellow:hover {
                background-color: #fff2a6;
            }

            .mvp-rate-card-table td.row-val.highlight-yellow:focus {
                background-color: #fff8c6;
                outline: none;
                text-overflow: clip;
            }

            .mvp-rate-arrow {
                color: #4f4638;
                font-size: 14px;
                font-weight: 700;
                letter-spacing: -2px;
                display: flex;
                align-items: flex-start;
                padding-top: 55px;
                flex-shrink: 0;
                user-select: none;
            }

            .mvp-rate-result-wrap {
                display: flex;
                flex-direction: column;
                justify-content: flex-start;
                gap: 0;
                flex: 1;
                min-width: 0;
                background-color: transparent;
                border: none;
                padding: 52px 0 0;
                box-sizing: border-box;
            }

            .mvp-calc-gauge-wrap {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: flex-end;
                width: 100%;
                height: 154px;
                overflow: hidden;
                flex-shrink: 0;
                background-color: transparent;
            }

            .mvp-calc-gauge-svg {
                width: 288px;
                height: 160px;
                overflow: visible;
                transform: translateY(8px);
            }

            .mvp-calc-gauge-pct {
                font-size: ${CALC_GAUGE_PCT_SIZE}px;
                font-weight: 700;
                fill: #5e5242;
            }

            .mvp-calc-mini-table {
                width: calc(100% - 9px);
                border-collapse: collapse;
                table-layout: fixed;
                font-size: 13.5px;
                color: #5e5242;
                margin-top: 10px;
                flex-shrink: 0;
                background-color: transparent;
            }

            .mvp-calc-mini-table th,
            .mvp-calc-mini-table td {
                padding: 4px 6px;
                text-align: center;
                vertical-align: middle;
                font-weight: 500;
                border: none;
                box-sizing: border-box;
                white-space: nowrap;
                background-color: transparent;
            }

            .mvp-calc-mini-table tr.mvp-calc-row-1 th,
            .mvp-calc-mini-table tr.mvp-calc-row-1 td {
                height: 32px;
                border-bottom: 1px solid #eadfc7;
                font-weight: 700;
            }

            .mvp-calc-mini-table tbody tr.mvp-calc-row-2 td {
                height: 48px;
                padding-top: 8px;
            }

            .mvp-calc-mini-table tbody tr.mvp-calc-row-3 td {
                height: 40px;
            }

            .mvp-calc-mini-table td:first-child {
                font-weight: 700;
            }

            .mvp-calc-diff-value {
                font-size: 18px;
                font-weight: 700;
            }

            .mvp-calc-diff-negative {
                color: #5b8ec9;
                font-weight: 700;
            }

            .mvp-calc-diff-positive {
                color: #e06c68;
                font-weight: 700;
            }

            .mvp-calc-diff-zero {
                color: #5e5242;
                font-weight: 700;
            }

            .mvp-calc-expand-panel {
                display: none;
                flex-direction: column;
                gap: 10px;
                margin-top: 10px;
                padding: 12px 4px 2px 0;
                max-height: 440px;
                overflow-y: auto;
                scrollbar-width: thin;
                scrollbar-color: #9c866a #f5efe2;
                border-top: none;
                cursor: default;
                user-select: auto;
                background-color: #ffffff;
            }

            .mvp-calc-expand-panel::-webkit-scrollbar {
                width: 7px;
            }

            .mvp-calc-expand-panel::-webkit-scrollbar-track {
                background: #f5efe2;
                border-radius: 999px;
            }

            .mvp-calc-expand-panel::-webkit-scrollbar-thumb {
                background: #9c866a;
                border-radius: 999px;
            }

            .mvp-calc-expand-panel::-webkit-scrollbar-thumb:hover {
                background: #826d52;
            }

            .mvp-calc-card-left.expanded .mvp-calc-expand-panel {
                display: flex;
            }

            .mvp-calc-panel-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                font-size: 13px;
                font-weight: 700;
                color: #5e5242;
                padding-right: 5px;
                background-color: transparent;
                flex-shrink: 0;
            }

            .mvp-calc-close-btn {
                border: none;
                background: transparent;
                background-color: transparent;
                color: #8c7c64;
                font-size: 12px;
                font-weight: 600;
                cursor: pointer;
                padding: 2px 4px;
                outline: none;
            }

            .mvp-calc-close-btn:hover,
            .mvp-calc-close-btn:active,
            .mvp-calc-close-btn:focus {
                color: #5e5242;
                background-color: transparent;
            }

            .mvp-calc-input-row {
                display: grid;
                grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.04fr) minmax(0, 1.04fr);
                gap: 6px;
                width: calc(100% - 5px);
                box-sizing: border-box;
                flex-shrink: 0;
            }

            .mvp-calc-field-input {
                width: 100%;
                min-width: 0;
                max-width: 100%;
                height: 34px;
                padding: 4px 6px;
                border: 1px solid #d8c8a8;
                border-radius: 7px;
                background-color: #ffffff;
                color: #5e5242;
                font-size: 12px;
                font-weight: 500;
                text-align: center;
                outline: none;
                box-sizing: border-box;
            }

            .mvp-calc-field-input:focus {
                border-color: #8c7c64;
                background-color: #fffdf7;
            }

            .mvp-calc-add-btn {
                width: calc(100% - 5px);
                height: 38px;
                min-height: 38px;
                flex-shrink: 0;
                border: none;
                border-radius: 7px;
                background-color: #8c7c64;
                color: #ffffff;
                font-size: 13px;
                font-weight: 700;
                cursor: pointer;
                transition: background-color 0.15s ease;
                outline: none;
            }

            .mvp-calc-add-btn:hover {
                background-color: #776852;
            }

            .mvp-calc-add-btn:active,
            .mvp-calc-add-btn:focus {
                background-color: #776852;
            }

            .mvp-calc-history-list {
                display: flex;
                flex-direction: column;
                gap: 6px;
                width: calc(100% - 5px);
                flex-shrink: 0;
            }

            .mvp-calc-history-item {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 4px;
                padding: 8px 8px;
                border: 1px solid #e6dec8;
                border-radius: 8px;
                background-color: #ffffff;
                font-size: 11.5px;
                color: #5e5242;
            }

            .mvp-calc-history-item:hover {
                border-color: #cbbda2;
                background-color: #fcfaf4;
            }

            .mvp-calc-history-item:active {
                background-color: #ffffff;
            }

            .mvp-calc-history-cell {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                padding: 2px 4px;
                border-radius: 4px;
                white-space: nowrap;
                cursor: pointer;
                min-width: 0;
                background-color: transparent;
            }

            .mvp-calc-history-cell:hover {
                background-color: #f3ead6;
            }

            .mvp-calc-history-cell:active {
                background-color: #f3ead6;
            }

            .mvp-calc-history-date {
                font-weight: 700;
            }

            .mvp-calc-history-del {
                border: none;
                background: transparent;
                background-color: transparent;
                color: #c96a66;
                font-size: 13px;
                font-weight: 700;
                line-height: 1;
                cursor: pointer;
                padding: 0 2px;
                flex-shrink: 0;
                outline: none;
            }

            .mvp-calc-history-del:hover,
            .mvp-calc-history-del:active,
            .mvp-calc-history-del:focus {
                color: #b53d38;
                background-color: transparent;
            }

            .mvp-calc-cell-input {
                width: 88px;
                min-width: 0;
                height: 24px;
                border: 1px solid #8c7c64;
                border-radius: 4px;
                background: #fffdf7;
                color: #5e5242;
                font-size: 11px;
                text-align: center;
                padding: 0 3px;
                outline: none;
                box-sizing: border-box;
            }

            .mvp-calc-cell-input.is-date {
                width: 82px;
            }

            .mvp-calc-field-input::-webkit-calendar-picker-indicator,
            .mvp-calc-cell-input::-webkit-calendar-picker-indicator {
                display: none;
                -webkit-appearance: none;
                appearance: none;
                opacity: 0;
                width: 0;
                padding: 0;
                margin: 0;
            }
        `;
        document.head.appendChild(style);
    }

    function buildSemiGaugeSvg(fillPercent = 0, labelText = '0%') {
        const clamped = Math.max(0, Math.min(100, Number(fillPercent) || 0));
        const rx = 122;
        const ry = 130;
        const strokeW = 28;
        const cx = 144;
        const cy = 144;
        const halfPerimeter = Math.PI * (
            3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry))
        ) / 2;
        const filledLen = (clamped / 100) * halfPerimeter;

        return `
            <svg class="mvp-calc-gauge-svg" viewBox="0 0 288 156" aria-label="판매 회수율 반원 차트">
                <path
                    d="M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy}"
                    fill="none"
                    stroke="#f3ead6"
                    stroke-width="${strokeW}"
                    stroke-linecap="butt"
                />
                <path
                    d="M ${cx - rx} ${cy} A ${rx} ${ry} 0 0 1 ${cx + rx} ${cy}"
                    fill="none"
                    stroke="#8c7c64"
                    stroke-width="${strokeW}"
                    stroke-dasharray="${filledLen} ${halfPerimeter}"
                    stroke-linecap="butt"
                />
                <path
                    d="M ${cx - 94} ${cy} A 94 100 0 0 1 ${cx + 94} ${cy}"
                    fill="none"
                    stroke="#eadfc7"
                    stroke-width="1.5"
                />
                <text x="${cx}" y="${cy - 24}" text-anchor="middle" class="mvp-calc-gauge-pct">${labelText}</text>
            </svg>
        `;
    }

    function polarToCartesian(cx, cy, r, angleInDegrees) {
        const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
        return {
            x: cx + r * Math.cos(angleInRadians),
            y: cy + r * Math.sin(angleInRadians)
        };
    }

    function describePieSlice(cx, cy, r, startAngle, endAngle) {
        const start = polarToCartesian(cx, cy, r, endAngle);
        const end = polarToCartesian(cx, cy, r, startAngle);
        const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
        return [
            'M', cx, cy,
            'L', start.x.toFixed(2), start.y.toFixed(2),
            'A', r, r, 0, largeArcFlag, 0, end.x.toFixed(2), end.y.toFixed(2),
            'Z'
        ].join(' ');
    }

    function buildBottomPieChartSvg(rightSharePercent = 0) {
        const rawPct = Math.max(0, Number(rightSharePercent) || 0);
        const clampedAnglePct = Math.min(100, rawPct);
        const r = Math.max(20, Number(CALC_BOTTOM_PIE_RADIUS) || 60);
        const size = Math.max(r * 2 + 12, Number(CALC_BOTTOM_PIE_SIZE) || 132);
        const cx = size / 2;
        const cy = size / 2;

        let activeSliceSvg = '';
        if (clampedAnglePct >= 100) {
            activeSliceSvg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#f7efe3" />`;
        } else if (clampedAnglePct > 0) {
            const sweepAngle = (clampedAnglePct / 100) * 360;
            const startAngle = 0;
            const endAngle = startAngle + sweepAngle;
            const slicePath = describePieSlice(cx, cy, r, startAngle, endAngle);
            if (slicePath) {
                activeSliceSvg = `<path d="${slicePath}" fill="#f7efe3" />`;
            }
        }

        const formattedPct = `${Number.isInteger(rawPct) ? rawPct : rawPct.toFixed(1)}%`;

        return `
            <svg class="mvp-calc-pie-svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="display:block;width:${size}px;height:${size}px;" aria-label="사용금액 대비 회수율 원형 차트">
                <circle cx="${cx}" cy="${cy}" r="${r}" fill="#dfd1bc" />
                ${activeSliceSvg}
                <text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central" class="mvp-calc-pie-pct-label">${formattedPct}</text>
            </svg>
        `;
    }

    function renderMarketCellHtml(server, field) {
        const rawVal = marketRateData[server][field];
        const displayText = field === 'cashRate'
            ? formatWonCell(rawVal)
            : formatPlainNumber(rawVal);

        return `<td class="num-val" contenteditable="true" spellcheck="false" data-server="${server}" data-field="${field}">${displayText}</td>`;
    }

    function bindMarketRateEvents() {
        const rightStack = document.getElementById('mvpCalcRightStack');
        if (!rightStack) return;

        rightStack.querySelectorAll('.mvp-rate-market-table td.num-val').forEach(tdEl => {
            const server = tdEl.dataset.server;
            const field = tdEl.dataset.field;

            bindReplaceOrClearCell(tdEl, {
                getInitialRaw: () => String(marketRateData[server][field] ?? '').replace(/(원|억)/g, '').trim(),
                onCommit: (rawText) => {
                    const entered = rawText.replace(/(원|억)/g, '').trim();
                    const formatted = formatPlainNumber(entered);
                    marketRateData[server][field] = formatted;
                    saveMarketRates();
                    updateCalculatedSlotsDom();
                    return formatted;
                },
                onClear: () => {
                    marketRateData[server][field] = '';
                    saveMarketRates();
                    updateCalculatedSlotsDom();
                },
                formatDisplay: (formatted) => (field === 'cashRate'
                    ? formatWonCell(formatted)
                    : formatted)
            });
        });
    }

    function bindCashMesoEvents() {
        const rightStack = document.getElementById('mvpCalcRightStack');
        if (!rightStack) return;

        rightStack.querySelectorAll('.mvp-rate-side-table.cash-table td.cash-meso-col[data-cash-meso-key]').forEach(tdEl => {
            const key = tdEl.dataset.cashMesoKey;

            bindReplaceOrClearCell(tdEl, {
                getInitialRaw: () => String(cashMesoData[key] ?? '').replace(/(원|억)/g, '').trim(),
                onCommit: (rawText) => {
                    const entered = rawText.replace(/(원|억)/g, '').trim();
                    const formatted = formatPlainNumber(entered);
                    cashMesoData[key] = formatted;
                    saveCashMeso();
                    updateCalculatedSlotsDom();
                    return formatted;
                },
                onClear: () => {
                    cashMesoData[key] = '';
                    saveCashMeso();
                    updateCalculatedSlotsDom();
                },
                formatDisplay: (formatted) => formatEokCell(formatted)
            });
        });
    }

    function bindHoldingMesoEvents() {
        const rightStack = document.getElementById('mvpCalcRightStack');
        if (!rightStack) return;

        rightStack.querySelectorAll('td.row-val.highlight-yellow[data-holding-server]').forEach(tdEl => {
            const server = tdEl.dataset.holdingServer;

            bindReplaceOrClearCell(tdEl, {
                getInitialRaw: () => String(holdingMesoData[server] ?? '').replace(/(원|억)/g, '').trim(),
                onCommit: (rawText) => {
                    const entered = rawText.replace(/(원|억)/g, '').trim();
                    const formatted = formatPlainNumber(entered);
                    holdingMesoData[server] = formatted;
                    saveHoldingMeso();
                    updateCalculatedSlotsDom();
                    return formatted;
                },
                onClear: () => {
                    holdingMesoData[server] = '';
                    saveHoldingMeso();
                    updateCalculatedSlotsDom();
                },
                formatDisplay: (formatted) => formatEokCell(formatted)
            });
        });
    }

    function bindFarmingMesoEvents() {
        const rightStack = document.getElementById('mvpCalcRightStack');
        if (!rightStack) return;

        rightStack.querySelectorAll('.mvp-rate-side-table.period-table td.side-label.editable-label[data-farming-label-key]').forEach(tdEl => {
            const key = tdEl.dataset.farmingLabelKey;

            bindReplaceOrClearCell(tdEl, {
                getInitialRaw: () => farmingLabelsData[key] ?? '',
                onCommit: (rawText) => {
                    const entered = rawText.trim();
                    farmingLabelsData[key] = entered;
                    saveFarmingLabels();
                    tdEl.title = entered;
                    return entered;
                },
                onClear: () => {
                    farmingLabelsData[key] = '';
                    saveFarmingLabels();
                    tdEl.title = '';
                },
                formatDisplay: (val) => val
            });
        });

        rightStack.querySelectorAll('td.farming-editable-val[data-farming-key]').forEach(tdEl => {
            const key = tdEl.dataset.farmingKey;

            bindReplaceOrClearCell(tdEl, {
                getInitialRaw: () => String(farmingMesoData[key] ?? '').replace(/(원|억)/g, '').trim(),
                onCommit: (rawText) => {
                    const entered = rawText.replace(/(원|억)/g, '').trim();
                    const formatted = formatPlainNumber(entered);
                    farmingMesoData[key] = formatted;
                    saveFarmingMeso();
                    return formatted;
                },
                onClear: () => {
                    farmingMesoData[key] = '';
                    saveFarmingMeso();
                },
                formatDisplay: (formatted) => formatEokCell(formatted)
            });
        });
    }

    function bindBeigeLeftTableEvents() {
        const leftBeigeCard = document.getElementById('mvpCalcBottomBeigeLeft');
        if (!leftBeigeCard) return;

        const tabState = getCurrentTabState();

        leftBeigeCard.querySelectorAll('td.editable-beige-cell[data-row-idx][data-col-field]').forEach(tdEl => {
            const rowIdx = Number(tdEl.dataset.rowIdx);
            const field = tdEl.dataset.colField;
            const rowItem = tabState.leftRows[rowIdx];
            if (!rowItem) return;

            if (field === 'category') {
                bindReplaceOrClearCell(tdEl, {
                    getInitialRaw: () => rowItem.category ?? '',
                    onCommit: (rawText) => {
                        const entered = rawText.trim();
                        rowItem.category = entered;
                        saveBeigeLeftTable();
                        tdEl.title = entered;
                        return entered;
                    },
                    onClear: () => {
                        rowItem.category = '';
                        saveBeigeLeftTable();
                        tdEl.title = '';
                    },
                    formatDisplay: (val) => val
                });
            } else if (field === 'charge') {
                bindReplaceOrClearCell(tdEl, {
                    getInitialRaw: () => String(rowItem.charge ?? '').replace(/(원|%)/g, '').trim(),
                    onInput: (rawText) => {
                        const entered = rawText.replace(/(원|%)/g, '').trim();
                        rowItem.charge = formatPlainNumber(entered);
                        updateBeigeLeftTableDom();
                    },
                    onCommit: (rawText) => {
                        const entered = rawText.replace(/(원|%)/g, '').trim();
                        const formatted = formatPlainNumber(entered);
                        rowItem.charge = formatted;
                        updateBeigeLeftTableDom();
                        saveBeigeLeftTable();
                        return formatted;
                    },
                    onClear: () => {
                        rowItem.charge = '';
                        updateBeigeLeftTableDom();
                        saveBeigeLeftTable();
                    },
                    formatDisplay: (formatted) => formatWonCell(formatted)
                });
            } else if (field === 'discount') {
                bindReplaceOrClearCell(tdEl, {
                    getInitialRaw: () => String(rowItem.discount ?? '').replace(/(원|%)/g, '').trim(),
                    onInput: (rawText) => {
                        const entered = rawText.replace(/(원|%)/g, '').trim();
                        rowItem.discount = formatPlainNumber(entered);
                        updateBeigeLeftTableDom();
                    },
                    onCommit: (rawText) => {
                        const entered = rawText.replace(/(원|%)/g, '').trim();
                        const formatted = formatPlainNumber(entered);
                        rowItem.discount = formatted;
                        updateBeigeLeftTableDom();
                        saveBeigeLeftTable();
                        return formatted;
                    },
                    onClear: () => {
                        rowItem.discount = '';
                        updateBeigeLeftTableDom();
                        saveBeigeLeftTable();
                    },
                    formatDisplay: (formatted) => formatPercentCell(formatted)
                });
            }
        });
    }

    function bindBeigeRightTableEvents() {
        const rightBeigeCard = document.getElementById('mvpCalcBottomBeigeRight');
        if (!rightBeigeCard) return;

        const tabState = getCurrentTabState();

        if (bottomActiveTab === 'mixed') {
            rightBeigeCard.querySelectorAll('tbody tr[data-mixed-row-idx]').forEach(trEl => {
                const mixedIdx = Number(trEl.dataset.mixedRowIdx);
                const hasRow = trEl.dataset.hasMixedRow === '1';
                if (!hasRow || Number.isNaN(mixedIdx)) return;

                trEl.oncontextmenu = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    hideCreditShopBuyPopup();
                    hideCreditShopPrevCarryPopup();
                    hideCreditShopHistoryPopup();
                    hideItemDropdownPopup(true);
                    showMixedContextPopup(e.clientX, e.clientY, {
                        type: 'delete',
                        mixedIdx
                    });
                };
            });
        } else {
            rightBeigeCard.querySelectorAll('tbody tr[data-server-right-row]').forEach(trEl => {
                const rowIdx = Number(trEl.dataset.serverRightRow);
                if (Number.isNaN(rowIdx)) return;

                trEl.oncontextmenu = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    hideCreditShopBuyPopup();
                    hideCreditShopPrevCarryPopup();
                    hideCreditShopHistoryPopup();
                    hideItemDropdownPopup(true);
                    showMixedContextPopup(e.clientX, e.clientY, {
                        type: 'add',
                        serverKey: bottomActiveTab,
                        rowIdx
                    });
                };
            });

            rightBeigeCard.querySelectorAll('td.editable-beige-right-cell[data-right-row][data-right-field]').forEach(tdEl => {
                const rowIdx = Number(tdEl.dataset.rightRow);
                const field = tdEl.dataset.rightField;
                const rowItem = tabState.rightRows[rowIdx];
                if (!rowItem) return;

                if (field === 'itemName') {
                    const supportsPopup = rowIdx < 7;

                    if (supportsPopup) {
                        tdEl.addEventListener('click', (e) => {
                            e.stopPropagation();
                            renderItemDropdownPopup(tdEl, false);
                        });
                    }

                    bindReplaceOrClearCell(tdEl, {
                        getInitialRaw: () => rowItem.itemName ?? '',
                        onFocus: () => {
                            if (supportsPopup) {
                                renderItemDropdownPopup(tdEl, false);
                            }
                        },
                        onInput: (rawText) => {
                            rowItem.itemName = String(rawText ?? '').trim();
                            tdEl.title = rowItem.itemName;
                            syncMixedTabDomRealtime();
                            if (supportsPopup) {
                                renderItemDropdownPopup(tdEl, true);
                            }
                        },
                        onCommit: (rawText) => {
                            const latestName = String(tdEl.textContent ?? '').trim();
                            const entered = latestName || rawText.trim();
                            rowItem.itemName = entered;
                            tdEl.title = entered;
                            if (supportsPopup && entered) {
                                applyCashPriceForRow(rowIdx, entered);
                            }
                            saveBeigeRightTable();
                            syncMixedTabDomRealtime();
                            return entered;
                        },
                        onClear: () => {
                            rowItem.itemName = '';
                            tdEl.title = '';
                            saveBeigeRightTable();
                            syncMixedTabDomRealtime();
                        },
                        formatDisplay: (val) => val
                    });
                } else if (field === 'usedCash') {
                    bindReplaceOrClearCell(tdEl, {
                        getInitialRaw: () => String(rowItem.usedCash ?? '').replace(/(원|C)/g, '').trim(),
                        onInput: (rawText) => {
                            const entered = rawText.replace(/(원|C)/g, '').trim();
                            rowItem.usedCash = formatPlainNumber(entered);
                            refreshRightUsedCashTotalDom();
                            syncMixedTabDomRealtime();
                        },
                        onCommit: (rawText) => {
                            const entered = rawText.replace(/(원|C)/g, '').trim();
                            const formatted = formatPlainNumber(entered);
                            rowItem.usedCash = formatted;
                            saveBeigeRightTable();
                            refreshRightUsedCashTotalDom();
                            syncMixedTabDomRealtime();
                            return formatted;
                        },
                        onClear: () => {
                            rowItem.usedCash = '';
                            saveBeigeRightTable();
                            refreshRightUsedCashTotalDom();
                            syncMixedTabDomRealtime();
                        },
                        formatDisplay: (formatted) => formatCashUnitCell(formatted, rowIdx)
                    });
                } else if (field === 'sellMeso') {
                    bindReplaceOrClearCell(tdEl, {
                        getInitialRaw: () => String(rowItem.sellMeso ?? '').replace(/억/g, '').trim(),
                        onInput: (rawText) => {
                            const entered = rawText.replace(/억/g, '').trim();
                            rowItem.sellMeso = formatPlainNumber(entered);
                            refreshRightRowTotalsDom();
                        },
                        onCommit: (rawText) => {
                            const entered = rawText.replace(/억/g, '').trim();
                            const formatted = formatPlainNumber(entered);
                            rowItem.sellMeso = formatted;
                            refreshRightRowTotalsDom();
                            saveBeigeRightTable();
                            return formatted;
                        },
                        onClear: () => {
                            rowItem.sellMeso = '';
                            refreshRightRowTotalsDom();
                            saveBeigeRightTable();
                        },
                        formatDisplay: (formatted) => formatEokCell(formatted)
                    });
                } else if (field === 'count') {
                    bindReplaceOrClearCell(tdEl, {
                        getInitialRaw: () => String(rowItem.count ?? '').replace(/개/g, '').trim(),
                        onInput: (rawText) => {
                            const entered = rawText.replace(/개/g, '').trim();
                            rowItem.count = formatPlainNumber(entered);
                            refreshRightRowTotalsDom();
                        },
                        onCommit: (rawText) => {
                            const entered = rawText.replace(/개/g, '').trim();
                            const formatted = formatPlainNumber(entered);
                            rowItem.count = formatted;
                            refreshRightRowTotalsDom();
                            saveBeigeRightTable();
                            return formatted;
                        },
                        onClear: () => {
                            rowItem.count = '';
                            refreshRightRowTotalsDom();
                            saveBeigeRightTable();
                        },
                        formatDisplay: (formatted) => formatCountCell(formatted)
                    });
                }
            });
        }

        const feeEl = rightBeigeCard.querySelector('[data-right-fee="true"]');
        if (feeEl) {
            bindReplaceOrClearCell(feeEl, {
                getInitialRaw: () => String(sharedFeeRate ?? '').replace(/%/g, '').trim(),
                onInput: (rawText) => {
                    const entered = rawText.replace(/%/g, '').trim();
                    sharedFeeRate = formatPlainNumber(entered);
                    refreshRightRowTotalsDom();
                },
                onCommit: (rawText) => {
                    const entered = rawText.replace(/%/g, '').trim();
                    const formatted = formatPlainNumber(entered);
                    sharedFeeRate = formatted;
                    saveSharedFeeRate();
                    refreshRightRowTotalsDom();
                    saveBeigeRightTable();
                    return formatted;
                },
                onClear: () => {
                    sharedFeeRate = '';
                    saveSharedFeeRate();
                    refreshRightRowTotalsDom();
                    saveBeigeRightTable();
                },
                formatDisplay: (formatted) => formatPercentCell(formatted)
            });
        }
    }

    function bindBottomTabEvents() {
        const bottomCard = document.getElementById('mvpCalcBottomCard');
        if (!bottomCard) return;

        bottomCard.querySelectorAll('.mvp-calc-bottom-tab-btn[data-bottom-tab]').forEach(btnEl => {
            btnEl.onclick = (e) => {
                e.stopPropagation();
                const nextTab = btnEl.dataset.bottomTab;
                if (!nextTab || nextTab === bottomActiveTab) return;
                hideMixedContextPopup();
                bottomActiveTab = nextTab;
                saveBottomActiveTab();
                renderBottomCardContent();
            };
        });

        const creditShopBtn = document.getElementById('mvpCreditShopBtn');
        if (creditShopBtn) {
            creditShopBtn.onclick = (e) => {
                e.stopPropagation();
                if (isCreditShopOpen) {
                    closeCreditShopPopup();
                    creditShopBtn.classList.remove('is-open');
                } else {
                    openCreditShopPopup();
                    creditShopBtn.classList.add('is-open');
                }
            };
        }

        const resetBtn = document.getElementById('mvpBottomResetBtn');
        if (resetBtn) {
            resetBtn.onclick = (e) => {
                e.stopPropagation();
                resetCurrentTabBeigeTables();
            };
        }
    }

    function renderRightCardsContent() {
        const rightStack = document.getElementById('mvpCalcRightStack');
        if (!rightStack) return;

        recalculateRightCardFormulas();

        rightStack.innerHTML = `
            <div class="mvp-calc-top-cards-row">
                <div class="mvp-calc-inner-card mvp-calc-sub-card-market">
                    <table class="mvp-rate-market-table">
                        <colgroup>
                            <col class="col-server">
                            <col class="col-meso">
                            <col class="col-cash">
                        </colgroup>
                        <thead>
                            <tr>
                                <th></th>
                                <th>메소마켓</th>
                                <th>현금시세</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td class="server-label">스카니아</td>
                                ${renderMarketCellHtml('scania', 'mesoMarket')}
                                ${renderMarketCellHtml('scania', 'cashRate')}
                            </tr>
                            <tr>
                                <td class="server-label">에오스</td>
                                ${renderMarketCellHtml('eos', 'mesoMarket')}
                                ${renderMarketCellHtml('eos', 'cashRate')}
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div class="mvp-calc-inner-card mvp-calc-sub-card-side">
                    <table class="mvp-rate-side-table cash-table">
                        <colgroup>
                            <col style="width: 30%;">
                            <col style="width: 29%;">
                            <col style="width: 6%;">
                            <col style="width: 33%;">
                        </colgroup>
                        <thead>
                            <tr>
                                <th>현금화</th>
                                <th>메소</th>
                                <th></th>
                                <th>현금</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td class="side-label">스카니아</td>
                                <td class="cash-meso-col" contenteditable="true" spellcheck="false" data-cash-meso-key="scania">${formatEokCell(cashMesoData.scania)}</td>
                                <td class="side-arrow cash-line-col">&gt;</td>
                                <td class="cash-line-col" data-calc-slot="cash-scania-cash">${formatWonCell(computedCardValues.cashConversion.scania.cash)}</td>
                            </tr>
                            <tr>
                                <td class="side-label">에오스</td>
                                <td class="cash-meso-col" contenteditable="true" spellcheck="false" data-cash-meso-key="eos">${formatEokCell(cashMesoData.eos)}</td>
                                <td class="side-arrow cash-line-col">&gt;</td>
                                <td class="cash-line-col" data-calc-slot="cash-eos-cash">${formatWonCell(computedCardValues.cashConversion.eos.cash)}</td>
                            </tr>
                            <tr>
                                <td class="side-label">합계</td>
                                <td data-calc-slot="cash-total-meso">${formatEokCell(computedCardValues.cashConversion.total.meso)}</td>
                                <td class="side-arrow">&gt;</td>
                                <td data-calc-slot="cash-total-cash">${formatWonCell(computedCardValues.cashConversion.total.cash)}</td>
                            </tr>
                        </tbody>
                    </table>

                    <table class="mvp-rate-side-table period-table">
                        <colgroup>
                            <col style="width: 52%;">
                            <col style="width: 48%;">
                        </colgroup>
                        <thead>
                            <tr>
                                <th colspan="2">파밍메소</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td class="side-label editable-label" contenteditable="true" spellcheck="false" data-farming-label-key="sinnagong" title="${farmingLabelsData.sinnagong}">${farmingLabelsData.sinnagong}</td>
                                <td class="farming-editable-val" contenteditable="true" spellcheck="false" data-farming-key="sinnagong">${formatEokCell(farmingMesoData.sinnagong)}</td>
                            </tr>
                            <tr>
                                <td class="side-label editable-label" contenteditable="true" spellcheck="false" data-farming-label-key="gaesseuregi" title="${farmingLabelsData.gaesseuregi}">${farmingLabelsData.gaesseuregi}</td>
                                <td class="farming-editable-val" contenteditable="true" spellcheck="false" data-farming-key="gaesseuregi">${formatEokCell(farmingMesoData.gaesseuregi)}</td>
                            </tr>
                            <tr>
                                <td class="side-label editable-label" contenteditable="true" spellcheck="false" data-farming-label-key="seogieotdeon" title="${farmingLabelsData.seogieotdeon}">${farmingLabelsData.seogieotdeon}</td>
                                <td class="farming-editable-val" contenteditable="true" spellcheck="false" data-farming-key="seogieotdeon">${formatEokCell(farmingMesoData.seogieotdeon)}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="mvp-calc-inner-card mvp-calc-sub-card-bottom">
                <div class="mvp-rate-bottom-row">
                    <div class="mvp-rate-group">
                        <div class="mvp-rate-group-title">스카니아 기준</div>
                        <table class="mvp-rate-card-table">
                            <tbody>
                                <tr>
                                    <th class="row-head">보유메소(억)</th>
                                    <td class="row-val highlight-yellow" contenteditable="true" spellcheck="false" data-holding-server="scania">${formatEokCell(holdingMesoData.scania)}</td>
                                </tr>
                                <tr>
                                    <th class="row-head">메포</th>
                                    <td class="row-val" data-calc-slot="scania-mepo">${formatMesoPointCell(computedCardValues.scania.mepo)}</td>
                                </tr>
                                <tr>
                                    <th class="row-head">현금</th>
                                    <td class="row-val" data-calc-slot="scania-cash">${formatWonCell(computedCardValues.scania.cash)}</td>
                                </tr>
                                <tr>
                                    <th class="row-head">물통경유 에 &gt; 스</th>
                                    <td class="row-val" data-calc-slot="scania-transfer">${formatEokCell(computedCardValues.scania.transfer)}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div class="mvp-rate-group">
                        <div class="mvp-rate-group-title">에오스 기준</div>
                        <table class="mvp-rate-card-table">
                            <tbody>
                                <tr>
                                    <th class="row-head">보유메소(억)</th>
                                    <td class="row-val highlight-yellow" contenteditable="true" spellcheck="false" data-holding-server="eos">${formatEokCell(holdingMesoData.eos)}</td>
                                </tr>
                                <tr>
                                    <th class="row-head">메포</th>
                                    <td class="row-val" data-calc-slot="eos-mepo">${formatMesoPointCell(computedCardValues.eos.mepo)}</td>
                                </tr>
                                <tr>
                                    <th class="row-head">현금</th>
                                    <td class="row-val is-pastel-red" data-calc-slot="eos-cash">${formatWonCell(computedCardValues.eos.cash)}</td>
                                </tr>
                                <tr>
                                    <th class="row-head">물통경유 스 &gt; 에</th>
                                    <td class="row-val" data-calc-slot="eos-transfer">${formatEokCell(computedCardValues.eos.transfer)}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div class="mvp-rate-arrow" aria-hidden="true">&gt;&gt;&gt;</div>

                    <div class="mvp-rate-result-wrap">
                        <table class="mvp-rate-card-table">
                            <tbody>
                                <tr>
                                    <th class="row-head">스카교환</th>
                                    <td class="row-val" data-calc-slot="scania-exchange">${formatEokCell(computedCardValues.result.scaniaExchange)}</td>
                                </tr>
                                <tr>
                                    <th class="row-head">경매장교환</th>
                                    <td class="row-val" data-calc-slot="auction-exchange">${formatEokCell(computedCardValues.result.auctionExchange)}</td>
                                </tr>
                                <tr>
                                    <th class="row-head">현금화</th>
                                    <td class="row-val is-pastel-red" data-calc-slot="cash-out">${formatWonCell(computedCardValues.result.cashOut)}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        bindMarketRateEvents();
        bindCashMesoEvents();
        bindHoldingMesoEvents();
        bindFarmingMesoEvents();
    }

    function renderBeigeLeftTableHtml(tabState = getCurrentTabState()) {
        recalculateBeigeLeftTable(tabState);

        const dataRowsHtml = tabState.leftRows.map((row, idx) => {
            const isLastBody = idx === tabState.leftRows.length - 1;
            return `
                <tr class="${isLastBody ? 'is-body-last' : ''}">
                    <td class="col-1-center editable-beige-cell" contenteditable="true" spellcheck="false" data-row-idx="${idx}" data-col-field="category" title="${escapeCalcHtml(row.category)}">${escapeCalcHtml(row.category)}</td>
                    <td class="col-num-right editable-beige-cell" contenteditable="true" spellcheck="false" data-row-idx="${idx}" data-col-field="charge">${formatWonCell(row.charge)}</td>
                    <td class="col-num-right editable-beige-cell" contenteditable="true" spellcheck="false" data-row-idx="${idx}" data-col-field="discount">${formatPercentCell(row.discount)}</td>
                    <td class="col-num-right" data-row-idx="${idx}" data-col-field="used">${formatWonCell(row.used)}</td>
                </tr>
            `;
        }).join('');

        return `
            <table class="mvp-beige-left-table" aria-label="충전 할인 내역표">
                <colgroup>
                    <col style="width: 22%;">
                    <col style="width: 27%;">
                    <col style="width: 24%;">
                    <col style="width: 27%;">
                </colgroup>
                <thead>
                    <tr>
                        <th>구분</th>
                        <th>충전금액</th>
                        <th>할인율</th>
                        <th>사용금액</th>
                    </tr>
                </thead>
                <tbody>
                    ${dataRowsHtml}
                    <tr class="is-total-row">
                        <td class="col-1-center">합계</td>
                        <td class="col-num-right" data-beige-left-total="charge">${formatWonCell(tabState.leftTotals.totalCharge)}</td>
                        <td class="col-num-right" data-beige-left-total="discount">${formatWonCell(tabState.leftTotals.totalDiscountDiff)}</td>
                        <td class="col-num-right" data-beige-left-total="used">${formatWonCell(tabState.leftTotals.totalUsed)}</td>
                    </tr>
                </tbody>
            </table>
        `;
    }

    function renderBeigeRightTableHtml(tabState = getCurrentTabState()) {
        const isMixedMode = bottomActiveTab === 'mixed';
        recalculateBeigeRightRows(tabState);
        recalculateMixedSelectedRows();

        const rowsToRender = isMixedMode
            ? Array.from({ length: 7 }, (_, idx) => mixedSelectedRows[idx] || null)
            : tabState.rightRows.slice(0, 7);

        const dataRowsHtml = rowsToRender.map((row, idx) => {
            const isLastBody = idx === rowsToRender.length - 1;
            const itemName = row?.itemName ?? '';
            const usedCash = row?.usedCash ?? '';
            const sellMeso = row?.sellMeso ?? '';
            const count = row?.count ?? '';
            const total = row?.total ?? '';

            if (isMixedMode) {
                return `
                    <tr class="${isLastBody ? 'is-body-last' : ''}" data-mixed-row-idx="${idx}" data-has-mixed-row="${row ? '1' : '0'}">
                        <td class="col-right-text" title="${escapeCalcHtml(itemName)}">${escapeCalcHtml(itemName)}</td>
                        <td class="col-right-num">${escapeCalcHtml(formatCashUnitCell(usedCash, idx))}</td>
                        <td class="col-right-num">${escapeCalcHtml(formatEokCell(sellMeso))}</td>
                        <td class="col-right-num">${escapeCalcHtml(formatCountCell(count))}</td>
                        <td class="col-right-num" data-mixed-total-row="${idx}">${escapeCalcHtml(formatEokCell(total))}</td>
                    </tr>
                `;
            }

            return `
                <tr class="${isLastBody ? 'is-body-last' : ''}" data-server-right-row="${idx}">
                    <td class="col-right-text editable-beige-right-cell" contenteditable="true" spellcheck="false" data-right-row="${idx}" data-right-field="itemName" title="${escapeCalcHtml(itemName)}">${escapeCalcHtml(itemName)}</td>
                    <td class="col-right-num editable-beige-right-cell" contenteditable="true" spellcheck="false" data-right-row="${idx}" data-right-field="usedCash">${escapeCalcHtml(formatCashUnitCell(usedCash, idx))}</td>
                    <td class="col-right-num editable-beige-right-cell" contenteditable="true" spellcheck="false" data-right-row="${idx}" data-right-field="sellMeso">${escapeCalcHtml(formatEokCell(sellMeso))}</td>
                    <td class="col-right-num editable-beige-right-cell" contenteditable="true" spellcheck="false" data-right-row="${idx}" data-right-field="count">${escapeCalcHtml(formatCountCell(count))}</td>
                    <td class="col-right-num" data-right-row="${idx}" data-right-field="total">${escapeCalcHtml(formatEokCell(total))}</td>
                </tr>
            `;
        }).join('');

        const mixedTotals = getMixedServerTotalsNumber();
        const bottomRowHtml = isMixedMode
            ? `
                <tr class="is-right-total-row">
                    <td></td>
                    <td class="col-right-summary-label">스카니아</td>
                    <td class="col-right-num" data-mixed-total="scania">${escapeCalcHtml(mixedTotals.scaniaNum !== null ? formatEokCell(mixedTotals.scaniaNum) : '')}</td>
                    <td class="col-right-summary-label">에오스</td>
                    <td class="col-right-num" data-mixed-total="eos">${escapeCalcHtml(mixedTotals.eosNum !== null ? formatEokCell(mixedTotals.eosNum) : '')}</td>
                </tr>
            `
            : `
                <tr class="is-right-total-row">
                    <td class="col-right-summary-label">합계</td>
                    <td></td>
                    <td></td>
                    <td></td>
                    <td class="col-right-num" data-right-bottom-total="true">${escapeCalcHtml(getBeigeRightBottomColumnTotal(tabState))}</td>
                </tr>
            `;

        return `
            <div class="mvp-right-top-floating-row" aria-label="크레딧합계 및 경매장수수료">
                <div class="mvp-right-fee-floating-ui">
                    <span class="mvp-right-fee-floating-label">크레딧합계</span>
                    <span class="mvp-right-credit-sum-val" data-right-credit-sum-won="true">${escapeCalcHtml(getCreditShopUsedWonTotal())}</span>
                </div>
                <div class="mvp-right-fee-floating-ui">
                    <span class="mvp-right-fee-floating-label">경매장수수료</span>
                    <span class="mvp-right-fee-floating-val" contenteditable="true" spellcheck="false" data-right-fee="true">${formatPercentCell(sharedFeeRate)}</span>
                </div>
            </div>

            <table class="mvp-beige-right-table" aria-label="아이템 판매 내역표">
                <colgroup>
                    <col style="width: 24%;">
                    <col style="width: 20%;">
                    <col style="width: 20%;">
                    <col style="width: 16%;">
                    <col style="width: 20%;">
                </colgroup>
                <thead>
                    <tr>
                        <th>아이템이름</th>
                        <th>사용캐쉬</th>
                        <th>판매메소</th>
                        <th>개수</th>
                        <th>합계</th>
                    </tr>
                </thead>
                <tbody>
                    ${dataRowsHtml}
                    ${bottomRowHtml}
                </tbody>
            </table>
        `;
    }

    function renderBottomCardContent() {
        const bottomCard = document.getElementById('mvpCalcBottomCard');
        if (!bottomCard) return;

        const tabState = getCurrentTabState();
        recalculateBeigeLeftTable(tabState);
        recalculateBeigeRightRows(tabState);
        recalculateMixedSelectedRows();
        syncBottomPieTableFormulas(tabState);

        const tabs = [
            { key: 'scania', label: '스카니아' },
            { key: 'eos', label: '에오스' },
            { key: 'mixed', label: '혼합' }
        ];

        const tabButtonsHtml = tabs.map(tab => `
            <button
                type="button"
                class="mvp-calc-bottom-tab-btn${bottomActiveTab === tab.key ? ' is-active' : ''}"
                data-bottom-tab="${tab.key}"
                aria-pressed="${bottomActiveTab === tab.key}"
            >${tab.label}</button>
        `).join('');

        bottomCard.innerHTML = `
            <div class="mvp-calc-bottom-tab-bar" role="tablist" aria-label="2단 계산기 모드 선택">
                <div class="mvp-calc-bottom-tab-left">
                    ${tabButtonsHtml}
                </div>
                <div class="mvp-calc-bottom-tab-right">
                    <button
                        type="button"
                        class="mvp-calc-bottom-action-btn${isCreditShopOpen ? ' is-open' : ''}"
                        id="mvpCreditShopBtn"
                    >크레딧상점</button>
                    <button
                        type="button"
                        class="mvp-calc-bottom-action-btn"
                        id="mvpBottomResetBtn"
                    >초기화</button>
                </div>
            </div>

            <div class="mvp-calc-bottom-top-row" id="mvpCalcBottomContent" data-active-mode="${bottomActiveTab}">
                <div class="mvp-calc-bottom-zone">
                    <div class="mvp-calc-pie-wrap" data-bottom-slot="pie-chart">
                        ${buildBottomPieChartSvg(tabState.pieCardData.rightSharePercent)}
                    </div>
                    <table class="mvp-calc-bottom-table" aria-label="충전금액표">
                        <colgroup>
                            <col class="col-charge-label">
                            <col class="col-charge-val">
                        </colgroup>
                        <tbody>
                            <tr>
                                <th class="mvp-calc-bottom-th">충전금액</th>
                                <td class="mvp-calc-bottom-td" data-bottom-slot="charge-amount">${formatBottomTableCell(tabState.pieCardData.chargeAmount, 'won')}</td>
                            </tr>
                            <tr>
                                <th class="mvp-calc-bottom-th">사용금액</th>
                                <td class="mvp-calc-bottom-td" data-bottom-slot="used-amount">${formatBottomTableCell(tabState.pieCardData.usedAmount, 'won')}</td>
                            </tr>
                            <tr>
                                <th class="mvp-calc-bottom-th">회수금액</th>
                                <td class="mvp-calc-bottom-td" data-bottom-slot="recovered-meso">${formatBottomTableCell(tabState.pieCardData.recoveredMeso, 'won')}</td>
                            </tr>
                            <tr>
                                <th class="mvp-calc-bottom-th"></th>
                                <td class="mvp-calc-bottom-sub-td" data-bottom-slot="recovered-sub-val">${bottomActiveTab === 'mixed' ? '' : formatBottomTableCell(tabState.pieCardData.recoveredSubValue, 'eok')}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div class="mvp-calc-bottom-beige-pair">
                    <div class="mvp-calc-bottom-beige-card mvp-calc-bottom-beige-left" id="mvpCalcBottomBeigeLeft">${renderBeigeLeftTableHtml(tabState)}</div>
                    <div class="mvp-calc-bottom-beige-card mvp-calc-bottom-beige-right" id="mvpCalcBottomBeigeRight">${renderBeigeRightTableHtml(tabState)}</div>
                </div>
            </div>
        `;

        bindBottomTabEvents();
        bindBeigeLeftTableEvents();
        bindBeigeRightTableEvents();
    }

    function bindDatePickerTrigger(dateInp, fallbackDate = '', autoOpenOnClick = true) {
        if (!dateInp) return;
        dateInp.type = 'text';
        if (!dateInp.value && fallbackDate) {
            dateInp.value = fallbackDate;
        }

        const openPicker = (e) => {
            if (e && e.button !== 0) return;
            if (e) e.stopPropagation();
            dateInp.focus();
            MapleDatePopup.open({
                anchor: dateInp,
                value: dateInp.value,
                onSelect: iso => {
                    dateInp.value = iso;
                    dateInp.dispatchEvent(new Event('change', { bubbles: true }));
                }
            });
        };

        if (autoOpenOnClick) {
            dateInp.addEventListener('click', openPicker);
        }

        dateInp.addEventListener('change', () => {
            if (!dateInp.value && fallbackDate) {
                dateInp.value = fallbackDate;
            }
            dateInp.type = 'text';
        });

        dateInp.addEventListener('blur', () => {
            if (!dateInp.value && fallbackDate) {
                dateInp.value = fallbackDate;
            }
            dateInp.type = 'text';
        });

        return openPicker;
    }

    function attachLiveWonInput(inputEl, initialAmount = 0) {
        if (!inputEl) return;
        let armed = false;
        let typed = false;
        let prevFormatted = initialAmount > 0 ? formatWon(initialAmount) : '';

        if (prevFormatted && !inputEl.value) {
            inputEl.value = prevFormatted;
        }

        const placeCaretBeforeWon = () => {
            if (inputEl.type !== 'text') return;
            const val = inputEl.value;
            if (val.endsWith('원')) {
                const pos = val.length - 1;
                try {
                    inputEl.setSelectionRange(pos, pos);
                } catch (_) {}
            }
        };

        inputEl.addEventListener('focus', () => {
            prevFormatted = inputEl.value;
            armed = inputEl.value.trim() !== '';
            typed = false;
            placeCaretBeforeWon();
        });

        inputEl.addEventListener('click', () => {
            placeCaretBeforeWon();
        });

        inputEl.addEventListener('keydown', (e) => {
            if (
                armed &&
                !e.ctrlKey &&
                !e.metaKey &&
                !e.altKey &&
                !e.isComposing &&
                e.key.length === 1
            ) {
                armed = false;
                typed = true;
                if (/[0-9]/.test(e.key)) {
                    e.preventDefault();
                    inputEl.value = formatLiveWonInput(e.key);
                    placeCaretBeforeWon();
                } else {
                    inputEl.value = '';
                }
            }
        });

        inputEl.addEventListener('input', () => {
            if (armed) {
                const rawPrevDigits = prevFormatted.replace(/[^0-9]/g, '');
                const rawCurrDigits = inputEl.value.replace(/[^0-9]/g, '');
                let nextDigits = rawCurrDigits;
                if (rawPrevDigits && rawCurrDigits.startsWith(rawPrevDigits) && rawCurrDigits.length > rawPrevDigits.length) {
                    nextDigits = rawCurrDigits.slice(rawPrevDigits.length);
                }
                armed = false;
                typed = true;
                inputEl.value = formatLiveWonInput(nextDigits);
                placeCaretBeforeWon();
                return;
            }

            typed = true;
            const formatted = formatLiveWonInput(inputEl.value);
            if (inputEl.value !== formatted) {
                inputEl.value = formatted;
            }
            placeCaretBeforeWon();
        });

        inputEl.addEventListener('blur', () => {
            if (!typed && prevFormatted !== '' && inputEl.value.trim() === '') {
                inputEl.value = prevFormatted;
            } else if (inputEl.value.trim() !== '') {
                inputEl.value = formatLiveWonInput(inputEl.value);
            }
            armed = false;
            typed = false;
        });
    }

    function addEntryFromForm() {
        const dateInput = document.getElementById('mvpCalcDateInput');
        const chargeInput = document.getElementById('mvpCalcChargeInput');
        const sellInput = document.getElementById('mvpCalcSellInput');
        if (!dateInput || !chargeInput || !sellInput) return;

        const dateVal = dateInput.value || getTodayIsoDate();
        const chargeVal = parseAmount(chargeInput.value);
        const sellVal = parseAmount(sellInput.value);

        if (!dateVal) return;

        calcState.entries.push({
            id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            date: dateVal,
            charge: chargeVal,
            sell: sellVal
        });
        calcState.entries = sortEntriesLatestFirst(calcState.entries);
        saveCalcEntries();

        chargeInput.value = '';
        sellInput.value = '';
        renderLeftCardContent();
    }

    function deleteEntry(entryId) {
        calcState.entries = calcState.entries.filter(item => item.id !== entryId);
        if (calcState.editingCell && calcState.editingCell.id === entryId) {
            calcState.editingCell = null;
        }
        saveCalcEntries();
        renderLeftCardContent();
    }

    function renderSingleCellHtml(item, field) {
        const isEditing =
            calcState.editingCell &&
            calcState.editingCell.id === item.id &&
            calcState.editingCell.field === field;

        if (isEditing) {
            if (field === 'date') {
                return `<input type="text" class="mvp-calc-cell-input is-date" data-field="date" value="${item.date}">`;
            }
            if (field === 'charge') {
                return `<input type="text" class="mvp-calc-cell-input" data-field="charge" value="${formatWon(item.charge)}">`;
            }
            return `<input type="text" class="mvp-calc-cell-input" data-field="sell" value="${formatWon(item.sell)}">`;
        }

        if (field === 'date') {
            return `<span class="mvp-calc-history-cell mvp-calc-history-date" data-field="date" title="더블클릭하여 날짜 수정">${item.date}</span>`;
        }
        if (field === 'charge') {
            return `<span class="mvp-calc-history-cell" data-field="charge" title="더블클릭하여 충전금액 수정">충전 ${formatWon(item.charge)}</span>`;
        }
        return `<span class="mvp-calc-history-cell" data-field="sell" title="더블클릭하여 판매금액 수정">판매 ${formatWon(item.sell)}</span>`;
    }

    function renderHistoryListHtml() {
        if (!calcState.entries.length) return '';

        return calcState.entries.map(item => `
            <div class="mvp-calc-history-item" data-entry-id="${item.id}">
                ${renderSingleCellHtml(item, 'date')}
                ${renderSingleCellHtml(item, 'charge')}
                ${renderSingleCellHtml(item, 'sell')}
                <button type="button" class="mvp-calc-history-del" title="삭제">✕</button>
            </div>
        `).join('');
    }

    function syncLeftExpandState() {
        const leftCard = document.getElementById('mvpCalcLeftCard');
        if (!leftCard) return;
        leftCard.classList.toggle('expanded', calcState.isExpanded);
    }

    function renderLeftCardContent() {
        const leftCard = document.getElementById('mvpCalcLeftCard');
        if (!leftCard) return;

        const { chargeSum, sellSum, diff } = getSummaryTotals();
        const hasEntries = calcState.entries.length > 0;
        const recoveryRate = getRecoveryRate();
        const gaugeLabel = formatGaugeRateLabel(recoveryRate);
        const gaugeFillPercent = getGaugeFillPercent();
        const diffColorClass = getDiffColorClass(diff);

        leftCard.classList.toggle('expanded', calcState.isExpanded);

        leftCard.innerHTML = `
            <div class="mvp-calc-gauge-wrap" id="mvpCalcGaugeWrap">
                ${buildSemiGaugeSvg(gaugeFillPercent, gaugeLabel)}
            </div>
            <table class="mvp-calc-mini-table" id="mvpCalcSummaryTable">
                <colgroup>
                    <col style="width: 30%;">
                    <col style="width: 35%;">
                    <col style="width: 35%;">
                </colgroup>
                <tbody>
                    <tr class="mvp-calc-row-1">
                        <th></th>
                        <th>충전</th>
                        <th>판매</th>
                    </tr>
                    <tr class="mvp-calc-row-2">
                        <td>합계</td>
                        <td>${hasEntries ? formatWon(chargeSum) : ''}</td>
                        <td>${hasEntries ? formatWon(sellSum) : ''}</td>
                    </tr>
                    <tr class="mvp-calc-row-3">
                        <td>차액</td>
                        <td colspan="2">
                            ${hasEntries ? `<span class="mvp-calc-diff-value ${diffColorClass}">${formatSignedDiffWon(diff)}</span>` : ''}
                        </td>
                    </tr>
                </tbody>
            </table>

            <div class="mvp-calc-expand-panel" id="mvpCalcExpandPanel">
                <div class="mvp-calc-panel-header">
                    <span>데이터 입력 및 내역</span>
                    <button type="button" class="mvp-calc-close-btn" id="mvpCalcCloseBtn">✕ 닫기</button>
                </div>

                <div class="mvp-calc-input-row">
                    <input type="text" class="mvp-calc-field-input" id="mvpCalcDateInput" value="${getTodayIsoDate()}">
                    <input type="text" class="mvp-calc-field-input" id="mvpCalcChargeInput" placeholder="충전금액">
                    <input type="text" class="mvp-calc-field-input" id="mvpCalcSellInput" placeholder="판매금액">
                </div>

                <button type="button" class="mvp-calc-add-btn" id="mvpCalcAddBtn">추가하기</button>

                <div class="mvp-calc-history-list" id="mvpCalcHistoryList">
                    ${renderHistoryListHtml()}
                </div>
            </div>
        `;

        bindLeftCardEvents();
    }

    function bindOutsideClickClose() {
        if (outsideClickBound) return;
        outsideClickBound = true;

        document.addEventListener('click', (e) => {
            if (mixedContextPopupEl && mixedContextPopupEl.contains(e.target)) return;
            hideMixedContextPopup();

            if (itemPopupEl && itemPopupEl.contains(e.target)) return;
            if (activeItemPopupCell && activeItemPopupCell.contains(e.target)) return;
            hideItemDropdownPopup(true);

            if (creditShopBuyPopupEl && creditShopBuyPopupEl.contains(e.target)) return;
            hideCreditShopBuyPopup();

            if (creditShopPrevCarryPopupEl && creditShopPrevCarryPopupEl.contains(e.target)) return;
            hideCreditShopPrevCarryPopup();

            if (creditShopHistoryPopupEl && creditShopHistoryPopupEl.contains(e.target)) return;
            hideCreditShopHistoryPopup();

            const creditShopBtn = document.getElementById('mvpCreditShopBtn');
            const clickedCreditShop =
                (creditShopPopupEl && creditShopPopupEl.contains(e.target)) ||
                (creditShopBtn && creditShopBtn.contains(e.target));

            if (!clickedCreditShop && isCreditShopOpen) {
                closeCreditShopPopup();
                if (creditShopBtn) {
                    creditShopBtn.classList.remove('is-open');
                }
            }

            const leftCard = document.getElementById('mvpCalcLeftCard');
            if (!leftCard) return;
            if (leftCard.contains(e.target)) return;

            if (calcState.isExpanded || calcState.editingCell !== null) {
                const hadEditing = calcState.editingCell !== null;
                calcState.isExpanded = false;
                calcState.editingCell = null;
                saveCalcEntries();
                if (!hadEditing) {
                    syncLeftExpandState();
                } else {
                    renderLeftCardContent();
                }
            }
        });
    }

    function bindLeftCardEvents() {
        const leftCard = document.getElementById('mvpCalcLeftCard');
        const closeBtn = document.getElementById('mvpCalcCloseBtn');
        const addBtn = document.getElementById('mvpCalcAddBtn');
        const dateInput = document.getElementById('mvpCalcDateInput');
        const chargeInput = document.getElementById('mvpCalcChargeInput');
        const sellInput = document.getElementById('mvpCalcSellInput');
        const expandPanel = document.getElementById('mvpCalcExpandPanel');
        const historyList = document.getElementById('mvpCalcHistoryList');

        if (leftCard) {
            leftCard.onmousedown = (e) => {
                if (
                    e.detail >= 2 &&
                    !e.target.closest('.mvp-calc-expand-panel') &&
                    !e.target.closest('.mvp-calc-cell-input')
                ) {
                    e.preventDefault();
                }
            };

            leftCard.ondblclick = (e) => {
                if (!leftCard.contains(e.target)) return;
                if (e.target.closest('.mvp-calc-expand-panel')) return;
                if (e.target.closest('.mvp-calc-cell-input')) return;
                e.preventDefault();
                e.stopPropagation();

                if (window.getSelection) {
                    const sel = window.getSelection();
                    if (sel && sel.removeAllRanges) sel.removeAllRanges();
                }

                calcState.isExpanded = !calcState.isExpanded;
                if (!calcState.isExpanded) {
                    calcState.editingCell = null;
                }

                saveCalcEntries();

                if (!calcState.editingCell) {
                    syncLeftExpandState();
                    return;
                }

                renderLeftCardContent();
            };
        }

        if (expandPanel) {
            expandPanel.ondblclick = (e) => e.stopPropagation();
        }

        if (closeBtn) {
            closeBtn.onclick = (e) => {
                e.stopPropagation();
                calcState.isExpanded = false;
                calcState.editingCell = null;
                saveCalcEntries();
                syncLeftExpandState();
            };
        }

        if (addBtn) {
            addBtn.onclick = (e) => {
                e.stopPropagation();
                addEntryFromForm();
            };
        }

        bindDatePickerTrigger(dateInput, getTodayIsoDate(), true);
        attachLiveWonInput(chargeInput, 0);
        attachLiveWonInput(sellInput, 0);

        [dateInput, chargeInput, sellInput].forEach(inp => {
            if (!inp) return;
            inp.onkeydown = (e) => {
                if (e.key === 'Enter' && !e.isComposing) {
                    e.preventDefault();
                    e.stopPropagation();
                    addEntryFromForm();
                }
            };
        });

        if (historyList) {
            historyList.querySelectorAll('.mvp-calc-history-item').forEach(rowEl => {
                const entryId = rowEl.dataset.entryId;

                const delBtn = rowEl.querySelector('.mvp-calc-history-del');
                if (delBtn) {
                    delBtn.onclick = (e) => {
                        e.stopPropagation();
                        deleteEntry(entryId);
                    };
                }

                rowEl.querySelectorAll('.mvp-calc-history-cell').forEach(cellEl => {
                    const field = cellEl.dataset.field;
                    cellEl.addEventListener('dblclick', (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        calcState.editingCell = { id: entryId, field };
                        renderLeftCardContent();
                    });
                });

                const activeEditInput = rowEl.querySelector('.mvp-calc-cell-input');
                if (activeEditInput && calcState.editingCell && calcState.editingCell.id === entryId) {
                    const field = activeEditInput.dataset.field;
                    const existingEntry = calcState.entries.find(x => x.id === entryId);

                    const commitCellEdit = () => {
                        const target = calcState.entries.find(x => x.id === entryId);
                        if (target) {
                            if (field === 'date') {
                                target.date = activeEditInput.value || target.date;
                            } else if (field === 'charge') {
                                target.charge = parseAmount(activeEditInput.value);
                            } else if (field === 'sell') {
                                target.sell = parseAmount(activeEditInput.value);
                            }
                            calcState.entries = sortEntriesLatestFirst(calcState.entries);
                        }
                        calcState.editingCell = null;
                        saveCalcEntries();
                        renderLeftCardContent();
                    };

                    if (field === 'date') {
                        const openPicker = bindDatePickerTrigger(
                            activeEditInput,
                            existingEntry ? existingEntry.date : getTodayIsoDate(),
                            true
                        );
                        activeEditInput.addEventListener('change', commitCellEdit);
                        openPicker();
                    } else {
                        const currentVal = existingEntry ? existingEntry[field] : 0;
                        attachLiveWonInput(activeEditInput, currentVal);
                        activeEditInput.focus();
                    }

                    activeEditInput.onkeydown = (e) => {
                        if (e.key === 'Enter' && !e.isComposing) {
                            e.preventDefault();
                            e.stopPropagation();
                            commitCellEdit();
                        } else if (e.key === 'Escape') {
                            e.stopPropagation();
                            calcState.editingCell = null;
                            renderLeftCardContent();
                        }
                    };
                }
            });
        }
    }

    function renderMvpCalcPane() {
        const calcPane = document.getElementById('mvpCalcPane');
        if (!calcPane) return;

        injectMvpCalcLayoutStyles();
        ensureItemDropdownPopup();
        ensureCreditShopPopup();
        ensureCreditShopBuyPopup();
        ensureCreditShopPrevCarryPopup();
        ensureCreditShopHistoryPopup();
        ensureMixedContextPopup();
        loadBottomActiveTab();
        loadSharedFeeRate();
        loadMixedSelectedRows();
        loadCreditShopData();
        loadCalcEntries();
        loadMarketRates();
        loadCashMeso();
        loadHoldingMeso();
        loadFarmingLabels();
        loadFarmingMeso();
        loadAllTabStates();
        bindOutsideClickClose();
        bindMvpMainCashItemSync();

        calcPane.innerHTML = `
    <div class="mvp-calc-row">
        <section class="mvp-calc-card mvp-calc-card-left" id="mvpCalcLeftCard"></section>
        <section class="mvp-calc-right-stack" id="mvpCalcRightStack"></section>
    </div>
    <section class="mvp-calc-card mvp-calc-card-bottom" id="mvpCalcBottomCard"></section>
    <section class="mvp-calc-card mvp-calc-card-third" id="mvpCalcThirdCard"></section>
`;

        renderLeftCardContent();
        renderRightCardsContent();
        renderBottomCardContent();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', renderMvpCalcPane);
    } else {
        renderMvpCalcPane();
    }
})();