/* =========================================================
    [가계부 API / 우측 보스 스케줄러 카드 모듈] account_api.js
    1100px 마스터 규격 내 우측 흰색 카드 (534px x 564px)
- 왼쪽 6개 액자(idx 0~5)에만 표시
- 보스 설정(목록/가격/이름/이미지/행편집)은 모든 액자 공용
- 체크박스 및 메인 12/1행(선택 난이도/인원수/표시)은 액자별(idx 0~5) 개별 운영
- 주간 보스 영역은 기본 12개 행 높이와 구분선을 고정하고 위에서부터 1개씩 채움
- 왼쪽 기준 요소 아래선에 맞춰 보스 카드 좌측 2탭(주간추가 / 월간포함) + 우측 탭(동기화 / 보스설정) 배치
- 탭 위 통계 박스: 왼쪽 요약표 시작 높이에 맞춰 상단 라인 정렬
- 우측 끝 탭 클릭 시 버튼 왼쪽으로 보스표를 덮는 설정 창 표시 (보스설정 버튼 재클릭 시 닫힘)
- 동기화 버튼 클릭 시 버튼 아래 소형 확인 박스("동기화하시겠습니까?" + 예/아니오) 표시
- 주간 보스 스크롤 영역 + 하단 고정 월간 보스 행
- 브라우저 저장소(localStorage) 자동 저장/복원 지원
   ========================================================= */
const ACCOUNT_API_CARD_GAP = 16;
const ACCOUNT_API_CARD_DEFAULT_HEIGHT = 564;
const ACCOUNT_API_TOP_BAR_HEIGHT = 34;
const ACCOUNT_API_TOP_BAR_GAP = 14;
const ACCOUNT_API_STATS_GAP = 10;
const ACCOUNT_API_TOTAL_BOX_GAP = 12;
const ACCOUNT_API_STATS_DEFAULT_HEIGHT = 67;
const ACCOUNT_API_TAB_ALIGN_TARGET = 'all_chip'; // 'all_chip' | 'summary'
const ACCOUNT_API_TAB_BOTTOM_OFFSET = -8; 
const ACCOUNT_API_TARGET_FRAME_COUNT =
    typeof ACCOUNT_FIRST_GROUP_COUNT === 'number' ? ACCOUNT_FIRST_GROUP_COUNT : 6;

const ALL_DIFFICULTIES = ['EASY', 'NORMAL', 'HARD', 'CHAOS', 'EXTREME'];
const DIFFICULTY_KOREAN_LABELS = {
    EASY: '이지',
    NORMAL: '노말',
    HARD: '하드',
    CHAOS: '카오스',
    EXTREME: '익스트림'
};
const INITIAL_WEEKLY_ROW_COUNT = 12;
const FIXED_WEEKLY_SLOT_COUNT = 12;
const MAX_SELECTED_WEEKLY_BOSSES = 12;

const BOSS_CONFIG_STORAGE_KEY = 'account_api_shared_boss_config_v1';
// 보스설정 창(보스 이미지/결정석 가격 목록)만 신나공·초웅 공용 저장소 (mode.js 의 SHARED_KEYS 에 등록됨)
const BOSS_LIST_SHARED_KEY = 'account_api_boss_list_shared_v1';
let isBossConfigLoadedFromStorage = false;
const nexonSyncedByFrame = {};

function createEmptyPricesMap(defaultPrices = {}) {
    return {
        EASY: defaultPrices.EASY ?? '',
        NORMAL: defaultPrices.NORMAL ?? '',
        HARD: defaultPrices.HARD ?? '',
        CHAOS: defaultPrices.CHAOS ?? '',
        EXTREME: defaultPrices.EXTREME ?? ''
    };
}

function createEmptyBossRow(prefix = 'boss', index = 1, defaultPartySize = 1) {
    return {
        id: `${prefix}_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 6)}`,
        name: '',
        imageUrl: '',
        selectedDifficulty: '',
        partySize: defaultPartySize,
        difficultyPrices: createEmptyPricesMap()
    };
}

function createInitialWeeklyList() {
    return Array.from({ length: INITIAL_WEEKLY_ROW_COUNT }, (_, i) =>
        createEmptyBossRow('weekly', i + 1, 1)
    );
}

function createInitialMonthlyList() {
    return [createEmptyBossRow('monthly', 1, 1)];
}

function normalizeBossItem(item = {}, fallbackPartySize = 1) {
    const prices = createEmptyPricesMap(item.difficultyPrices || {});
    const configuredDiffs = ALL_DIFFICULTIES.filter((diff) => getPriceAmountFromMap(prices, diff) > 0);
    const selectedDiff = configuredDiffs.includes(item.selectedDifficulty)
        ? item.selectedDifficulty
        : configuredDiffs[0] || '';

    return {
        id: item.id || `boss_${Math.random().toString(36).slice(2, 9)}`,
        name: typeof item.name === 'string' ? item.name : '',
        imageUrl: typeof item.imageUrl === 'string' ? item.imageUrl : '',
        partySize: Math.max(1, Math.min(6, Number(item.partySize) || fallbackPartySize)),
        difficultyPrices: prices,
        selectedDifficulty: selectedDiff
    };
}

function cloneBossList(list, fallbackPartySize = 1) {
    return (Array.isArray(list) ? list : []).map((item) =>
        normalizeBossItem(item, fallbackPartySize)
    );
}

function normalizeBossMatchKey(name) {
    return String(name || '')
        .replace(/\s+/g, '')
        .replace(/[^\p{L}\p{N}]/gu, '')
        .toLowerCase();
}

// 공용 보스 설정(보스설정 창) + 액자별(0~5) 체크박스 및 메인 12/1행 상태 저장소
const sharedBossConfig = {
    apiPreset: {
        weekly: createInitialWeeklyList(),
        monthly: createInitialMonthlyList()
    },
    weekly: createInitialWeeklyList(),
    monthly: createInitialMonthlyList(),
    selectedWeeklyByFrame: {},
    frameBossStateByFrame: {} // { [frameIdx]: { [bossId]: { selectedDifficulty, partySize } } }
};

function saveBossConfigToLocalStorage() {
    try {
        if (typeof localStorage === 'undefined') return;
        const payload = {
            weekly: sharedBossConfig.weekly,
            monthly: sharedBossConfig.monthly,
            selectedWeeklyByFrame: sharedBossConfig.selectedWeeklyByFrame,
            frameBossStateByFrame: sharedBossConfig.frameBossStateByFrame
        };
        localStorage.setItem(BOSS_CONFIG_STORAGE_KEY, JSON.stringify(payload));
        localStorage.setItem(BOSS_LIST_SHARED_KEY, JSON.stringify({
            weekly: sharedBossConfig.weekly,
            monthly: sharedBossConfig.monthly
        }));
    } catch (err) {
        console.warn('보스 설정 localStorage 저장 실패:', err);
    }
}

function loadBossConfigFromLocalStorage(force = false) {
    if (isBossConfigLoadedFromStorage && !force) return false;
    try {
        if (typeof localStorage === 'undefined') return false;
        const M = window.MapleMode;
        const isChoung = !!(M && M.isChoung);

        // 1) 액자별 체크/난이도 상태: 현재 모드 전용 저장소
        const raw = localStorage.getItem(BOSS_CONFIG_STORAGE_KEY);
        isBossConfigLoadedFromStorage = true;
        let parsed = null;
        if (raw) {
            try { parsed = JSON.parse(raw); } catch (_) { parsed = null; }
        }

        // 2) 보스 목록(이미지/가격): 공용 저장소. 없으면 신나공 기존 데이터를 가져옴
        let listSrc = null;
        const sharedRaw = localStorage.getItem(BOSS_LIST_SHARED_KEY);
        let fromShared = false;
        if (sharedRaw) {
            try { listSrc = JSON.parse(sharedRaw); fromShared = true; } catch (_) { listSrc = null; }
        }
        if (!listSrc) {
            if (isChoung) {
                const shinRaw = M && M.peekShinnagong ? M.peekShinnagong(BOSS_CONFIG_STORAGE_KEY) : null;
                if (shinRaw) { try { listSrc = JSON.parse(shinRaw); } catch (_) { listSrc = null; } }
            } else {
                listSrc = parsed;
            }
        }

        let loaded = false;
        if (listSrc && typeof listSrc === 'object') {
            if (Array.isArray(listSrc.weekly) && listSrc.weekly.length > 0) {
                sharedBossConfig.weekly = cloneBossList(listSrc.weekly, 1);
                loaded = true;
            }
            if (Array.isArray(listSrc.monthly) && listSrc.monthly.length > 0) {
                sharedBossConfig.monthly = cloneBossList(listSrc.monthly, 6);
                loaded = true;
            }
            // 신나공 모드에서 기존 데이터를 처음 공용 저장소로 옮김
            if (!fromShared && !isChoung && loaded) {
                localStorage.setItem(BOSS_LIST_SHARED_KEY, JSON.stringify({
                    weekly: sharedBossConfig.weekly,
                    monthly: sharedBossConfig.monthly
                }));
            }
        }

        if (parsed && typeof parsed === 'object') {
            if (parsed.selectedWeeklyByFrame && typeof parsed.selectedWeeklyByFrame === 'object') {
                sharedBossConfig.selectedWeeklyByFrame = parsed.selectedWeeklyByFrame;
                loaded = true;
            }
            if (parsed.frameBossStateByFrame && typeof parsed.frameBossStateByFrame === 'object') {
                sharedBossConfig.frameBossStateByFrame = parsed.frameBossStateByFrame;
                loaded = true;
            }
        }
        return loaded;
    } catch (err) {
        console.warn('보스 설정 localStorage 불러오기 실패:', err);
        return false;
    }
}

let lastRenderedApiFrameIndex = null;
let isRightDrawerBoxOpen = false;
let isSyncConfirmBoxOpen = false;
let accountApiLayoutRafId = null;
let activeMetaPopupTarget = null; // { groupType, rowIdx, frameIdx }
let activeRowContextTarget = null; // { groupType, rowIdx, frameIdx } | null

function normalizeFrameKey(frameIdx) {
    const idx = Number(frameIdx);
    if (!Number.isInteger(idx) || idx < 0 || idx >= ACCOUNT_API_TARGET_FRAME_COUNT) {
        return 0;
    }
    return idx;
}

function ensureFrameWeeklySelectionMap(frameIdx) {
    const key = normalizeFrameKey(frameIdx);
    if (!sharedBossConfig.selectedWeeklyByFrame[key]) {
        sharedBossConfig.selectedWeeklyByFrame[key] = {};
    }
    return sharedBossConfig.selectedWeeklyByFrame[key];
}

function ensureFrameBossStateMap(frameIdx) {
    const key = normalizeFrameKey(frameIdx);
    if (!sharedBossConfig.frameBossStateByFrame[key]) {
        sharedBossConfig.frameBossStateByFrame[key] = {};
    }
    return sharedBossConfig.frameBossStateByFrame[key];
}

function getEffectiveBossForFrame(boss, frameIdx, fallbackPartySize = 1, isMonthly = false) {
    const key = normalizeFrameKey(frameIdx);
    const frameMap = ensureFrameBossStateMap(key);
    const bossKey = boss?.id || '';
    const override = bossKey ? frameMap[bossKey] : null;

    const configuredDiffs = getConfiguredDifficulties(boss);
    // 월간 보스는 해당 액자에서 명시적으로 선택한 난이도가 있을 때만 적용 (6개 액자 중복 방지)
    const rawDiff =
        override && Object.prototype.hasOwnProperty.call(override, 'selectedDifficulty')
            ? override.selectedDifficulty
            : isMonthly
              ? ''
              : boss?.selectedDifficulty || '';

    const validSelectedDifficulty =
        rawDiff === ''
            ? ''
            : ALL_DIFFICULTIES.includes(rawDiff)
              ? rawDiff
              : configuredDiffs[0] || '';

    const rawParty =
        override && Object.prototype.hasOwnProperty.call(override, 'partySize')
            ? override.partySize
            : boss?.partySize;

    const validPartySize = Math.max(1, Math.min(6, Number(rawParty) || fallbackPartySize));

    return {
        ...boss,
        selectedDifficulty: validSelectedDifficulty,
        partySize: validPartySize
    };
}

function setFrameBossDifficulty(frameIdx, boss, nextDiff) {
    if (!boss?.id) return;
    const frameMap = ensureFrameBossStateMap(frameIdx);
    const current = getEffectiveBossForFrame(boss, frameIdx);
    frameMap[boss.id] = {
        selectedDifficulty: nextDiff,
        partySize: current.partySize
    };
    saveBossConfigToLocalStorage();
}

function setFrameBossPartySize(frameIdx, boss, nextPartySize) {
    if (!boss?.id) return;
    const frameMap = ensureFrameBossStateMap(frameIdx);
    const current = getEffectiveBossForFrame(boss, frameIdx);
    frameMap[boss.id] = {
        selectedDifficulty: current.selectedDifficulty,
        partySize: Math.max(1, Math.min(6, Number(nextPartySize) || 1))
    };
    saveBossConfigToLocalStorage();
}

function isWeeklyBossCheckedForFrame(frameIdx, boss, rowIdx = 0) {
    const map = ensureFrameWeeklySelectionMap(frameIdx);
    const bossKey = boss?.id || String(rowIdx);
    return Boolean(map[bossKey]);
}

function setWeeklyBossCheckedForFrame(frameIdx, boss, rowIdx, checked) {
    const map = ensureFrameWeeklySelectionMap(frameIdx);
    const bossKey = boss?.id || String(rowIdx);
    if (checked && getSelectedWeeklyCount(frameIdx) >= MAX_SELECTED_WEEKLY_BOSSES && !map[bossKey]) {
        return false;
    }
    map[bossKey] = Boolean(checked);
    saveBossConfigToLocalStorage();
    return true;
}

function parseKoreanPriceToNumber(priceText) {
    if (typeof priceText === 'number') {
        return Number.isFinite(priceText) && priceText > 0 ? Math.round(priceText) : 0;
    }
    if (typeof priceText !== 'string') return 0;
    const cleaned = priceText.replace(/,/g, '').replace(/\s+/g, '').trim();
    if (!cleaned) return 0;

    if (/[조억만원]/.test(cleaned)) {
        let total = 0;
        const joMatch = cleaned.match(/(\d+(?:\.\d+)?)조/);
        if (joMatch) total += Number(joMatch[1]) * 1e12;

        const eokMatch = cleaned.match(/(\d+(?:\.\d+)?)억/);
        if (eokMatch) total += Number(eokMatch[1]) * 1e8;

        const manMatch = cleaned.match(/(\d+(?:\.\d+)?)만/);
        if (manMatch) total += Number(manMatch[1]) * 1e4;

        if (total > 0) return Math.round(total);

        const wonMatch = cleaned.match(/(\d+(?:\.\d+)?)원/);
        if (wonMatch) return Math.round(Number(wonMatch[1]));
    }

    if (/^\d+(?:\.\d+)?$/.test(cleaned)) {
        const [eokPart, decPart = ''] = cleaned.split('.');
        const eokNum = Number(eokPart) || 0;
        const manNum = Number(decPart.slice(0, 4).padEnd(4, '0')) || 0;
        return Math.round(eokNum * 1e8 + manNum * 1e4);
    }

    const digits = Number(cleaned.replace(/[^\d]/g, ''));
    return Number.isFinite(digits) ? digits : 0;
}

function getPriceAmountFromMap(prices, diff) {
    if (!prices || !diff) return 0;
    const raw = prices[diff];
    if (typeof raw === 'number') return raw > 0 ? Math.round(raw) : 0;
    if (typeof raw === 'string') return parseKoreanPriceToNumber(raw);
    return 0;
}

function formatKoreanPrice(amount) {
    const num = Math.max(0, Math.round(Number(amount) || 0));
    if (num === 0) return '0원';

    const jo = Math.floor(num / 1e12);
    const eok = Math.floor((num % 1e12) / 1e8);
    const man = Math.floor((num % 1e8) / 1e4);
    const rest = num % 1e4;

    const parts = [];
    if (jo > 0) parts.push(`${jo}조`);
    if (eok > 0) parts.push(`${eok}억`);
    if (man > 0) parts.push(`${man}만`);
    if (parts.length === 0 && rest > 0) parts.push(`${rest}원`);

    return parts.join(' ');
}

function getDifficultyPriceAmount(boss, diff) {
    return getPriceAmountFromMap(boss?.difficultyPrices, diff);
}

function hasDifficultyPrice(boss, diff) {
    return getDifficultyPriceAmount(boss, diff) > 0;
}

function getConfiguredDifficulties(boss) {
    if (!boss) return [];
    return ALL_DIFFICULTIES.filter((diff) => hasDifficultyPrice(boss, diff));
}

function getSplitBossPriceAmount(boss) {
    if (!boss || !boss.selectedDifficulty || !hasDifficultyPrice(boss, boss.selectedDifficulty)) {
        return 0;
    }
    const partySize = Math.max(1, Number(boss.partySize) || 1);
    return getDifficultyPriceAmount(boss, boss.selectedDifficulty) / partySize;
}

function getSplitBossPriceText(boss) {
    return formatKoreanPrice(getSplitBossPriceAmount(boss));
}

function formatEokUnitText(amount) {
    const eokVal = Math.max(0, Number(amount) || 0) / 1e8;
    const rounded = Math.round(eokVal * 10) / 10;
    const formatted = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
    return `${formatted}억`;
}

function getSelectedWeeklyBosses(frameIdx) {
    const key = normalizeFrameKey(frameIdx);
    const result = [];
    sharedBossConfig.weekly.forEach((boss, idx) => {
        if (result.length >= MAX_SELECTED_WEEKLY_BOSSES) return;
        if (isWeeklyBossCheckedForFrame(key, boss, idx)) {
            result.push({
                boss: getEffectiveBossForFrame(boss, key, 1),
                sharedIdx: idx
            });
        }
    });
    return result;
}

function getSelectedWeeklyCount(frameIdx) {
    return getSelectedWeeklyBosses(frameIdx).length;
}

function getEffectiveMonthlyBosses(frameIdx) {
    const key = normalizeFrameKey(frameIdx);
    return sharedBossConfig.monthly.slice(0, 1).map((boss, idx) => ({
        boss: getEffectiveBossForFrame(boss, key, 6, true),
        sharedIdx: idx
    }));
}

function getFrameWeeklyAndMonthlyRawAmounts(frameIdx) {
    const key = normalizeFrameKey(frameIdx);
    const weeklySum = getSelectedWeeklyBosses(key).reduce(
        (acc, entry) => acc + getSplitBossPriceAmount(entry.boss),
        0
    );
    const monthlySum = getEffectiveMonthlyBosses(key).reduce(
        (acc, entry) => acc + getSplitBossPriceAmount(entry.boss),
        0
    );

    return {
        weeklyAmount: Math.round(weeklySum),
        monthlyAmount: Math.round(monthlySum)
    };
}

function getTodayDayOfMonth() {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const maxDays = new Date(year, month, 0).getDate();
    const day = now.getDate();
    return Math.max(1, Math.min(maxDays, Math.min(31, day)));
}

function calculateFrameBossIncomeSummary(frameIdx) {
    const { weeklyAmount: weeklySum, monthlyAmount: monthlySum } =
        getFrameWeeklyAndMonthlyRawAmounts(frameIdx);
    const monthTotalSum = weeklySum * 4 + monthlySum;

    return {
        weeklyText: formatEokUnitText(weeklySum),
        monthlyText: formatEokUnitText(monthlySum),
        monthTotalText: formatEokUnitText(monthTotalSum)
    };
}

function calculateAllSixFramesTotalIncome() {
    let totalWeeklyEok = 0;
    let totalMonthEok = 0;

    for (let idx = 0; idx < ACCOUNT_API_TARGET_FRAME_COUNT; idx += 1) {
        const { weeklyAmount, monthlyAmount } = getFrameWeeklyAndMonthlyRawAmounts(idx);
        const frameMonthAmount = weeklyAmount * 4 + monthlyAmount;

        // 각 액자의 주간 수익 / 한달 수익 표시 단위(0.1억) 기준으로 합산
        totalWeeklyEok += Math.round((weeklyAmount / 1e8) * 10) / 10;
        totalMonthEok += Math.round((frameMonthAmount / 1e8) * 10) / 10;
    }

    const formatRoundedEok = (val) => {
        const rounded = Math.round(val * 10) / 10;
        return `${Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1)}억`;
    };

    return {
        totalWeeklyText: formatRoundedEok(totalWeeklyEok),
        totalMonthText: formatRoundedEok(totalMonthEok)
    };
}

function getAccountApiCardWidth() {
    const masterWidth =
        typeof ACCOUNT_SIDE_CARD_WIDTH === 'number' &&
        typeof ACCOUNT_CHIP_WIDTH === 'number'
            ? 1100 - ACCOUNT_CHIP_WIDTH - ACCOUNT_SIDE_CARD_WIDTH - ACCOUNT_API_CARD_GAP * 2
            : 534;

    return Math.max(200, masterWidth);
}

function isApiCardAllowedForCurrentFrame() {
    if (typeof accountState === 'undefined' || !accountState) return true;
    const idx = Number(accountState.activeIndex);
    if (!Number.isInteger(idx)) return true;
    return idx >= 0 && idx < ACCOUNT_API_TARGET_FRAME_COUNT;
}

function getCurrentActiveFrameIndex() {
    if (
        typeof accountState !== 'undefined' &&
        accountState &&
        Number.isInteger(Number(accountState.activeIndex))
    ) {
        return Number(accountState.activeIndex);
    }
    return 0;
}

function getCurrentActiveFrameLabel(frameIdx) {
    const key = normalizeFrameKey(frameIdx);
    const activeFrame =
        typeof accountState !== 'undefined' && Array.isArray(accountState.frames)
            ? accountState.frames[key]
            : null;
    return activeFrame?.label || (key === 0 ? (window.MapleMode && window.MapleMode.isChoung ? '초웅' : '신나공') : '');
}

function findLeftAllFilterChipElement() {
    const belowArea = document.getElementById('accountBelowArea');
    if (!belowArea) return null;

    const directChip = belowArea.querySelector('.account-all-chip');
    if (directChip) return directChip;

    const candidates = belowArea.querySelectorAll('button, [role="button"], div, span, a');
    for (const el of candidates) {
        if (el.closest('#accountApiRightCard')) continue;
        const txt = (el.textContent || '').replace(/\s+/g, '');
        if (txt === '전체') {
            const rect = el.getBoundingClientRect();
            if (rect.width >= 60 && rect.height >= 28 && rect.height <= 90) {
                return el;
            }
        }
    }
    return null;
}

function findAccountSummaryCardElement() {
    const belowArea = document.getElementById('accountBelowArea');
    if (!belowArea) return null;
    return belowArea.querySelector('.account-summary-grid-card');
}

function syncCustomWeeklyScrollbar(apiCard) {
    const card = apiCard || document.getElementById('accountApiRightCard');
    if (!card) return;

    const scrollEl = card.querySelector('#accountApiDrawerWeeklyScroll');
    const trackEl = card.querySelector('#accountApiCustomScrollbarTrack');
    const thumbEl = card.querySelector('#accountApiCustomScrollbarThumb');
    if (!scrollEl || !trackEl || !thumbEl) return;

    const clientH = scrollEl.clientHeight;
    const scrollH = scrollEl.scrollHeight;
    const trackH = trackEl.clientHeight;

    if (scrollH <= clientH + 1 || clientH <= 0 || trackH <= 0) {
        thumbEl.style.opacity = '0';
        thumbEl.style.height = '0px';
        thumbEl.style.transform = 'translateY(0px)';
        return;
    }

    const ratio = clientH / scrollH;
    const thumbH = Math.max(24, Math.round(trackH * ratio));
    const maxThumbTop = Math.max(0, trackH - thumbH);
    const maxScrollTop = Math.max(1, scrollH - clientH);
    const thumbTop = Math.round((scrollEl.scrollTop / maxScrollTop) * maxThumbTop);

    thumbEl.style.opacity = '1';
    thumbEl.style.height = `${thumbH}px`;
    thumbEl.style.transform = `translateY(${thumbTop}px)`;
}

function injectAccountApiStyles() {
    if (document.getElementById('accountApiCardStyles')) return;

    const cardWidth = getAccountApiCardWidth();
    const defaultTopOffset = -(ACCOUNT_API_TOP_BAR_HEIGHT + ACCOUNT_API_TOP_BAR_GAP);
    const defaultStatsTopOffset =
        defaultTopOffset - ACCOUNT_API_STATS_GAP - ACCOUNT_API_STATS_DEFAULT_HEIGHT;

    const styleEl = document.createElement('style');
    styleEl.id = 'accountApiCardStyles';
    styleEl.textContent = `
        #accountBelowArea .account-month-row {
            position: relative;
            width: 1100px;
            max-width: 1100px;
            gap: ${ACCOUNT_API_CARD_GAP}px;
            box-sizing: border-box;
        }

        .account-api-right-card {
            position: relative;
            width: ${cardWidth}px;
            max-width: ${cardWidth}px;
            flex: 0 0 ${cardWidth}px;
            height: ${ACCOUNT_API_CARD_DEFAULT_HEIGHT}px;
            min-height: ${ACCOUNT_API_CARD_DEFAULT_HEIGHT}px;
            padding: 12px 12px;
            background-color: #ffffff;
            border: none;
            border-radius: 14px;
            box-shadow: 0 4px 16px rgba(130, 108, 45, 0.07);
            box-sizing: border-box;
            overflow: visible;
        }

        .account-api-card-top-tabs {
            position: absolute;
            top: ${defaultTopOffset}px;
            left: 0;
            height: ${ACCOUNT_API_TOP_BAR_HEIGHT}px;
            display: flex;
            flex-direction: row;
            align-items: center;
            justify-content: flex-start;
            gap: 8px;
            z-index: 6;
            box-sizing: border-box;
            pointer-events: auto;
        }

        .account-api-card-right-tab-wrap {
            position: absolute;
            top: ${defaultTopOffset}px;
            right: 0;
            height: ${ACCOUNT_API_TOP_BAR_HEIGHT}px;
            display: flex;
            flex-direction: row;
            align-items: center;
            justify-content: flex-end;
            gap: 8px;
            z-index: 6;
            box-sizing: border-box;
            pointer-events: auto;
        }

        .account-api-sync-confirm-box {
            position: absolute;
            top: calc(100% + 6px);
            right: 0;
            width: 158px;
            padding: 9px 10px;
            border-radius: 8px;
            background-color: #fffdf7;
            border: 1.5px solid #dfd2b2;
            box-shadow: 0 6px 16px rgba(96, 78, 30, 0.16);
            z-index: 25;
            display: none;
            flex-direction: column;
            align-items: center;
            gap: 7px;
            box-sizing: border-box;
        }

        .account-api-sync-confirm-box.open {
            display: flex;
        }

        .account-api-sync-confirm-msg {
            font-size: 11px;
            font-weight: 800;
            color: #463b1e;
            line-height: 1.25;
            text-align: center;
            white-space: nowrap;
        }

        .account-api-sync-confirm-actions {
            width: 100%;
            display: flex;
            flex-direction: row;
            gap: 6px;
        }

        .account-api-sync-confirm-btn {
            flex: 1 1 0;
            height: 23px;
            border-radius: 5px;
            font-size: 11px;
            font-weight: 800;
            line-height: 1;
            cursor: pointer;
            box-sizing: border-box;
            display: inline-flex;
            align-items: center;
            justify-content: center;
        }

        .account-api-sync-confirm-btn.yes {
            border: 1px solid #a5b57e;
            background: linear-gradient(180deg, #e7edd6 0%, #d4dfb8 100%);
            color: #364120;
        }

        .account-api-sync-confirm-btn.no {
            border: 1px solid #d6cca8;
            background-color: #ffffff;
            color: #5c4d24;
        }

        .account-api-top-stats-row {
            position: absolute;
            top: ${defaultStatsTopOffset}px;
            bottom: auto;
            left: 0;
            right: 0;
            height: ${ACCOUNT_API_STATS_DEFAULT_HEIGHT}px;
            display: flex;
            flex-direction: row;
            align-items: stretch;
            justify-content: space-between;
            gap: ${ACCOUNT_API_TOTAL_BOX_GAP}px;
            box-sizing: border-box;
            z-index: 5;
            pointer-events: auto;
        }

        .account-api-top-stats-box {
            flex: 1 1 auto;
            min-width: 0;
            height: 100%;
            display: flex;
            flex-direction: row;
            align-items: stretch;
            background: linear-gradient(180deg, #fffdf5 0%, #fcf7e6 100%);
            border: 1px solid #e3d5b4;
            border-radius: 12px;
            box-shadow: 0 3px 10px rgba(130, 108, 45, 0.08);
            overflow: hidden;
            box-sizing: border-box;
        }

        .account-api-stats-col {
            flex: 1 1 0;
            min-width: 0;
            height: 100%;
            padding: 0 6px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 10px;
            white-space: nowrap;
            box-sizing: border-box;
        }

        .account-api-stats-divider {
            width: 1px;
            background-color: #e3d5b4;
            margin: 11px 0;
            flex: 0 0 1px;
        }

        .account-api-stats-col-title {
            font-size: 12px;
            font-weight: 800;
            color: #635224;
            line-height: 1.1;
            letter-spacing: -0.25px;
        }

        .account-api-stats-col-val {
            font-size: 14px;
            font-weight: 800;
            color: #2f3a1c;
            line-height: 1.15;
        }

        .account-api-all-frames-total-box {
            flex: 0 0 218px;
            height: 100%;
            background: linear-gradient(180deg, #fffdf5 0%, #fcf7e6 100%);
            border: 1px solid #e3d5b4;
            border-radius: 12px;
            box-shadow: 0 3px 10px rgba(130, 108, 45, 0.08);
            display: flex;
            flex-direction: row;
            align-items: stretch;
            overflow: hidden;
            box-sizing: border-box;
        }

        .account-api-all-frames-col {
            flex: 1 1 0;
            min-width: 0;
            height: 100%;
            padding: 0 8px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 10px;
            white-space: nowrap;
            box-sizing: border-box;
        }

        .account-api-all-frames-title {
            font-size: 12px;
            font-weight: 800;
            color: #635224;
            line-height: 1.1;
            letter-spacing: -0.25px;
        }

        .account-api-all-frames-val {
            font-size: 14px;
            font-weight: 800;
            color: #2f3a1c;
            line-height: 1.15;
        }

        .account-api-tab-chip {
            height: ${ACCOUNT_API_TOP_BAR_HEIGHT}px;
            min-width: 90px;
            padding: 0 15px;
            border: none;
            border-radius: 999px;
            background-color: rgba(255, 251, 235, 0.78);
            box-shadow: 0 2px 6px rgba(176, 134, 26, 0.12);
            color: #2f3a1c;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            box-sizing: border-box;
            user-select: none;
            transition:
                background 0.18s ease,
                box-shadow 0.18s ease,
                transform 0.15s ease;
        }

        .account-api-tab-chip.sync-chip {
            min-width: 74px;
            padding: 0 13px;
        }

        .account-api-tab-chip:not(.click-only-chip):hover {
            background: linear-gradient(180deg, #ffe885 0%, #f5cb49 100%);
            box-shadow:
                inset 0 1.5px 0 rgba(255, 255, 245, 0.85),
                inset 0 -1.5px 2px rgba(158, 115, 14, 0.24),
                0 4px 10px rgba(176, 134, 26, 0.28);
        }

        .account-api-tab-chip:active {
            transform: scale(0.97);
        }

        .account-api-tab-chip.click-only-chip:hover {
            background-color: rgba(255, 251, 235, 0.78);
            box-shadow: 0 2px 6px rgba(176, 134, 26, 0.12);
        }

        .account-api-tab-chip.click-only-chip.drawer-open,
        .account-api-tab-chip.click-only-chip.drawer-open:hover {
            background: linear-gradient(180deg, #e7edd6 0%, #d4dfb8 100%);
            color: #364120;
            animation: none;
            box-shadow:
                inset 0 1.5px 0 rgba(255, 255, 246, 0.82),
                inset 0 -1.5px 2px rgba(105, 118, 72, 0.18),
                0 3px 8px rgba(120, 132, 84, 0.18);
        }

        .account-api-tab-main {
            font-size: 12px;
            font-weight: 700;
            line-height: 1;
            letter-spacing: -0.2px;
        }

        .account-api-right-drawer-box {
            position: absolute;
            top: 0;
            right: 0;
            width: 100%;
            height: 100%;
            background-color: #ffffff;
            border: 1.5px solid #e3d5b4;
            border-radius: 14px;
            box-shadow: -6px 6px 20px rgba(130, 108, 45, 0.12);
            z-index: 15;
            padding: 12px 12px;
            box-sizing: border-box;
            display: none;
            flex-direction: column;
            justify-content: space-between;
            overflow: hidden;
        }

        .account-api-right-drawer-box.open {
            display: flex;
        }

        .account-api-drawer-header-bar {
            flex: 0 0 36px;
            height: 36px;
            padding: 0 14px 8px 4px;
            border-bottom: 1.5px solid #ece6d2;
            display: grid;
            grid-template-columns: 30px 1fr 48px;
            align-items: center;
            box-sizing: border-box;
        }

        .account-api-drawer-col-boss {
            width: 30px;
            height: 100%;
            font-size: 12px;
            font-weight: 800;
            color: #463b1e;
            text-align: center;
            white-space: nowrap;
            line-height: 1;
            display: inline-flex;
            align-items: center;
            justify-content: center;
        }

        .account-api-drawer-diff-headers {
            margin-left: 6px;
            margin-right: 4px;
            height: 100%;
            display: grid;
            grid-template-columns: repeat(5, minmax(0, 1fr));
            gap: 4px;
            align-items: center;
        }

        .account-api-drawer-head-badge {
            width: 100%;
            height: 22px;
            padding: 0 4px;
            border-radius: 999px;
            font-size: 9.5px;
            font-weight: 700;
            letter-spacing: 0.15px;
            line-height: 1;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border: 1px solid transparent;
            white-space: nowrap;
            box-sizing: border-box;
        }

        .account-api-drawer-head-badge.diff-EASY {
            background-color: #a3a8ad;
            border-color: #92979c;
            color: #ffffff;
        }

        .account-api-drawer-head-badge.diff-NORMAL {
            background-color: #56adc0;
            border-color: #469bad;
            color: #ffffff;
        }

        .account-api-drawer-head-badge.diff-HARD {
            background-color: #dc82ab;
            border-color: #c86f97;
            color: #ffffff;
        }

        .account-api-drawer-head-badge.diff-CHAOS {
            background-color: #5b5850;
            border-color: #d2bc88;
            color: #f4e5be;
        }

        .account-api-drawer-head-badge.diff-EXTREME {
            background-color: #565052;
            border-color: #d67884;
            color: #f29aa5;
        }

        .account-api-drawer-check-head {
            width: 48px;
            height: 100%;
            box-sizing: border-box;
        }

        .account-api-drawer-body {
            flex: 1 1 auto;
            min-height: 0;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            box-sizing: border-box;
            overflow: hidden;
        }

        .account-api-drawer-weekly-wrap {
            position: relative;
            flex: 1 1 auto;
            min-height: 0;
            display: flex;
            flex-direction: column;
            padding-right: 14px;
            box-sizing: border-box;
        }

        .account-api-drawer-weekly-scroll {
            flex: 1 1 auto;
            min-height: 0;
            overflow-y: auto;
            overflow-x: hidden;
            display: flex;
            flex-direction: column;
            scrollbar-width: none;
            -ms-overflow-style: none;
        }

        .account-api-drawer-weekly-scroll::-webkit-scrollbar {
            display: none;
            width: 0;
            height: 0;
        }

        .account-api-custom-scrollbar-track {
            position: absolute;
            top: 4px;
            right: 2px;
            bottom: 4px;
            width: 6px;
            border-radius: 999px;
            background-color: transparent;
            pointer-events: none;
            box-sizing: border-box;
        }

        .account-api-custom-scrollbar-thumb {
            width: 6px;
            height: 0;
            border-radius: 999px;
            background: linear-gradient(180deg, #e7edd6 0%, #d4dfb8 100%);
            border: 1px solid rgba(138, 154, 98, 0.35);
            opacity: 0;
            transition: opacity 0.14s ease;
            box-sizing: border-box;
        }

        .account-api-drawer-monthly-fixed {
            flex: 0 0 50px;
            height: 50px;
            min-height: 50px;
            margin-top: 8px;
            padding-top: 8px;
            padding-right: 14px;
            border-top: 2px solid #ece6d2;
            display: flex;
            flex-direction: column;
            justify-content: flex-end;
            box-sizing: border-box;
            background-color: #ffffff;
        }

        .account-api-drawer-row {
            min-height: 40px;
            height: 40px;
            flex: 0 0 40px;
            padding: 0 0 0 4px;
            background-color: #ffffff;
            border-bottom: 1px solid #ece6d2;
            display: grid;
            grid-template-columns: 30px 1fr 48px;
            align-items: center;
            box-sizing: border-box;
        }

        .account-api-drawer-weekly-scroll .account-api-drawer-row:last-child,
        .account-api-drawer-monthly-fixed .account-api-drawer-row:last-child {
            border-bottom: none;
        }

        .account-api-drawer-row.disabled-row {
            opacity: 0.42;
            background-color: #fafaf7;
        }

        .account-api-drawer-img-box {
            width: 30px;
            height: 30px;
            border-radius: 7px;
            background-color: #faf6e8;
            border: 1px solid #e8dfc2;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            cursor: pointer;
            padding: 0;
            box-sizing: border-box;
        }

        .account-api-drawer-img-box:hover {
            border-color: #c6b482;
            background-color: #f6f0dc;
        }

        .account-api-drawer-img-box img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
        }

        .account-api-drawer-img-placeholder {
            font-size: 11px;
            font-weight: 800;
            color: #7c7152;
            line-height: 1;
        }

        .account-api-drawer-price-inputs {
            margin-left: 6px;
            margin-right: 4px;
            display: grid;
            grid-template-columns: repeat(5, minmax(0, 1fr));
            gap: 4px;
            align-items: center;
        }

        .account-api-drawer-price-input {
            width: 100%;
            min-width: 0;
            height: 26px;
            padding: 0 4px;
            border: 1px solid #dfd7be;
            border-radius: 6px;
            background-color: #fffdf7;
            color: #3a321b;
            font-size: 10.5px;
            font-weight: 700;
            text-align: center;
            box-sizing: border-box;
            outline: none;
        }

        .account-api-drawer-price-input:focus {
            border-color: #c5b27c;
            background-color: #ffffff;
        }

        .account-api-drawer-price-input[readonly] {
            cursor: text;
            caret-color: transparent;
        }

        .account-api-drawer-price-input[readonly]:focus {
            border-color: #c5b27c;
            background-color: #fff6d6;
            box-shadow: 0 0 0 1px #c5b27c inset;
        }

        .account-api-drawer-price-input[readonly]::selection {
            background: transparent;
        }

        .account-api-drawer-check-cell {
            width: 48px;
            height: 100%;
            display: flex;
            justify-content: flex-end;
            align-items: center;
            padding-right: 6px;
            box-sizing: border-box;
        }

        .account-api-drawer-checkbox {
            -webkit-appearance: none;
            appearance: none;
            position: relative;
            width: 20px;
            height: 20px;
            border: 1px solid #b6c493;
            border-radius: 6px;
            background-color: #fcfaf2;
            cursor: pointer;
            margin: 0;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            transition: background 0.14s ease, border-color 0.14s ease;
        }

        .account-api-drawer-checkbox:checked {
            background: linear-gradient(180deg, #e7edd6 0%, #d4dfb8 100%);
            border-color: #a5b57e;
            box-shadow: inset 0 1px 0 rgba(255, 255, 246, 0.8);
        }

        .account-api-drawer-checkbox:checked::after {
            content: '';
            width: 5px;
            height: 9px;
            border: solid #364120;
            border-width: 0 2px 2px 0;
            transform: rotate(42deg);
            margin-top: -1px;
        }

        .account-api-drawer-checkbox:disabled {
            cursor: not-allowed;
            opacity: 0.45;
        }

        .account-api-row-context-menu {
            position: fixed;
            min-width: 136px;
            padding: 5px;
            border-radius: 10px;
            background-color: #fffdf7;
            border: 1px solid #dfd2b2;
            box-shadow: 0 8px 20px rgba(96, 78, 30, 0.16);
            z-index: 60;
            display: none;
            flex-direction: column;
            gap: 2px;
            box-sizing: border-box;
        }

        .account-api-row-context-menu.open {
            display: flex;
        }

        .account-api-context-item {
            width: 100%;
            height: 30px;
            padding: 0 10px;
            border: none;
            border-radius: 7px;
            background-color: transparent;
            color: #463b1e;
            font-size: 11.5px;
            font-weight: 700;
            display: flex;
            align-items: center;
            gap: 8px;
            cursor: pointer;
            text-align: left;
            box-sizing: border-box;
        }

        .account-api-context-icon {
            width: 15px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 13px;
            font-weight: 800;
            line-height: 1;
            flex: 0 0 15px;
        }

        .account-api-context-icon.plus-icon {
            font-size: 15px;
            font-weight: 900;
        }

        .account-api-context-item:hover:not(:disabled) {
            background-color: #f3ebd3;
        }

        .account-api-context-item.add-row {
            color: #364120;
            border-bottom: 1px solid #ece3cb;
            border-radius: 7px 7px 0 0;
            margin-bottom: 2px;
            padding-bottom: 2px;
            height: 32px;
        }

        .account-api-context-item.add-row:hover:not(:disabled) {
            background-color: #eef4e0;
        }

        .account-api-context-item:disabled {
            opacity: 0.35;
            cursor: not-allowed;
        }

        .account-api-context-item.danger {
            color: #b84252;
            border-top: 1px solid #ece3cb;
            border-radius: 0 0 7px 7px;
            margin-top: 2px;
            padding-top: 2px;
            height: 32px;
        }

        .account-api-context-item.danger:hover:not(:disabled) {
            background-color: #fdf0f2;
        }

        .account-api-meta-popup {
            position: absolute;
            top: 12px;
            left: 52px;
            width: 248px;
            padding: 12px;
            border-radius: 12px;
            background-color: #ffffff;
            border: 1.5px solid #dfd2b2;
            box-shadow: 0 8px 24px rgba(96, 78, 30, 0.16);
            z-index: 30;
            display: none;
            flex-direction: column;
            gap: 8px;
            box-sizing: border-box;
        }

        .account-api-meta-popup.open {
            display: flex;
        }

        .account-api-meta-popup-title {
            font-size: 12px;
            font-weight: 800;
            color: #463b1e;
        }

        .account-api-meta-field {
            display: flex;
            flex-direction: column;
            gap: 3px;
        }

        .account-api-meta-label {
            font-size: 10.5px;
            font-weight: 700;
            color: #6b5d38;
        }

        .account-api-meta-input {
            height: 26px;
            padding: 0 8px;
            border: 1px solid #d9d0b4;
            border-radius: 7px;
            font-size: 11px;
            color: #3a321b;
            box-sizing: border-box;
            outline: none;
        }

        .account-api-meta-input:focus {
            border-color: #c2af7a;
        }

        .account-api-meta-actions {
            display: flex;
            justify-content: flex-end;
            gap: 6px;
            margin-top: 2px;
        }

        .account-api-meta-btn {
            height: 24px;
            padding: 0 10px;
            border-radius: 8px;
            border: 1px solid #d6cca8;
            background-color: #faf6e8;
            color: #4a4024;
            font-size: 11px;
            font-weight: 700;
            cursor: pointer;
        }

        .account-api-meta-btn.primary {
            border: none;
            background: linear-gradient(180deg, #e7edd6 0%, #d4dfb8 100%);
            color: #364120;
        }

        .account-api-card-inner {
            position: relative;
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            box-sizing: border-box;
            overflow: hidden;
            z-index: 1;
        }

        .account-boss-group {
            display: flex;
            flex-direction: column;
            background-color: #ffffff;
        }

        /* 12개 행 높이와 구분선 고정 */
        .account-boss-group.weekly-group {
            flex: 1 1 auto;
            display: grid;
            grid-template-rows: repeat(${FIXED_WEEKLY_SLOT_COUNT}, minmax(0, 1fr));
            min-height: 0;
        }

        .account-boss-group.weekly-group .account-boss-row {
            height: 100%;
            min-height: 0;
        }

        .account-boss-group.monthly-group {
            flex: 0 0 46px;
            height: 46px;
            min-height: 46px;
            margin-top: 14px;
            padding-top: 10px;
            border-top: 2px solid #ece6d2;
            justify-content: flex-end;
            box-sizing: border-box;
        }

        .account-boss-group.monthly-group .account-boss-row {
            flex: 0 0 36px;
            height: 36px;
            min-height: 36px;
        }

        .account-boss-row {
            min-height: 35px;
            padding: 0 4px;
            background-color: #ffffff;
            border-bottom: 1px solid #ece6d2;
            display: grid;
            grid-template-columns: 32px 1fr 64px 92px;
            align-items: center;
            column-gap: 0;
            box-sizing: border-box;
        }

        .account-boss-group .account-boss-row:last-child {
            border-bottom: none;
        }

        .account-boss-img-box {
            width: 30px;
            height: 30px;
            border-radius: 7px;
            background-color: #faf6e8;
            border: 1px solid #e8dfc2;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
            box-sizing: border-box;
            flex: 0 0 30px;
            user-select: none;
        }

        .account-boss-img-box.empty-slot {
            opacity: 0;
            pointer-events: none;
        }

        .account-boss-img-box img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            display: block;
        }

        .account-boss-diff-cell {
            margin-left: 25px;
            padding-right: 6px;
            display: flex;
            align-items: center;
            gap: 5px;
            flex-wrap: nowrap;
            min-width: 0;
            overflow: hidden;
        }

        .account-boss-diff-btn {
            height: 24px;
            padding: 0 7px;
            border-radius: 999px;
            font-size: 10.5px;
            font-weight: 700;
            letter-spacing: 0.25px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border: 1px solid transparent;
            opacity: 0.32;
            cursor: pointer;
            box-sizing: border-box;
            flex-shrink: 0;
            transition: opacity 0.14s ease, transform 0.14s ease, box-shadow 0.14s ease;
        }

        .account-boss-diff-btn:hover {
            opacity: 0.68;
        }

        .account-boss-diff-btn.active {
            opacity: 1;
            box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
        }

        .account-boss-diff-btn.diff-EASY {
            background-color: #a3a8ad;
            border-color: #92979c;
            color: #ffffff;
        }

        .account-boss-diff-btn.diff-NORMAL {
            background-color: #56adc0;
            border-color: #469bad;
            color: #ffffff;
        }

        .account-boss-diff-btn.diff-HARD {
            background-color: #dc82ab;
            border-color: #c86f97;
            color: #ffffff;
        }

        .account-boss-diff-btn.diff-CHAOS {
            background-color: #5b5850;
            border-color: #d2bc88;
            color: #f4e5be;
        }

        .account-boss-diff-btn.diff-EXTREME {
            background-color: #565052;
            border-color: #d67884;
            color: #f29aa5;
        }

        .account-boss-party-cell {
            display: flex;
            justify-content: center;
            align-items: center;
        }

        .account-boss-party-pill {
            width: 64px;
            height: 24px;
            padding: 0 4px;
            border-radius: 999px;
            background-color: #ffffff;
            border: 1px solid #dce2cf;
            display: inline-flex;
            align-items: center;
            justify-content: space-between;
            box-sizing: border-box;
            user-select: none;
        }

        .account-boss-party-btn {
            width: 16px;
            height: 16px;
            border: none;
            border-radius: 50%;
            background-color: transparent;
            color: #667844;
            font-size: 12px;
            font-weight: 800;
            line-height: 1;
            padding: 0;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
        }

        .account-boss-party-btn:hover {
            background-color: #eef3e4;
        }

        .account-boss-party-val {
            font-size: 11.5px;
            font-weight: 800;
            color: #2f3a1c;
            min-width: 14px;
            text-align: center;
        }

        .account-boss-price-cell {
            display: flex;
            justify-content: flex-end;
            align-items: center;
            min-width: 0;
        }

        .account-boss-price-text {
            font-size: 12px;
            font-weight: 700;
            color: #5c4d24;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            text-align: right;
        }
    `;
    document.head.appendChild(styleEl);
}

function getAlignedTopOffsetInCard(apiCard, barEl) {
    const fallbackTop = -(ACCOUNT_API_TOP_BAR_HEIGHT + ACCOUNT_API_TOP_BAR_GAP);
    if (!apiCard || !barEl) return fallbackTop;

    const cardRect = apiCard.getBoundingClientRect();
    if (cardRect.height <= 0) return fallbackTop;

    const barRect = barEl.getBoundingClientRect();
    const barHeight = barRect.height > 0 ? barRect.height : ACCOUNT_API_TOP_BAR_HEIGHT;

    const statsRow = apiCard.querySelector('#accountApiTopStatsRow');
    if (statsRow) {
        const statsRect = statsRow.getBoundingClientRect();
        if (statsRect.height > 0) {
            return Math.round(
                statsRect.bottom + ACCOUNT_API_TOP_BAR_GAP + ACCOUNT_API_TAB_BOTTOM_OFFSET - cardRect.top
            );
        }
    }

    return Math.round(-barHeight - ACCOUNT_API_TOP_BAR_GAP);
}

function syncTopBarElementVerticalAlignment(apiCard, barEl) {
    if (!apiCard || !barEl) return null;
    const topPx = getAlignedTopOffsetInCard(apiCard, barEl);
    barEl.style.top = `${topPx}px`;
    return topPx;
}

function syncTopStatsRowPositionAndHeight(apiCard, topTabs, statsRow, resolvedTopPx = null) {
    if (!apiCard || !statsRow) return;

    const summaryCard = findAccountSummaryCardElement();
    const cardRect = apiCard.getBoundingClientRect();

    if (summaryCard && cardRect.height > 0) {
        const summaryRect = summaryCard.getBoundingClientRect();
        if (summaryRect.height > 0) {
            const startTopPx = Math.round(summaryRect.top - cardRect.top);
            statsRow.style.bottom = 'auto';
            statsRow.style.top = `${startTopPx}px`;
            return;
        }
    }

    const rawTop =
        typeof resolvedTopPx === 'number' && Number.isFinite(resolvedTopPx)
            ? resolvedTopPx
            : parseFloat(topTabs?.style?.top);

    const effectiveTop = Number.isFinite(rawTop)
        ? rawTop
        : -(ACCOUNT_API_TOP_BAR_HEIGHT + ACCOUNT_API_TOP_BAR_GAP);

    const statsTopPx = Math.round(
        effectiveTop - ACCOUNT_API_STATS_GAP - ACCOUNT_API_STATS_DEFAULT_HEIGHT
    );

    statsRow.style.bottom = 'auto';
    statsRow.style.top = `${statsTopPx}px`;
}

function syncAccountApiCardLayout() {
    const monthRow = document.querySelector('#accountBelowArea .account-month-row');
    const monthCard = monthRow?.querySelector('.account-month-card');
    const apiCard = monthRow?.querySelector('.account-api-right-card');
    if (!monthRow || !apiCard || apiCard.style.display === 'none') return;

    const cardWidth = getAccountApiCardWidth();
    apiCard.style.width = `${cardWidth}px`;
    apiCard.style.maxWidth = `${cardWidth}px`;
    apiCard.style.flex = `0 0 ${cardWidth}px`;

    const measured = monthCard?.getBoundingClientRect().height;
    const targetHeight =
        measured && measured >= 400
            ? Math.round(measured)
            : ACCOUNT_API_CARD_DEFAULT_HEIGHT;

    apiCard.style.height = `${targetHeight}px`;
    apiCard.style.minHeight = `${targetHeight}px`;

    const topTabs = apiCard.querySelector('#accountApiCardTopTabs');
    const rightTabWrap = apiCard.querySelector('#accountApiCardRightTabWrap');
    const topStatsRow = apiCard.querySelector('#accountApiTopStatsRow');

    const tabsTopPx = syncTopBarElementVerticalAlignment(apiCard, topTabs);
    syncTopBarElementVerticalAlignment(apiCard, rightTabWrap);
    syncTopStatsRowPositionAndHeight(apiCard, topTabs, topStatsRow, tabsTopPx);
    syncCustomWeeklyScrollbar(apiCard);
}

function scheduleAccountApiCardLayoutSync() {
    if (accountApiLayoutRafId !== null) {
        cancelAnimationFrame(accountApiLayoutRafId);
    }
    syncAccountApiCardLayout();
    accountApiLayoutRafId = requestAnimationFrame(() => {
        accountApiLayoutRafId = null;
        syncAccountApiCardLayout();
    });
}

function attachAccountApiLayoutObservers() {
    if (!window.__accountApiCardResizeBound) {
        window.__accountApiCardResizeBound = true;
        window.addEventListener('resize', scheduleAccountApiCardLayoutSync);
    }

    if (!window.__accountApiCardScrollBound) {
        window.__accountApiCardScrollBound = true;
        const mainEl = document.getElementById('mainContainer');
        if (mainEl) {
            mainEl.addEventListener('scroll', scheduleAccountApiCardLayoutSync, { passive: true });
        }
    }

    if (!window.__accountApiOutsideClickBound) {
        window.__accountApiOutsideClickBound = true;
        document.addEventListener('click', (e) => {
            const menu = document.getElementById('accountApiRowContextMenu');
            if (menu && menu.classList.contains('open') && !menu.contains(e.target)) {
                closeRowContextMenu();
            }

            if (isSyncConfirmBoxOpen) {
                const syncWrap = e.target.closest?.('#accountApiCardRightTabWrap');
                if (!syncWrap) {
                    setSyncConfirmBoxOpen(false);
                }
            }
        });
    }

    if (typeof ResizeObserver === 'function' && !window.__accountApiResizeObserverBound) {
        window.__accountApiResizeObserverBound = true;
        const ro = new ResizeObserver(() => {
            scheduleAccountApiCardLayoutSync();
        });
        [
            document.getElementById('mainContainer'),
            document.getElementById('accountBelowArea'),
            document.querySelector('#accountBelowArea .account-month-row'),
            findLeftAllFilterChipElement(),
            findAccountSummaryCardElement()
        ]
            .filter(Boolean)
            .forEach((el) => ro.observe(el));
    }
}

function closeRowContextMenu() {
    activeRowContextTarget = null;
    const menu = document.getElementById('accountApiRowContextMenu');
    if (menu) {
        menu.classList.remove('open');
    }
}

function appendNewWeeklyRow(frameIdx, insertAtIdx = null) {
    const frameKey = normalizeFrameKey(frameIdx);
    const nextNum = sharedBossConfig.weekly.length + 1;
    const newRow = createEmptyBossRow('custom_weekly', nextNum, 1);

    if (typeof insertAtIdx === 'number' && insertAtIdx >= 0 && insertAtIdx <= sharedBossConfig.weekly.length) {
        sharedBossConfig.weekly.splice(insertAtIdx, 0, newRow);
    } else {
        sharedBossConfig.weekly.push(newRow);
    }

    for (let idx = 0; idx < ACCOUNT_API_TARGET_FRAME_COUNT; idx += 1) {
        ensureFrameWeeklySelectionMap(idx)[newRow.id] = false;
    }

    saveBossConfigToLocalStorage();

    const apiCard = document.getElementById('accountApiRightCard');
    if (apiCard) {
        applyApiCardFrameContent(apiCard, frameKey);
        const scrollEl = apiCard.querySelector('#accountApiDrawerWeeklyScroll');
        if (scrollEl && (insertAtIdx === null || insertAtIdx === undefined)) {
            scrollEl.scrollTop = scrollEl.scrollHeight;
        }
        scheduleAccountApiCardLayoutSync();
    }
}

function openRowContextMenu(clientX, clientY, targetInfo) {
    const menu = document.getElementById('accountApiRowContextMenu');
    if (!menu) return;

    const frameKey = normalizeFrameKey(targetInfo?.frameIdx ?? getCurrentActiveFrameIndex());
    const groupType = targetInfo?.groupType || 'weekly';
    const rowIdx = typeof targetInfo?.rowIdx === 'number' ? targetInfo.rowIdx : -1;
    const list = groupType === 'monthly' ? sharedBossConfig.monthly : sharedBossConfig.weekly;
    const hasValidRow = rowIdx >= 0 && rowIdx < list.length;

    activeRowContextTarget = {
        groupType,
        rowIdx: hasValidRow ? rowIdx : null,
        frameIdx: frameKey
    };

    const addBtn = menu.querySelector('[data-ctx-action="add_row"]');
    const upBtn = menu.querySelector('[data-ctx-action="move_up"]');
    const downBtn = menu.querySelector('[data-ctx-action="move_down"]');
    const delBtn = menu.querySelector('[data-ctx-action="delete_row"]');

    if (addBtn) addBtn.disabled = groupType === 'monthly';
    if (upBtn) upBtn.disabled = !hasValidRow || groupType !== 'weekly' || rowIdx <= 0;
    if (downBtn) downBtn.disabled = !hasValidRow || groupType !== 'weekly' || rowIdx >= list.length - 1;
    if (delBtn) delBtn.disabled = !hasValidRow || (groupType === 'monthly' && list.length <= 1);

    menu.classList.add('open');

    const menuRect = menu.getBoundingClientRect();
    const vw = window.innerWidth || 1280;
    const vh = window.innerHeight || 720;
    const left = Math.max(8, Math.min(clientX, vw - menuRect.width - 8));
    const top = Math.max(8, Math.min(clientY, vh - menuRect.height - 8));

    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
}

function ensureRowContextMenuElement() {
    let menu = document.getElementById('accountApiRowContextMenu');
    if (menu) return menu;

    menu = document.createElement('div');
    menu.className = 'account-api-row-context-menu';
    menu.id = 'accountApiRowContextMenu';

    const items = [
        {
            action: 'add_row',
            className: 'account-api-context-item add-row',
            iconClass: 'account-api-context-icon plus-icon',
            icon: '+',
            label: '행추가'
        },
        {
            action: 'move_up',
            className: 'account-api-context-item',
            iconClass: 'account-api-context-icon',
            icon: '▲',
            label: '위로 이동'
        },
        {
            action: 'move_down',
            className: 'account-api-context-item',
            iconClass: 'account-api-context-icon',
            icon: '▼',
            label: '아래로 이동'
        },
        {
            action: 'delete_row',
            className: 'account-api-context-item danger',
            iconClass: 'account-api-context-icon',
            icon: '✕',
            label: '행삭제'
        }
    ];

    const applyAction = (action) => {
        if (!activeRowContextTarget) return;
        const { groupType, rowIdx, frameIdx } = activeRowContextTarget;

        if (action === 'add_row') {
            closeRowContextMenu();
            if (groupType !== 'monthly') {
                const insertIdx = typeof rowIdx === 'number' && rowIdx >= 0 ? rowIdx + 1 : null;
                appendNewWeeklyRow(frameIdx, insertIdx);
            }
            return;
        }

        if (typeof rowIdx !== 'number' || rowIdx < 0) {
            closeRowContextMenu();
            return;
        }

        const list = groupType === 'monthly' ? sharedBossConfig.monthly : sharedBossConfig.weekly;

        if (action === 'move_up' && groupType === 'weekly' && rowIdx > 0) {
            const temp = list[rowIdx - 1];
            list[rowIdx - 1] = list[rowIdx];
            list[rowIdx] = temp;
        } else if (action === 'move_down' && groupType === 'weekly' && rowIdx < list.length - 1) {
            const temp = list[rowIdx + 1];
            list[rowIdx + 1] = list[rowIdx];
            list[rowIdx] = temp;
        } else if (action === 'delete_row') {
            if (groupType === 'monthly' && list.length <= 1) return;
            const [removed] = list.splice(rowIdx, 1);
            if (groupType === 'weekly' && removed?.id) {
                Object.keys(sharedBossConfig.selectedWeeklyByFrame).forEach((k) => {
                    delete sharedBossConfig.selectedWeeklyByFrame[k][removed.id];
                });
            }
            if (removed?.id) {
                Object.keys(sharedBossConfig.frameBossStateByFrame).forEach((k) => {
                    delete sharedBossConfig.frameBossStateByFrame[k][removed.id];
                });
            }
        }

        saveBossConfigToLocalStorage();
        closeRowContextMenu();
        const apiCard = document.getElementById('accountApiRightCard');
        if (apiCard) {
            applyApiCardFrameContent(apiCard, frameIdx);
            scheduleAccountApiCardLayoutSync();
        }
    };

    items.forEach((cfg) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = cfg.className;
        btn.dataset.ctxAction = cfg.action;
        btn.innerHTML = `<span class="${cfg.iconClass}">${cfg.icon}</span><span>${cfg.label}</span>`;
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            applyAction(cfg.action);
        });
        menu.appendChild(btn);
    });

    document.body.appendChild(menu);
    return menu;
}

function closeBossMetaPopup(apiCard) {
    activeMetaPopupTarget = null;
    const popup = apiCard?.querySelector('#accountApiMetaPopup');
    if (popup) {
        popup.classList.remove('open');
    }
}

function positionBossMetaPopupNearButton(apiCard, anchorBtn) {
    const popup = apiCard?.querySelector('#accountApiMetaPopup');
    const drawer = apiCard?.querySelector('#accountApiRightDrawerBox');
    if (!popup || !drawer) return;

    if (!anchorBtn || typeof anchorBtn.getBoundingClientRect !== 'function') {
        popup.style.left = '52px';
        popup.style.top = '12px';
        return;
    }

    const drawerRect = drawer.getBoundingClientRect();
    const btnRect = anchorBtn.getBoundingClientRect();
    const popupWidth = popup.offsetWidth || 248;
    const popupHeight = popup.offsetHeight || 176;
    const gap = 8;

    let left = btnRect.right - drawerRect.left + gap;
    if (left + popupWidth > drawerRect.width - 8) {
        left = btnRect.left - drawerRect.left - popupWidth - gap;
    }
    left = Math.max(8, Math.min(left, drawerRect.width - popupWidth - 8));

    const btnCenterY = btnRect.top - drawerRect.top + btnRect.height / 2;
    let top = Math.round(btnCenterY - popupHeight / 2);
    top = Math.max(8, Math.min(top, drawerRect.height - popupHeight - 8));

    popup.style.left = `${Math.round(left)}px`;
    popup.style.top = `${top}px`;
}

function openBossMetaPopup(apiCard, groupType, rowIdx, frameIdx, anchorBtn = null) {
    const popup = apiCard?.querySelector('#accountApiMetaPopup');
    if (!popup) return;

    const targetList = groupType === 'monthly' ? sharedBossConfig.monthly : sharedBossConfig.weekly;
    const boss = targetList[rowIdx];
    if (!boss) return;

    activeMetaPopupTarget = {
        groupType,
        rowIdx,
        frameIdx: normalizeFrameKey(frameIdx)
    };

    const imgInput = popup.querySelector('#accountApiMetaImageInput');
    const nameInput = popup.querySelector('#accountApiMetaNameInput');
    if (imgInput) imgInput.value = boss.imageUrl || '';
    if (nameInput) nameInput.value = boss.name || '';

    popup.classList.add('open');
    positionBossMetaPopupNearButton(apiCard, anchorBtn);
    if (imgInput) imgInput.focus();
}

function setSyncConfirmBoxOpen(nextOpen, apiCard = null) {
    isSyncConfirmBoxOpen = Boolean(nextOpen);
    const card = apiCard || document.getElementById('accountApiRightCard');
    const confirmBox = card?.querySelector('#accountApiSyncConfirmBox');
    if (confirmBox) {
        confirmBox.classList.toggle('open', isSyncConfirmBoxOpen);
    }
}

function toggleSyncConfirmBox() {
    setSyncConfirmBoxOpen(!isSyncConfirmBoxOpen);
}

function executeFrameSyncFromConfirm() {
    const frameKey = normalizeFrameKey(getCurrentActiveFrameIndex());
    const frameLabel = getCurrentActiveFrameLabel(frameKey);
    setSyncConfirmBoxOpen(false);

    if (typeof window.onAccountApiSyncConfirm === 'function') {
        window.onAccountApiSyncConfirm({ frameIndex: frameKey, frameLabel });
    }

    if (window.MapleNexonAPI && typeof window.MapleNexonAPI.syncSavedFrame === 'function') {
        window.MapleNexonAPI.syncSavedFrame(frameKey, { clearFirst: true }).catch((err) => {
            console.warn('[AccountAPI] 동기화 실행 실패:', err);
        });
    } else if (window.MapleNexonAPI && typeof window.MapleNexonAPI.syncForActiveFrame === 'function') {
        window.MapleNexonAPI.syncForActiveFrame(frameKey);
    }
}

function syncRightDrawerBoxState(apiCard) {
    const isOpen = Boolean(isRightDrawerBoxOpen);
    const drawer = apiCard?.querySelector('#accountApiRightDrawerBox');
    if (drawer) {
        drawer.classList.toggle('open', isOpen);
    }
    if (!isOpen) {
        closeBossMetaPopup(apiCard);
        closeRowContextMenu();
    } else {
        requestAnimationFrame(() => syncCustomWeeklyScrollbar(apiCard));
    }

    const toggleBtn = apiCard?.querySelector('#accountApiRightDrawerToggleBtn');
    if (toggleBtn) {
        toggleBtn.classList.toggle('drawer-open', isOpen);
    }

    setSyncConfirmBoxOpen(isSyncConfirmBoxOpen, apiCard);
}

function setRightDrawerBoxOpen(nextOpen) {
    isRightDrawerBoxOpen = Boolean(nextOpen);
    const apiCard = document.getElementById('accountApiRightCard');
    if (apiCard) {
        if (isRightDrawerBoxOpen) {
            renderBossSettingsDrawerContent(apiCard, getCurrentActiveFrameIndex());
        }
        syncRightDrawerBoxState(apiCard);
    }

    if (typeof window.onAccountApiRightDrawerToggle === 'function') {
        window.onAccountApiRightDrawerToggle({
            open: isRightDrawerBoxOpen,
            frameIndex: normalizeFrameKey(getCurrentActiveFrameIndex())
        });
    }
}

function toggleRightDrawerBox() {
    setRightDrawerBoxOpen(!isRightDrawerBoxOpen);
}

function refreshTopStatsBox(apiCard, frameIdx) {
    if (!apiCard) return;
    const summary = calculateFrameBossIncomeSummary(frameIdx);
    const allFramesSummary = calculateAllSixFramesTotalIncome();

    const weeklyValEl = apiCard.querySelector('#accountApiWeeklyStatsVal');
    const monthlyValEl = apiCard.querySelector('#accountApiMonthlyStatsVal');
    const monthTotalValEl = apiCard.querySelector('#accountApiMonthTotalStatsVal');
    const allFramesWeeklyValEl = apiCard.querySelector('#accountApiAllFramesWeeklyVal');
    const allFramesTotalValEl = apiCard.querySelector('#accountApiAllFramesTotalVal');

    if (weeklyValEl) weeklyValEl.textContent = summary.weeklyText;
    if (monthlyValEl) monthlyValEl.textContent = summary.monthlyText;
    if (monthTotalValEl) monthTotalValEl.textContent = summary.monthTotalText;
    if (allFramesWeeklyValEl) allFramesWeeklyValEl.textContent = allFramesSummary.totalWeeklyText;
    if (allFramesTotalValEl) allFramesTotalValEl.textContent = allFramesSummary.totalMonthText;
}

function createStatsVerticalColumn(
    titleText,
    valId,
    colClassName = 'account-api-stats-col',
    titleClassName = 'account-api-stats-col-title',
    valClassName = 'account-api-stats-col-val'
) {
    const col = document.createElement('div');
    col.className = colClassName;

    const title = document.createElement('span');
    title.className = titleClassName;
    title.textContent = titleText;

    const val = document.createElement('span');
    val.className = valClassName;
    val.id = valId;
    val.textContent = '0억';

    col.append(title, val);
    return col;
}

function createTopStatsBox() {
    const rowWrap = document.createElement('div');
    rowWrap.className = 'account-api-top-stats-row';
    rowWrap.id = 'accountApiTopStatsRow';

    const box = document.createElement('div');
    box.className = 'account-api-top-stats-box';
    box.id = 'accountApiTopStatsBox';

    const weeklyCol = createStatsVerticalColumn('주간 수익', 'accountApiWeeklyStatsVal');
    const divider1 = document.createElement('div');
    divider1.className = 'account-api-stats-divider';

    const monthlyCol = createStatsVerticalColumn('월간 수익', 'accountApiMonthlyStatsVal');
    const divider2 = document.createElement('div');
    divider2.className = 'account-api-stats-divider';

    const monthTotalCol = createStatsVerticalColumn('한달 수익', 'accountApiMonthTotalStatsVal');

    box.append(weeklyCol, divider1, monthlyCol, divider2, monthTotalCol);

    const allFramesBox = document.createElement('div');
    allFramesBox.className = 'account-api-all-frames-total-box';
    allFramesBox.id = 'accountApiAllFramesTotalBox';

    const allWeeklyCol = createStatsVerticalColumn(
        '총 주간 수익',
        'accountApiAllFramesWeeklyVal',
        'account-api-all-frames-col',
        'account-api-all-frames-title',
        'account-api-all-frames-val'
    );
    const divider3 = document.createElement('div');
    divider3.className = 'account-api-stats-divider';

    const allMonthCol = createStatsVerticalColumn(
        '총 한달 수익',
        'accountApiAllFramesTotalVal',
        'account-api-all-frames-col',
        'account-api-all-frames-title',
        'account-api-all-frames-val'
    );

    allFramesBox.append(allWeeklyCol, divider3, allMonthCol);

    rowWrap.append(box, allFramesBox);
    return rowWrap;
}

function updatePartyCount(groupType, sharedIdx, frameIdx, delta) {
    const frameKey = normalizeFrameKey(frameIdx);
    const targetList = groupType === 'monthly' ? sharedBossConfig.monthly : sharedBossConfig.weekly;
    const rawBoss = targetList[sharedIdx];
    if (!rawBoss) return;

    const currentEffective = getEffectiveBossForFrame(
        rawBoss,
        frameKey,
        groupType === 'monthly' ? 6 : 1
    );
    const nextPartySize = Math.max(1, Math.min(6, (Number(currentEffective.partySize) || 1) + delta));
    setFrameBossPartySize(frameKey, rawBoss, nextPartySize);

    const apiCard = document.getElementById('accountApiRightCard');
    if (apiCard) {
        applyApiCardFrameContent(apiCard, frameKey);
        scheduleAccountApiCardLayoutSync();
    }
}

function createEmptyFixedSlotElement() {
    const row = document.createElement('div');
    row.className = 'account-boss-row empty-slot';

    const imgBox = document.createElement('div');
    imgBox.className = 'account-boss-img-box empty-slot';

    const diffCell = document.createElement('div');
    diffCell.className = 'account-boss-diff-cell';

    const partyCell = document.createElement('div');
    partyCell.className = 'account-boss-party-cell';

    const priceCell = document.createElement('div');
    priceCell.className = 'account-boss-price-cell';

    row.append(imgBox, diffCell, partyCell, priceCell);
    return row;
}

function createBossRowElement(boss, groupType, sharedIdx, frameIdx) {
    const frameKey = normalizeFrameKey(frameIdx);
    const isMonthly = groupType === 'monthly';
    const effectiveBoss = getEffectiveBossForFrame(
        boss,
        frameKey,
        isMonthly ? 6 : 1,
        isMonthly
    );

    const row = document.createElement('div');
    row.className = 'account-boss-row';

    const imgBox = document.createElement('div');
    imgBox.className = 'account-boss-img-box';
    if (effectiveBoss.imageUrl) {
        const img = document.createElement('img');
        img.src = effectiveBoss.imageUrl;
        img.alt = effectiveBoss.name || effectiveBoss.id || '';
        imgBox.appendChild(img);
    }

    const diffCell = document.createElement('div');
    diffCell.className = 'account-boss-diff-cell';

    const configuredDiffs = getConfiguredDifficulties(effectiveBoss);
    const visibleDiffs =
        configuredDiffs.length > 0
            ? configuredDiffs
            : effectiveBoss.selectedDifficulty
              ? [effectiveBoss.selectedDifficulty]
              : [];

    visibleDiffs.forEach((diff) => {
        const isActive = effectiveBoss.selectedDifficulty === diff;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `account-boss-diff-btn diff-${diff}${isActive ? ' active' : ''}`;
        btn.textContent = diff;

        btn.addEventListener('click', () => {
            const targetList = groupType === 'monthly' ? sharedBossConfig.monthly : sharedBossConfig.weekly;
            const targetBoss = targetList[sharedIdx];
            if (!targetBoss) return;

            const currentEff = getEffectiveBossForFrame(
                targetBoss,
                frameKey,
                groupType === 'monthly' ? 6 : 1
            );
            const nextDiff = currentEff.selectedDifficulty === diff ? '' : diff;
            setFrameBossDifficulty(frameKey, targetBoss, nextDiff);

            const apiCard = document.getElementById('accountApiRightCard');
            if (apiCard) {
                applyApiCardFrameContent(apiCard, frameKey);
                scheduleAccountApiCardLayoutSync();
            }
        });

        diffCell.appendChild(btn);
    });

    const partyCell = document.createElement('div');
    partyCell.className = 'account-boss-party-cell';

    const pill = document.createElement('div');
    pill.className = 'account-boss-party-pill';

    const minusBtn = document.createElement('button');
    minusBtn.type = 'button';
    minusBtn.className = 'account-boss-party-btn';
    minusBtn.textContent = '−';
    minusBtn.addEventListener('click', () => updatePartyCount(groupType, sharedIdx, frameKey, -1));

    const valSpan = document.createElement('span');
    valSpan.className = 'account-boss-party-val';
    valSpan.textContent = String(Math.max(1, Math.min(6, Number(effectiveBoss.partySize) || 1)));

    const plusBtn = document.createElement('button');
    plusBtn.type = 'button';
    plusBtn.className = 'account-boss-party-btn';
    plusBtn.textContent = '+';
    plusBtn.addEventListener('click', () => updatePartyCount(groupType, sharedIdx, frameKey, 1));

    pill.append(minusBtn, valSpan, plusBtn);
    partyCell.appendChild(pill);

    const priceCell = document.createElement('div');
    priceCell.className = 'account-boss-price-cell';

    const splitPriceText = getSplitBossPriceText(effectiveBoss);
    const priceSpan = document.createElement('span');
    priceSpan.className = 'account-boss-price-text';
    priceSpan.textContent = splitPriceText;
    priceSpan.title = splitPriceText;
    priceCell.appendChild(priceSpan);

    row.append(imgBox, diffCell, partyCell, priceCell);
    return row;
}

function handleTopTabClick(tabMode, frameIdx) {
    const frameKey = normalizeFrameKey(frameIdx);
    const includeMonthly = tabMode === 'weekly_with_monthly';
    const day = getTodayDayOfMonth();
    const { weeklyAmount, monthlyAmount } = getFrameWeeklyAndMonthlyRawAmounts(frameKey);
    const addAmount = includeMonthly ? weeklyAmount + monthlyAmount : weeklyAmount;

    const selectedWeekly = getSelectedWeeklyBosses(frameKey)
        .map((entry) => entry.boss)
        .filter((b) => Boolean(b.selectedDifficulty && hasDifficultyPrice(b, b.selectedDifficulty)));
    const selectedMonthly = includeMonthly
        ? getEffectiveMonthlyBosses(frameKey)
              .map((entry) => entry.boss)
              .filter((b) => Boolean(b.selectedDifficulty && hasDifficultyPrice(b, b.selectedDifficulty)))
        : [];

    const payload = {
        frameIndex: frameKey,
        day,
        mode: tabMode,
        includeMonthly,
        weeklyAmount,
        monthlyAmount,
        amount: addAmount,
        label: includeMonthly ? '보스 주간+월간 수익' : '보스 주간 수익',
        weekly: cloneBossList(selectedWeekly),
        monthly: cloneBossList(selectedMonthly)
    };

    if (typeof window.onAccountApiBossAdd === 'function') {
        window.onAccountApiBossAdd(payload);
    }

    if (typeof window.addBossIncomeToAccountDay === 'function') {
        window.addBossIncomeToAccountDay(payload);
    }
}

function createTabChipButton(className, labelText, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = className;

    const span = document.createElement('span');
    span.className = 'account-api-tab-main';
    span.textContent = labelText;

    btn.appendChild(span);
    btn.addEventListener('click', onClick);
    return btn;
}

function createAccountApiCardTopTabs() {
    const topTabs = document.createElement('div');
    topTabs.className = 'account-api-card-top-tabs';
    topTabs.id = 'accountApiCardTopTabs';

    topTabs.append(
        createTabChipButton('account-api-tab-chip', '주간추가', () =>
            handleTopTabClick('weekly', getCurrentActiveFrameIndex())
        ),
        createTabChipButton('account-api-tab-chip', '월간포함', () =>
            handleTopTabClick('weekly_with_monthly', getCurrentActiveFrameIndex())
        )
    );
    return topTabs;
}

function createAccountApiCardRightTab() {
    const wrap = document.createElement('div');
    wrap.className = 'account-api-card-right-tab-wrap';
    wrap.id = 'accountApiCardRightTabWrap';

    const syncBtn = createTabChipButton(
        'account-api-tab-chip sync-chip',
        '동기화',
        (e) => {
            e.stopPropagation();
            toggleSyncConfirmBox();
        }
    );
    syncBtn.id = 'accountApiSyncTriggerBtn';

    const settingsBtn = createTabChipButton(
        'account-api-tab-chip click-only-chip',
        '보스설정',
        toggleRightDrawerBox
    );
    settingsBtn.id = 'accountApiRightDrawerToggleBtn';

    const confirmBox = document.createElement('div');
    confirmBox.className = 'account-api-sync-confirm-box';
    confirmBox.id = 'accountApiSyncConfirmBox';
    confirmBox.addEventListener('click', (e) => e.stopPropagation());

    const msgEl = document.createElement('div');
    msgEl.className = 'account-api-sync-confirm-msg';
    msgEl.textContent = '동기화하시겠습니까?';

    const actionsEl = document.createElement('div');
    actionsEl.className = 'account-api-sync-confirm-actions';

    const yesBtn = document.createElement('button');
    yesBtn.type = 'button';
    yesBtn.className = 'account-api-sync-confirm-btn yes';
    yesBtn.textContent = '예';
    yesBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        executeFrameSyncFromConfirm();
    });

    const noBtn = document.createElement('button');
    noBtn.type = 'button';
    noBtn.className = 'account-api-sync-confirm-btn no';
    noBtn.textContent = '아니오';
    noBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setSyncConfirmBoxOpen(false);
    });

    actionsEl.append(yesBtn, noBtn);
    confirmBox.append(msgEl, actionsEl);

    wrap.append(syncBtn, settingsBtn, confirmBox);
    return wrap;
}

function createDrawerBossRow(boss, groupType, rowIdx, frameIdx, isWeeklyMaxReached) {
    const isWeekly = groupType === 'weekly';
    const isSelected = isWeekly ? isWeeklyBossCheckedForFrame(frameIdx, boss, rowIdx) : true;
    const isRowDisabled = isWeekly && !isSelected && isWeeklyMaxReached;

    const row = document.createElement('div');
    row.className = `account-api-drawer-row${isRowDisabled ? ' disabled-row' : ''}`;

    row.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        ensureRowContextMenuElement();
        openRowContextMenu(e.clientX, e.clientY, { groupType, rowIdx, frameIdx });
    });

    const imgBtn = document.createElement('button');
    imgBtn.type = 'button';
    imgBtn.className = 'account-api-drawer-img-box';
    imgBtn.disabled = isRowDisabled;
    imgBtn.title = boss.name ? `${boss.name} 이미지/이름 설정` : '이미지/이름 설정';

    if (boss.imageUrl) {
        const img = document.createElement('img');
        img.src = boss.imageUrl;
        img.alt = boss.name || boss.id || '';
        imgBtn.appendChild(img);
    } else {
        const ph = document.createElement('span');
        ph.className = 'account-api-drawer-img-placeholder';
        ph.textContent = '+';
        imgBtn.appendChild(ph);
    }

    imgBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isRowDisabled) return;
        const apiCard = document.getElementById('accountApiRightCard');
        if (apiCard) {
            openBossMetaPopup(apiCard, groupType, rowIdx, frameIdx, imgBtn);
        }
    });

    const priceInputsWrap = document.createElement('div');
    priceInputsWrap.className = 'account-api-drawer-price-inputs';

    ALL_DIFFICULTIES.forEach((diff) => {
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'account-api-drawer-price-input';
        input.placeholder = DIFFICULTY_KOREAN_LABELS[diff];
        input.value = boss.difficultyPrices?.[diff] || '';
        input.disabled = isRowDisabled;

        let isDirty = false;
        let committedInSession = false;

        const commitPriceValue = () => {
            if (committedInSession) return;
            committedInSession = true;

            const rawVal = String(input.value || '').trim();
            const targetList = isWeekly ? sharedBossConfig.weekly : sharedBossConfig.monthly;
            const targetBoss = targetList[rowIdx];
            if (!targetBoss) return;

            targetBoss.difficultyPrices = {
                ...createEmptyPricesMap(targetBoss.difficultyPrices || {}),
                [diff]: rawVal
            };

            const validDiffs = getConfiguredDifficulties(targetBoss);
            if (!validDiffs.includes(targetBoss.selectedDifficulty)) {
                targetBoss.selectedDifficulty = validDiffs[0] || '';
            }

            saveBossConfigToLocalStorage();

            if (rawVal) {
                input.value = rawVal;
            }

            const apiCard = document.getElementById('accountApiRightCard');
            if (apiCard) {
                refreshTopStatsBox(apiCard, frameIdx);
                const inner = apiCard.querySelector('#accountApiCardInner');
                if (inner) {
                    const frameKey = normalizeFrameKey(frameIdx);
                    const weeklyGroup = inner.querySelector('.account-boss-group.weekly-group');
                    const monthlyGroup = inner.querySelector('.account-boss-group.monthly-group');
                    if (weeklyGroup) {
                        weeklyGroup.innerHTML = '';
                        const selectedEntries = getSelectedWeeklyBosses(frameKey).slice(0, FIXED_WEEKLY_SLOT_COUNT);
                        for (let slotIdx = 0; slotIdx < FIXED_WEEKLY_SLOT_COUNT; slotIdx += 1) {
                            const entry = selectedEntries[slotIdx];
                            weeklyGroup.appendChild(
                                entry
                                    ? createBossRowElement(entry.boss, 'weekly', entry.sharedIdx, frameKey)
                                    : createEmptyFixedSlotElement()
                            );
                        }
                    }
                    if (monthlyGroup) {
                        monthlyGroup.innerHTML = '';
                        getEffectiveMonthlyBosses(frameKey).forEach((entry) => {
                            monthlyGroup.appendChild(
                                createBossRowElement(entry.boss, 'monthly', entry.sharedIdx, frameKey)
                            );
                        });
                    }
                }
            }
        };

        // ── 엑셀식 셀 동작 ──
        // 기본: readOnly(선택 상태, 커서 없음, 기존 값 그대로 표시)
        // 글자 입력: 기존 값 지우고 새 값 입력 / Del·Backspace·Esc: 값 삭제
        // 더블클릭·Enter·F2: 기존 값 유지한 채 편집
        input.readOnly = true;

        const startEdit = (keepValue) => {
            input.readOnly = false;
            if (!keepValue) input.value = '';
            isDirty = !keepValue;
            committedInSession = false;
        };

        const endEdit = () => {
            input.readOnly = true;
        };

        const clearCell = () => {
            input.value = '';
            isDirty = true;
            committedInSession = false;
            commitPriceValue();
            endEdit();
        };

        input.addEventListener('focus', () => {
            isDirty = false;
            committedInSession = false;
            if (input.readOnly) input.select();
        });

        input.addEventListener('dblclick', () => {
            if (!input.readOnly) return;
            startEdit(true);
            const len = input.value.length;
            input.setSelectionRange(len, len);
        });

        input.addEventListener('input', () => {
            isDirty = true;
            committedInSession = false;
        });

        input.addEventListener('keydown', (e) => {
            if (input.readOnly) {
                // 선택 상태
                if (e.key === 'Delete' || e.key === 'Backspace' || e.key === 'Escape') {
                    e.preventDefault();
                    clearCell();
                } else if (e.key === 'Enter' || e.key === 'F2') {
                    e.preventDefault();
                    startEdit(true);
                    const len = input.value.length;
                    input.setSelectionRange(len, len);
                } else if (
                    (e.ctrlKey || e.metaKey) && !e.altKey && String(e.key).toLowerCase() === 'v'
                ) {
                    startEdit(false); // 붙여넣기: 기존 값 교체
                } else if (
                    !e.ctrlKey && !e.metaKey && !e.altKey &&
                    (String(e.key).length === 1 || e.key === 'Process' || e.keyCode === 229)
                ) {
                    startEdit(false); // 타이핑 시작: 기존 값 삭제 후 새 값 입력 (한글 IME 포함)
                }
            } else {
                // 편집 상태
                if (e.key === 'Enter') {
                    e.preventDefault();
                    commitPriceValue();
                    endEdit();
                    input.blur();
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    clearCell();
                    input.blur();
                }
            }
        });

        input.addEventListener('blur', () => {
            if (!input.readOnly && (isDirty || String(input.value || '').trim() !== '')) {
                commitPriceValue();
            } else {
                const targetList = isWeekly ? sharedBossConfig.weekly : sharedBossConfig.monthly;
                const targetBoss = targetList[rowIdx];
                input.value = targetBoss?.difficultyPrices?.[diff] || '';
            }
            endEdit();
        });

        priceInputsWrap.appendChild(input);
    });

    const checkCell = document.createElement('div');
    checkCell.className = 'account-api-drawer-check-cell';

    if (isWeekly) {
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'account-api-drawer-checkbox';
        checkbox.checked = isSelected;
        checkbox.disabled = isRowDisabled;

        checkbox.addEventListener('change', (e) => {
            const targetBoss = sharedBossConfig.weekly[rowIdx];
            if (!targetBoss) return;

            if (!setWeeklyBossCheckedForFrame(frameIdx, targetBoss, rowIdx, e.target.checked)) {
                e.target.checked = false;
                return;
            }

            const apiCard = document.getElementById('accountApiRightCard');
            if (apiCard) {
                applyApiCardFrameContent(apiCard, frameIdx);
                scheduleAccountApiCardLayoutSync();
            }
        });

        checkCell.appendChild(checkbox);
    }

    row.append(imgBtn, priceInputsWrap, checkCell);
    return row;
}

function renderBossSettingsDrawerContent(apiCard, frameIdx) {
    if (!apiCard) return;
    const frameKey = normalizeFrameKey(frameIdx);
    ensureFrameWeeklySelectionMap(frameKey);

    const weeklyScroll = apiCard.querySelector('#accountApiDrawerWeeklyScroll');
    const monthlyFixed = apiCard.querySelector('#accountApiDrawerMonthlyFixed');
    if (!weeklyScroll || !monthlyFixed) return;

    const prevScrollTop = weeklyScroll.scrollTop;
    const isWeeklyMaxReached = getSelectedWeeklyCount(frameKey) >= MAX_SELECTED_WEEKLY_BOSSES;

    weeklyScroll.innerHTML = '';
    sharedBossConfig.weekly.forEach((boss, idx) => {
        weeklyScroll.appendChild(
            createDrawerBossRow(boss, 'weekly', idx, frameKey, isWeeklyMaxReached)
        );
    });
    weeklyScroll.scrollTop = prevScrollTop;

    monthlyFixed.innerHTML = '';
    sharedBossConfig.monthly.slice(0, 1).forEach((boss, idx) => {
        monthlyFixed.appendChild(
            createDrawerBossRow(boss, 'monthly', idx, frameKey, false)
        );
    });

    requestAnimationFrame(() => syncCustomWeeklyScrollbar(apiCard));
}

function createAccountApiRightDrawerBox() {
    ensureRowContextMenuElement();

    const drawer = document.createElement('div');
    drawer.className = 'account-api-right-drawer-box';
    drawer.id = 'accountApiRightDrawerBox';

    drawer.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        ensureRowContextMenuElement();
        openRowContextMenu(e.clientX, e.clientY, {
            groupType: 'weekly',
            rowIdx: null,
            frameIdx: getCurrentActiveFrameIndex()
        });
    });

    const headerBar = document.createElement('div');
    headerBar.className = 'account-api-drawer-header-bar';

    const bossHead = document.createElement('span');
    bossHead.className = 'account-api-drawer-col-boss';
    bossHead.textContent = '보스';

    const diffHeaders = document.createElement('div');
    diffHeaders.className = 'account-api-drawer-diff-headers';
    ALL_DIFFICULTIES.forEach((diff) => {
        const badge = document.createElement('span');
        badge.className = `account-api-drawer-head-badge diff-${diff}`;
        badge.textContent = diff;
        diffHeaders.appendChild(badge);
    });

    const checkHead = document.createElement('span');
    checkHead.className = 'account-api-drawer-check-head';

    headerBar.append(bossHead, diffHeaders, checkHead);

    const body = document.createElement('div');
    body.className = 'account-api-drawer-body';
    body.id = 'accountApiDrawerBody';

    const weeklyWrap = document.createElement('div');
    weeklyWrap.className = 'account-api-drawer-weekly-wrap';

    const weeklyScroll = document.createElement('div');
    weeklyScroll.className = 'account-api-drawer-weekly-scroll';
    weeklyScroll.id = 'accountApiDrawerWeeklyScroll';

    const customTrack = document.createElement('div');
    customTrack.className = 'account-api-custom-scrollbar-track';
    customTrack.id = 'accountApiCustomScrollbarTrack';

    const customThumb = document.createElement('div');
    customThumb.className = 'account-api-custom-scrollbar-thumb';
    customThumb.id = 'accountApiCustomScrollbarThumb';

    customTrack.appendChild(customThumb);
    weeklyScroll.addEventListener(
        'scroll',
        () => syncCustomWeeklyScrollbar(document.getElementById('accountApiRightCard')),
        { passive: true }
    );

    weeklyWrap.append(weeklyScroll, customTrack);

    const monthlyFixed = document.createElement('div');
    monthlyFixed.className = 'account-api-drawer-monthly-fixed';
    monthlyFixed.id = 'accountApiDrawerMonthlyFixed';

    body.append(weeklyWrap, monthlyFixed);

    const popup = document.createElement('div');
    popup.className = 'account-api-meta-popup';
    popup.id = 'accountApiMetaPopup';

    const popupTitle = document.createElement('div');
    popupTitle.className = 'account-api-meta-popup-title';
    popupTitle.textContent = '보스 이미지 · 이름 설정';

    const imgField = document.createElement('div');
    imgField.className = 'account-api-meta-field';
    const imgLabel = document.createElement('label');
    imgLabel.className = 'account-api-meta-label';
    imgLabel.textContent = '이미지 링크';
    const imgInput = document.createElement('input');
    imgInput.type = 'text';
    imgInput.className = 'account-api-meta-input';
    imgInput.id = 'accountApiMetaImageInput';
    imgInput.placeholder = 'https://...';
    imgField.append(imgLabel, imgInput);

    const nameField = document.createElement('div');
    nameField.className = 'account-api-meta-field';
    const nameLabel = document.createElement('label');
    nameLabel.className = 'account-api-meta-label';
    nameLabel.textContent = '보스이름';
    const nameInput = document.createElement('input');
    nameInput.type = 'text';
    nameInput.className = 'account-api-meta-input';
    nameInput.id = 'accountApiMetaNameInput';
    nameInput.placeholder = '보스 이름 입력';
    nameField.append(nameLabel, nameInput);

    const submitBossMetaPopup = () => {
        if (!activeMetaPopupTarget) return;
        const { groupType, rowIdx, frameIdx } = activeMetaPopupTarget;
        const targetList = groupType === 'monthly' ? sharedBossConfig.monthly : sharedBossConfig.weekly;
        const targetBoss = targetList[rowIdx];
        if (!targetBoss) return;

        targetBoss.imageUrl = imgInput.value.trim();
        targetBoss.name = nameInput.value.trim();
        saveBossConfigToLocalStorage();

        const apiCard = document.getElementById('accountApiRightCard');
        if (apiCard) {
            closeBossMetaPopup(apiCard);
            applyApiCardFrameContent(apiCard, frameIdx);
            scheduleAccountApiCardLayoutSync();
        }
    };

    const handleMetaInputKeydown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            submitBossMetaPopup();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            closeBossMetaPopup(document.getElementById('accountApiRightCard'));
        }
    };

    imgInput.addEventListener('keydown', handleMetaInputKeydown);
    nameInput.addEventListener('keydown', handleMetaInputKeydown);

    const actions = document.createElement('div');
    actions.className = 'account-api-meta-actions';

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'account-api-meta-btn';
    cancelBtn.textContent = '취소';
    cancelBtn.addEventListener('click', () => {
        closeBossMetaPopup(document.getElementById('accountApiRightCard'));
    });

    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'account-api-meta-btn primary';
    saveBtn.textContent = '적용';
    saveBtn.addEventListener('click', submitBossMetaPopup);

    actions.append(cancelBtn, saveBtn);
    popup.append(popupTitle, imgField, nameField, actions);

    drawer.append(headerBar, body, popup);
    return drawer;
}

function createAccountApiRightCard() {
    const card = document.createElement('div');
    card.className = 'account-api-right-card';
    card.id = 'accountApiRightCard';

    const topStatsRow = createTopStatsBox();
    const topTabs = createAccountApiCardTopTabs();
    const rightTabWrap = createAccountApiCardRightTab();
    const drawerBox = createAccountApiRightDrawerBox();

    const inner = document.createElement('div');
    inner.className = 'account-api-card-inner';
    inner.id = 'accountApiCardInner';

    card.append(topStatsRow, topTabs, rightTabWrap, inner, drawerBox);
    return card;
}

function applyApiCardFrameContent(apiCard, activeIdx) {
    const inner = apiCard.querySelector('#accountApiCardInner');
    if (!inner) return;

    const frameKey = normalizeFrameKey(activeIdx);
    ensureFrameWeeklySelectionMap(frameKey);
    ensureFrameBossStateMap(frameKey);

    const frameName = getCurrentActiveFrameLabel(frameKey);

    inner.dataset.frameIndex = String(frameKey);
    inner.dataset.frameLabel = frameName;
    inner.innerHTML = '';

    const weeklyGroup = document.createElement('div');
    weeklyGroup.className = 'account-boss-group weekly-group';

    const selectedEntries = getSelectedWeeklyBosses(frameKey).slice(0, FIXED_WEEKLY_SLOT_COUNT);
    for (let slotIdx = 0; slotIdx < FIXED_WEEKLY_SLOT_COUNT; slotIdx += 1) {
        const entry = selectedEntries[slotIdx];
        if (entry) {
            weeklyGroup.appendChild(
                createBossRowElement(entry.boss, 'weekly', entry.sharedIdx, frameKey)
            );
        } else {
            weeklyGroup.appendChild(createEmptyFixedSlotElement());
        }
    }

    const monthlyGroup = document.createElement('div');
    monthlyGroup.className = 'account-boss-group monthly-group';
    getEffectiveMonthlyBosses(frameKey).forEach((entry) => {
        monthlyGroup.appendChild(
            createBossRowElement(entry.boss, 'monthly', entry.sharedIdx, frameKey)
        );
    });

    inner.append(weeklyGroup, monthlyGroup);
    renderBossSettingsDrawerContent(apiCard, frameKey);
    refreshTopStatsBox(apiCard, frameKey);
    syncRightDrawerBoxState(apiCard);
}

window.setAccountApiBossPreset = function setAccountApiBossPreset(
    frameIdx,
    presetData,
    applyImmediately = true
) {
    const frameKey = normalizeFrameKey(frameIdx);
    if (Array.isArray(presetData?.weekly)) {
        sharedBossConfig.apiPreset.weekly = cloneBossList(presetData.weekly, 1);
        if (applyImmediately) {
            sharedBossConfig.weekly = cloneBossList(presetData.weekly, 1);
            sharedBossConfig.selectedWeeklyByFrame = {};
            sharedBossConfig.frameBossStateByFrame = {};
        }
    }
    if (Array.isArray(presetData?.monthly)) {
        sharedBossConfig.apiPreset.monthly = cloneBossList(presetData.monthly, 6);
        if (applyImmediately) {
            sharedBossConfig.monthly = cloneBossList(presetData.monthly, 6);
            sharedBossConfig.frameBossStateByFrame = {};
        }
    }
    if (applyImmediately) {
        saveBossConfigToLocalStorage();
        if (normalizeFrameKey(getCurrentActiveFrameIndex()) === frameKey) {
            const apiCard = document.getElementById('accountApiRightCard');
            if (apiCard) {
                applyApiCardFrameContent(apiCard, frameKey);
                scheduleAccountApiCardLayoutSync();
            }
        }
    }
};

window.resetAccountApiBossToPreset = function resetAccountApiBossToPreset(
    frameIdx = getCurrentActiveFrameIndex()
) {
    const frameKey = normalizeFrameKey(frameIdx);
    sharedBossConfig.weekly = cloneBossList(sharedBossConfig.apiPreset.weekly, 1);
    sharedBossConfig.monthly = cloneBossList(sharedBossConfig.apiPreset.monthly, 6);
    sharedBossConfig.selectedWeeklyByFrame = {};
    sharedBossConfig.frameBossStateByFrame = {};
    saveBossConfigToLocalStorage();

    if (normalizeFrameKey(getCurrentActiveFrameIndex()) === frameKey) {
        const apiCard = document.getElementById('accountApiRightCard');
        if (apiCard) {
            applyApiCardFrameContent(apiCard, frameKey);
            scheduleAccountApiCardLayoutSync();
        }
    }
};

window.syncNexonBossesForFrame = function syncNexonBossesForFrame(
    frameIdx,
    bossScheduleList = [],
    { clearFirst = false } = {}
) {
    const idx = normalizeFrameKey(frameIdx);
    const validDiffs = ['EASY', 'NORMAL', 'HARD', 'CHAOS', 'EXTREME'];
    const korDiffMap = {
        '이지': 'EASY',
        '노말': 'NORMAL',
        '하드': 'HARD',
        '카오스': 'CHAOS',
        '익스트림': 'EXTREME'
    };

    if (clearFirst) {
        sharedBossConfig.selectedWeeklyByFrame[idx] = {};
    }

    const findMatchingWeeklyRowIndex = (targetKey) => {
        const rawTrimmed = String(targetKey || '').trim();
        if (!rawTrimmed) return -1;

        const exactIdx = sharedBossConfig.weekly.findIndex(
            (b) => b && ((b.name || '').trim() === rawTrimmed || (b.id || '').trim() === rawTrimmed)
        );
        if (exactIdx >= 0) return exactIdx;

        const normTarget = normalizeBossMatchKey(rawTrimmed);
        if (!normTarget) return -1;

        return sharedBossConfig.weekly.findIndex((b) => {
            if (!b) return false;
            const normName = normalizeBossMatchKey(b.name);
            const normId = normalizeBossMatchKey(b.id);
            return (
                (normName &&
                    (normName === normTarget ||
                        normName.includes(normTarget) ||
                        normTarget.includes(normName))) ||
                (normId && normId === normTarget)
            );
        });
    };

    (Array.isArray(bossScheduleList) ? bossScheduleList : []).forEach((item) => {
        if (!item) return;
        const targetKey = String(item.bossName || item.name || item.bossId || item.id || '').trim();
        if (!targetKey) return;

        const rawDiff = String(item.difficulty || item.selectedDifficulty || '').trim();
        const normalizedDiff = korDiffMap[rawDiff] || rawDiff.toUpperCase();
        const isMonthly = item.isMonthly === true || item.cycle === 'bossMonthly';

        if (isMonthly) {
            const normTarget = normalizeBossMatchKey(targetKey);
            const monthlyRowIdx = sharedBossConfig.monthly.findIndex((b) => {
                if (!b) return false;
                const normName = normalizeBossMatchKey(b.name);
                return (
                    (b.name || '').trim() === targetKey ||
                    (normTarget &&
                        normName &&
                        (normName === normTarget ||
                            normName.includes(normTarget) ||
                            normTarget.includes(normName)))
                );
            });
            const monthlyBoss =
                sharedBossConfig.monthly[monthlyRowIdx >= 0 ? monthlyRowIdx : 0];
            if (monthlyBoss && validDiffs.includes(normalizedDiff)) {
                setFrameBossDifficulty(idx, monthlyBoss, normalizedDiff);
            }
            return;
        }

        const rowIdx = findMatchingWeeklyRowIndex(targetKey);
        if (rowIdx < 0) return;

        const boss = sharedBossConfig.weekly[rowIdx];
        setWeeklyBossCheckedForFrame(idx, boss, rowIdx, item.checked !== false);

        if (validDiffs.includes(normalizedDiff)) {
            setFrameBossDifficulty(idx, boss, normalizedDiff);
        }
    });

    nexonSyncedByFrame[idx] = true;
    saveBossConfigToLocalStorage();
    renderAccountApiCard({ force: true });
    return true;
};

function renderAccountApiCard(options = {}) {
    const { force = false } = options;
    loadBossConfigFromLocalStorage();
    injectAccountApiStyles();

    const monthRow = document.querySelector('#accountBelowArea .account-month-row');
    if (!monthRow) return;

    let apiCard = monthRow.querySelector('.account-api-right-card');
    const wasMissing = !apiCard;
    if (!apiCard) {
        apiCard = createAccountApiRightCard();
        monthRow.appendChild(apiCard);
    }

    const activeIdx = normalizeFrameKey(getCurrentActiveFrameIndex());
    if (!isApiCardAllowedForCurrentFrame()) {
        apiCard.style.display = 'none';
        return;
    }

    apiCard.style.display = '';

    const hasRows = Boolean(apiCard.querySelector('.account-boss-row'));
    if (force || wasMissing || !hasRows || lastRenderedApiFrameIndex !== activeIdx) {
        if (lastRenderedApiFrameIndex !== activeIdx) {
            setSyncConfirmBoxOpen(false, apiCard);
        }
        // 자동 호출 제거: 재화관리 '동기화' 버튼 -> 확인창 '예' 클릭 시에만 동기화 실행
        applyApiCardFrameContent(apiCard, activeIdx);
        lastRenderedApiFrameIndex = activeIdx;
    } else {
        renderBossSettingsDrawerContent(apiCard, activeIdx);
        refreshTopStatsBox(apiCard, activeIdx);
        syncRightDrawerBoxState(apiCard);
    }

    attachAccountApiLayoutObservers();
    scheduleAccountApiCardLayoutSync();
}

window.renderAccountApiCard = renderAccountApiCard;

document.addEventListener('DOMContentLoaded', () => {
    loadBossConfigFromLocalStorage();
    renderAccountApiCard({ force: true });
});