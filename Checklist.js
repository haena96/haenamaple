/* =========================================================
    [홈 대시보드 - 두 번째 카드 및 통합 코어] 캐릭터 사이드바 · 체크리스트 모듈
   ========================================================= */
(function () {
    const STYLE_ID = 'shinnagongDashboardStyles';
    const ROOT_ID = 'shinnagongDashboardRoot';
    const STORAGE_KEY = 'shinnagongDashboardChecklistState_v1';
    const OCID_CACHE_STORAGE_KEY = 'shinnagongDashboardOcidCache_v1';

    const GAP_OUTER = 16;
    const GAP_INNER = 16;

    const COLORS_SHIN = {
        DASHBOARD_BG: '#fff1ee',
        OUTER_CARD_BG: '#fae3dd',
        RIGHT_CARD_BG: '#f9e2dc',
        WARM_WHITE: '#fffdfb',
        SHEET_BG: '#fffaf7',
        SUB_PANEL_BG: 'rgba(255, 253, 251, 0.72)',
        SERVER_TITLE_COLOR: '#78584b',
        TAB_UNDERLINE_COLOR: '#c29382',
        TEXT_MAIN: '#5e463e',
        TEXT_MUTED: '#8e6f65',
        TEXT_PLACEHOLDER: '#c49d93',
        SCROLL_TRACK_BG: '#faf0ec',
        SCROLL_THUMB_BG: '#cfa99c',
        SCROLL_THUMB_HOVER: '#bd9385',
        COUNT_BG_SOFT: '#ffece8',
        ACTIVE_ACCENT_BG: '#d48c7e',
        ACTIVE_ACCENT_SHADOW: 'rgba(212, 140, 126, 0.28)',
        PASTEL_RED: '#d97a72',
        PASTEL_BLUE: '#6f96c7',
        NAV_BORDER: '#e6c3ba',
        NAV_HOVER_BG: '#ffe8e2',
        POPUP_BG: '#fff9f7',
        POPUP_BORDER: '#f0c5bc',
        POPUP_SHADOW: 'rgba(168, 92, 76, 0.16)',
        POPUP_INPUT_BORDER: '#f0c4ba',
        MEMBER_HOVER_BG: 'rgba(255, 253, 251, 0.85)',
        MEMBER_ACTIVE_SHADOW: 'rgba(155, 96, 80, 0.09)',
        COUNT_BOX_BG: '#ffece8',
        COUNT_BOX_BORDER: '#e6c3ba',
        SIDEBAR_DIVIDER: '#e8c7bf',
        QUICK_ACTIVE_BG: '#f6dcd5',
        CTX_SHADOW: 'rgba(157, 43, 88, 0.16)',
        CTX_HOVER_BG: '#ffe3dd',
        CTX_DELETE: '#b8294f',
        CTX_DIVIDER: '#f3d2ca',
        CTX_INPUT_BORDER: '#ecc0b6',
        SHEET_SHADOW: 'rgba(120, 88, 75, 0.14)',
        SHEET_BORDER: '#f7e4df',
        CHIP_BORDER: '#ebd0c9',
        CHIP_HOVER_BG: '#fff5f2',
        CHIP_HOVER_BORDER: '#e2bfb6',
        CHIP_HOVER_UNDERLINE: '#dec0b8',
        CHIP_ACTIVE_BG: '#f6dcd6',
        CHIP_COUNT_BG: 'rgba(120, 88, 75, 0.08)',
        CHIP_COUNT_ACTIVE_BG: 'rgba(255, 253, 251, 0.78)',
        ROW_BORDER: '#f5dfd9',
        ROW_HOVER_BG: 'rgba(250, 227, 221, 0.25)',
        ROW_DETAIL_BG: 'rgba(246, 220, 213, 0.45)',
        CHK_BORDER: '#e2b5aa',
        BADGE_BG: '#f6e7e2',
        BADGE_BORDER: '#e8c8c0',
        SUB_BADGE_BG: '#f8e4de',
        SUB_BADGE_BORDER: '#ecc6bd',
        DRAWER_BORDER: '#e6bfb5',
        DRAWER_SHADOW: 'rgba(120, 88, 75, 0.18)',
        DRAWER_DIVIDER: '#f3dcd5',
        CLOSE_BTN_BG: '#fff7f5',
        CLOSE_BTN_HOVER: '#ffe5df',
        FIELD_BG: '#fffaf8',
        STEP_ROW_BORDER: '#f4dfd9',
        STEP_DEL_COLOR: '#b87a70',
        MEMO_TEXTAREA_BORDER: '#f0d7d0'
    };

    const COLORS_CHOUNG = {
        DASHBOARD_BG: '#eef5f9',
        OUTER_CARD_BG: '#dcebf3',
        RIGHT_CARD_BG: '#d8e9f2',
        WARM_WHITE: '#fbfdfe',
        SHEET_BG: '#f6fafc',
        SUB_PANEL_BG: 'rgba(251, 253, 254, 0.84)',
        SERVER_TITLE_COLOR: '#44606f',
        TAB_UNDERLINE_COLOR: '#7fb0cc',
        TEXT_MAIN: '#3a5666',
        TEXT_MUTED: '#678494',
        TEXT_PLACEHOLDER: '#9db8c6',
        SCROLL_TRACK_BG: '#e9f2f7',
        SCROLL_THUMB_BG: '#b2d0e0',
        SCROLL_THUMB_HOVER: '#9cc0d3',
        COUNT_BG_SOFT: '#e4eff5',
        ACTIVE_ACCENT_BG: '#78aac9',
        ACTIVE_ACCENT_SHADOW: 'rgba(120, 170, 201, 0.28)',
        PASTEL_RED: '#d97e7a',
        PASTEL_BLUE: '#6a9bc4',
        NAV_BORDER: '#c3dce9',
        NAV_HOVER_BG: '#e6f1f7',
        POPUP_BG: '#f8fbfd',
        POPUP_BORDER: '#c3dce9',
        POPUP_SHADOW: 'rgba(58, 86, 102, 0.12)',
        POPUP_INPUT_BORDER: '#b2d0e0',
        MEMBER_HOVER_BG: 'rgba(251, 253, 254, 0.92)',
        MEMBER_ACTIVE_SHADOW: 'rgba(58, 86, 102, 0.08)',
        COUNT_BOX_BG: '#e4eff5',
        COUNT_BOX_BORDER: '#c3dce9',
        SIDEBAR_DIVIDER: '#cfe2ec',
        QUICK_ACTIVE_BG: '#dcebf3',
        CTX_SHADOW: 'rgba(58, 86, 102, 0.14)',
        CTX_HOVER_BG: '#e6f1f7',
        CTX_DELETE: '#be425c',
        CTX_DIVIDER: '#dbeaf2',
        CTX_INPUT_BORDER: '#b2d0e0',
        SHEET_SHADOW: 'rgba(58, 86, 102, 0.1)',
        SHEET_BORDER: '#e0edf4',
        CHIP_BORDER: '#cbe0ec',
        CHIP_HOVER_BG: '#f0f7fa',
        CHIP_HOVER_BORDER: '#b2d0e0',
        CHIP_HOVER_UNDERLINE: '#9cc0d3',
        CHIP_ACTIVE_BG: '#dcebf3',
        CHIP_COUNT_BG: 'rgba(58, 86, 102, 0.08)',
        CHIP_COUNT_ACTIVE_BG: 'rgba(251, 253, 254, 0.9)',
        ROW_BORDER: '#e5f0f6',
        ROW_HOVER_BG: 'rgba(220, 235, 243, 0.4)',
        ROW_DETAIL_BG: 'rgba(195, 220, 233, 0.45)',
        CHK_BORDER: '#a9c9db',
        BADGE_BG: '#e6f1f7',
        BADGE_BORDER: '#c3dce9',
        SUB_BADGE_BG: '#e4eff5',
        SUB_BADGE_BORDER: '#c3dce9',
        DRAWER_BORDER: '#b2d0e0',
        DRAWER_SHADOW: 'rgba(58, 86, 102, 0.14)',
        DRAWER_DIVIDER: '#e0edf4',
        CLOSE_BTN_BG: '#f3f8fb',
        CLOSE_BTN_HOVER: '#dcebf3',
        FIELD_BG: '#f7fafc',
        STEP_ROW_BORDER: '#e0edf4',
        STEP_DEL_COLOR: '#738f9f',
        MEMO_TEXTAREA_BORDER: '#cde2ed'
    };

    function isChoungDashboardMode() {
        return !!(window.MapleMode && window.MapleMode.isChoung) || document.body.classList.contains('mode-choung');
    }

    function getActiveColors() {
        return isChoungDashboardMode() ? COLORS_CHOUNG : COLORS_SHIN;
    }

    const COLORS = getActiveColors();

    // =========================================================
    // [API 키] 코드에 넣지 않고 사이드바 '🔑 API키 설정'에서 입력한 값을 사용
    // =========================================================
    const DASHBOARD_API_KEYS = (function () {
        const M = window.MapleMode;
        const saved = (M && M.getApiKeys) ? M.getApiKeys() : {};
        return {
            primaryIdKey: saved.primaryIdKey || '',
            secondIdKey: saved.secondIdKey || ''
        };
    })();

    const CHARACTER_API_KEY_MAP = (function () {
        const map = {
            '신나공': DASHBOARD_API_KEYS.primaryIdKey,
            '탐나공': DASHBOARD_API_KEYS.primaryIdKey,
            '샘나공': DASHBOARD_API_KEYS.primaryIdKey,
            '재밋공': DASHBOARD_API_KEYS.primaryIdKey,
            '서든잘하는': DASHBOARD_API_KEYS.primaryIdKey,
            '개쓰레기': DASHBOARD_API_KEYS.primaryIdKey,
            '해민니': DASHBOARD_API_KEYS.primaryIdKey,
            '해림해태래태': DASHBOARD_API_KEYS.secondIdKey,
            '서기였던': DASHBOARD_API_KEYS.secondIdKey
        };

        const M = window.MapleMode;
        if (M && M.isChoung && M.choungCharacters) {
            ['scania', 'farming'].forEach((srv) => {
                (M.choungCharacters[srv] || []).forEach((name) => {
                    const clean = String(name || '').trim();
                    if (clean && clean !== '???' && !map[clean]) {
                        map[clean] = DASHBOARD_API_KEYS.secondIdKey || DASHBOARD_API_KEYS.primaryIdKey;
                    }
                });
            });
        }

        return map;
    })();

    const REALTIME_SYNC_INTERVAL_MS = 2 * 60 * 1000;
    const CLEAR_SYNC_STEP_DELAY_MS = 35;
    const CLEAR_SYNC_CONCURRENCY = 3;
    const AUTO_DELETE_MS = 3 * 24 * 60 * 60 * 1000;
    const INITIAL_TODO_COUNT = 9;
    const PROTECTED_TAG_KEY = 'tag';

    const SERVER_OPTIONS = [
        { key: 'scania', label: '스카니아' },
        { key: 'farming', label: '파밍서버' }
    ];

    const DEFAULT_SERVER_MEMBERS_SHIN = {
        scania: [
            { id: 'sc-1', name: '신나공', badges: ['', ''] },
            { id: 'sc-2', name: '탐나공', badges: ['', ''] },
            { id: 'sc-3', name: '샘나공', badges: ['', ''] },
            { id: 'sc-4', name: '재밋공', badges: ['', ''] },
            { id: 'sc-5', name: '서든잘하는', badges: ['', ''] },
            { id: 'sc-6', name: '???', badges: ['', ''] }
        ],
        farming: [
            { id: 'fm-1', name: '해림해태래태', badges: ['', ''] },
            { id: 'fm-2', name: '서기였던', badges: ['', ''] },
            { id: 'fm-3', name: '개쓰레기', badges: ['', ''] },
            { id: 'fm-4', name: '해민니', badges: ['', ''] }
        ]
    };

    function buildChoungMembers(prefix, names) {
        const list = (Array.isArray(names) ? names : [])
            .map((n) => String(n || '').trim())
            .filter(Boolean)
            .map((n, i) => ({ id: prefix + '-' + (i + 1), name: n, badges: ['', ''] }));
        return list.length ? list : [{ id: prefix + '-1', name: '???', badges: ['', ''] }];
    }

    const DEFAULT_SERVER_MEMBERS = (window.MapleMode && window.MapleMode.isChoung)
        ? {
            scania: buildChoungMembers('sc', (window.MapleMode.choungCharacters || {}).scania),
            farming: buildChoungMembers('fm', (window.MapleMode.choungCharacters || {}).farming)
        }
        : DEFAULT_SERVER_MEMBERS_SHIN;

    const DEFAULT_MEMBER_FILTER_TABS = [
        { key: 'all', label: '전체' },
        { key: PROTECTED_TAG_KEY, label: '#태그', locked: true }
    ];

    const DEFAULT_QUICK_FILTER_TABS = [
        { key: 'all', label: '전체' }
    ];

    const NS = (window.ShinnagongDashboard = window.ShinnagongDashboard || {});
    NS.COLORS = COLORS;
    NS.dashboardApiKeys = DASHBOARD_API_KEYS;
    NS.characterApiKeyMap = CHARACTER_API_KEY_MAP;
    NS.formatDateKey = function (y, m, d) {
        return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    };
    NS.escapeHtml = function (str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    };

    function cloneDefaultMembers() {
        return {
            scania: DEFAULT_SERVER_MEMBERS.scania.map((m) => ({ ...m, badges: [...m.badges] })),
            farming: DEFAULT_SERVER_MEMBERS.farming.map((m) => ({ ...m, badges: [...m.badges] }))
        };
    }

    let sidebarQuickTabs = [
        { key: 'todo', label: '할 일' },
        { key: 'sunday', label: '썬데이' },
        { key: 'split', label: '분배' }
    ];

    let serverMembersMap = cloneDefaultMembers();
    let activeServerKey = 'scania';
    let isAddPopupOpen = false;
    let activeMemberIdByServer = {
        scania: serverMembersMap.scania[0].id,
        farming: serverMembersMap.farming[0].id
    };

    let sidebarSelectionMode = 'member';
    let activeQuickTabKey = 'todo';
    let filterTabsByBucket = {};
    let activeFilterKeyByBucket = {};
    let todoBucketMap = {};
    let activeDetailTodo = null;
    let contextMenuState = null;

    // 캐릭터명 -> { ocid, apiKey } 메모리 + localStorage 캐시
    const charLookupCache = (function loadOcidCache() {
        try {
            const raw = window.localStorage.getItem(OCID_CACHE_STORAGE_KEY);
            if (!raw) return {};
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return {};
            // 예전 버전이 캐시에 저장해 둔 API 키는 즉시 삭제 (ocid만 남김)
            let stripped = false;
            Object.keys(parsed).forEach((name) => {
                if (parsed[name] && typeof parsed[name] === 'object' && 'apiKey' in parsed[name]) {
                    delete parsed[name].apiKey;
                    stripped = true;
                }
            });
            if (stripped) {
                try { window.localStorage.setItem(OCID_CACHE_STORAGE_KEY, JSON.stringify(parsed)); } catch (_) {}
            }
            return parsed;
        } catch (_) {
            return {};
        }
    })();

    function saveOcidCache() {
        try {
            window.localStorage.setItem(OCID_CACHE_STORAGE_KEY, JSON.stringify(charLookupCache));
        } catch (_) {}
    }

    function saveDashboardStateToStorage() {
        try {
            const payload = {
                serverMembersMap,
                activeServerKey,
                activeMemberIdByServer,
                sidebarSelectionMode,
                activeQuickTabKey,
                sidebarQuickTabs,
                filterTabsByBucket,
                activeFilterKeyByBucket,
                todoBucketMap,
                calendarState: NS.calendarState || null
            };
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
        } catch (err) {
            console.warn('[ChecklistStorage] 저장 실패:', err);
        }
    }

        function loadDashboardStateFromStorage() {
        try {
            const raw = window.localStorage.getItem(STORAGE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return;

            if (parsed.serverMembersMap && typeof parsed.serverMembersMap === 'object') {
                const nextMembers = cloneDefaultMembers();
                ['scania', 'farming'].forEach((srvKey) => {
                    if (Array.isArray(parsed.serverMembersMap[srvKey])) {
                        nextMembers[srvKey] = parsed.serverMembersMap[srvKey]
                            .filter((m) => m && typeof m.name === 'string')
                            .map((m, i) => {
                                const b0 = Array.isArray(m.badges) ? String(m.badges[0] || '') : '';
                                const b1 = Array.isArray(m.badges) ? String(m.badges[1] || '') : '';
                                return {
                                    id: String(m.id || `${srvKey}-restored-${i}`),
                                    name: m.name,
                                    badges: [b0, b1]
                                };
                            });
                    }
                });
                serverMembersMap = nextMembers;
            }

            if (typeof parsed.activeServerKey === 'string' && SERVER_OPTIONS.some((s) => s.key === parsed.activeServerKey)) {
                activeServerKey = parsed.activeServerKey;
            }

            if (parsed.activeMemberIdByServer && typeof parsed.activeMemberIdByServer === 'object') {
                activeMemberIdByServer = {
                    scania: parsed.activeMemberIdByServer.scania || (serverMembersMap.scania[0] ? serverMembersMap.scania[0].id : ''),
                    farming: parsed.activeMemberIdByServer.farming || (serverMembersMap.farming[0] ? serverMembersMap.farming[0].id : '')
                };
            }

            if (parsed.sidebarSelectionMode === 'member' || parsed.sidebarSelectionMode === 'quick') {
                sidebarSelectionMode = parsed.sidebarSelectionMode;
            }

            if (typeof parsed.activeQuickTabKey === 'string' && parsed.activeQuickTabKey) {
                activeQuickTabKey = parsed.activeQuickTabKey;
            }

            if (Array.isArray(parsed.sidebarQuickTabs) && parsed.sidebarQuickTabs.length > 0) {
                sidebarQuickTabs = parsed.sidebarQuickTabs;
            }

            if (parsed.filterTabsByBucket && typeof parsed.filterTabsByBucket === 'object') {
                filterTabsByBucket = parsed.filterTabsByBucket;
            }

            if (parsed.activeFilterKeyByBucket && typeof parsed.activeFilterKeyByBucket === 'object') {
                activeFilterKeyByBucket = parsed.activeFilterKeyByBucket;
            }

            if (parsed.todoBucketMap && typeof parsed.todoBucketMap === 'object') {
                todoBucketMap = parsed.todoBucketMap;
            }

            if (parsed.calendarState && typeof parsed.calendarState === 'object') {
                const now = new Date();
                const fallbackKey = NS.formatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
                NS.calendarState = {
                    viewYear: Number.isFinite(parsed.calendarState.viewYear) ? parsed.calendarState.viewYear : now.getFullYear(),
                    viewMonth: Number.isFinite(parsed.calendarState.viewMonth) ? parsed.calendarState.viewMonth : now.getMonth(),
                    selectedDateKey: typeof parsed.calendarState.selectedDateKey === 'string' && parsed.calendarState.selectedDateKey
                        ? parsed.calendarState.selectedDateKey
                        : fallbackKey,
                    notesMap: parsed.calendarState.notesMap && typeof parsed.calendarState.notesMap === 'object'
                        ? parsed.calendarState.notesMap
                        : {}
                };
            }
        } catch (err) {
            console.warn('[ChecklistStorage] 불러오기 실패:', err);
        }
    }

    NS.saveChecklistState = saveDashboardStateToStorage;
    loadDashboardStateFromStorage();

    (function syncChoungSeedMembers() {
        const M = window.MapleMode;
        if (!M || !M.isChoung) return;
        try {
            const SIG_KEY = 'choungSeedSignature_v1';
            const sig = JSON.stringify(M.choungCharacters || {});
            if (window.localStorage.getItem(SIG_KEY) === sig) return;
            serverMembersMap = cloneDefaultMembers();
            activeMemberIdByServer = {
                scania: serverMembersMap.scania[0] ? serverMembersMap.scania[0].id : '',
                farming: serverMembersMap.farming[0] ? serverMembersMap.farming[0].id : ''
            };
            window.localStorage.setItem(SIG_KEY, sig);
            saveDashboardStateToStorage();
        } catch (err) {
            console.warn('[ChecklistSeed] 초웅 캐릭터 목록 동기화 실패:', err);
        }
    })();

    function sleepMs(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    function formatClearBadges(weeklyCleared = 0, monthlyCleared = 0, weeklyMax = 12, monthlyMax = 1) {
        const w = Math.max(0, Number(weeklyCleared) || 0);
        const m = Math.max(0, Number(monthlyCleared) || 0);
        return [`${w}/${weeklyMax}`, `${m}/${monthlyMax}`];
    }

    function applyClearCountsQuietly(countsByName) {
        if (!countsByName || typeof countsByName !== 'object') return false;
        let updated = false;
        Object.keys(serverMembersMap).forEach((srvKey) => {
            const list = serverMembersMap[srvKey];
            if (!Array.isArray(list)) return;
            list.forEach((member) => {
                const entry = countsByName[member.name];
                if (!entry) return;
                const nextBadges = formatClearBadges(
                    entry.weekly,
                    entry.monthly,
                    entry.weeklyMax ?? 12,
                    entry.monthlyMax ?? 1
                );
                if (!Array.isArray(member.badges) || member.badges[0] !== nextBadges[0] || member.badges[1] !== nextBadges[1]) {
                    member.badges = nextBadges;
                    updated = true;
                }
            });
        });
        if (updated) saveDashboardStateToStorage();
        return updated;
    }

    NS.setCharacterClearCounts = function (countsByName) {
        applyClearCountsQuietly(countsByName);
        NS.renderHomeDashboard();
    };

    function countClearedFromState(state) {
        const list = Array.isArray(state?.boss_contents) ? state.boss_contents : [];
        let weeklyFromList = 0;
        let monthly = 0;

        list.forEach((item) => {
            if (!item) return;
            const reg = String(item.registration_flag).toLowerCase() === 'true';
            const done = String(item.complete_flag).toLowerCase() === 'true';
            if (!reg || !done) return;
            if (item.cycle === 'bossMonthly') monthly += 1;
            else weeklyFromList += 1;
        });

        const weekly = typeof state?.weekly_boss_clear_count === 'number'
            ? state.weekly_boss_clear_count
            : weeklyFromList;

        return { weekly, monthly };
    }

    function getCandidateApiKeys() {
        return [
            DASHBOARD_API_KEYS.primaryIdKey,
            DASHBOARD_API_KEYS.secondIdKey
        ]
            .map((k) => String(k || '').trim())
            .filter(Boolean);
    }

    async function tryFetchSchedulerState(ocid, apiKey) {
        const url = `https://open.api.nexon.com/maplestory/v1/scheduler/character-state?ocid=${encodeURIComponent(ocid)}`;
        const stRes = await fetch(url, { headers: { 'x-nxopen-api-key': apiKey } });
        if (stRes.ok) {
            return { ok: true, state: await stRes.json() };
        }
        return { ok: false, status: stRes.status };
    }

    async function fetchClearCountsForCharacter(charName, customKeyMap = null) {
        const cleanName = String(charName || '').trim();
        if (!cleanName || cleanName === '???') return null;

        const keyMap = customKeyMap || CHARACTER_API_KEY_MAP;
        const explicitKey = String(keyMap[cleanName] || '').trim();

        // 사용할 키는 'API키 설정'에 저장된 키만 (캐시에 남은 키는 사용하지 않음)
        const candidates = [];
        [explicitKey, ...getCandidateApiKeys()].forEach((k) => {
            if (k && !candidates.includes(k)) candidates.push(k);
        });
        if (!candidates.length) return null;

        const cachedOcid = charLookupCache[cleanName] && charLookupCache[cleanName].ocid;

        // 빠른 경로: 이미 알고 있는 ocid로 바로 조회
        if (cachedOcid) {
            for (const apiKey of candidates) {
                try {
                    const fastRes = await tryFetchSchedulerState(cachedOcid, apiKey);
                    if (fastRes.ok) {
                        keyMap[cleanName] = apiKey;
                        return countClearedFromState(fastRes.state);
                    }
                } catch (_) {}
            }
        }

        for (const apiKey of candidates) {
            try {
                const idRes = await fetch(
                    `https://open.api.nexon.com/maplestory/v1/id?character_name=${encodeURIComponent(cleanName)}`,
                    { headers: { 'x-nxopen-api-key': apiKey } }
                );
                if (!idRes.ok) continue;
                const idJson = await idRes.json();
                if (!idJson || !idJson.ocid) continue;

                const stResult = await tryFetchSchedulerState(idJson.ocid, apiKey);
                if (stResult.ok) {
                    charLookupCache[cleanName] = { ocid: idJson.ocid };
                    keyMap[cleanName] = apiKey;
                    saveOcidCache();
                    return countClearedFromState(stResult.state);
                }
            } catch (_) {}
        }

        return null;
    }

    NS.debugClearSync = async function () {
        const keys = getCandidateApiKeys();
        const names = [];
        Object.keys(serverMembersMap).forEach((srv) => {
            (serverMembersMap[srv] || []).forEach((m) => {
                if (m.name && m.name !== '???' && !names.includes(m.name)) names.push(m.name);
            });
        });
        const rows = [];
        for (const name of names) {
            const row = { 캐릭터: name };
            for (let i = 0; i < keys.length; i += 1) {
                const label = '키' + (i + 1);
                try {
                    const r = await fetch(
                        `https://open.api.nexon.com/maplestory/v1/id?character_name=${encodeURIComponent(name)}`,
                        { headers: { 'x-nxopen-api-key': keys[i] } }
                    );
                    if (!r.ok) {
                        row[label] = `HTTP ${r.status}`;
                        continue;
                    }
                    const idBody = await r.json();
                    const stResult = await tryFetchSchedulerState(idBody.ocid, keys[i]);
                    row[label] = stResult.ok
                        ? 'OK ' + JSON.stringify(countClearedFromState(stResult.state))
                        : `id OK / 상태 HTTP ${stResult.status}`;
                } catch (err) {
                    row[label] = '오류: ' + (err && err.message ? err.message : err);
                }
            }
            rows.push(row);
        }
        console.table(rows);
        return rows;
    };

    NS.syncSingleCharacterClearBadge = async function (charName, customKeyMap = null) {
        const cleanName = String(charName || '').trim();
        if (!cleanName || cleanName === '???') return null;

        const counts = await fetchClearCountsForCharacter(cleanName, customKeyMap);
        if (!counts) return null;

        NS.setCharacterClearCounts({ [cleanName]: counts });
        return counts;
    };

    function getOrderedTargetNames() {
        const ordered = [];
        const pushUnique = (srvKey) => {
            (serverMembersMap[srvKey] || []).forEach((m) => {
                if (m.name && m.name !== '???' && !ordered.includes(m.name)) {
                    ordered.push(m.name);
                }
            });
        };
        pushUnique(activeServerKey);
        Object.keys(serverMembersMap).forEach((srvKey) => {
            if (srvKey !== activeServerKey) pushUnique(srvKey);
        });
        return ordered;
    }

    NS.syncDashboardBossClearBadges = async function (customKeyMap = null) {
        const keyMap = customKeyMap || CHARACTER_API_KEY_MAP;
        const countsByName = {};
        const targetNames = getOrderedTargetNames();
        let pendingBatch = {};
        let lastRenderAt = 0;
        let cursor = 0;

        const flush = (force) => {
            if (Object.keys(pendingBatch).length === 0) return;
            const now = Date.now();
            if (force || now - lastRenderAt >= 180) {
                applyClearCountsQuietly(pendingBatch);
                pendingBatch = {};
                lastRenderAt = now;
                NS.renderHomeDashboard();
            }
        };

        // 캐릭터를 한 명씩 순서대로 부르지 않고 CLEAR_SYNC_CONCURRENCY 명씩 동시에 조회
        const worker = async () => {
            while (cursor < targetNames.length) {
                const charName = targetNames[cursor];
                cursor += 1;
                try {
                    const counts = await fetchClearCountsForCharacter(charName, keyMap);
                    if (counts) {
                        countsByName[charName] = counts;
                        pendingBatch[charName] = counts;
                    }
                } catch (_) {}
                flush(false);
            }
        };

        const workerCount = Math.min(CLEAR_SYNC_CONCURRENCY, targetNames.length);
        await Promise.all(Array.from({ length: workerCount }, worker));
        flush(true);

        return countsByName;
    };

    function createEmptyTodoList(prefix) {
        return Array.from({ length: INITIAL_TODO_COUNT }, (_, idx) => ({
            id: `${prefix}-${Date.now()}-${idx + 1}-${Math.random().toString(36).slice(2, 5)}`,
            checked: false,
            checkedAt: null,
            text: '',
            subSteps: [],
            detailMemo: ''
        }));
    }

    function pruneTodoArray(list) {
        if (!Array.isArray(list)) return [];
        const now = Date.now();
        return list.filter((item) => !(item && item.checked && item.checkedAt && now - item.checkedAt >= AUTO_DELETE_MS));
    }

    function pruneExpiredCheckedTodos() {
        Object.keys(todoBucketMap).forEach((k) => {
            todoBucketMap[k] = pruneTodoArray(todoBucketMap[k]);
        });
    }

    function hasTodoContent(item) {
        if (!item) return false;
        const hasText = !!(item.text && item.text.trim());
        const hasSteps = Array.isArray(item.subSteps) && item.subSteps.length > 0;
        const hasMemo = !!(item.detailMemo && item.detailMemo.trim());
        return hasText || hasSteps || hasMemo;
    }

    function getAllMembersFlat() {
        const result = [];
        Object.keys(serverMembersMap).forEach((srvKey) => {
            const arr = serverMembersMap[srvKey];
            if (Array.isArray(arr)) {
                arr.forEach((m) => result.push({ ...m, serverKey: srvKey }));
            }
        });
        return result;
    }

    function findMemberByName(name) {
        const clean = String(name || '').trim();
        if (!clean) return null;
        const currentList = getCurrentMembers();
        const inCurrent = currentList.find((m) => m.name === clean);
        if (inCurrent) return { ...inCurrent, serverKey: activeServerKey };
        return getAllMembersFlat().find((m) => m.name === clean) || null;
    }

    function parseTaggedCharacter(text) {
        const raw = String(text || '');
        const match = raw.match(/^\s*#([^\s#]+)\s+(.*)$/);
        if (!match) return null;
        const charName = match[1].trim();
        const restText = match[2] || '';
        const member = findMemberByName(charName);
        if (!member) return null;
        return {
            tagName: charName,
            restText,
            member
        };
    }

    function getCurrentMembers() {
        if (!Array.isArray(serverMembersMap[activeServerKey])) serverMembersMap[activeServerKey] = [];
        return serverMembersMap[activeServerKey];
    }

    function getActiveMemberId() {
        const members = getCurrentMembers();
        if (!members.length) return '';
        const currentId = activeMemberIdByServer[activeServerKey];
        if (!members.some((m) => m.id === currentId)) {
            activeMemberIdByServer[activeServerKey] = members[0].id;
        }
        return activeMemberIdByServer[activeServerKey];
    }

    function getActiveServerLabel() {
        return (SERVER_OPTIONS.find((s) => s.key === activeServerKey) || SERVER_OPTIONS[0]).label;
    }

    function getCurrentBucketKey() {
        if (sidebarSelectionMode === 'quick') return `quick-${activeQuickTabKey}`;
        const memberId = getActiveMemberId();
        return memberId ? `member-${memberId}` : `quick-${activeQuickTabKey}`;
    }

    function getFilterTabsForBucket(bucketKey) {
        const key = bucketKey || getCurrentBucketKey();
        const isMemberBucket = key.startsWith('member-');

        if (!Array.isArray(filterTabsByBucket[key])) {
            filterTabsByBucket[key] = (isMemberBucket ? DEFAULT_MEMBER_FILTER_TABS : DEFAULT_QUICK_FILTER_TABS).map((f) => ({ ...f }));
        }

        if (isMemberBucket) {
            const hasProtected = filterTabsByBucket[key].some((t) => t.key === PROTECTED_TAG_KEY);
            if (!hasProtected) {
                filterTabsByBucket[key].push({ key: PROTECTED_TAG_KEY, label: '#태그', locked: true });
            } else {
                filterTabsByBucket[key].forEach((t) => {
                    if (t.key === PROTECTED_TAG_KEY) {
                        t.label = '#태그';
                        t.locked = true;
                    }
                });
            }
        } else {
            filterTabsByBucket[key] = filterTabsByBucket[key].filter((t) => t.key !== PROTECTED_TAG_KEY);
            if (!filterTabsByBucket[key].length) {
                filterTabsByBucket[key] = DEFAULT_QUICK_FILTER_TABS.map((f) => ({ ...f }));
            }
        }

        return filterTabsByBucket[key];
    }

    function getActiveFilterKeyForBucket(bucketKey) {
        const key = bucketKey || getCurrentBucketKey();
        const tabs = getFilterTabsForBucket(key);
        if (!tabs.length) return '';
        if (!tabs.some((t) => t.key === activeFilterKeyByBucket[key])) {
            activeFilterKeyByBucket[key] = tabs[0].key;
        }
        return activeFilterKeyByBucket[key];
    }

    function getChipTodoBucketKey(bucketKey, filterKey) {
        const baseKey = bucketKey || getCurrentBucketKey();
        const fKey = filterKey || getActiveFilterKeyForBucket(baseKey) || 'all';
        if (fKey === PROTECTED_TAG_KEY) return baseKey;
        return `${baseKey}::chip::${fKey}`;
    }

    function ensureBucketList(key) {
        if (!Array.isArray(todoBucketMap[key])) {
            todoBucketMap[key] = createEmptyTodoList(key);
        }
        todoBucketMap[key] = pruneTodoArray(todoBucketMap[key]);
        return todoBucketMap[key];
    }

    function getLinkedTagItemsForCurrentMember() {
        if (sidebarSelectionMode !== 'member') return [];
        const memberId = getActiveMemberId();
        if (!memberId) return [];
        const activeMember = getCurrentMembers().find((m) => m.id === memberId);
        if (!activeMember) return [];

        const linked = [];
        ['quick-todo', 'quick-sunday', 'quick-split'].forEach((qKey) => {
            const qTabs = getFilterTabsForBucket(qKey);
            const tabInfo = sidebarQuickTabs.find((t) => `quick-${t.key}` === qKey);
            qTabs.forEach((fTab) => {
                if (fTab.key === PROTECTED_TAG_KEY) return;
                const chipKey = getChipTodoBucketKey(qKey, fTab.key);
                const qList = ensureBucketList(chipKey);
                qList.forEach((item) => {
                    if (!hasTodoContent(item)) return;
                    const parsed = parseTaggedCharacter(item.text);
                    if (parsed && parsed.member.id === activeMember.id) {
                        linked.push({
                            sourceBucketKey: chipKey,
                            sourceQuickKey: qKey.replace('quick-', ''),
                            sourceLabel: tabInfo ? tabInfo.label : '할 일',
                            todoItem: item,
                            parsed
                        });
                    }
                });
            });
        });
        return linked;
    }

    function getFilterChipCount(bucketKey, filterKey) {
        if (filterKey === PROTECTED_TAG_KEY) {
            return getLinkedTagItemsForCurrentMember().length;
        }
        const chipBucketKey = getChipTodoBucketKey(bucketKey, filterKey);
        const list = ensureBucketList(chipBucketKey);
        return list.filter((item) => hasTodoContent(item)).length;
    }

    function getDisplayedRowsForCurrentView() {
        const bucketKey = getCurrentBucketKey();
        const activeFilterKey = getActiveFilterKeyForBucket(bucketKey);

        if (sidebarSelectionMode === 'member' && activeFilterKey === PROTECTED_TAG_KEY) {
            return getLinkedTagItemsForCurrentMember().map((entry, idx) => ({
                kind: 'linked-tag',
                id: entry.todoItem.id,
                idx,
                sourceBucketKey: entry.sourceBucketKey,
                sourceQuickKey: entry.sourceQuickKey,
                sourceLabel: entry.sourceLabel,
                tagName: entry.parsed.tagName,
                restText: entry.parsed.restText,
                item: entry.todoItem
            }));
        }

        const chipBucketKey = getChipTodoBucketKey(bucketKey, activeFilterKey);
        const list = ensureBucketList(chipBucketKey);
        return list.map((item, idx) => {
            const parsed = sidebarSelectionMode === 'quick' ? parseTaggedCharacter(item.text) : null;
            return {
                kind: 'own',
                id: item.id,
                idx,
                sourceBucketKey: chipBucketKey,
                tagName: parsed ? parsed.tagName : '',
                restText: parsed ? parsed.restText : item.text,
                targetMember: parsed ? parsed.member : null,
                item
            };
        });
    }

    function findTodoItem(bucketKey, todoId) {
        if (bucketKey && Array.isArray(todoBucketMap[bucketKey])) {
            const direct = todoBucketMap[bucketKey].find((item) => item && item.id === todoId);
            if (direct) return direct;
        }
        for (const k of Object.keys(todoBucketMap)) {
            if (Array.isArray(todoBucketMap[k])) {
                const found = todoBucketMap[k].find((item) => item && item.id === todoId);
                if (found) return found;
            }
        }
        return null;
    }

    function cycleServer(dir) {
        const idx = SERVER_OPTIONS.findIndex((s) => s.key === activeServerKey);
        const nextIdx = ((idx >= 0 ? idx : 0) + (dir === 'prev' ? -1 : 1) + SERVER_OPTIONS.length) % SERVER_OPTIONS.length;
        activeServerKey = SERVER_OPTIONS[nextIdx].key;
    }

    function syncChecklistInputs(root, { prune = true } = {}) {
        if (prune) pruneExpiredCheckedTodos();
        if (!root) return;

        root.querySelectorAll('.sg-left-todo-list .sg-todo-row').forEach((row) => {
            const kind = row.dataset.rowKind || 'own';
            const bucketKey = row.dataset.bucketKey || getCurrentBucketKey();
            const todoId = row.dataset.todoId;
            const target = findTodoItem(bucketKey, todoId);
            if (!target) return;

            const chk = row.querySelector('.sg-todo-checkbox');
            if (chk) {
                target.checked = !!chk.checked;
                target.checkedAt = target.checked ? (target.checkedAt || Date.now()) : null;
            }

            if (kind === 'own') {
                const inp = row.querySelector('.sg-todo-input');
                if (inp) target.text = inp.value;
            } else if (kind === 'linked-tag') {
                const tagName = row.dataset.tagName || '';
                const restInp = row.querySelector('.sg-todo-rest-input');
                if (restInp && tagName) {
                    target.text = `#${tagName} ${restInp.value}`.trimEnd();
                }
            }
        });

        const drawer = root.querySelector('.sg-todo-detail-drawer');
        if (drawer && activeDetailTodo) {
            const detailItem = findTodoItem(activeDetailTodo.bucketKey, activeDetailTodo.todoId);
            if (detailItem) {
                detailItem.subSteps = Array.isArray(detailItem.subSteps) ? detailItem.subSteps : [];
                drawer.querySelectorAll('.sg-detail-step-row').forEach((stepRow) => {
                    const stepObj = detailItem.subSteps.find((s) => s.id === stepRow.dataset.stepId);
                    if (!stepObj) return;
                    const sChk = stepRow.querySelector('.sg-detail-step-checkbox');
                    const sInp = stepRow.querySelector('.sg-detail-step-input');
                    if (sChk) stepObj.checked = !!sChk.checked;
                    if (sInp) stepObj.text = sInp.value;
                });
                const dMemo = drawer.querySelector('.sg-detail-memo-textarea');
                if (dMemo) detailItem.detailMemo = dMemo.value;
            }
        }

        if (prune) pruneExpiredCheckedTodos();
    }

    NS.syncAllInputs = function (root, opts = {}) {
        if (typeof NS.syncCalendarInputs === 'function') NS.syncCalendarInputs(root);
        syncChecklistInputs(root, opts);
        saveDashboardStateToStorage();
    };

    function getChecklistStyleCss() {
        const C = getActiveColors();
        return `
            main.theme-home {
                background-color: ${C.DASHBOARD_BG};
            }

            #homePane.menu-content-pane,
            #${ROOT_ID},
            .sg-dash-card-row {
                width: 1100px;
                min-width: 1100px;
                max-width: 1100px;
                box-sizing: border-box;
                background-color: ${C.DASHBOARD_BG};
            }

            #homePane.menu-content-pane { flex-shrink: 0; font-weight: normal; }
            #${ROOT_ID} { flex-shrink: 0; }
            .sg-dash-card-row { display: flex; gap: ${GAP_OUTER}px; align-items: stretch; }

            .sg-dash-card-left {
                width: 664px; min-width: 664px; max-width: 664px;
                height: 520px; min-height: 520px;
                padding: ${GAP_INNER}px;
                background-color: ${C.OUTER_CARD_BG};
                border-radius: 22px;
                display: flex; flex-direction: column;
                box-sizing: border-box; flex-shrink: 0; position: relative;
            }

            .sg-left-body-row {
                flex: 1; min-height: 0; height: 100%;
                display: flex; align-items: stretch; position: relative;
            }

            .sg-name-sidebar {
                width: 280px; min-width: 240px; max-width: 280px;
                height: 100%;
                padding: 12px 26px 14px 10px;
                background-color: ${C.SUB_PANEL_BG};
                border-radius: 18px 0 0 18px;
                display: flex; flex-direction: column;
                overflow-y: auto; box-sizing: border-box; flex-shrink: 0; z-index: 1;
            }

            .sg-sidebar-top-zone { display: flex; flex-direction: column; flex: 1; min-height: 0; }

            .sg-server-header-row {
                position: relative; display: flex; align-items: center; justify-content: space-between;
                height: 30px; min-height: 30px;
                padding: 0 8px 0 10px; margin-bottom: 16px; gap: 6px; flex-shrink: 0;
            }

            .sg-server-label-text {
                padding: 0 4px; font-size: 18px; font-weight: 800;
                color: ${C.SERVER_TITLE_COLOR}; letter-spacing: -0.3px; line-height: 1;
                display: inline-flex; align-items: center; user-select: none;
            }

            .sg-server-nav-group {
                display: inline-flex; align-items: center; justify-content: center;
                gap: 4px; height: 24px;
            }

            button.sg-server-nav-btn {
                width: 24px; min-width: 24px; height: 24px; min-height: 24px; max-height: 24px;
                border: 1px solid ${C.NAV_BORDER}; border-radius: 6px;
                background-color: ${C.WARM_WHITE}; color: ${C.SERVER_TITLE_COLOR};
                font-size: 10px; font-weight: 700; cursor: pointer;
                display: inline-flex; align-items: center; justify-content: center;
                padding: 0; margin: 0; line-height: 1; box-sizing: border-box; vertical-align: middle;
                text-align: center;
            }

            button.sg-server-nav-btn span {
                display: inline-block;
                line-height: 1;
                transform: translateY(-1px);
            }

            button.sg-server-nav-btn:hover { background-color: ${C.NAV_HOVER_BG}; }

            .sg-add-member-popup {
                position: absolute; top: 38px; left: 8px; width: 192px;
                background-color: ${C.POPUP_BG}; border: 1px solid ${C.POPUP_BORDER}; border-radius: 12px;
                padding: 8px; box-shadow: 0 10px 24px ${C.POPUP_SHADOW}; z-index: 50; display: none;
            }

            .sg-add-member-popup.is-open { display: block; }

            .sg-add-member-input {
                width: 100%; height: 32px; padding: 0 10px; border: 1px solid ${C.POPUP_INPUT_BORDER}; border-radius: 8px;
                background-color: ${C.WARM_WHITE}; font-size: 13px; color: ${C.SERVER_TITLE_COLOR};
                outline: none; box-sizing: border-box;
            }

            .sg-add-member-input:focus { border-color: ${C.TAB_UNDERLINE_COLOR}; }

            .sg-member-list { display: flex; flex-direction: column; gap: 4px; flex: 1; min-height: 0; }

            .sg-member-item {
                width: 100%; border: none; background-color: transparent; border-radius: 12px;
                padding: 8px 10px 8px 14px; display: flex; align-items: center; justify-content: space-between;
                cursor: pointer; transition: background-color 0.15s ease; text-align: left; box-sizing: border-box;
            }

            .sg-member-item:hover { background-color: ${C.MEMBER_HOVER_BG}; }
            .sg-member-item.is-active { background-color: ${C.WARM_WHITE}; box-shadow: 0 2px 8px ${C.MEMBER_ACTIVE_SHADOW}; }

            .sg-member-name {
                font-size: 14px; font-weight: 700; color: ${C.TEXT_MAIN}; line-height: 1.2;
                white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
            }

            .sg-member-counts-wrap { display: inline-flex; align-items: center; gap: 4px; margin-left: auto; flex-shrink: 0; }
            .sg-member-count-box {
                background-color: ${C.COUNT_BOX_BG};
                border: 1px solid ${C.COUNT_BOX_BORDER};
                border-radius: 7px;
                width: 48px;
                min-width: 48px;
                max-width: 48px;
                height: 22px;
                padding: 0;
                font-size: 11.5px;
                font-weight: 700;
                color: ${C.SERVER_TITLE_COLOR};
                line-height: 1;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                box-sizing: border-box;
                flex-shrink: 0;
            }

            .sg-sidebar-divider { width: 100%; height: 1px; background-color: ${C.SIDEBAR_DIVIDER}; margin: 12px 0; flex-shrink: 0; }

            .sg-sidebar-quick-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; padding: 2px; flex-shrink: 0; }

            .sg-sidebar-quick-tab {
                height: 32px; border-radius: 10px; border: 1.5px solid transparent; background: transparent;
                color: ${C.TEXT_MUTED}; font-size: 12.5px; font-weight: 700; cursor: pointer;
                display: inline-flex; align-items: center; justify-content: center; padding: 0 4px; box-sizing: border-box;
            }

            .sg-sidebar-quick-tab:hover { color: ${C.SERVER_TITLE_COLOR}; }
            .sg-sidebar-quick-tab.is-active {
                background-color: ${C.QUICK_ACTIVE_BG}; border-color: ${C.ACTIVE_ACCENT_BG}; color: ${C.TEXT_MAIN}; font-weight: 800;
            }

            .sg-context-menu {
                position: fixed; display: none; width: 164px; background-color: ${C.POPUP_BG};
                border: 1px solid ${C.POPUP_BORDER}; border-radius: 10px; box-shadow: 0 8px 20px ${C.CTX_SHADOW};
                z-index: 9999; padding: 5px;
            }

            .sg-context-item {
                padding: 7px 10px; font-size: 13px; font-weight: 700; color: ${C.SERVER_TITLE_COLOR};
                border-radius: 6px; cursor: pointer; user-select: none;
            }

            .sg-context-item:hover { background-color: ${C.CTX_HOVER_BG}; }
            .sg-context-item.is-disabled { opacity: 0.4; pointer-events: none; }
            .sg-context-item.is-delete { color: ${C.CTX_DELETE}; }
            .sg-context-divider { height: 1px; background-color: ${C.CTX_DIVIDER}; margin: 4px 2px; }

            .sg-context-input-wrap { display: none; padding: 6px 4px 2px; border-top: 1px solid ${C.CTX_DIVIDER}; margin-top: 4px; }
            .sg-context-input-wrap.is-open { display: block; }

            .sg-context-input {
                width: 100%; height: 29px; padding: 0 8px; border: 1px solid ${C.CTX_INPUT_BORDER}; border-radius: 6px;
                background-color: ${C.WARM_WHITE}; font-size: 12.5px; color: ${C.SERVER_TITLE_COLOR}; outline: none; box-sizing: border-box;
            }

            .sg-todo-sheet {
                flex: 1; min-width: 0; height: 100%; background-color: ${C.SHEET_BG};
                border-radius: 22px; padding: 16px 14px 14px 20px;
                box-shadow: -8px 0 16px ${C.SHEET_SHADOW};
                border: 1px solid ${C.SHEET_BORDER};
                display: flex; flex-direction: column; gap: 18px; overflow: hidden;
                box-sizing: border-box; margin-left: -18px; margin-right: 0; position: relative; z-index: 2;
            }

            .sg-filter-bar {
                display: flex; align-items: center; align-content: center;
                gap: 8px; flex-wrap: wrap; flex-shrink: 0; padding: 2px 6px 2px 0;
            }

            button.sg-filter-chip {
                height: 34px; min-height: 34px; max-height: 34px;
                padding: 0 12px; border-radius: 11px;
                border: 1px solid ${C.CHIP_BORDER};
                background-color: ${C.WARM_WHITE}; color: ${C.SERVER_TITLE_COLOR};
                font-size: 13px; font-weight: 700; line-height: 1;
                display: inline-flex; align-items: center; justify-content: center; gap: 6px;
                cursor: pointer; box-sizing: border-box; vertical-align: middle;
                box-shadow: inset 0 -2px 0 transparent;
                white-space: nowrap;
            }

            button.sg-filter-chip:hover {
                background-color: ${C.CHIP_HOVER_BG}; border-color: ${C.CHIP_HOVER_BORDER};
                box-shadow: inset 0 -2px 0 ${C.CHIP_HOVER_UNDERLINE};
            }

            button.sg-filter-chip.is-active {
                background-color: ${C.CHIP_ACTIVE_BG}; border-color: ${C.CHIP_HOVER_BORDER};
                color: ${C.SERVER_TITLE_COLOR};
                box-shadow: inset 0 -2px 0 ${C.TAB_UNDERLINE_COLOR};
            }

            .sg-filter-chip-label {
                display: inline-flex; align-items: center; justify-content: center;
                height: 100%; line-height: 1; padding: 0; margin: 0;
            }

            .sg-filter-chip-count {
                font-size: 11px; font-weight: 700; line-height: 1;
                width: 18px; min-width: 18px; height: 18px;
                padding: 0; margin: 0; border-radius: 999px;
                display: inline-flex; align-items: center; justify-content: center;
                box-sizing: border-box; flex-shrink: 0;
                background-color: ${C.CHIP_COUNT_BG};
                color: ${C.TEXT_MUTED};
            }

            button.sg-filter-chip.is-active .sg-filter-chip-count {
                background-color: ${C.CHIP_COUNT_ACTIVE_BG};
                color: ${C.SERVER_TITLE_COLOR};
            }

            #${ROOT_ID} .sg-todo-sheet .sg-todo-list {
                display: flex;
                flex-direction: column;
                flex: 1;
                min-height: 0;
                width: 100%;
                margin: 0 auto;
                overflow-y: auto;
                overflow-x: hidden;
                padding-right: 12px;
                box-sizing: border-box;
            }

            #${ROOT_ID} .sg-todo-sheet .sg-todo-list::-webkit-scrollbar {
                width: 7px !important;
                height: 7px !important;
            }

            #${ROOT_ID} .sg-todo-sheet .sg-todo-list::-webkit-scrollbar-button,
            #${ROOT_ID} .sg-todo-sheet .sg-todo-list::-webkit-scrollbar-button:start,
            #${ROOT_ID} .sg-todo-sheet .sg-todo-list::-webkit-scrollbar-button:end,
            #${ROOT_ID} .sg-todo-sheet .sg-todo-list::-webkit-scrollbar-button:vertical:start:decrement,
            #${ROOT_ID} .sg-todo-sheet .sg-todo-list::-webkit-scrollbar-button:vertical:end:increment,
            #${ROOT_ID} .sg-todo-sheet .sg-todo-list::-webkit-scrollbar-button:horizontal:start:decrement,
            #${ROOT_ID} .sg-todo-sheet .sg-todo-list::-webkit-scrollbar-button:horizontal:end:increment {
                display: none !important;
                width: 0 !important;
                height: 0 !important;
                max-width: 0 !important;
                max-height: 0 !important;
                min-width: 0 !important;
                min-height: 0 !important;
                padding: 0 !important;
                margin: 0 !important;
                background: transparent !important;
                background-image: none !important;
                color: transparent !important;
                border: none !important;
                box-shadow: none !important;
                -webkit-appearance: none !important;
            }

            #${ROOT_ID} .sg-todo-sheet .sg-todo-list::-webkit-scrollbar-track {
                background-color: ${C.SCROLL_TRACK_BG} !important;
                border-radius: 999px !important;
            }

            #${ROOT_ID} .sg-todo-sheet .sg-todo-list::-webkit-scrollbar-thumb {
                background-color: ${C.SCROLL_THUMB_BG} !important;
                border-radius: 999px !important;
            }

            #${ROOT_ID} .sg-todo-sheet .sg-todo-list::-webkit-scrollbar-thumb:hover {
                background-color: ${C.SCROLL_THUMB_HOVER} !important;
            }

            .sg-todo-row {
                width: 100%;
                max-width: 100%;
                margin: 0 auto;
                min-height: 30px;
                display: flex;
                align-items: center;
                gap: 10px;
                padding: 12px 6px;
                border-bottom: 1px solid ${C.ROW_BORDER};
                flex-shrink: 0;
                border-radius: 8px;
                box-sizing: border-box;
                transition: background-color 0.12s ease;
            }

            .sg-todo-row:hover { background-color: ${C.ROW_HOVER_BG}; }
            .sg-todo-row.is-detail-open { background-color: ${C.ROW_DETAIL_BG}; }
            .sg-todo-row:last-child { border-bottom: none; }

            .sg-todo-checkbox {
                width: 18px; height: 18px; min-width: 18px; border-radius: 5px; border: 1.8px solid ${C.CHK_BORDER};
                background-color: ${C.WARM_WHITE}; cursor: pointer; appearance: none; -webkit-appearance: none;
                display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
            }

            .sg-todo-checkbox:hover { border-color: ${C.ACTIVE_ACCENT_BG}; }
            .sg-todo-checkbox:checked { background-color: ${C.ACTIVE_ACCENT_BG}; border-color: ${C.ACTIVE_ACCENT_BG}; }
            .sg-todo-checkbox:checked::after { content: '✓'; color: ${C.WARM_WHITE}; font-size: 12px; font-weight: 700; line-height: 1; }

            .sg-todo-input {
                flex: 1; min-width: 0; border: none; background: transparent;
                font-size: 14px; font-weight: 500; line-height: 1.3; color: ${C.TEXT_MAIN}; outline: none;
            }

            .sg-todo-input.is-checked { color: ${C.TEXT_MUTED}; text-decoration: line-through; }
            .sg-todo-input::placeholder { color: ${C.TEXT_PLACEHOLDER}; }

            .sg-tag-highlight-wrap {
                display: inline-flex; align-items: center; flex: 1; min-width: 0; gap: 6px;
            }

            .sg-tag-link-btn {
                border: none; background: transparent; padding: 0; cursor: pointer;
                font-size: 14px; font-weight: 800; text-decoration: underline; text-underline-offset: 3px;
                color: ${C.SERVER_TITLE_COLOR}; flex-shrink: 0; line-height: 1.3;
            }

            .sg-tag-link-btn:hover { color: ${C.ACTIVE_ACCENT_BG}; }
            .sg-tag-link-btn.is-checked { color: ${C.TEXT_MUTED}; text-decoration: line-through; }

            .sg-todo-rest-input {
                flex: 1; min-width: 0; border: none; background: transparent;
                font-size: 14px; font-weight: 500; line-height: 1.3; color: ${C.TEXT_MAIN}; outline: none; padding: 0;
            }

            .sg-todo-rest-input.is-checked { color: ${C.TEXT_MUTED}; text-decoration: line-through; }

            .sg-todo-source-badge {
                font-size: 11px; font-weight: 700; color: ${C.SERVER_TITLE_COLOR};
                background-color: ${C.BADGE_BG}; border: 1px solid ${C.BADGE_BORDER}; border-radius: 6px;
                padding: 2px 6px; line-height: 1.2; flex-shrink: 0;
            }

            .sg-todo-sub-badge {
                font-size: 11px; font-weight: 700; color: ${C.SERVER_TITLE_COLOR}; background-color: ${C.SUB_BADGE_BG};
                border: 1px solid ${C.SUB_BADGE_BORDER}; border-radius: 6px; padding: 2px 6px; line-height: 1.2; cursor: pointer; flex-shrink: 0;
            }

            .sg-todo-detail-drawer {
                position: absolute; top: 12px; right: 12px; width: 268px; height: calc(100% - 24px);
                background-color: ${C.WARM_WHITE}; border: 1.5px solid ${C.DRAWER_BORDER}; border-radius: 18px;
                box-shadow: 0 12px 28px ${C.DRAWER_SHADOW}; padding: 12px 13px;
                box-sizing: border-box; display: flex; flex-direction: column; gap: 10px; z-index: 30;
            }

            .sg-detail-header {
                display: flex; align-items: center; justify-content: space-between; gap: 8px;
                padding-bottom: 6px; border-bottom: 1px solid ${C.DRAWER_DIVIDER}; flex-shrink: 0;
            }

            .sg-detail-title {
                font-size: 13px; font-weight: 800; color: ${C.SERVER_TITLE_COLOR};
                white-space: nowrap; overflow: hidden; text-overflow: ellipsis; flex: 1;
            }

            .sg-detail-close-btn {
                width: 24px; height: 24px; min-width: 24px; min-height: 24px;
                border: 1px solid ${C.CHIP_BORDER}; border-radius: 7px; background-color: ${C.CLOSE_BTN_BG};
                color: ${C.SERVER_TITLE_COLOR}; font-size: 12px; font-weight: 700; font-family: var(--app-font);
                cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 0; line-height: 1;
            }

            .sg-detail-close-btn:hover { background-color: ${C.CLOSE_BTN_HOVER}; }

            .sg-detail-steps-section { flex: 1.15; min-height: 0; display: flex; flex-direction: column; gap: 6px; }
            .sg-detail-section-label { font-size: 11.5px; font-weight: 800; color: ${C.SERVER_TITLE_COLOR}; }
            .sg-detail-add-step-row { display: flex; gap: 5px; flex-shrink: 0; }

            .sg-detail-new-step-input {
                flex: 1; min-width: 0; height: 28px; padding: 0 8px; border: 1px solid ${C.SUB_BADGE_BORDER}; border-radius: 8px;
                background-color: ${C.FIELD_BG}; font-size: 12px; color: ${C.TEXT_MAIN}; outline: none; box-sizing: border-box;
            }

            .sg-detail-add-step-btn {
                height: 28px; padding: 0 8px; border: none; border-radius: 8px;
                background-color: ${C.ACTIVE_ACCENT_BG}; color: ${C.WARM_WHITE}; font-size: 11.5px; font-weight: 700; cursor: pointer;
            }

            .sg-detail-steps-list { flex: 1; min-height: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 5px; }

            .sg-detail-step-row {
                display: flex; align-items: center; gap: 6px; padding: 4px 6px;
                border-radius: 8px; background-color: ${C.POPUP_BG}; border: 1px solid ${C.STEP_ROW_BORDER};
            }

            .sg-detail-step-checkbox {
                width: 14px; height: 14px; min-width: 14px; border-radius: 4px; border: 1.5px solid ${C.CHK_BORDER};
                background-color: ${C.WARM_WHITE}; cursor: pointer; appearance: none; -webkit-appearance: none;
                display: inline-flex; align-items: center; justify-content: center;
            }

            .sg-detail-step-checkbox:checked { background-color: ${C.ACTIVE_ACCENT_BG}; border-color: ${C.ACTIVE_ACCENT_BG}; }
            .sg-detail-step-checkbox:checked::after { content: '✓'; color: ${C.WARM_WHITE}; font-size: 10px; font-weight: 700; line-height: 1; }

            .sg-detail-step-input {
                flex: 1; min-width: 0; border: none; background: transparent;
                font-size: 12px; color: ${C.TEXT_MAIN}; outline: none; padding: 0;
            }

            .sg-detail-step-input.is-checked { color: ${C.TEXT_MUTED}; text-decoration: line-through; }

            .sg-detail-step-del-btn {
                border: none; background: transparent; color: ${C.STEP_DEL_COLOR}; font-size: 12px; font-weight: 700; cursor: pointer; padding: 0 2px;
            }

            .sg-detail-memo-section {
                flex: 0.85; min-height: 82px; display: flex; flex-direction: column; gap: 5px;
                padding-top: 6px; border-top: 1px solid ${C.DRAWER_DIVIDER};
            }

            .sg-detail-memo-textarea {
                flex: 1; min-height: 0; width: 100%; border: 1px solid ${C.MEMO_TEXTAREA_BORDER}; border-radius: 10px;
                background-color: ${C.FIELD_BG}; resize: none; font-size: 12px; line-height: 1.4;
                color: ${C.TEXT_MAIN}; padding: 7px 8px; outline: none; box-sizing: border-box;
            }
        `;
    }

    function injectDashboardStyles() {
        const calCss = typeof NS.getCalendarStyleCss === 'function' ? NS.getCalendarStyleCss() : '';
        const nextCss = `${getChecklistStyleCss()}\n${calCss}`;
        let style = document.getElementById(STYLE_ID);
        if (style) {
            style.parentNode.removeChild(style);
        }
        style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = nextCss;
        document.head.appendChild(style);
    }

    function ensureContextMenu() {
        let menu = document.getElementById('sgSharedContextMenu');
        if (menu) return menu;

        menu = document.createElement('div');
        menu.id = 'sgSharedContextMenu';
        menu.className = 'sg-context-menu';
        menu.innerHTML = `
            <div class="sg-context-item" data-cmd="add">추가</div>
            <div class="sg-context-item" data-cmd="rename">이름 수정</div>
            <div class="sg-context-divider" data-divider="1"></div>
            <div class="sg-context-item" data-cmd="prev">위로이동</div>
            <div class="sg-context-item" data-cmd="next">아래로이동</div>
            <div class="sg-context-divider" data-divider="2"></div>
            <div class="sg-context-item is-delete" data-cmd="delete">삭제</div>
            <div class="sg-context-input-wrap">
                <input type="text" class="sg-context-input" placeholder="이름 입력 후 Enter" />
            </div>
        `;
        document.body.appendChild(menu);

        const inputWrap = menu.querySelector('.sg-context-input-wrap');
        const inputEl = menu.querySelector('.sg-context-input');

        menu.addEventListener('click', function (e) {
            e.stopPropagation();
            const btn = e.target.closest('[data-cmd]');
            if (!btn || btn.classList.contains('is-disabled') || !contextMenuState) return;

            const root = document.getElementById(ROOT_ID);
            const cmd = btn.dataset.cmd;
            const { type, idx, bucketKey, todoId } = contextMenuState;

            if (type === 'filter' && (cmd === 'add' || cmd === 'rename')) {
                const tabs = getFilterTabsForBucket(bucketKey);
                if (cmd === 'rename' && tabs[idx] && (tabs[idx].locked || tabs[idx].key === PROTECTED_TAG_KEY)) {
                    return;
                }
                contextMenuState.mode = cmd;
                inputEl.value = cmd === 'rename' && tabs[idx] ? tabs[idx].label : '';
                inputWrap.classList.add('is-open');
                inputEl.focus();
                return;
            }

            NS.syncAllInputs(root);

            if (type === 'member') {
                const list = getCurrentMembers();
                if (cmd === 'add') {
                    isAddPopupOpen = true;
                    NS.hideContextMenu();
                    NS.renderHomeDashboard();
                    const popupInput = root && root.querySelector('.sg-add-member-input');
                    if (popupInput) popupInput.focus();
                    return;
                }
                if (idx >= 0 && list[idx]) {
                    if (cmd === 'prev' && idx > 0) [list[idx - 1], list[idx]] = [list[idx], list[idx - 1]];
                    else if (cmd === 'next' && idx < list.length - 1) [list[idx], list[idx + 1]] = [list[idx + 1], list[idx]];
                    else if (cmd === 'delete') {
                        const removed = list.splice(idx, 1)[0];
                        if (activeMemberIdByServer[activeServerKey] === removed.id) {
                            activeMemberIdByServer[activeServerKey] = list[0] ? list[0].id : '';
                        }
                    }
                }
            } else if (type === 'quick' && idx >= 0) {
                if (cmd === 'prev' && idx > 0) [sidebarQuickTabs[idx - 1], sidebarQuickTabs[idx]] = [sidebarQuickTabs[idx], sidebarQuickTabs[idx - 1]];
                else if (cmd === 'next' && idx < sidebarQuickTabs.length - 1) [sidebarQuickTabs[idx], sidebarQuickTabs[idx + 1]] = [sidebarQuickTabs[idx + 1], sidebarQuickTabs[idx]];
            } else if (type === 'filter') {
                const tabs = getFilterTabsForBucket(bucketKey);
                if (idx >= 0 && tabs[idx]) {
                    const targetTab = tabs[idx];
                    const isProtected = targetTab.locked || targetTab.key === PROTECTED_TAG_KEY;
                    if (cmd === 'prev' && idx > 0) [tabs[idx - 1], tabs[idx]] = [tabs[idx], tabs[idx - 1]];
                    else if (cmd === 'next' && idx < tabs.length - 1) [tabs[idx], tabs[idx + 1]] = [tabs[idx + 1], tabs[idx]];
                    else if (cmd === 'delete' && !isProtected && tabs.length > 1) {
                        const removed = tabs.splice(idx, 1)[0];
                        delete todoBucketMap[getChipTodoBucketKey(bucketKey, removed.key)];
                        if (activeFilterKeyByBucket[bucketKey] === removed.key) {
                            activeFilterKeyByBucket[bucketKey] = tabs[0].key;
                        }
                    }
                }
            } else if (type === 'todo') {
                let deleted = false;
                const candidateKeys = [];
                if (bucketKey) candidateKeys.push(bucketKey);
                Object.keys(todoBucketMap).forEach((k) => {
                    if (!candidateKeys.includes(k)) candidateKeys.push(k);
                });

                for (const k of candidateKeys) {
                    const arr = todoBucketMap[k];
                    if (!Array.isArray(arr)) continue;
                    const targetIdx = todoId
                        ? arr.findIndex((item) => item && item.id === todoId)
                        : idx;
                    if (targetIdx >= 0 && arr[targetIdx]) {
                        if (cmd === 'prev' && targetIdx > 0) {
                            [arr[targetIdx - 1], arr[targetIdx]] = [arr[targetIdx], arr[targetIdx - 1]];
                            deleted = true;
                        } else if (cmd === 'next' && targetIdx < arr.length - 1) {
                            [arr[targetIdx], arr[targetIdx + 1]] = [arr[targetIdx + 1], arr[targetIdx]];
                            deleted = true;
                        } else if (cmd === 'delete') {
                            const [removed] = arr.splice(targetIdx, 1);
                            if (activeDetailTodo && removed && activeDetailTodo.todoId === removed.id) {
                                activeDetailTodo = null;
                            }
                            deleted = true;
                        }
                        break;
                    }
                }

                if (!deleted) return;
            }

            saveDashboardStateToStorage();
            NS.hideContextMenu();
            NS.renderHomeDashboard();
        });

        inputEl.addEventListener('click', (e) => e.stopPropagation());
        inputEl.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' && contextMenuState && contextMenuState.type === 'filter') {
                e.preventDefault();
                const val = this.value.trim();
                if (!val) return;
                const root = document.getElementById(ROOT_ID);
                NS.syncAllInputs(root);
                const bucketKey = contextMenuState.bucketKey;
                const tabs = getFilterTabsForBucket(bucketKey);
                if (contextMenuState.mode === 'add') {
                    const newKey = `filter-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
                    tabs.push({ key: newKey, label: val, locked: false });
                    ensureBucketList(getChipTodoBucketKey(bucketKey, newKey));
                    activeFilterKeyByBucket[bucketKey] = newKey;
                } else if (contextMenuState.mode === 'rename' && tabs[contextMenuState.idx]) {
                    if (!tabs[contextMenuState.idx].locked && tabs[contextMenuState.idx].key !== PROTECTED_TAG_KEY) {
                        tabs[contextMenuState.idx].label = val;
                    }
                }
                saveDashboardStateToStorage();
                NS.hideContextMenu();
                NS.renderHomeDashboard();
            } else if (e.key === 'Escape') {
                NS.hideContextMenu();
            }
        });

        return menu;
    }

    function openContextMenu(e, cfg) {
        const menu = ensureContextMenu();
        const inputWrap = menu.querySelector('.sg-context-input-wrap');
        if (inputWrap) inputWrap.classList.remove('is-open');

        const addBtn = menu.querySelector('[data-cmd="add"]');
        const renameBtn = menu.querySelector('[data-cmd="rename"]');
        const prevBtn = menu.querySelector('[data-cmd="prev"]');
        const nextBtn = menu.querySelector('[data-cmd="next"]');
        const delBtn = menu.querySelector('[data-cmd="delete"]');
        const divider1 = menu.querySelector('[data-divider="1"]');
        const divider2 = menu.querySelector('[data-divider="2"]');

        addBtn.textContent = cfg.addLabel || '추가';
        renameBtn.textContent = cfg.renameLabel || '이름 수정';
        prevBtn.textContent = cfg.prevLabel || '위로이동';
        nextBtn.textContent = cfg.nextLabel || '아래로이동';
        delBtn.textContent = cfg.deleteLabel || '삭제';

        addBtn.style.display = cfg.canAdd ? '' : 'none';
        renameBtn.style.display = cfg.canRename ? '' : 'none';
        prevBtn.style.display = cfg.canMove ? '' : 'none';
        nextBtn.style.display = cfg.canMove ? '' : 'none';
        delBtn.style.display = cfg.canDelete ? '' : 'none';

        const showDividers = cfg.showDivider !== false;
        if (divider1) divider1.style.display = (showDividers && cfg.showTopDivider !== false) ? '' : 'none';
        if (divider2) divider2.style.display = showDividers ? '' : 'none';

        renameBtn.classList.toggle('is-disabled', !cfg.hasTarget || !!cfg.disableRename);
        prevBtn.classList.toggle('is-disabled', !cfg.hasTarget || cfg.idx <= 0);
        nextBtn.classList.toggle('is-disabled', !cfg.hasTarget || cfg.idx >= cfg.total - 1);
        delBtn.classList.toggle('is-disabled', !cfg.hasTarget || !!cfg.disableDelete || (cfg.minCount && cfg.total <= cfg.minCount));

        if (cfg.type === 'todo') {
            delBtn.classList.remove('is-disabled');
        }

        contextMenuState = { ...cfg, mode: '' };
        menu.style.display = 'block';
        menu.style.left = Math.max(8, Math.min(e.clientX, window.innerWidth - 180)) + 'px';
        menu.style.top = Math.max(8, Math.min(e.clientY, window.innerHeight - 210)) + 'px';
    }

    NS.hideContextMenu = function () {
        const menu = document.getElementById('sgSharedContextMenu');
        if (menu) menu.style.display = 'none';
        contextMenuState = null;
    };

    function getTodoDetailDrawerMarkup(currentChipBucketKey) {
        if (!activeDetailTodo || activeDetailTodo.bucketKey !== currentChipBucketKey) return '';
        const item = findTodoItem(activeDetailTodo.bucketKey, activeDetailTodo.todoId);
        if (!item) {
            activeDetailTodo = null;
            return '';
        }

        const subSteps = Array.isArray(item.subSteps) ? item.subSteps : [];
        const stepsHtml = subSteps.map((step) => `
            <div class="sg-detail-step-row" data-step-id="${NS.escapeHtml(step.id)}">
                <input type="checkbox" class="sg-detail-step-checkbox" ${step.checked ? 'checked' : ''} />
                <input type="text" class="sg-detail-step-input ${step.checked ? 'is-checked' : ''}" value="${NS.escapeHtml(step.text)}" placeholder="단계 내용" />
                <button type="button" class="sg-detail-step-del-btn" data-step-del="${NS.escapeHtml(step.id)}" title="단계 삭제">×</button>
            </div>
        `).join('');

        return `
            <aside class="sg-todo-detail-drawer">
                <div class="sg-detail-header">
                    <span class="sg-detail-title">${NS.escapeHtml((item.text && item.text.trim()) || '항목 상세')}</span>
                    <button type="button" class="sg-detail-close-btn" data-detail-close="true" title="닫기">×</button>
                </div>
                <div class="sg-detail-steps-section">
                    <div class="sg-detail-section-label"><span>하위 단계 (${subSteps.length})</span></div>
                    <div class="sg-detail-add-step-row">
                        <input type="text" class="sg-detail-new-step-input" placeholder="하위 단계 추가 후 Enter" />
                        <button type="button" class="sg-detail-add-step-btn" data-detail-add-step="true">추가</button>
                    </div>
                    <div class="sg-detail-steps-list">${stepsHtml}</div>
                </div>
                <div class="sg-detail-memo-section">
                    <div class="sg-detail-section-label"><span>메모</span></div>
                    <textarea class="sg-detail-memo-textarea" placeholder="상세 메모를 입력하세요...">${NS.escapeHtml(item.detailMemo || '')}</textarea>
                </div>
            </aside>
        `;
    }

    function renderChecklistCard() {
        pruneExpiredCheckedTodos();
        const members = getCurrentMembers();
        const activeMemberId = getActiveMemberId();
        const bucketKey = getCurrentBucketKey();
        const filterTabs = getFilterTabsForBucket(bucketKey);
        const activeFilterKey = getActiveFilterKeyForBucket(bucketKey);
        const activeChipBucketKey = getChipTodoBucketKey(bucketKey, activeFilterKey);
        const displayRows = getDisplayedRowsForCurrentView();

        const membersHtml = members.map((member, idx) => {
            const activeCls = sidebarSelectionMode === 'member' && member.id === activeMemberId ? 'is-active' : '';
            const badges = Array.isArray(member.badges) && member.badges.length >= 2 ? member.badges.slice(0, 2) : ['', ''];
            return `
                <button type="button" class="sg-member-item ${activeCls}" data-member-id="${NS.escapeHtml(member.id)}" data-member-idx="${idx}">
                    <span class="sg-member-name">${NS.escapeHtml(member.name)}</span>
                    <span class="sg-member-counts-wrap">
                        ${badges.map((b) => `<span class="sg-member-count-box">${NS.escapeHtml(b)}</span>`).join('')}
                    </span>
                </button>
            `;
        }).join('');

        const quickHtml = sidebarQuickTabs.map((tab, idx) => {
            const activeCls = sidebarSelectionMode === 'quick' && activeQuickTabKey === tab.key ? 'is-active' : '';
            return `<button type="button" class="sg-sidebar-quick-tab ${activeCls}" data-quick-tab="${NS.escapeHtml(tab.key)}" data-quick-idx="${idx}">${NS.escapeHtml(tab.label)}</button>`;
        }).join('');

        const filtersHtml = filterTabs.map((tab, idx) => {
            const activeCls = tab.key === activeFilterKey ? 'is-active' : '';
            const lockedAttr = tab.locked || tab.key === PROTECTED_TAG_KEY ? 'data-locked-tag="true"' : '';
            const countNum = getFilterChipCount(bucketKey, tab.key);
            return `
                <button type="button" class="sg-filter-chip ${activeCls}" data-filter-key="${NS.escapeHtml(tab.key)}" data-filter-idx="${idx}" ${lockedAttr}>
                    <span class="sg-filter-chip-label">${NS.escapeHtml(tab.label)}</span>
                    <span class="sg-filter-chip-count">${countNum}</span>
                </button>
            `;
        }).join('');

        const rowsHtml = displayRows.map((entry) => {
            const { item, kind, idx, sourceBucketKey, tagName, restText, targetMember, sourceQuickKey, sourceLabel } = entry;
            const isOpen = activeDetailTodo && activeDetailTodo.bucketKey === sourceBucketKey && activeDetailTodo.todoId === item.id;
            const stepCount = Array.isArray(item.subSteps) ? item.subSteps.length : 0;
            const hasMemo = !!(item.detailMemo && item.detailMemo.trim());
            const badgeText = stepCount > 0 ? `${stepCount}단계` : (hasMemo ? '메모' : '');
            const checkedCls = item.checked ? 'is-checked' : '';

            let contentHtml = '';
            if (kind === 'linked-tag') {
                contentHtml = `
                    <div class="sg-tag-highlight-wrap">
                        <button type="button" class="sg-tag-link-btn ${checkedCls}" data-jump-quick="${NS.escapeHtml(sourceQuickKey)}" title="${NS.escapeHtml(sourceLabel)} 탭으로 이동">#${NS.escapeHtml(tagName)}</button>
                        <input type="text" class="sg-todo-rest-input ${checkedCls}" value="${NS.escapeHtml(restText)}" />
                        <span class="sg-todo-source-badge">${NS.escapeHtml(sourceLabel)}</span>
                    </div>
                `;
            } else if (tagName && targetMember) {
                contentHtml = `
                    <div class="sg-tag-highlight-wrap">
                        <button type="button" class="sg-tag-link-btn ${checkedCls}" data-jump-member-id="${NS.escapeHtml(targetMember.id)}" data-jump-server-key="${NS.escapeHtml(targetMember.serverKey)}" title="${NS.escapeHtml(targetMember.name)} #태그로 이동">#${NS.escapeHtml(tagName)}</button>
                        <input type="text" class="sg-todo-rest-input ${checkedCls}" value="${NS.escapeHtml(restText)}" />
                    </div>
                `;
            } else {
                contentHtml = `<input type="text" class="sg-todo-input ${checkedCls}" value="${NS.escapeHtml(item.text)}" />`;
            }

            return `
                <div class="sg-todo-row ${isOpen ? 'is-detail-open' : ''}" data-row-kind="${NS.escapeHtml(kind)}" data-bucket-key="${NS.escapeHtml(sourceBucketKey)}" data-todo-id="${NS.escapeHtml(item.id)}" data-todo-idx="${idx}" data-tag-name="${NS.escapeHtml(tagName)}">
                    <input type="checkbox" class="sg-todo-checkbox" ${item.checked ? 'checked' : ''} />
                    ${contentHtml}
                    ${badgeText ? `<span class="sg-todo-sub-badge" data-open-detail="${NS.escapeHtml(item.id)}">${NS.escapeHtml(badgeText)}</span>` : ''}
                </div>
            `;
        }).join('');

        return `
            <section class="sg-dash-card-left">
                <div class="sg-left-body-row">
                    <div class="sg-name-sidebar">
                        <div class="sg-sidebar-top-zone">
                            <div class="sg-server-header-row">
                                <span class="sg-server-label-text">${NS.escapeHtml(getActiveServerLabel())}</span>
                                <div class="sg-server-nav-group">
                                    <button type="button" class="sg-server-nav-btn" data-server-nav="prev"><span>◀</span></button>
                                    <button type="button" class="sg-server-nav-btn" data-server-nav="next"><span>▶</span></button>
                                </div>
                                <div class="sg-add-member-popup ${isAddPopupOpen ? 'is-open' : ''}">
                                    <input type="text" class="sg-add-member-input" placeholder="캐릭터 이름" />
                                </div>
                            </div>
                            <div class="sg-member-list">${membersHtml}</div>
                        </div>
                        <div class="sg-sidebar-divider"></div>
                        <div class="sg-sidebar-quick-row">${quickHtml}</div>
                    </div>
                    <div class="sg-todo-sheet">
                        <div class="sg-filter-bar" data-bucket-key="${NS.escapeHtml(bucketKey)}">${filtersHtml}</div>
                        <div class="sg-todo-list sg-left-todo-list" data-bucket-key="${NS.escapeHtml(activeChipBucketKey)}">${rowsHtml}</div>
                    </div>
                    ${getTodoDetailDrawerMarkup(activeChipBucketKey)}
                </div>
            </section>
        `;
    }

    function bindDetailDrawer(root) {
        const drawer = root.querySelector('.sg-todo-detail-drawer');
        if (!drawer || !activeDetailTodo) return;
        const detailItem = findTodoItem(activeDetailTodo.bucketKey, activeDetailTodo.todoId);
        if (!detailItem) return;
        detailItem.subSteps = Array.isArray(detailItem.subSteps) ? detailItem.subSteps : [];

        drawer.addEventListener('click', (e) => e.stopPropagation());

        const closeBtn = drawer.querySelector('[data-detail-close="true"]');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                NS.syncAllInputs(root);
                activeDetailTodo = null;
                NS.renderHomeDashboard();
            });
        }

        const newStepInp = drawer.querySelector('.sg-detail-new-step-input');
        const addStepBtn = drawer.querySelector('[data-detail-add-step="true"]');
        const commitStep = () => {
            if (!newStepInp || !newStepInp.value.trim()) return;
            NS.syncAllInputs(root);
            const target = findTodoItem(activeDetailTodo.bucketKey, activeDetailTodo.todoId);
            if (!target) return;
            target.subSteps = Array.isArray(target.subSteps) ? target.subSteps : [];
            target.subSteps.push({
                id: `step-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                checked: false,
                text: newStepInp.value.trim()
            });
            saveDashboardStateToStorage();
            NS.renderHomeDashboard();
            const nextInp = root.querySelector('.sg-todo-detail-drawer .sg-detail-new-step-input');
            if (nextInp) nextInp.focus();
        };

        if (newStepInp) {
            newStepInp.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') { e.preventDefault(); commitStep(); }
                else if (e.key === 'Escape') { NS.syncAllInputs(root); activeDetailTodo = null; NS.renderHomeDashboard(); }
            });
        }
        if (addStepBtn) addStepBtn.addEventListener('click', commitStep);

        drawer.querySelectorAll('.sg-detail-step-row').forEach((row) => {
            const stepId = row.dataset.stepId;
            const sChk = row.querySelector('.sg-detail-step-checkbox');
            const sInp = row.querySelector('.sg-detail-step-input');
            const delBtn = row.querySelector('[data-step-del]');

            if (sChk) {
                sChk.addEventListener('change', () => {
                    const stepObj = detailItem.subSteps.find((s) => s.id === stepId);
                    if (stepObj) {
                        stepObj.checked = !!sChk.checked;
                        if (sInp) sInp.classList.toggle('is-checked', stepObj.checked);
                        saveDashboardStateToStorage();
                    }
                });
            }
            if (sInp) {
                sInp.addEventListener('input', () => {
                    const stepObj = detailItem.subSteps.find((s) => s.id === stepId);
                    if (stepObj) {
                        stepObj.text = sInp.value;
                        saveDashboardStateToStorage();
                    }
                });
            }
            if (delBtn) {
                delBtn.addEventListener('click', () => {
                    NS.syncAllInputs(root);
                    detailItem.subSteps = detailItem.subSteps.filter((s) => s.id !== stepId);
                    saveDashboardStateToStorage();
                    NS.renderHomeDashboard();
                });
            }
        });

        const dMemo = drawer.querySelector('.sg-detail-memo-textarea');
        if (dMemo) {
            dMemo.addEventListener('input', () => {
                detailItem.detailMemo = dMemo.value;
                saveDashboardStateToStorage();
            });
        }
    }

    function bindChecklistEvents(root) {
        root.querySelectorAll('[data-server-nav]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                NS.hideContextMenu();
                NS.syncAllInputs(root);
                isAddPopupOpen = false;
                activeDetailTodo = null;
                cycleServer(btn.dataset.serverNav);
                sidebarSelectionMode = 'member';
                saveDashboardStateToStorage();
                NS.renderHomeDashboard();
            });
        });

        const topZone = root.querySelector('.sg-sidebar-top-zone');
        if (topZone) {
            topZone.addEventListener('contextmenu', (e) => {
                e.preventDefault(); e.stopPropagation();
                NS.hideContextMenu(); isAddPopupOpen = false;
                const mBtn = e.target.closest('.sg-member-item');
                const idx = mBtn ? parseInt(mBtn.dataset.memberIdx, 10) : -1;
                const members = getCurrentMembers();
                openContextMenu(e, {
                    type: 'member', idx: isNaN(idx) ? -1 : idx, total: members.length,
                    hasTarget: !isNaN(idx) && idx >= 0 && idx < members.length,
                    canAdd: true, canRename: false, canMove: true, canDelete: true, minCount: 0,
                    addLabel: '캐릭터 추가', prevLabel: '위로이동', nextLabel: '아래로이동', deleteLabel: '삭제'
                });
            });
        }

        const addPopup = root.querySelector('.sg-add-member-popup');
        if (addPopup) addPopup.addEventListener('click', (e) => e.stopPropagation());

        const addInput = root.querySelector('.sg-add-member-input');
        if (addInput) {
            addInput.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' && this.value.trim()) {
                    e.preventDefault();
                    NS.syncAllInputs(root);
                    const charName = this.value.trim();
                    const members = getCurrentMembers();
                    const newMember = {
                        id: `${activeServerKey}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                        name: charName,
                        badges: ['', '']
                    };
                    members.push(newMember);
                    activeMemberIdByServer[activeServerKey] = newMember.id;
                    sidebarSelectionMode = 'member';
                    isAddPopupOpen = false;
                    saveDashboardStateToStorage();
                    NS.renderHomeDashboard();

                    NS.syncSingleCharacterClearBadge(charName).catch((err) => {
                        console.warn(`[ChecklistClear] 추가 캐릭터(${charName}) 조회 실패:`, err);
                    });
                } else if (e.key === 'Escape') {
                    isAddPopupOpen = false;
                    NS.renderHomeDashboard();
                }
            });
        }

        root.querySelectorAll('.sg-member-item').forEach((btn) => {
            btn.addEventListener('click', () => {
                NS.hideContextMenu();
                NS.syncAllInputs(root);
                activeMemberIdByServer[activeServerKey] = btn.dataset.memberId || '';
                sidebarSelectionMode = 'member';
                activeDetailTodo = null;
                saveDashboardStateToStorage();
                NS.renderHomeDashboard();
            });
        });

        const quickRow = root.querySelector('.sg-sidebar-quick-row');
        if (quickRow) {
            quickRow.addEventListener('contextmenu', (e) => {
                e.preventDefault(); e.stopPropagation();
                NS.hideContextMenu(); isAddPopupOpen = false;
                const qBtn = e.target.closest('.sg-sidebar-quick-tab');
                const idx = qBtn ? parseInt(qBtn.dataset.quickIdx, 10) : -1;
                openContextMenu(e, {
                    type: 'quick', idx: isNaN(idx) ? -1 : idx, total: sidebarQuickTabs.length,
                    hasTarget: !isNaN(idx) && idx >= 0 && idx < sidebarQuickTabs.length,
                    canAdd: false, canRename: false, canMove: true, canDelete: false,
                    showDivider: false,
                    prevLabel: '왼쪽으로 이동', nextLabel: '오른쪽으로 이동'
                });
            });
        }

        root.querySelectorAll('.sg-sidebar-quick-tab').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                NS.hideContextMenu();
                NS.syncAllInputs(root);
                activeQuickTabKey = btn.dataset.quickTab || 'todo';
                sidebarSelectionMode = 'quick';
                activeDetailTodo = null;
                saveDashboardStateToStorage();
                NS.renderHomeDashboard();
            });
        });

        const filterBar = root.querySelector('.sg-filter-bar');
        if (filterBar) {
            const bucketKey = filterBar.dataset.bucketKey || getCurrentBucketKey();
            filterBar.addEventListener('contextmenu', (e) => {
                e.preventDefault(); e.stopPropagation();
                NS.hideContextMenu(); isAddPopupOpen = false;
                const chip = e.target.closest('.sg-filter-chip');
                const idx = chip ? parseInt(chip.dataset.filterIdx, 10) : -1;
                const tabs = getFilterTabsForBucket(bucketKey);
                const targetTab = !isNaN(idx) && idx >= 0 && idx < tabs.length ? tabs[idx] : null;
                const isProtected = !!(targetTab && (targetTab.locked || targetTab.key === PROTECTED_TAG_KEY));
                openContextMenu(e, {
                    type: 'filter', bucketKey, idx: isNaN(idx) ? -1 : idx, total: tabs.length,
                    hasTarget: !!targetTab,
                    canAdd: true, canRename: true, canMove: true, canDelete: true, minCount: 1,
                    disableRename: isProtected,
                    disableDelete: isProtected,
                    addLabel: '칩 추가', renameLabel: '이름 수정',
                    prevLabel: '왼쪽으로 이동', nextLabel: '오른쪽으로 이동', deleteLabel: '칩 삭제'
                });
            });

            root.querySelectorAll('.sg-filter-chip').forEach((btn) => {
                btn.addEventListener('click', () => {
                    NS.hideContextMenu();
                    NS.syncAllInputs(root);
                    activeFilterKeyByBucket[bucketKey] = btn.dataset.filterKey || '';
                    activeDetailTodo = null;
                    saveDashboardStateToStorage();
                    NS.renderHomeDashboard();
                });
            });
        }

        const listEl = root.querySelector('.sg-left-todo-list');
        if (listEl) {
            listEl.addEventListener('contextmenu', (e) => {
                const row = e.target.closest('.sg-todo-row');
                if (!row) return;
                e.preventDefault();
                e.stopPropagation();
                isAddPopupOpen = false;

                const bucketKey = row.dataset.bucketKey || getCurrentBucketKey();
                const todoId = row.dataset.todoId || '';
                const resolvedBucketKey = (bucketKey && Array.isArray(todoBucketMap[bucketKey]))
                    ? bucketKey
                    : (Object.keys(todoBucketMap).find((k) => Array.isArray(todoBucketMap[k]) && todoBucketMap[k].some((it) => it && it.id === todoId)) || bucketKey);
                const list = Array.isArray(todoBucketMap[resolvedBucketKey]) ? todoBucketMap[resolvedBucketKey] : [];
                const idx = list.findIndex((item) => item && item.id === todoId);

                openContextMenu(e, {
                    type: 'todo',
                    bucketKey: resolvedBucketKey,
                    todoId,
                    idx: idx >= 0 ? idx : 0,
                    total: Math.max(list.length, 1),
                    hasTarget: true,
                    canAdd: false,
                    canRename: false,
                    canMove: idx >= 0,
                    canDelete: true,
                    showTopDivider: false,
                    prevLabel: '위로이동',
                    nextLabel: '아래로이동',
                    deleteLabel: '목록삭제'
                });
            }, true);

            listEl.querySelectorAll('.sg-todo-row').forEach((row) => {
                const kind = row.dataset.rowKind || 'own';
                const bucketKey = row.dataset.bucketKey || getCurrentBucketKey();
                const todoId = row.dataset.todoId;
                const tagName = row.dataset.tagName || '';
                const checkbox = row.querySelector('.sg-todo-checkbox');
                const input = row.querySelector('.sg-todo-input');
                const restInput = row.querySelector('.sg-todo-rest-input');
                const jumpQuickBtn = row.querySelector('[data-jump-quick]');
                const jumpMemberBtn = row.querySelector('[data-jump-member-id]');
                const badge = row.querySelector('[data-open-detail]');

                const toggleDetail = () => {
                    if (!todoId) return;
                    NS.syncAllInputs(root);
                    const same = activeDetailTodo && activeDetailTodo.bucketKey === bucketKey && activeDetailTodo.todoId === todoId;
                    activeDetailTodo = same ? null : { bucketKey, todoId };
                    NS.renderHomeDashboard();
                    if (!same) {
                        const nextStepInp = root.querySelector('.sg-todo-detail-drawer .sg-detail-new-step-input');
                        if (nextStepInp) nextStepInp.focus();
                    }
                };

                row.addEventListener('dblclick', (e) => {
                    if (e.target !== checkbox && !e.target.closest('.sg-tag-link-btn')) {
                        e.stopPropagation();
                        toggleDetail();
                    }
                });
                if (badge) badge.addEventListener('click', (e) => { e.stopPropagation(); toggleDetail(); });

                if (jumpQuickBtn) {
                    jumpQuickBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        NS.syncAllInputs(root);
                        activeQuickTabKey = jumpQuickBtn.dataset.jumpQuick || 'todo';
                        sidebarSelectionMode = 'quick';
                        activeDetailTodo = null;
                        saveDashboardStateToStorage();
                        NS.renderHomeDashboard();
                    });
                }

                if (jumpMemberBtn) {
                    jumpMemberBtn.addEventListener('click', (e) => {
                        e.stopPropagation();
                        NS.syncAllInputs(root);
                        const targetServer = jumpMemberBtn.dataset.jumpServerKey || activeServerKey;
                        const targetMemberId = jumpMemberBtn.dataset.jumpMemberId || '';
                        activeServerKey = targetServer;
                        activeMemberIdByServer[targetServer] = targetMemberId;
                        sidebarSelectionMode = 'member';
                        activeFilterKeyByBucket[`member-${targetMemberId}`] = PROTECTED_TAG_KEY;
                        activeDetailTodo = null;
                        saveDashboardStateToStorage();
                        NS.renderHomeDashboard();
                    });
                }

                if (input) {
                    input.addEventListener('input', () => {
                        const target = findTodoItem(bucketKey, todoId);
                        if (target) {
                            target.text = input.value;
                            saveDashboardStateToStorage();
                        }
                    });
                    input.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter' && kind === 'own') {
                            e.preventDefault();
                            NS.syncAllInputs(root);
                            const inputs = Array.from(listEl.querySelectorAll('.sg-todo-input, .sg-todo-rest-input'));
                            const curIdx = inputs.indexOf(input);
                            const isLast = curIdx === inputs.length - 1;
                            const list = ensureBucketList(bucketKey);

                            if (isLast) {
                                list.push({
                                    id: `todo-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                                    checked: false, checkedAt: null, text: '', subSteps: [], detailMemo: ''
                                });
                            }

                            saveDashboardStateToStorage();
                            NS.renderHomeDashboard();

                            const nextInputs = Array.from(root.querySelectorAll('.sg-left-todo-list .sg-todo-input, .sg-left-todo-list .sg-todo-rest-input'));
                            if (isLast) {
                                const newest = nextInputs[nextInputs.length - 1];
                                if (newest) { newest.focus(); newest.scrollIntoView({ block: 'nearest' }); }
                            } else {
                                const nextInp = nextInputs[curIdx + 1];
                                if (nextInp) nextInp.focus();
                            }
                        }
                    });
                }

                if (restInput) {
                    restInput.addEventListener('input', () => {
                        const target = findTodoItem(bucketKey, todoId);
                        if (target && tagName) {
                            target.text = `#${tagName} ${restInput.value}`.trimEnd();
                            saveDashboardStateToStorage();
                        }
                    });
                    restInput.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter' && kind === 'own') {
                            e.preventDefault();
                            NS.syncAllInputs(root);
                            const inputs = Array.from(listEl.querySelectorAll('.sg-todo-input, .sg-todo-rest-input'));
                            const curIdx = inputs.indexOf(restInput);
                            const isLast = curIdx === inputs.length - 1;
                            const list = ensureBucketList(bucketKey);

                            if (isLast) {
                                list.push({
                                    id: `todo-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                                    checked: false, checkedAt: null, text: '', subSteps: [], detailMemo: ''
                                });
                            }

                            saveDashboardStateToStorage();
                            NS.renderHomeDashboard();

                            const nextInputs = Array.from(root.querySelectorAll('.sg-left-todo-list .sg-todo-input, .sg-left-todo-list .sg-todo-rest-input'));
                            if (isLast) {
                                const newest = nextInputs[nextInputs.length - 1];
                                if (newest) { newest.focus(); newest.scrollIntoView({ block: 'nearest' }); }
                            } else if (curIdx >= 0 && nextInputs[curIdx + 1]) {
                                nextInputs[curIdx + 1].focus();
                            }
                            return;
                        }
                        if (e.key === 'Backspace' && restInput.value === '' && kind === 'own') {
                            e.preventDefault();
                            const target = findTodoItem(bucketKey, todoId);
                            if (target) {
                                target.text = `#${tagName}`;
                                saveDashboardStateToStorage();
                                NS.renderHomeDashboard();
                                const plainInp = root.querySelector(`.sg-todo-row[data-todo-id="${CSS.escape(todoId)}"] .sg-todo-input`);
                                if (plainInp) {
                                    plainInp.focus();
                                    plainInp.setSelectionRange(plainInp.value.length, plainInp.value.length);
                                }
                            }
                        }
                    });
                }

                if (checkbox) {
                    checkbox.addEventListener('change', () => {
                        NS.syncAllInputs(root);
                        const list = todoBucketMap[bucketKey] || [];
                        const idx = list.findIndex((item) => item && item.id === todoId);
                        if (idx < 0) return;
                        const target = list[idx];
                        if (checkbox.checked) {
                            target.checked = true;
                            target.checkedAt = target.checkedAt || Date.now();
                            if (kind === 'own' && getChipTodoBucketKey(getCurrentBucketKey(), getActiveFilterKeyForBucket(getCurrentBucketKey())) === bucketKey) {
                                list.splice(idx, 1);
                                list.push(target);
                            }
                        } else {
                            target.checked = false;
                            target.checkedAt = null;
                            if (kind === 'own' && getChipTodoBucketKey(getCurrentBucketKey(), getActiveFilterKeyForBucket(getCurrentBucketKey())) === bucketKey) {
                                list.splice(idx, 1);
                                const firstEmptyIdx = list.findIndex((it) => !hasTodoContent(it));
                                if (firstEmptyIdx >= 0) {
                                    list.splice(firstEmptyIdx, 0, target);
                                } else {
                                    const firstCheckedIdx = list.findIndex((it) => !!it.checked);
                                    if (firstCheckedIdx >= 0) {
                                        list.splice(firstCheckedIdx, 0, target);
                                    } else {
                                        list.push(target);
                                    }
                                }
                            }
                        }
                        saveDashboardStateToStorage();
                        NS.renderHomeDashboard();
                    });
                }
            });

            bindDetailDrawer(root);
        }
    }

    document.addEventListener('click', (e) => {
        if (contextMenuState && !e.target.closest('#sgSharedContextMenu')) NS.hideContextMenu();
        if (activeDetailTodo && !e.target.closest('.sg-todo-detail-drawer') && !e.target.closest('.sg-todo-row')) {
            NS.syncAllInputs(document.getElementById(ROOT_ID));
            activeDetailTodo = null;
            NS.renderHomeDashboard();
            return;
        }
        if (isAddPopupOpen && !e.target.closest('.sg-add-member-popup') && !e.target.closest('#sgSharedContextMenu')) {
            isAddPopupOpen = false;
            NS.renderHomeDashboard();
        }
    });

    window.addEventListener('beforeunload', () => {
        const root = document.getElementById(ROOT_ID);
        if (root) NS.syncAllInputs(root);
        else saveDashboardStateToStorage();
    });

    NS.renderHomeDashboard = function () {
        const homePane = document.getElementById('homePane');
        if (!homePane) return;
        const C = getActiveColors();
        NS.COLORS = C;
        injectDashboardStyles();
        ensureContextMenu();
        homePane.style.backgroundColor = C.DASHBOARD_BG;
        const mainEl = document.getElementById('mainContainer');
        if (mainEl) {
            mainEl.style.backgroundColor = '';
        }

        let root = document.getElementById(ROOT_ID);
        if (!root) {
            homePane.innerHTML = '';
            root = document.createElement('div');
            root.id = ROOT_ID;
            homePane.appendChild(root);
        }

        const checklistCardHtml = renderChecklistCard();
        const calendarCardHtml = typeof NS.renderCalendarCard === 'function' ? NS.renderCalendarCard() : '';

        root.innerHTML = `<div class="sg-dash-card-row">${checklistCardHtml}${calendarCardHtml}</div>`;

        if (typeof NS.bindCalendarEvents === 'function') NS.bindCalendarEvents(root);
        bindChecklistEvents(root);
    };

    function clearAllStoredBadges() {
        let changed = false;
        Object.keys(serverMembersMap).forEach((srvKey) => {
            const list = serverMembersMap[srvKey];
            if (!Array.isArray(list)) return;
            list.forEach((member) => {
                if (!Array.isArray(member.badges) || member.badges[0] || member.badges[1]) {
                    member.badges = ['', ''];
                    changed = true;
                }
            });
        });
        if (changed) saveDashboardStateToStorage();
        return changed;
    }

    let realtimeSyncTimerId = null;
    let isRealtimeSyncRunning = false;

    async function runRealtimeClearSync(force = false) {
        if (isRealtimeSyncRunning) return;
        const hasAnyKey = Object.values(DASHBOARD_API_KEYS).some((k) => String(k || '').trim());
        if (!hasAnyKey) {
            // API 키가 없으면 예전에 저장된 클리어 숫자도 모두 비움
            if (clearAllStoredBadges()) NS.renderHomeDashboard();
            return;
        }
        if (!force && document.hidden) return;

        isRealtimeSyncRunning = true;
        try {
            await NS.syncDashboardBossClearBadges();
        } catch (err) {
            console.warn('[ChecklistClear] 실시간 동기화 오류:', err);
        } finally {
            isRealtimeSyncRunning = false;
        }
    }

    function startRealtimeClearSyncLoop() {
        if (realtimeSyncTimerId) {
            clearInterval(realtimeSyncTimerId);
        }
        realtimeSyncTimerId = setInterval(() => {
            runRealtimeClearSync(false);
        }, REALTIME_SYNC_INTERVAL_MS);

        if (!window.__sgRealtimeVisibilityBound) {
            window.__sgRealtimeVisibilityBound = true;
            document.addEventListener('visibilitychange', () => {
                if (!document.hidden) {
                    runRealtimeClearSync(false);
                }
            });
        }
    }

    function hookMenuTransitions() {
        if (typeof window.switchMenu === 'function' && !window.switchMenu.__sgDashboardWrapped) {
            const original = window.switchMenu;
            window.switchMenu = function (menuName) {
                const root = document.getElementById(ROOT_ID);
                if (root) NS.syncAllInputs(root);
                const res = original.apply(this, arguments);
                const mainEl = document.getElementById('mainContainer');
                if (mainEl) mainEl.style.backgroundColor = '';
                if (menuName === 'home') {
                    NS.renderHomeDashboard();
                } else {
                    NS.hideContextMenu();
                }
                return res;
            };
            window.switchMenu.__sgDashboardWrapped = true;
        }
    }

    function openHomeOnRefresh() {
        if (typeof window.switchMenu === 'function') {
            window.switchMenu('home', { preserveChoungMode: !!window.isChoungMapleMode });
        } else {
            const bossMain = document.getElementById('bossMainContainer');
            const homePane = document.getElementById('homePane');
            const mainContainer = document.getElementById('mainContainer');
            if (bossMain) { bossMain.classList.remove('active'); bossMain.style.display = 'none'; }
            if (homePane) { homePane.classList.add('active'); homePane.style.display = 'block'; }
            if (mainContainer) mainContainer.className = 'theme-home';
        }
        NS.renderHomeDashboard();
        startRealtimeClearSyncLoop();
        // 첫 집계를 2분 뒤가 아니라 접속 즉시 실행
        runRealtimeClearSync(true);
    }

    let initialized = false;
    NS.tryBootDashboard = function () {
        if (initialized) {
            NS.renderHomeDashboard();
            return;
        }
        initialized = true;
        injectDashboardStyles();
        hookMenuTransitions();
        openHomeOnRefresh();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', NS.tryBootDashboard);
    } else {
        NS.tryBootDashboard();
    }

})();

/* =========================================================
    [홈 대시보드 - 첫 번째 카드] 달력 및 날짜 메모 모듈
   ========================================================= */
(function () {
    const ROOT_ID = 'shinnagongDashboardRoot';
    const NS = (window.ShinnagongDashboard = window.ShinnagongDashboard || {});

    function localFormatDateKey(y, m, d) {
        if (typeof NS.formatDateKey === 'function') {
            return NS.formatDateKey(y, m, d);
        }
        return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }

    function localEscapeHtml(str) {
        if (typeof NS.escapeHtml === 'function') {
            return NS.escapeHtml(str);
        }
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function persistCalendarState() {
        if (typeof NS.saveChecklistState === 'function') {
            NS.saveChecklistState();
        }
    }

    const CAL_COLORS_SHIN = {
        RIGHT_CARD_BG: '#f9e2dc',
        WARM_WHITE: '#fffdfb',
        SERVER_TITLE_COLOR: '#78584b',
        TAB_UNDERLINE_COLOR: '#c29382',
        TEXT_MAIN: '#5e463e',
        SCROLL_TRACK_BG: '#fdf4f1',
        SCROLL_THUMB_BG: '#e6c5ba',
        SCROLL_THUMB_HOVER: '#d8b2a5',
        ACTIVE_ACCENT_BG: '#d48c7e',
        PASTEL_RED: '#d97a72',
        PASTEL_BLUE: '#6f96c7',
        CARD_SHADOW: 'rgba(155, 96, 80, 0.06)',
        NAV_BORDER: '#e6c3ba',
        NAV_HOVER_BG: '#ffe8e2',
        CELL_BORDER: '#f0d7d0',
        EMPTY_BG: 'rgba(255, 253, 251, 0.52)',
        EMPTY_BORDER: 'rgba(240, 215, 208, 0.65)',
        SELECTED_BORDER: '#e5a396',
        TODAY_CHIP_BG: '#fde6e1',
        TODAY_CHIP_TEXT: '#c26457',
        SUNDAY_CHIP_BG: '#fde8e4',
        SUNDAY_CHIP_TEXT: '#b8534a',
        HOVER_CARD_BORDER: '#edd3cc',
        HOVER_CARD_SHADOW: 'rgba(94, 70, 62, 0.22)'
    };

    const CAL_COLORS_CHOUNG = {
        RIGHT_CARD_BG: '#d8e9f2',
        WARM_WHITE: '#fbfdfe',
        SERVER_TITLE_COLOR: '#44606f',
        TAB_UNDERLINE_COLOR: '#7fb0cc',
        TEXT_MAIN: '#3a5666',
        SCROLL_TRACK_BG: '#e9f2f7',
        SCROLL_THUMB_BG: '#b2d0e0',
        SCROLL_THUMB_HOVER: '#9cc0d3',
        ACTIVE_ACCENT_BG: '#78aac9',
        PASTEL_RED: '#d97e7a',
        PASTEL_BLUE: '#6a9bc4',
        CARD_SHADOW: 'rgba(58, 86, 102, 0.07)',
        NAV_BORDER: '#c3dce9',
        NAV_HOVER_BG: '#e6f1f7',
        CELL_BORDER: '#d3e5ef',
        EMPTY_BG: 'rgba(251, 253, 254, 0.6)',
        EMPTY_BORDER: 'rgba(195, 220, 233, 0.7)',
        SELECTED_BORDER: '#8fb9d1',
        TODAY_CHIP_BG: '#e0eef6',
        TODAY_CHIP_TEXT: '#3d6a85',
        SUNDAY_CHIP_BG: '#e3eff6',
        SUNDAY_CHIP_TEXT: '#3f6882',
        HOVER_CARD_BORDER: '#c8dfeb',
        HOVER_CARD_SHADOW: 'rgba(58, 86, 102, 0.18)'
    };

    function getCalColors() {
        const isChoung = !!(window.MapleMode && window.MapleMode.isChoung) || document.body.classList.contains('mode-choung');
        return isChoung ? CAL_COLORS_CHOUNG : CAL_COLORS_SHIN;
    }

    const COLORS = getCalColors();

    const DOT_PALETTE = [
        '#f5e192', // 연한 노랑
        '#f8bfa3', // 연한 피치
        '#cbb8ed', // 연한 연보라
        '#b8dda0', // 연한 연두
        '#f2ada2'  // 연한 코랄
    ];

    const MAX_VISIBLE_DOTS = 6;
    const BULLET_PREFIX = '• ';

    function hashString(str) {
        let h = 2166136261;
        const s = String(str || '');
        for (let i = 0; i < s.length; i++) {
            h ^= s.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        return h >>> 0;
    }

    function pickRandomDotColor(dateKey, dotIndex, seedSalt = 0) {
        const seed = hashString(`${dateKey}:${dotIndex}:${seedSalt}`);
        return DOT_PALETTE[seed % DOT_PALETTE.length];
    }

    function countMemoBullets(text) {
        const str = String(text || '');
        if (!str.trim()) return 0;

        const lines = str.split('\n');
        let bulletCount = 0;

        for (let i = 0; i < lines.length; i++) {
            const trimmed = lines[i].trim();
            if (/^•\s*/.test(trimmed)) {
                const body = trimmed.replace(/^•\s*/, '').trim();
                if (body.length > 0) {
                    bulletCount += 1;
                }
            }
        }

        return bulletCount;
    }

    function renderMemoDotsHtml(dateKey, count, seedSalt = 0) {
        if (!count || count <= 0) return '';
        const visibleCount = Math.min(count, MAX_VISIBLE_DOTS);
        const dots = [];
        for (let i = 0; i < visibleCount; i++) {
            const color = pickRandomDotColor(dateKey, i, seedSalt);
            dots.push(`<span class="sg-right-cal-dot" style="background-color: ${color};"></span>`);
        }
        return `<div class="sg-right-cal-dots">${dots.join('')}</div>`;
    }

    function extractSundayImageUrl(rec, detailText) {
        if (rec && typeof rec === 'object') {
            if (typeof rec.imageUrl === 'string' && rec.imageUrl.trim()) {
                return rec.imageUrl.trim();
            }
            if (Array.isArray(rec.imageUrls) && rec.imageUrls.length > 0) {
                const first = String(rec.imageUrls[0] || '').trim();
                if (first) return first;
            }
        }

        const text = String(detailText || '');
        const sectionMatch = text.match(/\[공지 이미지\]\s*\n([\s\S]*?)(?:\n\n|$)/);
        if (sectionMatch && sectionMatch[1]) {
            const firstLine = sectionMatch[1]
                .split('\n')
                .map((s) => s.trim())
                .find((s) => /^https?:\/\//i.test(s));
            if (firstLine) return firstLine;
        }

        const urlMatch = text.match(/https?:\/\/[^\s"'<>]+\.(?:png|jpg|jpeg|webp|gif)(?:\?[^\s"'<>]*)?/i);
        return urlMatch ? urlMatch[0] : '';
    }

    function getSundayRecord(dateKey) {
        const apiArchive = window.MapleNexonAPI && window.MapleNexonAPI.sundayArchiveByDate;
        const nsArchive = NS.sundayArchiveByDate;
        const rec = (apiArchive && apiArchive[dateKey]) || (nsArchive && nsArchive[dateKey]);

        if (rec && typeof rec === 'object') {
            const chips = Array.isArray(rec.chips) ? rec.chips.slice(0, 1) : [];
            const detail = String(rec.detail || '').trim();
            const imageUrl = extractSundayImageUrl(rec, detail);
            return { chips, detail, imageUrl };
        }

        const apiFlat = window.MapleNexonAPI && window.MapleNexonAPI.sundayEventsByDate;
        const nsFlat = NS.sundayEventsByDate;
        const detailText = String((apiFlat && apiFlat[dateKey]) || (nsFlat && nsFlat[dateKey]) || '').trim();
        if (!detailText) {
            return { chips: [], detail: '', imageUrl: '' };
        }

        const chips = typeof window.MapleNexonAPI?.extractSundayChips === 'function'
            ? window.MapleNexonAPI.extractSundayChips(detailText)
            : ['썬데이'];

        return {
            chips: chips.slice(0, 1),
            detail: detailText,
            imageUrl: extractSundayImageUrl(null, detailText)
        };
    }

    function ensureCalendarState() {
        const now = new Date();
        if (!NS.calendarState || typeof NS.calendarState !== 'object') {
            NS.calendarState = {
                viewYear: now.getFullYear(),
                viewMonth: now.getMonth(),
                selectedDateKey: localFormatDateKey(now.getFullYear(), now.getMonth(), now.getDate()),
                notesMap: {},
                dotColorSeedMap: {}
            };
        }
        if (typeof NS.calendarState.viewYear !== 'number') NS.calendarState.viewYear = now.getFullYear();
        if (typeof NS.calendarState.viewMonth !== 'number') NS.calendarState.viewMonth = now.getMonth();
        if (!NS.calendarState.selectedDateKey) {
            NS.calendarState.selectedDateKey = localFormatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
        }
        if (!NS.calendarState.notesMap || typeof NS.calendarState.notesMap !== 'object') {
            NS.calendarState.notesMap = {};
        }
        if (!NS.calendarState.dotColorSeedMap || typeof NS.calendarState.dotColorSeedMap !== 'object') {
            NS.calendarState.dotColorSeedMap = {};
        }
        return NS.calendarState;
    }

    function getInitialMemoTextForDate(dateKey) {
        const state = ensureCalendarState();
        const savedNote = state.notesMap[dateKey];
        if (savedNote !== undefined) {
            return savedNote === '' ? BULLET_PREFIX : String(savedNote);
        }
        const sunDetail = getSundayRecord(dateKey).detail;
        return sunDetail ? sunDetail : BULLET_PREFIX;
    }

    function getDotSeedForDate(dateKey) {
        const state = ensureCalendarState();
        const map = state.dotColorSeedMap;
        if (typeof map[dateKey] !== 'number') {
            map[dateKey] = Math.floor(Math.random() * 10000);
        }
        return map[dateKey];
    }

    function reseedDotColorsForDate(dateKey) {
        const state = ensureCalendarState();
        const map = state.dotColorSeedMap;
        map[dateKey] = Math.floor(Math.random() * 10000);
        return map[dateKey];
    }

    let sundayWheelHandler = null;

    function detachSundayWheelScroll() {
        if (sundayWheelHandler) {
            window.removeEventListener('wheel', sundayWheelHandler);
            sundayWheelHandler = null;
        }
    }

    function attachSundayWheelScroll(card) {
        detachSundayWheelScroll();
        if (!card) return;

        sundayWheelHandler = (e) => {
            if (!card.classList.contains('is-open')) return;
            const maxScroll = card.scrollHeight - card.clientHeight;
            if (maxScroll <= 0) return;

            e.preventDefault();
            const deltaY = Number(e.deltaY) || 0;
            card.scrollTop = Math.max(0, Math.min(maxScroll, card.scrollTop + deltaY));
        };

        window.addEventListener('wheel', sundayWheelHandler, { passive: false });
    }

    function ensureSundayHoverCard() {
        let card = document.getElementById('sgSundayHoverCard');
        if (card) return card;

        card = document.createElement('div');
        card.id = 'sgSundayHoverCard';
        card.className = 'sg-sunday-hover-card';
        card.innerHTML = '<img alt="썬데이 메이플 이벤트 이미지" />';
        document.body.appendChild(card);
        return card;
    }

    function hideSundayHoverCard() {
        detachSundayWheelScroll();
        const card = document.getElementById('sgSundayHoverCard');
        if (!card) return;
        card.classList.remove('is-open');
        card.scrollTop = 0;
        const img = card.querySelector('img');
        if (img) img.removeAttribute('src');
    }

    function positionSundayHoverCard(card, chipEl) {
        if (!card || !chipEl) return;

        const calCard = chipEl.closest('.sg-dash-card-right');
        const calRect = calCard ? calCard.getBoundingClientRect() : null;
        const chipRect = chipEl.getBoundingClientRect();
        const gap = 12;

        const actualWidth = card.offsetWidth || Math.min(576, window.innerWidth - 24);
        const top = calRect ? Math.max(8, calRect.top) : Math.max(8, chipRect.top);
        const left = Math.max(8, chipRect.left - actualWidth - gap);

        card.style.left = `${left}px`;
        card.style.top = `${top}px`;
    }

    function showSundayHoverCardForChip(chipEl, imgUrl) {
        if (!chipEl || !imgUrl) return;
        const card = ensureSundayHoverCard();
        const img = card.querySelector('img');
        if (!img) return;

        card.scrollTop = 0;
        img.onload = () => {
            card.scrollTop = 0;
            positionSundayHoverCard(card, chipEl);
        };

        card.classList.add('is-open');
        img.src = imgUrl;
        positionSundayHoverCard(card, chipEl);
        attachSundayWheelScroll(card);
    }

    ensureCalendarState();

    NS.getCalendarStyleCss = function () {
        const CC = getCalColors();
        const trackBg = CC.SCROLL_TRACK_BG;
        const thumbBg = CC.SCROLL_THUMB_BG;
        const thumbHover = CC.SCROLL_THUMB_HOVER;

        return `
            .sg-dash-card-right {
                width: 420px; min-width: 420px; max-width: 420px; height: 520px; min-height: 520px;
                flex-shrink: 0; box-sizing: border-box; background-color: ${CC.RIGHT_CARD_BG};
                border-radius: 22px; padding: 14px; box-shadow: 0 4px 16px ${CC.CARD_SHADOW};
                color: ${CC.TEXT_MAIN}; display: flex; flex-direction: column; gap: 10px; overflow: hidden;
            }

            .sg-right-cal-section { flex: 0 0 64%; min-height: 0; display: flex; flex-direction: column; gap: 5px; }
            .sg-right-cal-topbar { display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }

            .sg-right-cal-month-label { font-size: 16px; font-weight: 800; color: ${CC.SERVER_TITLE_COLOR}; letter-spacing: 0.3px; }
            .sg-right-cal-nav-group { display: inline-flex; align-items: center; gap: 4px; }

            .sg-right-cal-nav-btn {
                width: 24px; height: 24px; border: 1px solid ${CC.NAV_BORDER}; border-radius: 6px;
                background-color: ${CC.WARM_WHITE}; color: ${CC.SERVER_TITLE_COLOR};
                font-size: 11px; font-weight: 700; cursor: pointer;
                display: inline-flex; align-items: center; justify-content: center;
                padding: 0; line-height: 0; box-sizing: border-box;
            }

            .sg-right-cal-nav-btn .sg-cal-tri {
                width: 100%; height: 100%;
                display: inline-flex; align-items: center; justify-content: center;
                line-height: 0; font-size: 11px; transform: translateY(-1.5px);
            }

            .sg-right-cal-nav-btn:hover { background-color: ${CC.NAV_HOVER_BG}; }
            .sg-right-cal-weekdays { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; text-align: center; flex-shrink: 0; }
            .sg-right-cal-weekday { font-size: 10px; font-weight: 800; color: ${CC.SERVER_TITLE_COLOR}; }
            .sg-right-cal-weekday.is-sun, .sg-right-cal-cell.is-sun:not(.is-empty) { color: ${CC.PASTEL_RED}; }
            .sg-right-cal-weekday.is-sat, .sg-right-cal-cell.is-sat:not(.is-empty) { color: ${CC.PASTEL_BLUE}; }

            .sg-right-cal-grid { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(7, 1fr); grid-auto-rows: 1fr; gap: 4px; }

            .sg-right-cal-cell {
                border: 1.8px solid ${CC.CELL_BORDER}; border-radius: 8px; background-color: ${CC.WARM_WHITE};
                color: ${CC.SERVER_TITLE_COLOR}; font-size: 11px; font-weight: 700; padding: 3px 4px;
                cursor: pointer; display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-start;
                gap: 2px; box-sizing: border-box; overflow: hidden; user-select: none;
                transform: none !important; transition: none !important;
                box-shadow: none !important; outline: none;
            }

            .sg-right-cal-cell:hover:not(.is-empty) {
                background-color: ${CC.WARM_WHITE};
                border-color: ${CC.TAB_UNDERLINE_COLOR};
            }

            .sg-right-cal-cell:active:not(.is-empty),
            .sg-right-cal-cell:focus:not(.is-empty),
            .sg-right-cal-cell:focus-visible:not(.is-empty) {
                background-color: ${CC.WARM_WHITE};
                transform: none !important;
                box-shadow: none !important;
                outline: none;
            }

            .sg-right-cal-cell.is-empty {
                background-color: ${CC.EMPTY_BG};
                border-color: ${CC.EMPTY_BORDER};
                cursor: default;
            }

            .sg-right-cal-cell.is-selected:not(.is-empty) {
                padding: 3px 4px;
                border: 1.8px solid ${CC.SELECTED_BORDER};
            }

            .sg-right-cal-cell-top {
                width: 100%;
                min-height: 15px;
                display: flex;
                align-items: center;
                justify-content: space-between;
                line-height: 1.2;
                pointer-events: none;
                transform: none !important;
                box-sizing: border-box;
                flex-shrink: 0;
            }

            .sg-right-cal-day-num {
                font-size: 11px;
                font-weight: 700;
                line-height: 1.2;
                transform: none !important;
            }

            .sg-right-cal-cell.is-today:not(.is-empty) .sg-right-cal-day-num {
                font-weight: 800;
            }

            .sg-right-cal-today-chip {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                padding: 1px 4px;
                border-radius: 4px;
                background-color: ${CC.TODAY_CHIP_BG};
                color: ${CC.TODAY_CHIP_TEXT};
                font-size: 7.5px;
                font-weight: 800;
                line-height: 1.1;
                letter-spacing: 0.1px;
                box-shadow: none !important;
                text-shadow: none !important;
                filter: none !important;
                flex-shrink: 0;
            }

            .sg-right-cal-dots {
                width: 100%;
                display: flex;
                flex-wrap: wrap;
                align-items: center;
                gap: 2.5px;
                padding-left: 1px;
                pointer-events: none;
                box-sizing: border-box;
                transform: none !important;
            }

            .sg-right-cal-dot {
                width: 4px;
                height: 4px;
                border-radius: 999px;
                background-color: ${CC.ACTIVE_ACCENT_BG};
                flex-shrink: 0;
                transform: none !important;
            }

            .sg-right-cal-sunday-chips {
                width: 100%;
                display: flex;
                flex-direction: column;
                gap: 2px;
                margin-top: auto;
                transform: none !important;
                box-shadow: none !important;
                filter: none !important;
            }

            .sg-right-cal-sunday-chip {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 100%;
                min-height: 15px;
                padding: 2px 4px;
                border-radius: 5px;
                background-color: ${CC.SUNDAY_CHIP_BG};
                color: ${CC.SUNDAY_CHIP_TEXT};
                font-size: 9.5px;
                font-weight: 800;
                line-height: 1.3;
                text-align: center;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
                box-sizing: border-box;
                transform: none !important;
                box-shadow: none !important;
                text-shadow: none !important;
                filter: none !important;
            }

            .sg-right-memo-section {
                flex: 1; min-height: 0; background-color: ${CC.WARM_WHITE}; border: 1px solid ${CC.CELL_BORDER};
                border-radius: 14px; padding: 10px 6px 10px 12px; box-sizing: border-box; display: flex; flex-direction: column; gap: 5px;
            }

            .sg-right-memo-header { display: flex; justify-content: flex-end; flex-shrink: 0; padding-right: 6px; }
            .sg-right-memo-date { font-size: 15px; font-weight: 800; color: ${CC.SERVER_TITLE_COLOR}; letter-spacing: 0.2px; }

            #${ROOT_ID} .sg-dash-card-right .sg-right-memo-scroll {
                flex: 1;
                min-height: 0;
                overflow-y: auto;
                overflow-x: hidden;
                padding-right: 8px;
                box-sizing: border-box;
            }

            #${ROOT_ID} .sg-dash-card-right .sg-right-memo-scroll::-webkit-scrollbar {
                width: 7px !important;
                height: 7px !important;
            }

            #${ROOT_ID} .sg-dash-card-right .sg-right-memo-scroll::-webkit-scrollbar-button,
            #${ROOT_ID} .sg-dash-card-right .sg-right-memo-scroll::-webkit-scrollbar-button:start,
            #${ROOT_ID} .sg-dash-card-right .sg-right-memo-scroll::-webkit-scrollbar-button:end,
            #${ROOT_ID} .sg-dash-card-right .sg-right-memo-scroll::-webkit-scrollbar-button:vertical:start:decrement,
            #${ROOT_ID} .sg-dash-card-right .sg-right-memo-scroll::-webkit-scrollbar-button:vertical:end:increment,
            #${ROOT_ID} .sg-dash-card-right .sg-right-memo-scroll::-webkit-scrollbar-button:horizontal:start:decrement,
            #${ROOT_ID} .sg-dash-card-right .sg-right-memo-scroll::-webkit-scrollbar-button:horizontal:end:increment {
                display: none !important;
                width: 0 !important;
                height: 0 !important;
                max-width: 0 !important;
                max-height: 0 !important;
                min-width: 0 !important;
                min-height: 0 !important;
                padding: 0 !important;
                margin: 0 !important;
                background: transparent !important;
                background-image: none !important;
                color: transparent !important;
                border: none !important;
                box-shadow: none !important;
                -webkit-appearance: none !important;
            }

            #${ROOT_ID} .sg-dash-card-right .sg-right-memo-scroll::-webkit-scrollbar-track {
                background-color: ${trackBg} !important;
                border-radius: 999px !important;
            }

            #${ROOT_ID} .sg-dash-card-right .sg-right-memo-scroll::-webkit-scrollbar-thumb {
                background-color: ${thumbBg} !important;
                border-radius: 999px !important;
            }

            #${ROOT_ID} .sg-dash-card-right .sg-right-memo-scroll::-webkit-scrollbar-thumb:hover {
                background-color: ${thumbHover} !important;
            }

            .sg-right-memo-textarea {
                display: block;
                width: 100%;
                min-height: 100%;
                border: none;
                background: transparent;
                resize: none;
                overflow: hidden;
                font-size: 13px;
                font-weight: 500;
                line-height: 1.45;
                color: ${CC.TEXT_MAIN};
                outline: none;
                padding: 0;
                box-sizing: border-box;
            }

            .sg-sunday-hover-card {
                position: fixed;
                display: none;
                width: min(576px, calc(100vw - 24px));
                max-height: calc(100vh - 24px);
                padding: 10px;
                border-radius: 14px;
                background-color: #ffffff;
                border: 1px solid ${CC.HOVER_CARD_BORDER};
                box-shadow: 0 12px 28px ${CC.HOVER_CARD_SHADOW};
                z-index: 10000;
                pointer-events: none;
                box-sizing: border-box;
                overflow-y: auto;
                overflow-x: hidden;
                scrollbar-width: none;
            }

            .sg-sunday-hover-card::-webkit-scrollbar {
                display: none;
            }

            .sg-sunday-hover-card.is-open {
                display: block;
            }

            .sg-sunday-hover-card img {
                display: block;
                width: 100%;
                height: auto;
                border-radius: 10px;
            }
        `;
    };

    function normalizeStoredNote(value) {
        const str = String(value || '');
        if (!str.trim() || str.trim() === '•') {
            return '';
        }
        return str;
    }

    NS.syncCalendarInputs = function (root) {
        if (!root) return;
        const state = ensureCalendarState();
        const memoEl = root.querySelector('.sg-right-memo-textarea');
        if (memoEl && state.selectedDateKey) {
            state.notesMap[state.selectedDateKey] = normalizeStoredNote(memoEl.value);
        }
    };

    NS.renderCalendarCard = function () {
        const state = ensureCalendarState();
        const weekLabels = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
        const firstDay = new Date(state.viewYear, state.viewMonth, 1).getDay();
        const daysInMonth = new Date(state.viewYear, state.viewMonth + 1, 0).getDate();
        const now = new Date();
        const todayKey = localFormatDateKey(now.getFullYear(), now.getMonth(), now.getDate());
        const selectedKey = state.selectedDateKey || todayKey;

        const weekdaysHtml = weekLabels.map((lbl, idx) => {
            const cls = idx === 0 ? 'is-sun' : idx === 6 ? 'is-sat' : '';
            return `<div class="sg-right-cal-weekday ${cls}">${lbl}</div>`;
        }).join('');

        const cells = [];
        for (let i = 0; i < firstDay; i++) {
            cells.push('<div class="sg-right-cal-cell is-empty"></div>');
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const col = (firstDay + day - 1) % 7;
            const dateKey = localFormatDateKey(state.viewYear, state.viewMonth, day);
            const isToday = dateKey === todayKey;
            const cls = [
                col === 0 ? 'is-sun' : col === 6 ? 'is-sat' : '',
                isToday ? 'is-today' : '',
                dateKey === selectedKey ? 'is-selected' : ''
            ].filter(Boolean).join(' ');

            const sunRecord = col === 0 ? getSundayRecord(dateKey) : { chips: [], detail: '', imageUrl: '' };
            const bulletCount = countMemoBullets(state.notesMap[dateKey]);
            const dotsHtml = renderMemoDotsHtml(dateKey, bulletCount, getDotSeedForDate(dateKey));

            const chipsHtml = sunRecord.chips.length
                ? `<div class="sg-right-cal-sunday-chips">${sunRecord.chips
                      .slice(0, 1)
                      .map(
                          (chip) =>
                              `<span class="sg-right-cal-sunday-chip"${
                                  sunRecord.imageUrl ? ` data-sunday-img="${localEscapeHtml(sunRecord.imageUrl)}"` : ''
                              }>${localEscapeHtml(chip)}</span>`
                      )
                      .join('')}</div>`
                : '';

            cells.push(`
                <div role="button" tabindex="0" class="sg-right-cal-cell ${cls}" data-date-key="${localEscapeHtml(dateKey)}"${sunRecord.detail ? ` title="${localEscapeHtml(sunRecord.detail)}"` : ''}>
                    <div class="sg-right-cal-cell-top">
                        <span class="sg-right-cal-day-num">${day}</span>
                        ${isToday ? '<span class="sg-right-cal-today-chip">Today</span>' : ''}
                    </div>
                    ${dotsHtml}
                    ${chipsHtml}
                </div>
            `);
        }

        while (cells.length % 7 !== 0) {
            cells.push('<div class="sg-right-cal-cell is-empty"></div>');
        }

        const displayDate = selectedKey;
        const memoText = getInitialMemoTextForDate(displayDate);

        return `
            <section class="sg-dash-card-right">
                <div class="sg-right-cal-section">
                    <div class="sg-right-cal-topbar">
                        <span class="sg-right-cal-month-label">${state.viewYear}.${String(state.viewMonth + 1).padStart(2, '0')}</span>
                        <div class="sg-right-cal-nav-group">
                            <button type="button" class="sg-right-cal-nav-btn" data-cal-action="prev"><span class="sg-cal-tri">◀</span></button>
                            <button type="button" class="sg-right-cal-nav-btn" data-cal-action="next"><span class="sg-cal-tri">▶</span></button>
                        </div>
                    </div>
                    <div class="sg-right-cal-weekdays">${weekdaysHtml}</div>
                    <div class="sg-right-cal-grid">${cells.join('')}</div>
                </div>
                <div class="sg-right-memo-section">
                    <div class="sg-right-memo-header"><span class="sg-right-memo-date">${localEscapeHtml(displayDate)}</span></div>
                    <div class="sg-right-memo-scroll">
                        <textarea class="sg-right-memo-textarea">${localEscapeHtml(memoText)}</textarea>
                    </div>
                </div>
            </section>
        `;
    };

    let sundayFetchPromise = null;
    function refreshSundayEventsFromApi() {
        if (!window.MapleNexonAPI || typeof window.MapleNexonAPI.fetchSundayCalendarEvents !== 'function') {
            return;
        }
        if (sundayFetchPromise) return sundayFetchPromise;

        sundayFetchPromise = window.MapleNexonAPI
            .fetchSundayCalendarEvents()
            .catch((err) => {
                console.warn('[Calendar] 썬데이 공지 동기화 실패:', err);
            })
            .finally(() => {
                sundayFetchPromise = null;
            });

        return sundayFetchPromise;
    }

    NS.bindCalendarEvents = function (root) {
        if (!root) return;
        const state = ensureCalendarState();

        hideSundayHoverCard();

        function syncTextareaHeight(el, scrollContainer) {
            if (!el) return;
            el.style.height = 'auto';
            const parentHeight = scrollContainer ? scrollContainer.clientHeight : 0;
            el.style.height = `${Math.max(parentHeight, el.scrollHeight)}px`;
        }

        function findCellByDateKey(targetKey) {
            const allCells = root.querySelectorAll('.sg-right-cal-cell[data-date-key]');
            for (let i = 0; i < allCells.length; i++) {
                if (allCells[i].dataset.dateKey === targetKey) {
                    return allCells[i];
                }
            }
            return null;
        }

        function updateCellDotsInPlace(dateKey, memoValue, forceReseed = false) {
            if (!dateKey) return;
            const cell = findCellByDateKey(dateKey);
            if (!cell) return;

            const count = countMemoBullets(memoValue);
            const existingDots = cell.querySelector('.sg-right-cal-dots');

            if (count <= 0) {
                if (existingDots) existingDots.remove();
                return;
            }

            const seedSalt = forceReseed ? reseedDotColorsForDate(dateKey) : getDotSeedForDate(dateKey);
            const visibleCount = Math.min(count, MAX_VISIBLE_DOTS);
            const dotsInner = Array.from({ length: visibleCount }, (_, idx) => {
                const color = pickRandomDotColor(dateKey, idx, seedSalt);
                return `<span class="sg-right-cal-dot" style="background-color: ${color};"></span>`;
            }).join('');

            if (existingDots) {
                existingDots.innerHTML = dotsInner;
            } else {
                const dotsEl = document.createElement('div');
                dotsEl.className = 'sg-right-cal-dots';
                dotsEl.innerHTML = dotsInner;
                const topEl = cell.querySelector('.sg-right-cal-cell-top');
                if (topEl) {
                    topEl.insertAdjacentElement('afterend', dotsEl);
                } else {
                    cell.appendChild(dotsEl);
                }
            }
        }

        const memoScrollEl = root.querySelector('.sg-right-memo-scroll');
        const memoEl = root.querySelector('.sg-right-memo-textarea');
        let prevBulletCount = memoEl ? countMemoBullets(memoEl.value) : 0;

        if (memoEl) {
            requestAnimationFrame(() => syncTextareaHeight(memoEl, memoScrollEl));
        }

        function updateSelectedDateInPlace(nextDateKey) {
            if (!nextDateKey) return;

            if (memoEl && state.selectedDateKey) {
                const normalizedPrev = normalizeStoredNote(memoEl.value);
                state.notesMap[state.selectedDateKey] = normalizedPrev;
                updateCellDotsInPlace(state.selectedDateKey, normalizedPrev);
            }

            state.selectedDateKey = nextDateKey;
            persistCalendarState();

            root.querySelectorAll('.sg-right-cal-cell[data-date-key]').forEach((cell) => {
                cell.classList.toggle('is-selected', cell.dataset.dateKey === nextDateKey);
            });

            const memoDateEl = root.querySelector('.sg-right-memo-date');
            if (memoDateEl) {
                memoDateEl.textContent = nextDateKey;
            }

            if (memoEl) {
                const nextText = getInitialMemoTextForDate(nextDateKey);
                memoEl.value = nextText;
                prevBulletCount = countMemoBullets(nextText);
                syncTextareaHeight(memoEl, memoScrollEl);
                if (memoScrollEl) memoScrollEl.scrollTop = 0;
            }
        }

        root.querySelectorAll('[data-cal-action]').forEach((btn) => {
            btn.addEventListener('click', () => {
                hideSundayHoverCard();
                if (typeof NS.hideContextMenu === 'function') NS.hideContextMenu();
                if (typeof NS.syncAllInputs === 'function') NS.syncAllInputs(root);
                if (btn.dataset.calAction === 'prev') {
                    if (--state.viewMonth < 0) {
                        state.viewMonth = 11;
                        state.viewYear -= 1;
                    }
                } else if (++state.viewMonth > 11) {
                    state.viewMonth = 0;
                    state.viewYear += 1;
                }
                persistCalendarState();
                if (typeof NS.renderHomeDashboard === 'function') NS.renderHomeDashboard();
                refreshSundayEventsFromApi();
            });
        });

        root.querySelectorAll('.sg-right-cal-cell[data-date-key]').forEach((cell) => {
            cell.addEventListener('click', () => {
                hideSundayHoverCard();
                if (typeof NS.hideContextMenu === 'function') NS.hideContextMenu();
                updateSelectedDateInPlace(cell.dataset.dateKey);
            });
        });

        root.querySelectorAll('.sg-right-cal-sunday-chip[data-sunday-img]').forEach((chip) => {
            const imgUrl = chip.getAttribute('data-sunday-img');
            chip.addEventListener('mouseenter', () => {
                showSundayHoverCardForChip(chip, imgUrl);
            });
            chip.addEventListener('mouseleave', () => {
                hideSundayHoverCard();
            });
        });

        if (memoEl) {
            memoEl.addEventListener('focus', () => {
                if (!memoEl.value.trim()) {
                    memoEl.value = BULLET_PREFIX;
                    const len = memoEl.value.length;
                    memoEl.setSelectionRange(len, len);
                    syncTextareaHeight(memoEl, memoScrollEl);
                }
            });

            memoEl.addEventListener('keydown', (e) => {
                if (e.key !== 'Enter' || e.isComposing) return;

                if (!e.shiftKey) {
                    e.preventDefault();
                    const start = memoEl.selectionStart ?? memoEl.value.length;
                    const end = memoEl.selectionEnd ?? memoEl.value.length;
                    const insertText = `\n${BULLET_PREFIX}`;
                    memoEl.value = memoEl.value.slice(0, start) + insertText + memoEl.value.slice(end);
                    const nextPos = start + insertText.length;
                    memoEl.setSelectionRange(nextPos, nextPos);
                    memoEl.dispatchEvent(new Event('input', { bubbles: true }));
                }
            });

            memoEl.addEventListener('input', () => {
                syncTextareaHeight(memoEl, memoScrollEl);
                if (state.selectedDateKey) {
                    const normalized = normalizeStoredNote(memoEl.value);
                    const nextBulletCount = countMemoBullets(normalized);
                    const bulletAdded = nextBulletCount > prevBulletCount;
                    prevBulletCount = nextBulletCount;

                    state.notesMap[state.selectedDateKey] = normalized;
                    persistCalendarState();
                    updateCellDotsInPlace(state.selectedDateKey, normalized, bulletAdded);
                }
            });
        }
    };

    if (typeof NS.tryBootDashboard === 'function') {
        NS.tryBootDashboard();
    }
    refreshSundayEventsFromApi();
})();

/* =========================================================
    [홈 대시보드 - 2단 흰색 카드] 포스트잇 메모 보드 모듈
- 체크리스트 상태/저장소(shinnagongDashboardChecklistState_v1)와 분리
- 자체 저장소(shinnagongMemoBoardState_v1) 및 자체 스타일 사용
- 제목 내 #태그명 자동 추출 및 태그 칩 필터링
- 우클릭 메뉴: 앞으로이동 / 뒤로이동 / 메모삭제 (수정은 메모 더블클릭)
- 최상단 서식 툴바: 제목/내용 공통 서식(진하게, 밑줄, 배경색, 글자색)
- 메모 내용 서식: 표 크기 직접 선택(2x3, 3x5 등), 부드러운 열 너비 드래그, 드래그 셀 선택 테두리(5x2 아이콘)
   ========================================================= */
(function () {
    const ROOT_ID = 'shinnagongDashboardRoot';
    const ROW_ID = 'shinnagongMemoBoardRow';
    const BOARD_ID = 'shinnagongMemoBoardCard';
    const STYLE_ID = 'shinnagongMemoBoardStyles';
    const MEMO_STORAGE_KEY = 'shinnagongMemoBoardState_v1';

    const NS = (window.ShinnagongDashboard = window.ShinnagongDashboard || {});

    const MEMO_COLORS_SHIN = {
        DASHBOARD_BG: '#fff1ee',
        OUTER_CARD_BG: '#fae3dd',
        RIGHT_CARD_BG: '#f9e2dc',
        WARM_WHITE: '#fffdfb',
        SERVER_TITLE_COLOR: '#78584b',
        TAB_UNDERLINE_COLOR: '#c29382',
        TEXT_MAIN: '#5e463e',
        TEXT_MUTED: '#8e6f65',
        ACTIVE_ACCENT_BG: '#d48c7e',
        CARD_BORDER: '#f0d7d0',
        CARD_SHADOW: 'rgba(155, 96, 80, 0.06)',
        ADD_BTN_BORDER: '#dca396',
        ADD_BTN_BG: '#f6dcd6',
        ADD_BTN_HOVER: '#f0cfc7',
        ADD_SOFT_BG: '#fbebe7',
        ADD_SOFT_BORDER: '#ecc9c0',
        ADD_SOFT_HOVER: '#f7e0da',
        CHIP_ACTIVE_SOFT_BORDER: '#e6bdb2',
        CHIP_BORDER: '#ebd0c9',
        CHIP_HOVER_BG: '#fff6f3',
        CHIP_HOVER_BORDER: '#e0beb5',
        CHIP_ACTIVE_BG: '#f6dcd6',
        CHIP_COUNT_BG: 'rgba(120, 88, 75, 0.08)',
        CANVAS_BG: '#fffdfb',
        CANVAS_BORDER: '#edd4cd',
        EMPTY_HINT: '#b9958b',
        STICKY_DEFAULT_BORDER: '#ebd88b',
        STICKY_DEFAULT_BG: '#fff6cc',
        STICKY_SHADOW: 'rgba(120, 88, 75, 0.14)',
        STICKY_DIVIDER: 'rgba(120, 88, 75, 0.14)',
        TABLE_BORDER: '#b58779',
        TABLE_SEL_BG: 'rgba(212, 140, 126, 0.22)',
        TABLE_RESIZE_HANDLE: 'rgba(212, 140, 126, 0.65)',
        MENU_BG: '#fffdfb',
        MENU_BORDER: '#e7c2b8',
        MENU_SHADOW: 'rgba(94, 70, 62, 0.18)',
        MENU_HOVER: '#ffe8e2',
        DELETE_COLOR: '#b8294f',
        BACKDROP_BG: 'rgba(94, 70, 62, 0.26)',
        MODAL_BG: '#fffdfb',
        MODAL_BORDER: '#e8c4ba',
        MODAL_SHADOW: 'rgba(94, 70, 62, 0.22)',
        TOOLBAR_BORDER: '#edd3cc',
        TOOLBAR_BG: '#fffaf8',
        TOOLBAR_SEP: '#e6c6be',
        TOOL_BTN_BORDER: '#e5c2b9',
        TOOL_BTN_HOVER_BG: '#fff4f1',
        COLOR_RING: 'rgba(94, 70, 62, 0.22)',
        PILL_BORDER: '#e4c1b8',
        PILL_BG: '#fff7f5',
        PILL_ACTIVE_BG: '#f6dcd6',
        POPOVER_HOVER_BORDER: '#e6c2b8',
        DIM_INPUT_BORDER: '#e2bdb3',
        FIELD_BORDER: '#e8c4ba',
        CANCEL_BTN_BORDER: '#e6c3ba',
        CANCEL_BTN_HOVER_BG: '#fff6f3',
        MUTED_BOX_BORDER: '#ebd0c9'
    };

    const MEMO_COLORS_CHOUNG = {
        DASHBOARD_BG: '#eef5f9',
        OUTER_CARD_BG: '#dcebf3',
        RIGHT_CARD_BG: '#d8e9f2',
        WARM_WHITE: '#fbfdfe',
        SERVER_TITLE_COLOR: '#44606f',
        TAB_UNDERLINE_COLOR: '#7fb0cc',
        TEXT_MAIN: '#3a5666',
        TEXT_MUTED: '#678494',
        ACTIVE_ACCENT_BG: '#78aac9',
        CARD_BORDER: '#cfe3ee',
        CARD_SHADOW: 'rgba(58, 86, 102, 0.07)',
        ADD_BTN_BORDER: '#aecde0',
        ADD_BTN_BG: '#dcebf3',
        ADD_BTN_HOVER: '#cbe1ed',
        ADD_SOFT_BG: '#eaf3f8',
        ADD_SOFT_BORDER: '#c6dfeb',
        ADD_SOFT_HOVER: '#e0edf4',
        CHIP_ACTIVE_SOFT_BORDER: '#a9cbdd',
        CHIP_BORDER: '#cbe0ec',
        CHIP_HOVER_BG: '#f0f7fa',
        CHIP_HOVER_BORDER: '#b2d0e0',
        CHIP_ACTIVE_BG: '#dcebf3',
        CHIP_COUNT_BG: 'rgba(58, 86, 102, 0.08)',
        CANVAS_BG: '#f9fcfd',
        CANVAS_BORDER: '#cbe0ec',
        EMPTY_HINT: '#7f9fb0',
        STICKY_DEFAULT_BORDER: '#c3dce9',
        STICKY_DEFAULT_BG: '#e6f1f7',
        STICKY_SHADOW: 'rgba(58, 86, 102, 0.12)',
        STICKY_DIVIDER: 'rgba(58, 86, 102, 0.14)',
        TABLE_BORDER: '#86aec5',
        TABLE_SEL_BG: 'rgba(120, 170, 201, 0.24)',
        TABLE_RESIZE_HANDLE: 'rgba(120, 170, 201, 0.68)',
        MENU_BG: '#fbfdfe',
        MENU_BORDER: '#c3dce9',
        MENU_SHADOW: 'rgba(58, 86, 102, 0.16)',
        MENU_HOVER: '#e6f1f7',
        DELETE_COLOR: '#be425c',
        BACKDROP_BG: 'rgba(58, 86, 102, 0.22)',
        MODAL_BG: '#fbfdfe',
        MODAL_BORDER: '#c3dce9',
        MODAL_SHADOW: 'rgba(58, 86, 102, 0.2)',
        TOOLBAR_BORDER: '#cfe3ee',
        TOOLBAR_BG: '#f4f9fb',
        TOOLBAR_SEP: '#c3dce9',
        TOOL_BTN_BORDER: '#c3dce9',
        TOOL_BTN_HOVER_BG: '#e9f3f8',
        COLOR_RING: 'rgba(58, 86, 102, 0.2)',
        PILL_BORDER: '#b2d0e0',
        PILL_BG: '#eff6fa',
        PILL_ACTIVE_BG: '#dcebf3',
        POPOVER_HOVER_BORDER: '#b2d0e0',
        DIM_INPUT_BORDER: '#b2d0e0',
        FIELD_BORDER: '#c3dce9',
        CANCEL_BTN_BORDER: '#c3dce9',
        CANCEL_BTN_HOVER_BG: '#eef6fa',
        MUTED_BOX_BORDER: '#cbe0ec'
    };

    const STICKY_COLORS = [
        { bg: '#fff6cc', border: '#ebd88b', tape: 'rgba(235, 208, 107, 0.58)' }, // 연노랑
        { bg: '#ffe6dc', border: '#f0beb0', tape: 'rgba(242, 168, 133, 0.58)' }, // 연피치
        { bg: '#f1eaff', border: '#d2c2f2', tape: 'rgba(180, 156, 224, 0.58)' }, // 연보라
        { bg: '#e9f7e2', border: '#c4e3b2', tape: 'rgba(156, 201, 127, 0.58)' }, // 연연두
        { bg: '#ffecef', border: '#f5c2ca', tape: 'rgba(229, 146, 133, 0.58)' }  // 연코랄
    ];

    const STICKY_COLORS_CHOUNG = [
        { bg: '#e6f1f7', border: '#c3dce9', tape: 'rgba(140, 184, 208, 0.52)' }, // 연하늘
        { bg: '#f6f5ea', border: '#dcd8be', tape: 'rgba(186, 178, 134, 0.5)' }, // 연크림
        { bg: '#eaf7f3', border: '#bce0d5', tape: 'rgba(130, 184, 168, 0.5)' }, // 연민트
        { bg: '#f1effa', border: '#d0cae8', tape: 'rgba(156, 148, 196, 0.5)' }, // 연라벤더
        { bg: '#fbf0ec', border: '#e8cbc2', tape: 'rgba(198, 154, 142, 0.5)' }  // 연피치
    ];

    function isMemoChoungMode() {
        return !!(window.MapleMode && window.MapleMode.isChoung) || document.body.classList.contains('mode-choung');
    }

    function getMemoColors() {
        return isMemoChoungMode() ? MEMO_COLORS_CHOUNG : MEMO_COLORS_SHIN;
    }

    function getStickyPalette() {
        return isMemoChoungMode() ? STICKY_COLORS_CHOUNG : STICKY_COLORS;
    }

    const COLORS = getMemoColors();

    const PALETTE_TEXT_COLORS = [
        { label: '코랄레드', color: '#e64c3c' },
        { label: '피치코랄', color: '#f98358' },
        { label: '골드옐로', color: '#f4b800' },
        { label: '포레스트그린', color: '#48a446' },
        { label: '스카이블루', color: '#4eb3cb' },
        { label: '로열퍼플', color: '#785692' }
    ];

    const BG_HIGHLIGHT_COLORS = [
        { label: '없음', color: 'transparent' },
        { label: '버터옐로', color: '#fff1a8' },
        { label: '코랄핑크', color: '#ffd6e0' },
        { label: '민트크림', color: '#d1fae5' },
        { label: '소다블루', color: '#dbeafe' },
        { label: '라일락', color: '#ede9fe' }
    ];

    const BORDER_ICON_PRESETS = [
        { id: 'all', label: '전체 테두리', icon: 'all' },
        { id: 'cross', label: '십자 테두리', icon: 'cross' },
        { id: 'horizontal', label: '가로선 테두리', icon: 'horizontal' },
        { id: 'vertical', label: '세로선 테두리', icon: 'vertical' },
        { id: 'outer', label: '외곽 테두리', icon: 'outer' },
        { id: 'left', label: '왼쪽 테두리', icon: 'left' },
        { id: 'top', label: '위쪽 테두리', icon: 'top' },
        { id: 'right', label: '오른쪽 테두리', icon: 'right' },
        { id: 'bottom', label: '아래쪽 테두리', icon: 'bottom' },
        { id: 'none', label: '테두리 없음', icon: 'none' }
    ];

    const BASE_CANVAS_HEIGHT = 580;
    const STICKY_WIDTH = 220;
    const SNUG_STEP_X = 188;
    const SNUG_STEP_Y = 128;

    let memoContextMenuState = null;
    let editingNoteId = null;
    let draftImageDataUrl = '';
    let localMemoState = null;
    let lastFocusedEditableEl = null;
    let lastActiveTableEl = null;
    let selectedTableCells = [];

    function localEscapeHtml(str) {
        if (typeof NS.escapeHtml === 'function') {
            return NS.escapeHtml(str);
        }
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function renderBorderSvgIcon(kind) {
        const stroke = '#5e4b45';
        const dash = '#9d8a84';
        const has = (line) => {
            if (kind === 'all') return true;
            if (kind === 'none') return false;
            if (kind === 'outer') return ['top', 'right', 'bottom', 'left'].includes(line);
            if (kind === 'cross') return ['hMid', 'vMid'].includes(line);
            if (kind === 'horizontal') return ['hMid'].includes(line);
            if (kind === 'vertical') return ['vMid'].includes(line);
            if (kind === 'top') return line === 'top';
            if (kind === 'bottom') return line === 'bottom';
            if (kind === 'left') return line === 'left';
            if (kind === 'right') return line === 'right';
            return false;
        };

        const lineAttr = (key, x1, y1, x2, y2) => {
            const active = has(key);
            return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${active ? stroke : dash}" stroke-width="${active ? '2' : '1.4'}" ${active ? '' : 'stroke-dasharray="2,2"'} />`;
        };

        return `
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                ${lineAttr('top', 4, 4, 20, 4)}
                ${lineAttr('bottom', 4, 20, 20, 20)}
                ${lineAttr('left', 4, 4, 4, 20)}
                ${lineAttr('right', 20, 4, 20, 20)}
                ${lineAttr('hMid', 4, 12, 20, 12)}
                ${lineAttr('vMid', 12, 4, 12, 20)}
            </svg>
        `;
    }

    function normalizeEdgeMode(val) {
        return ['on', 'off', 'inherit'].includes(val) ? val : 'inherit';
    }

    function applyCellEdgeStyles(tdEl, isEditorPreview = false) {
        if (!tdEl) return;
        const t = normalizeEdgeMode(tdEl.getAttribute('data-b-top'));
        const r = normalizeEdgeMode(tdEl.getAttribute('data-b-right'));
        const b = normalizeEdgeMode(tdEl.getAttribute('data-b-bottom'));
        const l = normalizeEdgeMode(tdEl.getAttribute('data-b-left'));

        const solidEdge = '1px solid #b58779';
        const emptyEdge = isEditorPreview ? '1px dashed rgba(194, 147, 130, 0.35)' : 'none';

        const resolveEdge = (mode) => {
            if (mode === 'on') return solidEdge;
            if (mode === 'off') return emptyEdge;
            return '';
        };

        tdEl.style.borderTop = resolveEdge(t);
        tdEl.style.borderRight = resolveEdge(r);
        tdEl.style.borderBottom = resolveEdge(b);
        tdEl.style.borderLeft = resolveEdge(l);
    }

    function sanitizeRichMemoHtml(rawHtml) {
        const container = document.createElement('div');
        container.innerHTML = String(rawHtml || '');

        const allowedTags = new Set(['B', 'STRONG', 'U', 'SPAN', 'BR', 'DIV', 'P', 'TABLE', 'TBODY', 'TR', 'TD', 'TH']);
        const allowedColorRegex = /^(#[0-9a-fA-F]{3,8}|rgb\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*\)|rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*[\d.]+\s*\)|transparent)$/i;

        function walk(node) {
            const children = Array.from(node.childNodes);
            children.forEach((child) => {
                if (child.nodeType === Node.TEXT_NODE) return;
                if (child.nodeType !== Node.ELEMENT_NODE) {
                    child.remove();
                    return;
                }

                walk(child);
                const tagName = child.tagName.toUpperCase();

                if (!allowedTags.has(tagName)) {
                    const frag = document.createDocumentFragment();
                    while (child.firstChild) {
                        frag.appendChild(child.firstChild);
                    }
                    child.replaceWith(frag);
                    return;
                }

                if (tagName === 'STRONG') {
                    const bEl = document.createElement('b');
                    while (child.firstChild) bEl.appendChild(child.firstChild);
                    child.replaceWith(bEl);
                    return;
                }

                if (tagName === 'TH') {
                    const tdEl = document.createElement('td');
                    Array.from(child.attributes).forEach((attr) => tdEl.setAttribute(attr.name, attr.value));
                    while (child.firstChild) tdEl.appendChild(child.firstChild);
                    child.replaceWith(tdEl);
                    return;
                }

                if (tagName === 'TABLE') {
                    const borderPreset = child.getAttribute('data-border-preset') || 'all';
                    const colWidthsRaw = child.getAttribute('data-col-widths') || '';
                    Array.from(child.attributes).forEach((attr) => child.removeAttribute(attr.name));

                    child.className = `sg-memo-table sg-border-${borderPreset}`;
                    child.setAttribute('data-border-preset', borderPreset);
                    if (colWidthsRaw) {
                        child.setAttribute('data-col-widths', colWidthsRaw);
                        const widths = colWidthsRaw.split(',').map((w) => Number(w)).filter((w) => Number.isFinite(w) && w >= 28);
                        if (widths.length > 0) {
                            child.style.tableLayout = 'fixed';
                            const totalW = widths.reduce((sum, w) => sum + w, 0);
                            child.style.width = `${totalW}px`;
                            child.querySelectorAll('tr').forEach((tr) => {
                                const cells = Array.from(tr.children).filter((c) => c.tagName === 'TD');
                                cells.forEach((cell, idx) => {
                                    if (widths[idx]) {
                                        cell.style.width = `${widths[idx]}px`;
                                    }
                                });
                            });
                        }
                    }
                    return;
                }

                if (tagName === 'TBODY' || tagName === 'TR') {
                    Array.from(child.attributes).forEach((attr) => child.removeAttribute(attr.name));
                    return;
                }

                if (tagName === 'TD') {
                    const bTop = normalizeEdgeMode(child.getAttribute('data-b-top'));
                    const bRight = normalizeEdgeMode(child.getAttribute('data-b-right'));
                    const bBottom = normalizeEdgeMode(child.getAttribute('data-b-bottom'));
                    const bLeft = normalizeEdgeMode(child.getAttribute('data-b-left'));
                    const widthPx = parseFloat(child.style && child.style.width ? child.style.width : '');

                    Array.from(child.attributes).forEach((attr) => child.removeAttribute(attr.name));
                    child.setAttribute('contenteditable', 'true');
                    child.setAttribute('data-b-top', bTop);
                    child.setAttribute('data-b-right', bRight);
                    child.setAttribute('data-b-bottom', bBottom);
                    child.setAttribute('data-b-left', bLeft);
                    applyCellEdgeStyles(child, true);
                    if (Number.isFinite(widthPx) && widthPx >= 28) {
                        child.style.width = `${Math.round(widthPx)}px`;
                    }
                    return;
                }

                if (tagName === 'DIV' || tagName === 'P') {
                    const frag = document.createDocumentFragment();
                    if (child.previousSibling) {
                        frag.appendChild(document.createElement('br'));
                    }
                    while (child.firstChild) {
                        frag.appendChild(child.firstChild);
                    }
                    child.replaceWith(frag);
                    return;
                }

                const keptAttrs = [];
                if (tagName === 'SPAN') {
                    const colorVal = (child.style && child.style.color) ? child.style.color.trim() : '';
                    const bgVal = (child.style && child.style.backgroundColor) ? child.style.backgroundColor.trim() : '';
                    const weightVal = (child.style && child.style.fontWeight) ? child.style.fontWeight.trim() : '';
                    const decoVal = (child.style && child.style.textDecorationLine) ? child.style.textDecorationLine.trim() : '';

                    Array.from(child.attributes).forEach((attr) => child.removeAttribute(attr.name));

                    if (colorVal && allowedColorRegex.test(colorVal)) {
                        keptAttrs.push(`color:${colorVal}`);
                    }
                    if (bgVal && bgVal !== 'transparent' && allowedColorRegex.test(bgVal)) {
                        keptAttrs.push(`background-color:${bgVal};padding:0 2px;border-radius:3px`);
                    }
                    if (weightVal === 'bold' || Number(weightVal) >= 700) {
                        keptAttrs.push('font-weight:800');
                    }
                    if (decoVal.includes('underline')) {
                        keptAttrs.push('text-decoration:underline');
                    }
                    if (keptAttrs.length > 0) {
                        child.setAttribute('style', keptAttrs.join(';'));
                    }
                } else {
                    Array.from(child.attributes).forEach((attr) => child.removeAttribute(attr.name));
                }
            });
        }

        walk(container);
        return container.innerHTML.trim();
    }

    function htmlToEditorValue(htmlOrText, isEditorPreview = true) {
        const str = String(htmlOrText || '');
        if (!str) return '';
        const sanitized = /<[a-z][\s\S]*>/i.test(str)
            ? sanitizeRichMemoHtml(str)
            : localEscapeHtml(str).replace(/\n/g, '<br>');

        if (!isEditorPreview) {
            const temp = document.createElement('div');
            temp.innerHTML = sanitized;
            temp.querySelectorAll('.sg-col-resize-handle').forEach((h) => h.remove());
            temp.querySelectorAll('td').forEach((td) => {
                td.removeAttribute('contenteditable');
                td.classList.remove('is-cell-selected');
                applyCellEdgeStyles(td, false);
            });
            return temp.innerHTML;
        }
        return sanitized;
    }

    function getPlainTextFromRich(htmlOrText) {
        const div = document.createElement('div');
        div.innerHTML = htmlToEditorValue(htmlOrText, true);
        return (div.textContent || '').trim();
    }

    function extractTagsFromTitle(titleText) {
        const plainTitle = getPlainTextFromRich(titleText);
        const matches = plainTitle.match(/#([^\s#]+)/g) || [];
        const seen = new Set();
        const tags = [];
        matches.forEach((raw) => {
            const clean = raw.replace(/^#+/, '').trim();
            if (clean && !seen.has(clean)) {
                seen.add(clean);
                tags.push(clean);
            }
        });
        return tags;
    }

    function getAllUniqueTagsFromNotes(notes) {
        const seen = new Set();
        const list = [];
        (notes || []).forEach((n) => {
            if (!n) return;
            const noteTags = extractTagsFromTitle(n.title || '');
            noteTags.forEach((t) => {
                if (!seen.has(t)) {
                    seen.add(t);
                    list.push(t);
                }
            });
        });
        return list;
    }

    function saveIndependentMemoState() {
        try {
            const state = ensureMemoBoardState();
            window.localStorage.setItem(MEMO_STORAGE_KEY, JSON.stringify(state));
        } catch (err) {
            console.warn('[MemoBoard] 저장 실패:', err);
        }
    }

    function loadIndependentMemoState() {
        try {
            const raw = window.localStorage.getItem(MEMO_STORAGE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return null;

            const notes = Array.isArray(parsed.notes)
                ? parsed.notes.map((n, idx) => {
                    const titleHtml = htmlToEditorValue(typeof n.title === 'string' ? n.title : '', true);
                    const tags = extractTagsFromTitle(titleHtml);
                    const rawBody = typeof n.text === 'string' ? n.text : '';
                    return {
                        id: n.id || `sticky-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
                        title: titleHtml,
                        tags,
                        text: htmlToEditorValue(rawBody, true),
                        imageUrl: typeof n.imageUrl === 'string' ? n.imageUrl : '',
                        colorIdx: Number.isFinite(Number(n.colorIdx)) ? Number(n.colorIdx) : idx % STICKY_COLORS.length,
                        x: Number.isFinite(Number(n.x)) ? Number(n.x) : 12,
                        y: Number.isFinite(Number(n.y)) ? Number(n.y) : 12,
                        z: Number.isFinite(Number(n.z)) ? Number(n.z) : idx + 1,
                        tilt: Number.isFinite(Number(n.tilt)) ? Number(n.tilt) : 0
                    };
                })
                : [];

            return {
                activeTag: typeof parsed.activeTag === 'string' && parsed.activeTag ? parsed.activeTag : 'all',
                notes
            };
        } catch (err) {
            console.warn('[MemoBoard] 불러오기 실패:', err);
            return null;
        }
    }

    function ensureMemoBoardState() {
        if (!localMemoState || typeof localMemoState !== 'object') {
            localMemoState = loadIndependentMemoState() || {
                activeTag: 'all',
                notes: []
            };
        }
        if (!Array.isArray(localMemoState.notes)) {
            localMemoState.notes = [];
        }
        if (!localMemoState.activeTag) {
            localMemoState.activeTag = 'all';
        }
        const availableTags = getAllUniqueTagsFromNotes(localMemoState.notes);
        if (localMemoState.activeTag !== 'all' && !availableTags.includes(localMemoState.activeTag)) {
            localMemoState.activeTag = 'all';
        }
        return localMemoState;
    }

    ensureMemoBoardState();

    function getStickyTheme(colorIdx = 0) {
        const palette = getStickyPalette();
        const idx = Math.abs(Number(colorIdx) || 0) % palette.length;
        return palette[idx];
    }

    function getNoteTableWidth(note) {
        if (!note || !note.text) return 0;
        const temp = document.createElement('div');
        temp.innerHTML = note.text;
        let maxW = 0;
        temp.querySelectorAll('table.sg-memo-table').forEach((tbl) => {
            const widthsRaw = tbl.getAttribute('data-col-widths') || '';
            if (widthsRaw) {
                const sum = widthsRaw.split(',').reduce((acc, v) => acc + (Number(v) || 0), 0);
                if (sum > maxW) maxW = sum;
            } else {
                const firstRow = tbl.querySelector('tr');
                const colCnt = firstRow
                    ? Array.from(firstRow.children).filter((c) => c.tagName === 'TD').length
                    : 0;
                const est = colCnt * 54 + 28;
                if (est > maxW) maxW = est;
            }
        });
        return maxW;
    }

    function getNoteCardWidth(note) {
        const tblW = getNoteTableWidth(note);
        if (tblW > STICKY_WIDTH - 24) {
            return Math.min(680, tblW + 28);
        }
        return STICKY_WIDTH;
    }

    function estimateNoteHeight(note) {
        let h = 52;
        if (note && getPlainTextFromRich(note.title)) h += 24;
        if (note && note.imageUrl) h += 126;
        const plain = getPlainTextFromRich(note && note.text ? note.text : '');
        if (plain) {
            const lines = plain.split('\n').length;
            const chars = plain.length;
            h += Math.max(24, Math.max(lines, Math.ceil(chars / 22)) * 19);
        }
        if (note && /<table/i.test(note.text || '')) {
            const rowMatches = String(note.text).match(/<tr/gi) || [];
            h += Math.max(58, rowMatches.length * 25);
        }
        return Math.max(116, h);
    }

    function overlapsEnoughToObscure(a, b) {
        const aw = getNoteCardWidth(a);
        const ah = estimateNoteHeight(a);
        const bw = getNoteCardWidth(b);
        const bh = estimateNoteHeight(b);

        const overlapX = Math.max(0, Math.min(a.x + aw, b.x + bw) - Math.max(a.x, b.x));
        const overlapY = Math.max(0, Math.min(a.y + ah, b.y + bh) - Math.max(a.y, b.y));
        const overlapArea = overlapX * overlapY;
        if (overlapArea <= 0) return false;

        const minArea = Math.min(aw * ah, bw * bh);
        return overlapArea / minArea > 0.24;
    }

    function computeSnugPosition(existingNotes, index, canvasWidth = 1040, cardWidth = STICKY_WIDTH) {
        const maxX = Math.max(12, canvasWidth - cardWidth - 12);

        for (let row = 0; row < 40; row++) {
            for (let col = 0; col < 12; col++) {
                const candidateX = Math.min(maxX, 12 + col * SNUG_STEP_X + ((index * 7) % 8));
                const candidateY = 12 + row * SNUG_STEP_Y + ((index * 5) % 6);
                const probe = { x: candidateX, y: candidateY, width: cardWidth };

                const hasHeavyOverlap = (existingNotes || []).some((n) => overlapsEnoughToObscure(probe, n));
                if (!hasHeavyOverlap) {
                    const tilt = ((index % 5) - 2) * 1.1;
                    return { x: candidateX, y: candidateY, tilt };
                }
            }
        }

        const fallbackX = Math.min(maxX, 12 + ((index * 64) % Math.max(80, maxX)));
        const fallbackY = 12 + Math.floor(index / 4) * SNUG_STEP_Y;
        return { x: fallbackX, y: fallbackY, tilt: ((index % 5) - 2) * 1.1 };
    }

    function computeCanvasHeight(notes) {
        let maxBottom = BASE_CANVAS_HEIGHT - 40;
        (notes || []).forEach((note) => {
            const top = Number.isFinite(Number(note.y)) ? Number(note.y) : 12;
            const bottom = top + estimateNoteHeight(note) + 48;
            if (bottom > maxBottom) {
                maxBottom = bottom;
            }
        });
        return Math.max(BASE_CANVAS_HEIGHT, Math.ceil(maxBottom));
    }

    function getMemoBoardStyleCss() {
        const MC = getMemoColors();
        return `
            #${ROOT_ID} {
                display: flex;
                flex-direction: column;
                gap: 16px;
                width: 1100px;
                min-width: 1100px;
                max-width: 1100px;
                box-sizing: border-box;
            }

            #${ROW_ID}.sg-memo-board-row {
                width: 1100px;
                min-width: 1100px;
                max-width: 1100px;
                box-sizing: border-box;
            }

            #${BOARD_ID}.sg-memo-board-card {
                width: 1100px;
                min-width: 1100px;
                max-width: 1100px;
                min-height: 640px;
                background-color: #ffffff;
                border: 1.5px solid ${MC.CARD_BORDER};
                border-radius: 22px;
                padding: 18px;
                box-shadow: 0 6px 20px ${MC.CARD_SHADOW};
                box-sizing: border-box;
                display: flex;
                flex-direction: column;
                gap: 14px;
                position: relative;
            }

            #${BOARD_ID} .sg-memo-board-topbar {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
                flex-wrap: wrap;
                flex-shrink: 0;
            }

            #${BOARD_ID} .sg-memo-board-left-controls {
                display: flex;
                align-items: center;
                gap: 8px;
                flex-wrap: wrap;
            }

            #${BOARD_ID} button.sg-memo-add-btn {
                height: 34px;
                padding: 0 14px;
                border-radius: 11px;
                border: 1px solid ${MC.ADD_SOFT_BORDER};
                background-color: ${MC.ADD_SOFT_BG};
                color: ${MC.SERVER_TITLE_COLOR};
                font-size: 13px;
                font-weight: 800;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                gap: 6px;
                box-sizing: border-box;
            }

            #${BOARD_ID} button.sg-memo-add-btn:hover {
                background-color: ${MC.ADD_SOFT_HOVER};
            }

            #${BOARD_ID} .sg-memo-tag-list {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                flex-wrap: wrap;
            }

            #${BOARD_ID} button.sg-memo-tag-chip {
                height: 32px;
                padding: 0 12px;
                border-radius: 10px;
                border: 1px solid ${MC.CHIP_BORDER};
                background-color: ${MC.WARM_WHITE};
                color: ${MC.SERVER_TITLE_COLOR};
                font-size: 12.5px;
                font-weight: 700;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                gap: 5px;
                box-sizing: border-box;
            }

            #${BOARD_ID} button.sg-memo-tag-chip:hover {
                background-color: ${MC.CHIP_HOVER_BG};
                border-color: ${MC.CHIP_HOVER_BORDER};
            }

            #${BOARD_ID} button.sg-memo-tag-chip.is-active {
                background-color: ${MC.ADD_SOFT_BG};
                border-color: ${MC.CHIP_ACTIVE_SOFT_BORDER};
                font-weight: 800;
            }

            #${BOARD_ID} .sg-memo-tag-count {
                font-size: 11px;
                color: ${MC.TEXT_MUTED};
                background-color: ${MC.CHIP_COUNT_BG};
                padding: 1px 6px;
                border-radius: 999px;
            }

            #${BOARD_ID} .sg-memo-canvas {
                position: relative;
                width: 100%;
                min-height: ${BASE_CANVAS_HEIGHT}px;
                background-color: ${MC.CANVAS_BG};
                border: 1px dashed ${MC.CANVAS_BORDER};
                border-radius: 16px;
                overflow: hidden;
                box-sizing: border-box;
            }

            #${BOARD_ID} .sg-memo-empty-hint {
                position: absolute;
                inset: 0;
                display: flex;
                align-items: center;
                justify-content: center;
                color: ${MC.EMPTY_HINT};
                font-size: 13.5px;
                font-weight: 600;
                pointer-events: none;
                user-select: none;
            }

            #${BOARD_ID} .sg-sticky-note {
                position: absolute;
                min-width: ${STICKY_WIDTH}px;
                min-height: 116px;
                max-width: 680px;
                padding: 17px 12px 12px 12px;
                border-radius: 10px;
                border: 1.5px solid ${MC.STICKY_DEFAULT_BORDER};
                background-color: ${MC.STICKY_DEFAULT_BG};
                box-shadow: 0 6px 14px ${MC.STICKY_SHADOW};
                box-sizing: border-box;
                display: flex;
                flex-direction: column;
                gap: 6px;
                cursor: grab;
                user-select: none;
            }

            #${BOARD_ID} .sg-sticky-note.is-dragging {
                cursor: grabbing;
            }

            #${BOARD_ID} .sg-sticky-tape {
                position: absolute;
                top: -9px;
                left: 50%;
                transform: translateX(-50%);
                width: 56px;
                height: 20px;
                border-radius: 3px;
                pointer-events: none;
            }

            #${BOARD_ID} .sg-sticky-title {
                font-size: 13.5px;
                font-weight: 800;
                line-height: 1.35;
                color: ${MC.SERVER_TITLE_COLOR};
                word-break: break-word;
            }

            #${BOARD_ID} .sg-sticky-title b,
            #${BOARD_ID} .sg-sticky-title strong {
                font-weight: 900;
            }

            #${BOARD_ID} .sg-sticky-title u {
                text-decoration: underline;
                text-underline-offset: 2px;
            }

            #${BOARD_ID} .sg-sticky-image {
                display: block;
                width: 100%;
                max-height: 140px;
                object-fit: cover;
                border-radius: 7px;
                border: 1px solid ${MC.STICKY_DIVIDER};
                pointer-events: none;
            }

            #${BOARD_ID} .sg-sticky-text {
                font-size: 12.5px;
                font-weight: 500;
                line-height: 1.42;
                color: ${MC.TEXT_MAIN};
                word-break: break-word;
            }

            #${BOARD_ID} .sg-sticky-text b,
            #${BOARD_ID} .sg-sticky-text strong {
                font-weight: 800;
            }

            #${BOARD_ID} .sg-sticky-text u {
                text-decoration: underline;
                text-underline-offset: 2px;
            }

            #${BOARD_ID} table.sg-memo-table,
            .sg-memo-rich-editor table.sg-memo-table {
                width: max-content;
                border-collapse: collapse;
                margin: 5px 0;
                font-size: 11.5px;
                background-color: rgba(255, 255, 255, 0.78);
            }

            #${BOARD_ID} table.sg-memo-table td,
            .sg-memo-rich-editor table.sg-memo-table td {
                border: 1px solid ${getMemoColors().TABLE_BORDER};
                padding: 4px 6px;
                min-width: 34px;
                vertical-align: middle;
                word-break: break-word;
                position: relative;
            }

            .sg-memo-rich-editor table.sg-memo-table td.is-cell-selected {
                background-color: ${MC.TABLE_SEL_BG};
                outline: 1.5px solid ${MC.ACTIVE_ACCENT_BG};
                outline-offset: -1.5px;
            }

            #${BOARD_ID} table.sg-memo-table.sg-border-outer tr:not(:first-child) td,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-outer tr:not(:first-child) td {
                border-top: none;
            }
            #${BOARD_ID} table.sg-memo-table.sg-border-outer tr:not(:last-child) td,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-outer tr:not(:last-child) td {
                border-bottom: none;
            }
            #${BOARD_ID} table.sg-memo-table.sg-border-outer td:not(:first-child),
            .sg-memo-rich-editor table.sg-memo-table.sg-border-outer td:not(:first-child) {
                border-left: none;
            }
            #${BOARD_ID} table.sg-memo-table.sg-border-outer td:not(:last-child),
            .sg-memo-rich-editor table.sg-memo-table.sg-border-outer td:not(:last-child) {
                border-right: none;
            }

            #${BOARD_ID} table.sg-memo-table.sg-border-cross tr:first-child td,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-cross tr:first-child td {
                border-top: none;
            }
            #${BOARD_ID} table.sg-memo-table.sg-border-cross tr:last-child td,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-cross tr:last-child td {
                border-bottom: none;
            }
            #${BOARD_ID} table.sg-memo-table.sg-border-cross td:first-child,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-cross td:first-child {
                border-left: none;
            }
            #${BOARD_ID} table.sg-memo-table.sg-border-cross td:last-child,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-cross td:last-child {
                border-right: none;
            }

            #${BOARD_ID} table.sg-memo-table.sg-border-horizontal td,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-horizontal td {
                border: none;
            }
            #${BOARD_ID} table.sg-memo-table.sg-border-horizontal tr:not(:last-child) td,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-horizontal tr:not(:last-child) td {
                border-bottom: 1px solid ${MC.TABLE_BORDER};
            }

            #${BOARD_ID} table.sg-memo-table.sg-border-vertical td,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-vertical td {
                border: none;
            }
            #${BOARD_ID} table.sg-memo-table.sg-border-vertical td:not(:last-child),
            .sg-memo-rich-editor table.sg-memo-table.sg-border-vertical td:not(:last-child) {
                border-right: 1px solid ${MC.TABLE_BORDER};
            }

            #${BOARD_ID} table.sg-memo-table.sg-border-top td,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-top td {
                border: none;
            }
            #${BOARD_ID} table.sg-memo-table.sg-border-top tr:first-child td,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-top tr:first-child td {
                border-top: 1px solid ${MC.TABLE_BORDER};
            }

            #${BOARD_ID} table.sg-memo-table.sg-border-bottom td,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-bottom td {
                border: none;
            }
            #${BOARD_ID} table.sg-memo-table.sg-border-bottom tr:last-child td,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-bottom tr:last-child td {
                border-bottom: 1px solid ${MC.TABLE_BORDER};
            }

            #${BOARD_ID} table.sg-memo-table.sg-border-left td,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-left td {
                border: none;
            }
            #${BOARD_ID} table.sg-memo-table.sg-border-left td:first-child,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-left td:first-child {
                border-left: 1px solid ${MC.TABLE_BORDER};
            }

            #${BOARD_ID} table.sg-memo-table.sg-border-right td,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-right td {
                border: none;
            }
            #${BOARD_ID} table.sg-memo-table.sg-border-right td:last-child,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-right td:last-child {
                border-right: 1px solid ${MC.TABLE_BORDER};
            }

            #${BOARD_ID} table.sg-memo-table.sg-border-none td,
            .sg-memo-rich-editor table.sg-memo-table.sg-border-none td {
                border: none;
            }

            .sg-memo-rich-editor.is-col-resizing,
            .sg-memo-rich-editor.is-col-resizing *,
            .sg-memo-rich-editor.is-cell-dragging,
            .sg-memo-rich-editor.is-cell-dragging * {
                user-select: none !important;
            }

            .sg-memo-rich-editor.is-col-resizing,
            .sg-memo-rich-editor.is-col-resizing * {
                cursor: col-resize !important;
            }

            .sg-col-resize-handle {
                position: absolute;
                top: 0;
                right: -4px;
                width: 8px;
                height: 100%;
                cursor: col-resize;
                user-select: none;
                z-index: 5;
            }

            .sg-col-resize-handle:hover,
            .sg-col-resize-handle.is-resizing {
                background-color: ${MC.TABLE_RESIZE_HANDLE};
            }

            .sg-memo-context-menu {
                position: fixed;
                display: none;
                width: 140px;
                background-color: #fffdfb;
                border: 1px solid #e7c2b8;
                border-radius: 8px;
                box-shadow: 0 10px 24px rgba(94, 70, 62, 0.18);
                padding: 5px;
                z-index: 10020;
                box-sizing: border-box;
            }

            .sg-memo-context-menu.is-open {
                display: block;
            }

            .sg-memo-context-item {
                padding: 8px 10px;
                border-radius: 6px;
                font-size: 12.5px;
                font-weight: 700;
                color: ${MC.SERVER_TITLE_COLOR};
                cursor: pointer;
                user-select: none;
            }

            .sg-memo-context-item:hover {
                background-color: ${MC.MENU_HOVER};
            }

            .sg-memo-context-item.is-disabled {
                opacity: 0.4;
                pointer-events: none;
            }

            .sg-memo-context-item.is-delete {
                color: ${MC.DELETE_COLOR};
            }

            .sg-memo-modal-backdrop {
                position: fixed;
                inset: 0;
                background-color: ${MC.BACKDROP_BG};
                display: none;
                align-items: center;
                justify-content: center;
                z-index: 10030;
            }

            .sg-memo-modal-backdrop.is-open {
                display: flex;
            }

            .sg-memo-modal {
                width: 456px;
                max-width: calc(100vw - 28px);
                background-color: #fffdfb;
                border: 1.5px solid #e8c4ba;
                border-radius: 18px;
                padding: 16px;
                box-shadow: 0 16px 36px rgba(94, 70, 62, 0.22);
                box-sizing: border-box;
                display: flex;
                flex-direction: column;
                gap: 11px;
                position: relative;
            }

            .sg-memo-modal-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
            }

            .sg-memo-modal-title {
                font-size: 15px;
                font-weight: 800;
                color: ${MC.SERVER_TITLE_COLOR};
            }

            .sg-memo-format-toolbar {
                display: flex;
                flex-direction: column;
                gap: 7px;
                padding: 8px 10px;
                border-radius: 12px;
                border: 1px solid ${MC.TOOLBAR_BORDER};
                background-color: ${MC.TOOLBAR_BG};
            }

            .sg-memo-toolbar-top {
                display: flex;
                align-items: center;
                gap: 6px;
                flex-wrap: wrap;
            }

            .sg-memo-toolbar-divider {
                width: 1px;
                height: 16px;
                background-color: ${MC.TOOLBAR_SEP};
                margin: 0 2px;
            }

            .sg-memo-bg-group {
                display: inline-flex;
                align-items: center;
                gap: 5px;
                flex-wrap: wrap;
            }

            .sg-memo-bg-label {
                font-size: 11.5px;
                font-weight: 700;
                color: ${MC.TEXT_MUTED};
                line-height: 1;
                display: inline-flex;
                align-items: center;
            }

            .sg-memo-fmt-btn {
                height: 26px;
                min-width: 28px;
                padding: 0 8px;
                border-radius: 7px;
                border: 1px solid ${MC.TOOL_BTN_BORDER};
                background-color: #ffffff;
                color: ${MC.SERVER_TITLE_COLOR};
                font-size: 12px;
                font-weight: 700;
                line-height: 1;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                box-sizing: border-box;
            }

            .sg-memo-fmt-btn:hover {
                background-color: ${MC.TOOL_BTN_HOVER_BG};
                border-color: ${MC.TAB_UNDERLINE_COLOR};
            }

            .sg-memo-palette-grid {
                display: flex;
                align-items: center;
                gap: 6px;
                flex-wrap: wrap;
            }

            .sg-memo-color-chip {
                width: 19px;
                height: 19px;
                border-radius: 999px;
                border: 1.5px solid ${MC.COLOR_RING};
                cursor: pointer;
                padding: 0;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                box-sizing: border-box;
            }

            .sg-memo-color-chip:hover,
            .sg-memo-color-chip:active {
                transform: none;
                border: 2px solid ${MC.SERVER_TITLE_COLOR};
            }

            .sg-memo-bg-chip {
                width: 20px;
                height: 20px;
                border-radius: 6px;
                border: 1.5px solid ${MC.COLOR_RING};
                cursor: pointer;
                padding: 0;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                box-sizing: border-box;
                flex-shrink: 0;
            }

            .sg-memo-bg-chip.is-clear {
                width: 20px;
                height: 20px;
                font-size: 13px;
                font-weight: 700;
                line-height: 1;
                text-align: center;
                color: ${MC.TEXT_MUTED};
                background-color: #ffffff;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                padding-bottom: 2px;
                box-sizing: border-box;
            }

            .sg-memo-bg-chip:hover,
            .sg-memo-bg-chip:active {
                transform: none;
                border: 2px solid ${MC.SERVER_TITLE_COLOR};
            }

            .sg-memo-modal-row {
                display: flex;
                flex-direction: column;
                gap: 6px;
                position: relative;
            }

            .sg-memo-body-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                flex-wrap: wrap;
            }

            .sg-memo-body-tools {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                position: relative;
            }

            .sg-memo-tool-pill {
                height: 26px;
                padding: 0 9px;
                border-radius: 8px;
                border: 1px solid ${MC.PILL_BORDER};
                background-color: ${MC.PILL_BG};
                color: ${MC.SERVER_TITLE_COLOR};
                font-size: 11.5px;
                font-weight: 700;
                line-height: 1;
                cursor: pointer;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                gap: 4px;
                box-sizing: border-box;
            }

            .sg-memo-tool-pill:hover,
            .sg-memo-tool-pill.is-open {
                background-color: ${MC.ADD_BTN_BG};
                border-color: ${MC.TAB_UNDERLINE_COLOR};
            }

            .sg-memo-popover {
                display: none;
                position: absolute;
                top: 30px;
                right: 0;
                background-color: #f6f7f9;
                border: 1px solid #e2e5ea;
                border-radius: 12px;
                box-shadow: 0 10px 24px rgba(45, 52, 64, 0.16);
                padding: 10px;
                z-index: 10050;
                box-sizing: border-box;
            }

            .sg-memo-popover.is-open {
                display: block;
            }

            .sg-table-size-popover {
                width: 204px;
                background-color: #fffdfb;
                border-color: ${MC.POPOVER_HOVER_BORDER};
            }

            .sg-table-size-label {
                font-size: 11.5px;
                font-weight: 800;
                color: ${MC.SERVER_TITLE_COLOR};
                margin-bottom: 6px;
                text-align: center;
            }

            .sg-table-grid-picker {
                display: grid;
                grid-template-columns: repeat(6, 1fr);
                gap: 3px;
                margin-bottom: 8px;
            }

            .sg-table-grid-cell {
                width: 24px;
                height: 20px;
                border: 1px solid ${MC.DIM_INPUT_BORDER};
                border-radius: 3px;
                background-color: #ffffff;
                cursor: pointer;
                padding: 0;
                box-sizing: border-box;
            }

            .sg-table-grid-cell.is-picked {
                background-color: ${MC.ADD_BTN_BG};
                border-color: ${MC.ACTIVE_ACCENT_BG};
            }

            .sg-table-custom-row {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 4px;
                font-size: 11.5px;
                font-weight: 700;
                color: ${MC.TEXT_MAIN};
            }

            .sg-table-custom-input {
                width: 42px;
                height: 24px;
                border: 1px solid ${MC.PILL_BORDER};
                border-radius: 6px;
                text-align: center;
                font-size: 12px;
                font-weight: 700;
                color: ${MC.SERVER_TITLE_COLOR};
                background-color: #ffffff;
                box-sizing: border-box;
            }

            .sg-table-apply-btn {
                height: 24px;
                padding: 0 8px;
                border-radius: 6px;
                border: none;
                background-color: ${MC.ACTIVE_ACCENT_BG};
                color: #ffffff;
                font-size: 11.5px;
                font-weight: 800;
                cursor: pointer;
            }

            .sg-border-icon-popover {
                width: 176px;
                padding: 10px;
            }

            .sg-border-icon-grid {
                display: grid;
                grid-template-columns: repeat(5, 1fr);
                gap: 6px;
            }

            .sg-border-icon-btn {
                width: 28px;
                height: 28px;
                border-radius: 6px;
                border: 1px solid transparent;
                background-color: transparent;
                cursor: pointer;
                padding: 0;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                box-sizing: border-box;
            }

            .sg-border-icon-btn:hover {
                background-color: #e6e9ef;
                border-color: #cfd5df;
            }

            .sg-memo-modal-label {
                font-size: 12px;
                font-weight: 800;
                color: ${MC.SERVER_TITLE_COLOR};
            }

            .sg-memo-title-editor {
                width: 100%;
                min-height: 36px;
                max-height: 68px;
                overflow-y: auto;
                border-radius: 10px;
                border: 1px solid ${MC.FIELD_BORDER};
                background-color: #ffffff;
                color: ${MC.SERVER_TITLE_COLOR};
                font-size: 13px;
                font-weight: 800;
                line-height: 1.35;
                padding: 7px 10px;
                box-sizing: border-box;
                outline: none;
                word-break: break-word;
            }

            .sg-memo-rich-editor {
                width: 100%;
                min-height: 114px;
                max-height: 230px;
                overflow: auto;
                border-radius: 11px;
                border: 1px solid ${MC.FIELD_BORDER};
                background-color: #ffffff;
                color: ${MC.TEXT_MAIN};
                font-size: 13px;
                font-weight: 500;
                line-height: 1.45;
                padding: 10px;
                box-sizing: border-box;
                outline: none;
                word-break: break-word;
            }

            .sg-memo-rich-editor b,
            .sg-memo-rich-editor strong {
                font-weight: 800;
            }

            .sg-memo-rich-editor u {
                text-decoration: underline;
                text-underline-offset: 2px;
            }

            .sg-memo-img-actions {
                display: flex;
                align-items: center;
                gap: 8px;
            }

            .sg-memo-img-btn {
                height: 32px;
                padding: 0 11px;
                border-radius: 9px;
                border: 1px solid ${MC.CANCEL_BTN_BORDER};
                background-color: ${MC.CHIP_HOVER_BG};
                color: ${MC.SERVER_TITLE_COLOR};
                font-size: 12px;
                font-weight: 700;
                cursor: pointer;
            }

            .sg-memo-img-clear-btn {
                height: 32px;
                padding: 0 10px;
                border-radius: 9px;
                border: 1px solid ${MC.CHIP_BORDER};
                background-color: transparent;
                color: ${MC.TEXT_MUTED};
                font-size: 12px;
                font-weight: 700;
                cursor: pointer;
            }

            .sg-memo-img-preview-box {
                display: none;
                border: 1px solid ${MC.TOOLBAR_BORDER};
                border-radius: 10px;
                padding: 6px;
                background-color: #ffffff;
            }

            .sg-memo-img-preview-box.has-img {
                display: block;
            }

            .sg-memo-img-preview-box img {
                display: block;
                max-width: 100%;
                max-height: 140px;
                border-radius: 7px;
                margin: 0 auto;
            }

            .sg-memo-modal-footer {
                display: flex;
                justify-content: flex-end;
                gap: 8px;
                margin-top: 2px;
            }

            .sg-memo-cancel-btn {
                height: 34px;
                padding: 0 14px;
                border-radius: 10px;
                border: 1px solid ${MC.CANCEL_BTN_BORDER};
                background-color: #ffffff;
                color: ${MC.SERVER_TITLE_COLOR};
                font-size: 12.5px;
                font-weight: 700;
                cursor: pointer;
            }

            .sg-memo-submit-btn {
                height: 34px;
                padding: 0 16px;
                border-radius: 10px;
                border: none;
                background-color: ${MC.ACTIVE_ACCENT_BG};
                color: #ffffff;
                font-size: 12.5px;
                font-weight: 800;
                cursor: pointer;
            }
        `;
    }

    function injectIndependentMemoStyles() {
        let style = document.getElementById(STYLE_ID);
        if (style) {
            style.parentNode.removeChild(style);
        }
        style = document.createElement('style');
        style.id = STYLE_ID;
        style.textContent = getMemoBoardStyleCss();
        document.head.appendChild(style);
    }

    function normalizeZIndices(notes) {
        if (!Array.isArray(notes) || notes.length === 0) return;
        const sorted = notes
            .map((n, idx) => ({
                note: n,
                z: Number.isFinite(Number(n.z)) ? Number(n.z) : idx + 1,
                idx
            }))
            .sort((a, b) => (a.z !== b.z ? a.z - b.z : a.idx - b.idx));

        sorted.forEach((entry, i) => {
            entry.note.z = i + 1;
        });
    }

    function reorderNoteLayer(notes, noteId, direction) {
        normalizeZIndices(notes);
        const sorted = notes.slice().sort((a, b) => (Number(a.z) || 0) - (Number(b.z) || 0));
        const pos = sorted.findIndex((n) => n && n.id === noteId);
        if (pos < 0) return false;

        if (direction === 'front' && pos < sorted.length - 1) {
            const temp = sorted[pos];
            sorted[pos] = sorted[pos + 1];
            sorted[pos + 1] = temp;
        } else if (direction === 'back' && pos > 0) {
            const temp = sorted[pos];
            sorted[pos] = sorted[pos - 1];
            sorted[pos - 1] = temp;
        } else {
            return false;
        }

        sorted.forEach((n, idx) => {
            n.z = idx + 1;
        });
        return true;
    }

    function ensureMemoContextMenu() {
        let menu = document.getElementById('sgStickyMemoContextMenu');
        if (menu) return menu;

        menu = document.createElement('div');
        menu.id = 'sgStickyMemoContextMenu';
        menu.className = 'sg-memo-context-menu';
        menu.innerHTML = `
            <div class="sg-memo-context-item" data-memo-cmd="front">앞으로이동</div>
            <div class="sg-memo-context-item" data-memo-cmd="back">뒤로이동</div>
            <div class="sg-memo-context-item is-delete" data-memo-cmd="delete">메모삭제</div>
        `;
        document.body.appendChild(menu);

        menu.addEventListener('click', (e) => {
            e.stopPropagation();
            const itemBtn = e.target.closest('[data-memo-cmd]');
            if (!itemBtn || itemBtn.classList.contains('is-disabled') || !memoContextMenuState) return;

            const state = ensureMemoBoardState();
            const cmd = itemBtn.dataset.memoCmd;
            const noteId = memoContextMenuState.noteId;
            const noteObj = state.notes.find((n) => n && n.id === noteId);
            if (!noteObj) return;

            hideMemoContextMenu();

            if (cmd === 'front' || cmd === 'back') {
                if (reorderNoteLayer(state.notes, noteId, cmd)) {
                    saveIndependentMemoState();
                    mountSecondRowMemoBoard();
                }
                return;
            }

            if (cmd === 'delete') {
                state.notes = state.notes.filter((n) => n && n.id !== noteId);
                normalizeZIndices(state.notes);
                saveIndependentMemoState();
                mountSecondRowMemoBoard();
            }
        });

        return menu;
    }

    function openMemoContextMenu(e, noteId) {
        const state = ensureMemoBoardState();
        normalizeZIndices(state.notes);
        const menu = ensureMemoContextMenu();
        const sorted = state.notes.slice().sort((a, b) => (Number(a.z) || 0) - (Number(b.z) || 0));
        const pos = sorted.findIndex((n) => n && n.id === noteId);
        if (pos < 0) return;

        const frontBtn = menu.querySelector('[data-memo-cmd="front"]');
        const backBtn = menu.querySelector('[data-memo-cmd="back"]');
        if (frontBtn) frontBtn.classList.toggle('is-disabled', pos === sorted.length - 1);
        if (backBtn) backBtn.classList.toggle('is-disabled', pos === 0);

        memoContextMenuState = { noteId };
        menu.classList.add('is-open');
        menu.style.left = `${Math.max(8, Math.min(e.clientX, window.innerWidth - 154))}px`;
        menu.style.top = `${Math.max(8, Math.min(e.clientY, window.innerHeight - 135))}px`;
    }

    function hideMemoContextMenu() {
        const menu = document.getElementById('sgStickyMemoContextMenu');
        if (menu) menu.classList.remove('is-open');
        memoContextMenuState = null;
    }

    function setDraftImage(dataUrl) {
        draftImageDataUrl = dataUrl || '';
        const box = document.getElementById('sgMemoImgPreviewBox');
        const img = document.getElementById('sgMemoImgPreviewImg');
        if (!box || !img) return;

        if (draftImageDataUrl) {
            img.src = draftImageDataUrl;
            box.classList.add('has-img');
        } else {
            img.removeAttribute('src');
            box.classList.remove('has-img');
        }
    }

    function readImageFileToDataUrl(file) {
        if (!file || !file.type || !file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setDraftImage(reader.result);
            }
        };
        reader.readAsDataURL(file);
    }

    function applyStyleToRange(range, applyFn) {
        if (!range || range.collapsed) return;
        const span = document.createElement('span');
        const extracted = range.extractContents();
        const tempHolder = document.createElement('div');
        tempHolder.appendChild(extracted);
        applyFn(span, tempHolder);
        while (tempHolder.firstChild) {
            span.appendChild(tempHolder.firstChild);
        }
        range.insertNode(span);

        const sel = window.getSelection();
        if (sel) {
            sel.removeAllRanges();
            const nextRange = document.createRange();
            nextRange.selectNodeContents(span);
            sel.addRange(nextRange);
        }
    }

    function getActiveTargetEditor(backdrop) {
        const titleEl = backdrop.querySelector('#sgMemoTitleInput');
        const bodyEl = backdrop.querySelector('#sgMemoTextInput');
        if (lastFocusedEditableEl === titleEl || lastFocusedEditableEl === bodyEl) {
            return lastFocusedEditableEl;
        }
        const active = document.activeElement;
        if (active === titleEl || active === bodyEl) {
            return active;
        }
        return bodyEl || titleEl;
    }

    function applyFormatToTarget(backdrop, actionType, valueHex = '') {
        const targetEl = getActiveTargetEditor(backdrop);
        if (!targetEl) return;
        targetEl.focus();

        const sel = window.getSelection();
        if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;

        const range = sel.getRangeAt(0);
        if (!targetEl.contains(range.commonAncestorContainer)) return;

        try {
            if (actionType === 'bold') {
                document.execCommand('styleWithCSS', false, false);
                document.execCommand('bold', false, null);
            } else if (actionType === 'underline') {
                document.execCommand('styleWithCSS', false, false);
                document.execCommand('underline', false, null);
            } else if (actionType === 'color' && valueHex) {
                applyStyleToRange(range, (span, holder) => {
                    holder.querySelectorAll('span[style*="color"]').forEach((innerSpan) => {
                        innerSpan.style.color = '';
                    });
                    span.style.color = valueHex;
                });
            } else if (actionType === 'bgColor') {
                applyStyleToRange(range, (span, holder) => {
                    holder.querySelectorAll('span[style*="background-color"]').forEach((innerSpan) => {
                        innerSpan.style.backgroundColor = '';
                        innerSpan.style.padding = '';
                        innerSpan.style.borderRadius = '';
                    });
                    if (valueHex && valueHex !== 'transparent') {
                        span.style.backgroundColor = valueHex;
                        span.style.padding = '0 2px';
                        span.style.borderRadius = '3px';
                    }
                });
            }
        } catch (err) {
            console.warn('[MemoBoard] 서식 적용 실패:', err);
        }
    }

    function clearSelectedTableCells(editorEl) {
        if (editorEl) {
            editorEl.querySelectorAll('td.is-cell-selected').forEach((td) => {
                td.classList.remove('is-cell-selected');
            });
        }
        selectedTableCells = [];
    }

    function setSelectedTableCellRange(table, startCell, endCell) {
        if (!table || !startCell || !endCell) return;
        const rows = Array.from(table.querySelectorAll('tr'));
        let r1 = -1, c1 = -1, r2 = -1, c2 = -1;

        rows.forEach((tr, rIdx) => {
            const cells = Array.from(tr.children).filter((c) => c.tagName === 'TD');
            cells.forEach((td, cIdx) => {
                if (td === startCell) {
                    r1 = rIdx;
                    c1 = cIdx;
                }
                if (td === endCell) {
                    r2 = rIdx;
                    c2 = cIdx;
                }
            });
        });

        if (r1 < 0 || c1 < 0 || r2 < 0 || c2 < 0) return;

        const minR = Math.min(r1, r2);
        const maxR = Math.max(r1, r2);
        const minC = Math.min(c1, c2);
        const maxC = Math.max(c1, c2);

        const nextSelected = [];
        rows.forEach((tr, rIdx) => {
            const cells = Array.from(tr.children).filter((c) => c.tagName === 'TD');
            cells.forEach((td, cIdx) => {
                const inside = rIdx >= minR && rIdx <= maxR && cIdx >= minC && cIdx <= maxC;
                td.classList.toggle('is-cell-selected', inside);
                if (inside) nextSelected.push(td);
            });
        });

        selectedTableCells = nextSelected;
        lastActiveTableEl = table;
    }

    function bindTableCellDragSelection(editorEl) {
        if (!editorEl) return;
        editorEl.querySelectorAll('table.sg-memo-table').forEach((table) => {
            const rows = Array.from(table.querySelectorAll('tr'));
            rows.forEach((tr) => {
                const cells = Array.from(tr.children).filter((c) => c.tagName === 'TD');
                cells.forEach((td) => {
                    td.addEventListener('mousedown', (e) => {
                        if (e.button !== 0) return;
                        if (e.target.closest('.sg-col-resize-handle')) return;

                        lastFocusedEditableEl = editorEl;
                        lastActiveTableEl = table;
                        clearSelectedTableCells(editorEl);

                        let anchorCell = td;
                        let isDraggingCells = false;
                        const startX = e.clientX;
                        const startY = e.clientY;

                        const onDocMouseMove = (moveEvt) => {
                            if (!isDraggingCells) {
                                const dist = Math.hypot(moveEvt.clientX - startX, moveEvt.clientY - startY);
                                if (dist < 5) return;
                                isDraggingCells = true;
                                editorEl.classList.add('is-cell-dragging');
                                const sel = window.getSelection();
                                if (sel) sel.removeAllRanges();
                            }

                            const hoverEl = document.elementFromPoint(moveEvt.clientX, moveEvt.clientY);
                            const hoverTd = hoverEl ? hoverEl.closest('td') : null;
                            if (hoverTd && table.contains(hoverTd)) {
                                setSelectedTableCellRange(table, anchorCell, hoverTd);
                            }
                        };

                        const onDocMouseUp = () => {
                            if (isDraggingCells) {
                                editorEl.classList.remove('is-cell-dragging');
                            }
                            window.removeEventListener('mousemove', onDocMouseMove);
                            window.removeEventListener('mouseup', onDocMouseUp);
                        };

                        window.addEventListener('mousemove', onDocMouseMove);
                        window.addEventListener('mouseup', onDocMouseUp);
                    });
                });
            });
        });
    }

    function attachColumnResizeHandlesToEditor(editorEl) {
        if (!editorEl) return;
        editorEl.querySelectorAll('table.sg-memo-table').forEach((table) => {
            table.querySelectorAll('.sg-col-resize-handle').forEach((h) => h.remove());
            const firstRow = table.querySelector('tr');
            if (!firstRow) return;
            const cells = Array.from(firstRow.children).filter((c) => c.tagName === 'TD');
            cells.forEach((cell, colIdx) => {
                const handle = document.createElement('span');
                handle.className = 'sg-col-resize-handle';
                handle.setAttribute('contenteditable', 'false');
                handle.title = '드래그하여 열 너비 조절';

                handle.addEventListener('mousedown', (e) => {
                    e.preventDefault();
                    e.stopPropagation();

                    const sel = window.getSelection();
                    if (sel) sel.removeAllRanges();

                    const startX = e.clientX;
                    const allRows = Array.from(table.querySelectorAll('tr'));
                    const currentWidths = cells.map((c) => Math.max(32, Math.round(c.getBoundingClientRect().width || 56)));
                    const startWidth = currentWidths[colIdx] || 56;

                    handle.classList.add('is-resizing');
                    editorEl.classList.add('is-col-resizing');
                    table.style.tableLayout = 'fixed';
                    table.style.width = `${currentWidths.reduce((s, w) => s + w, 0)}px`;

                    allRows.forEach((tr) => {
                        const rowCells = Array.from(tr.children).filter((c) => c.tagName === 'TD');
                        rowCells.forEach((rc, idx) => {
                            rc.style.width = `${currentWidths[idx]}px`;
                        });
                    });

                    let pendingClientX = null;
                    let rafId = null;

                    const flushResize = () => {
                        rafId = null;
                        if (pendingClientX === null) return;
                        const nextW = Math.max(32, Math.round(startWidth + (pendingClientX - startX)));
                        currentWidths[colIdx] = nextW;
                        table.style.width = `${currentWidths.reduce((s, w) => s + w, 0)}px`;
                        allRows.forEach((tr) => {
                            const rowCells = Array.from(tr.children).filter((c) => c.tagName === 'TD');
                            if (rowCells[colIdx]) {
                                rowCells[colIdx].style.width = `${nextW}px`;
                            }
                        });
                    };

                    const onMouseMove = (moveEvt) => {
                        pendingClientX = moveEvt.clientX;
                        if (!rafId) {
                            rafId = window.requestAnimationFrame(flushResize);
                        }
                    };

                    const onMouseUp = () => {
                        if (rafId) {
                            window.cancelAnimationFrame(rafId);
                            rafId = null;
                        }
                        flushResize();
                        handle.classList.remove('is-resizing');
                        editorEl.classList.remove('is-col-resizing');
                        window.removeEventListener('mousemove', onMouseMove);
                        window.removeEventListener('mouseup', onMouseUp);
                        table.setAttribute('data-col-widths', currentWidths.join(','));
                    };

                    window.addEventListener('mousemove', onMouseMove);
                    window.addEventListener('mouseup', onMouseUp);
                });

                cell.appendChild(handle);
            });
        });

        bindTableCellDragSelection(editorEl);
    }

    function placeCaretInCellWithoutSelection(cell) {
        if (!cell) return;
        const sel = window.getSelection();
        if (!sel) return;
        const range = document.createRange();
        const firstTextNode = cell.firstChild && cell.firstChild.nodeType === Node.TEXT_NODE ? cell.firstChild : null;
        if (firstTextNode) {
            range.setStart(firstTextNode, 0);
        } else {
            range.setStart(cell, 0);
        }
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
    }

    function insertCustomTableIntoBody(backdrop, rowsCount, colsCount) {
        const bodyEl = backdrop.querySelector('#sgMemoTextInput');
        if (!bodyEl) return;

        const rCount = Math.max(1, Math.min(12, Number(rowsCount) || 2));
        const cCount = Math.max(1, Math.min(8, Number(colsCount) || 3));

        clearSelectedTableCells(bodyEl);
        bodyEl.focus();

        const table = document.createElement('table');
        table.className = 'sg-memo-table sg-border-all';
        table.setAttribute('data-border-preset', 'all');
        const tbody = document.createElement('tbody');

        let firstTd = null;
        for (let r = 0; r < rCount; r++) {
            const tr = document.createElement('tr');
            for (let c = 0; c < cCount; c++) {
                const td = document.createElement('td');
                td.setAttribute('contenteditable', 'true');
                td.setAttribute('data-b-top', 'inherit');
                td.setAttribute('data-b-right', 'inherit');
                td.setAttribute('data-b-bottom', 'inherit');
                td.setAttribute('data-b-left', 'inherit');
                td.innerHTML = '<br>';
                if (!firstTd) firstTd = td;
                tr.appendChild(td);
            }
            tbody.appendChild(tr);
        }
        table.appendChild(tbody);

        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
            const range = sel.getRangeAt(0);
            if (bodyEl.contains(range.commonAncestorContainer)) {
                range.deleteContents();
                range.insertNode(table);
                const afterBr = document.createElement('br');
                table.parentNode.insertBefore(afterBr, table.nextSibling);
            } else {
                bodyEl.appendChild(table);
                bodyEl.appendChild(document.createElement('br'));
            }
        } else {
            bodyEl.appendChild(table);
            bodyEl.appendChild(document.createElement('br'));
        }

        lastFocusedEditableEl = bodyEl;
        lastActiveTableEl = table;
        attachColumnResizeHandlesToEditor(bodyEl);
        if (firstTd) {
            placeCaretInCellWithoutSelection(firstTd);
        }
    }

    function applySpreadsheetBorderPreset(backdrop, presetId) {
        const bodyEl = backdrop.querySelector('#sgMemoTextInput');
        if (!bodyEl) return;

        const validDraggedCells = (selectedTableCells || []).filter((td) => td && bodyEl.contains(td));
        if (validDraggedCells.length > 0) {
            const rows = Array.from(new Set(validDraggedCells.map((td) => td.parentElement).filter(Boolean)));
            const rowIndexMap = new Map(rows.map((tr, idx) => [tr, idx]));

            const coords = validDraggedCells.map((td) => {
                const tr = td.parentElement;
                const rIdx = rowIndexMap.get(tr) || 0;
                const rowCells = Array.from(tr.children).filter((c) => c.tagName === 'TD');
                const cIdx = rowCells.indexOf(td);
                return { td, rIdx, cIdx };
            });

            const minR = Math.min(...coords.map((x) => x.rIdx));
            const maxR = Math.max(...coords.map((x) => x.rIdx));
            const minC = Math.min(...coords.map((x) => x.cIdx));
            const maxC = Math.max(...coords.map((x) => x.cIdx));

            coords.forEach(({ td, rIdx, cIdx }) => {
                let top = 'inherit';
                let right = 'inherit';
                let bottom = 'inherit';
                let left = 'inherit';

                if (presetId === 'all') {
                    top = 'on';
                    right = 'on';
                    bottom = 'on';
                    left = 'on';
                } else if (presetId === 'none') {
                    top = 'off';
                    right = 'off';
                    bottom = 'off';
                    left = 'off';
                } else if (presetId === 'outer') {
                    top = rIdx === minR ? 'on' : 'off';
                    bottom = rIdx === maxR ? 'on' : 'off';
                    left = cIdx === minC ? 'on' : 'off';
                    right = cIdx === maxC ? 'on' : 'off';
                } else if (presetId === 'cross') {
                    top = 'off';
                    bottom = rIdx < maxR ? 'on' : 'off';
                    left = 'off';
                    right = cIdx < maxC ? 'on' : 'off';
                } else if (presetId === 'horizontal') {
                    top = 'off';
                    left = 'off';
                    right = 'off';
                    bottom = rIdx < maxR ? 'on' : 'off';
                } else if (presetId === 'vertical') {
                    top = 'off';
                    bottom = 'off';
                    left = 'off';
                    right = cIdx < maxC ? 'on' : 'off';
                } else if (presetId === 'top') {
                    top = rIdx === minR ? 'on' : 'off';
                    right = 'off';
                    bottom = 'off';
                    left = 'off';
                } else if (presetId === 'bottom') {
                    bottom = rIdx === maxR ? 'on' : 'off';
                    top = 'off';
                    right = 'off';
                    left = 'off';
                } else if (presetId === 'left') {
                    left = cIdx === minC ? 'on' : 'off';
                    top = 'off';
                    right = 'off';
                    bottom = 'off';
                } else if (presetId === 'right') {
                    right = cIdx === maxC ? 'on' : 'off';
                    top = 'off';
                    bottom = 'off';
                    left = 'off';
                }

                td.setAttribute('data-b-top', top);
                td.setAttribute('data-b-right', right);
                td.setAttribute('data-b-bottom', bottom);
                td.setAttribute('data-b-left', left);
                applyCellEdgeStyles(td, true);
            });
            return;
        }

        let targetTable = lastActiveTableEl && bodyEl.contains(lastActiveTableEl)
            ? lastActiveTableEl
            : bodyEl.querySelector('table.sg-memo-table');

        if (!targetTable) return;

        const rows = Array.from(targetTable.querySelectorAll('tr'));
        const totalRows = rows.length;
        if (totalRows === 0) return;

        targetTable.classList.remove(
            'sg-border-all',
            'sg-border-cross',
            'sg-border-horizontal',
            'sg-border-vertical',
            'sg-border-outer',
            'sg-border-top',
            'sg-border-bottom',
            'sg-border-left',
            'sg-border-right',
            'sg-border-none'
        );
        targetTable.classList.add(`sg-border-${presetId}`);
        targetTable.setAttribute('data-border-preset', presetId);

        rows.forEach((tr, rIdx) => {
            const cells = Array.from(tr.children).filter((c) => c.tagName === 'TD');
            const totalCols = cells.length;
            cells.forEach((td, cIdx) => {
                let top = 'inherit';
                let right = 'inherit';
                let bottom = 'inherit';
                let left = 'inherit';

                if (presetId === 'all') {
                    top = 'on';
                    right = 'on';
                    bottom = 'on';
                    left = 'on';
                } else if (presetId === 'none') {
                    top = 'off';
                    right = 'off';
                    bottom = 'off';
                    left = 'off';
                } else if (presetId === 'outer') {
                    top = rIdx === 0 ? 'on' : 'off';
                    bottom = rIdx === totalRows - 1 ? 'on' : 'off';
                    left = cIdx === 0 ? 'on' : 'off';
                    right = cIdx === totalCols - 1 ? 'on' : 'off';
                } else if (presetId === 'cross') {
                    top = 'off';
                    bottom = rIdx < totalRows - 1 ? 'on' : 'off';
                    left = 'off';
                    right = cIdx < totalCols - 1 ? 'on' : 'off';
                } else if (presetId === 'horizontal') {
                    top = 'off';
                    left = 'off';
                    right = 'off';
                    bottom = rIdx < totalRows - 1 ? 'on' : 'off';
                } else if (presetId === 'vertical') {
                    top = 'off';
                    bottom = 'off';
                    left = 'off';
                    right = cIdx < totalCols - 1 ? 'on' : 'off';
                } else if (presetId === 'top') {
                    top = rIdx === 0 ? 'on' : 'off';
                    right = 'off';
                    bottom = 'off';
                    left = 'off';
                } else if (presetId === 'bottom') {
                    bottom = rIdx === totalRows - 1 ? 'on' : 'off';
                    top = 'off';
                    right = 'off';
                    left = 'off';
                } else if (presetId === 'left') {
                    left = cIdx === 0 ? 'on' : 'off';
                    top = 'off';
                    right = 'off';
                    bottom = 'off';
                } else if (presetId === 'right') {
                    right = cIdx === totalCols - 1 ? 'on' : 'off';
                    top = 'off';
                    bottom = 'off';
                    left = 'off';
                }

                td.setAttribute('data-b-top', top);
                td.setAttribute('data-b-right', right);
                td.setAttribute('data-b-bottom', bottom);
                td.setAttribute('data-b-left', left);
                applyCellEdgeStyles(td, true);
            });
        });
    }

    function submitMemoModalForm(backdrop) {
        if (!backdrop) return;
        const state = ensureMemoBoardState();
        const titleEl = backdrop.querySelector('#sgMemoTitleInput');
        const textEl = backdrop.querySelector('#sgMemoTextInput');

        clearSelectedTableCells(textEl);

        const cleanTitleHtml = sanitizeRichMemoHtml(titleEl ? titleEl.innerHTML : '');
        const plainTitle = getPlainTextFromRich(cleanTitleHtml);
        const cleanBodyHtml = sanitizeRichMemoHtml(textEl ? textEl.innerHTML : '');
        const plainBody = getPlainTextFromRich(cleanBodyHtml);
        const hasTable = /<table/i.test(cleanBodyHtml);

        if (!plainTitle && !plainBody && !hasTable && !draftImageDataUrl) {
            if (titleEl) titleEl.focus();
            return;
        }

        const tags = extractTagsFromTitle(cleanTitleHtml);

        if (editingNoteId) {
            const target = state.notes.find((n) => n && n.id === editingNoteId);
            if (target) {
                target.title = cleanTitleHtml;
                target.tags = tags;
                target.text = cleanBodyHtml;
                target.imageUrl = draftImageDataUrl || '';
            }
        } else {
            normalizeZIndices(state.notes);
            const maxZ = state.notes.reduce((acc, n) => Math.max(acc, Number(n.z) || 0), 0);
            const canvasEl = document.querySelector(`#${BOARD_ID} .sg-memo-canvas`);
            const canvasWidth = canvasEl ? canvasEl.clientWidth : 1040;
            const noteIdx = state.notes.length;
            const draftNote = { text: cleanBodyHtml };
            const cardW = getNoteCardWidth(draftNote);
            const pos = computeSnugPosition(state.notes, noteIdx, canvasWidth, cardW);

            state.notes.push({
                id: `sticky-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                title: cleanTitleHtml,
                tags,
                text: cleanBodyHtml,
                imageUrl: draftImageDataUrl || '',
                colorIdx: noteIdx % STICKY_COLORS.length,
                x: pos.x,
                y: pos.y,
                z: maxZ + 1,
                tilt: pos.tilt
            });
        }

        saveIndependentMemoState();
        backdrop.classList.remove('is-open');
        editingNoteId = null;
        lastFocusedEditableEl = null;
        lastActiveTableEl = null;
        selectedTableCells = [];
        setDraftImage('');
        mountSecondRowMemoBoard();
    }

    function ensureMemoModal() {
        let backdrop = document.getElementById('sgStickyMemoModalBackdrop');
        if (backdrop) return backdrop;

        const textColorChipsHtml = PALETTE_TEXT_COLORS.map(
            (c) => `<button type="button" class="sg-memo-color-chip" data-memo-color="${c.color}" title="${c.label}" style="background-color:${c.color};"></button>`
        ).join('');

        const bgColorChipsHtml = BG_HIGHLIGHT_COLORS.map((b) => {
            const clearCls = b.color === 'transparent' ? 'is-clear' : '';
            const bgStyle = b.color === 'transparent' ? '' : `background-color:${b.color};`;
            const labelText = b.color === 'transparent' ? '×' : '';
            return `<button type="button" class="sg-memo-bg-chip ${clearCls}" data-memo-bg="${b.color}" title="배경 ${b.label}" style="${bgStyle}">${labelText}</button>`;
        }).join('');

        const gridCellsHtml = [];
        for (let r = 1; r <= 5; r++) {
            for (let c = 1; c <= 6; c++) {
                gridCellsHtml.push(`<button type="button" class="sg-table-grid-cell" data-grid-r="${r}" data-grid-c="${c}" title="${r}행 × ${c}열"></button>`);
            }
        }

        const borderIconGridHtml = BORDER_ICON_PRESETS.map(
            (p) => `<button type="button" class="sg-border-icon-btn" data-border-preset="${p.id}" title="${p.label}">${renderBorderSvgIcon(p.icon)}</button>`
        ).join('');

        backdrop = document.createElement('div');
        backdrop.id = 'sgStickyMemoModalBackdrop';
        backdrop.className = 'sg-memo-modal-backdrop';
        backdrop.innerHTML = `
            <div class="sg-memo-modal" role="dialog" aria-modal="true">
                <div class="sg-memo-modal-header">
                    <span class="sg-memo-modal-title" id="sgMemoModalTitle">메모 추가</span>
                </div>
                <div class="sg-memo-format-toolbar">
                    <div class="sg-memo-toolbar-top">
                        <button type="button" class="sg-memo-fmt-btn" data-memo-fmt="bold" title="진하게"><b>B</b></button>
                        <button type="button" class="sg-memo-fmt-btn" data-memo-fmt="underline" title="밑줄"><u>U</u></button>
                        <span class="sg-memo-toolbar-divider"></span>
                        <div class="sg-memo-palette-grid">${textColorChipsHtml}</div>
                    </div>
                    <div class="sg-memo-bg-group">
                        <span class="sg-memo-bg-label">배경색</span>
                        ${bgColorChipsHtml}
                    </div>
                </div>
                <div class="sg-memo-modal-row">
                    <label class="sg-memo-modal-label" for="sgMemoTitleInput">제목 (#태그 입력 시 필터 칩 자동 생성)</label>
                    <div id="sgMemoTitleInput" class="sg-memo-title-editor" contenteditable="true" data-placeholder="예: #보스 윌 파티 메모"></div>
                </div>
                <div class="sg-memo-modal-row">
                    <div class="sg-memo-body-header">
                        <label class="sg-memo-modal-label" for="sgMemoTextInput">내용</label>
                        <div class="sg-memo-body-tools">
                            <button type="button" class="sg-memo-tool-pill" id="sgMemoTableToggleBtn" title="표 크기 선택">표 ▾</button>
                            <button type="button" class="sg-memo-tool-pill" id="sgMemoBorderToggleBtn" title="테두리 모양 선택">테두리 ▾</button>
                            <div class="sg-memo-popover sg-table-size-popover" id="sgMemoTablePopover">
                                <div class="sg-table-size-label" id="sgTableSizeLabel">2행 × 3열</div>
                                <div class="sg-table-grid-picker">${gridCellsHtml.join('')}</div>
                                <div class="sg-table-custom-row">
                                    <span>행</span>
                                    <input type="number" class="sg-table-custom-input" id="sgTableCustomRows" min="1" max="12" value="2" />
                                    <span>열</span>
                                    <input type="number" class="sg-table-custom-input" id="sgTableCustomCols" min="1" max="8" value="3" />
                                    <button type="button" class="sg-table-apply-btn" id="sgTableCustomApplyBtn">삽입</button>
                                </div>
                            </div>
                            <div class="sg-memo-popover sg-border-icon-popover" id="sgMemoBorderPopover">
                                <div class="sg-border-icon-grid">${borderIconGridHtml}</div>
                            </div>
                        </div>
                    </div>
                    <div id="sgMemoTextInput" class="sg-memo-rich-editor" contenteditable="true" data-placeholder="메모 내용을 입력하세요... (이미지 붙여넣기 Ctrl+V 가능)"></div>
                </div>
                <div class="sg-memo-modal-row">
                    <span class="sg-memo-modal-label">이미지</span>
                    <div class="sg-memo-img-actions">
                        <button type="button" class="sg-memo-img-btn" id="sgMemoImgFileBtn">사진 선택</button>
                        <button type="button" class="sg-memo-img-clear-btn" id="sgMemoImgClearBtn">이미지 제거</button>
                        <input type="file" id="sgMemoImgFileInput" accept="image/*" style="display:none;" />
                    </div>
                    <div class="sg-memo-img-preview-box" id="sgMemoImgPreviewBox">
                        <img id="sgMemoImgPreviewImg" alt="메모 첨부 이미지 미리보기" />
                    </div>
                </div>
                <div class="sg-memo-modal-footer">
                    <button type="button" class="sg-memo-cancel-btn" id="sgMemoCancelBtn">취소</button>
                    <button type="button" class="sg-memo-submit-btn" id="sgMemoSubmitBtn">저장</button>
                </div>
            </div>
        `;
        document.body.appendChild(backdrop);

        const titleEl = backdrop.querySelector('#sgMemoTitleInput');
        const bodyEl = backdrop.querySelector('#sgMemoTextInput');
        const fileInput = backdrop.querySelector('#sgMemoImgFileInput');
        const fileBtn = backdrop.querySelector('#sgMemoImgFileBtn');
        const clearImgBtn = backdrop.querySelector('#sgMemoImgClearBtn');
        const cancelBtn = backdrop.querySelector('#sgMemoCancelBtn');
        const submitBtn = backdrop.querySelector('#sgMemoSubmitBtn');

        const tableToggleBtn = backdrop.querySelector('#sgMemoTableToggleBtn');
        const borderToggleBtn = backdrop.querySelector('#sgMemoBorderToggleBtn');
        const tablePopover = backdrop.querySelector('#sgMemoTablePopover');
        const borderPopover = backdrop.querySelector('#sgMemoBorderPopover');
        const sizeLabel = backdrop.querySelector('#sgTableSizeLabel');
        const customRowsInput = backdrop.querySelector('#sgTableCustomRows');
        const customColsInput = backdrop.querySelector('#sgTableCustomCols');
        const customApplyBtn = backdrop.querySelector('#sgTableCustomApplyBtn');

        const paintGridPicker = (hoverR, hoverC) => {
            backdrop.querySelectorAll('.sg-table-grid-cell').forEach((cell) => {
                const r = Number(cell.dataset.gridR) || 0;
                const c = Number(cell.dataset.gridC) || 0;
                cell.classList.toggle('is-picked', r <= hoverR && c <= hoverC);
            });
            if (sizeLabel) {
                sizeLabel.textContent = `${hoverR}행 × ${hoverC}열`;
            }
        };

        paintGridPicker(2, 3);

        if (tableToggleBtn && tablePopover) {
            tableToggleBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const nextOpen = !tablePopover.classList.contains('is-open');
                tablePopover.classList.toggle('is-open', nextOpen);
                tableToggleBtn.classList.toggle('is-open', nextOpen);
                if (borderPopover) borderPopover.classList.remove('is-open');
                if (borderToggleBtn) borderToggleBtn.classList.remove('is-open');
            });
        }

        if (borderToggleBtn && borderPopover) {
            borderToggleBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const nextOpen = !borderPopover.classList.contains('is-open');
                borderPopover.classList.toggle('is-open', nextOpen);
                borderToggleBtn.classList.toggle('is-open', nextOpen);
                if (tablePopover) tablePopover.classList.remove('is-open');
                if (tableToggleBtn) tableToggleBtn.classList.remove('is-open');
            });
        }

        backdrop.querySelectorAll('.sg-table-grid-cell').forEach((cell) => {
            const r = Number(cell.dataset.gridR) || 2;
            const c = Number(cell.dataset.gridC) || 3;
            cell.addEventListener('mouseenter', () => {
                paintGridPicker(r, c);
            });
            cell.addEventListener('click', (e) => {
                e.stopPropagation();
                if (customRowsInput) customRowsInput.value = String(r);
                if (customColsInput) customColsInput.value = String(c);
                insertCustomTableIntoBody(backdrop, r, c);
                if (tablePopover) tablePopover.classList.remove('is-open');
                if (tableToggleBtn) tableToggleBtn.classList.remove('is-open');
            });
        });

        if (customApplyBtn) {
            customApplyBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const rVal = Number(customRowsInput ? customRowsInput.value : 2) || 2;
                const cVal = Number(customColsInput ? customColsInput.value : 3) || 3;
                insertCustomTableIntoBody(backdrop, rVal, cVal);
                if (tablePopover) tablePopover.classList.remove('is-open');
                if (tableToggleBtn) tableToggleBtn.classList.remove('is-open');
            });
        }

        backdrop.querySelectorAll('[data-border-preset]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const preset = btn.dataset.borderPreset || 'all';
                applySpreadsheetBorderPreset(backdrop, preset);
                if (borderPopover) borderPopover.classList.remove('is-open');
                if (borderToggleBtn) borderToggleBtn.classList.remove('is-open');
            });
        });

        [titleEl, bodyEl].forEach((ed) => {
            if (!ed) return;
            ed.addEventListener('focus', () => {
                lastFocusedEditableEl = ed;
            });
            ed.addEventListener('click', (e) => {
                lastFocusedEditableEl = ed;
                const td = e.target.closest('td');
                const tbl = e.target.closest('table.sg-memo-table');
                if (tbl) {
                    lastActiveTableEl = tbl;
                }
                if (!td || !e.shiftKey) {
                    clearSelectedTableCells(bodyEl);
                }
            });
        });

        backdrop.querySelectorAll('[data-memo-fmt]').forEach((btn) => {
            btn.addEventListener('mousedown', (e) => e.preventDefault());
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                applyFormatToTarget(backdrop, btn.dataset.memoFmt);
            });
        });

        backdrop.querySelectorAll('[data-memo-color]').forEach((chip) => {
            chip.addEventListener('mousedown', (e) => e.preventDefault());
            chip.addEventListener('click', (e) => {
                e.stopPropagation();
                applyFormatToTarget(backdrop, 'color', chip.dataset.memoColor || '');
            });
        });

        backdrop.querySelectorAll('[data-memo-bg]').forEach((chip) => {
            chip.addEventListener('mousedown', (e) => e.preventDefault());
            chip.addEventListener('click', (e) => {
                e.stopPropagation();
                applyFormatToTarget(backdrop, 'bgColor', chip.dataset.memoBg || 'transparent');
            });
        });

        if (fileBtn && fileInput) {
            fileBtn.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', () => {
                if (fileInput.files && fileInput.files[0]) {
                    readImageFileToDataUrl(fileInput.files[0]);
                }
                fileInput.value = '';
            });
        }

        if (clearImgBtn) {
            clearImgBtn.addEventListener('click', () => setDraftImage(''));
        }

        backdrop.addEventListener('paste', (e) => {
            const items = e.clipboardData && e.clipboardData.items;
            if (!items) return;
            for (let i = 0; i < items.length; i++) {
                const item = items[i];
                if (item && item.type && item.type.startsWith('image/')) {
                    const blob = item.getAsFile();
                    if (blob) {
                        e.preventDefault();
                        readImageFileToDataUrl(blob);
                        break;
                    }
                }
            }
        });

        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                clearSelectedTableCells(bodyEl);
                backdrop.classList.remove('is-open');
                editingNoteId = null;
                lastFocusedEditableEl = null;
                lastActiveTableEl = null;
                selectedTableCells = [];
                setDraftImage('');
            });
        }

        if (submitBtn) {
            submitBtn.addEventListener('click', () => {
                submitMemoModalForm(backdrop);
            });
        }

        backdrop.addEventListener('click', (e) => {
            if (!e.target.closest('.sg-memo-popover') && !e.target.closest('.sg-memo-tool-pill')) {
                if (tablePopover) tablePopover.classList.remove('is-open');
                if (borderPopover) borderPopover.classList.remove('is-open');
                if (tableToggleBtn) tableToggleBtn.classList.remove('is-open');
                if (borderToggleBtn) borderToggleBtn.classList.remove('is-open');
            }
            if (e.target === backdrop) {
                clearSelectedTableCells(bodyEl);
                backdrop.classList.remove('is-open');
                editingNoteId = null;
                lastFocusedEditableEl = null;
                lastActiveTableEl = null;
                selectedTableCells = [];
                setDraftImage('');
            }
        });

        return backdrop;
    }

    function openMemoModal(noteObj = null) {
        const backdrop = ensureMemoModal();
        const modalTitleEl = backdrop.querySelector('#sgMemoModalTitle');
        const titleInputEl = backdrop.querySelector('#sgMemoTitleInput');
        const textInputEl = backdrop.querySelector('#sgMemoTextInput');
        const tablePopover = backdrop.querySelector('#sgMemoTablePopover');
        const borderPopover = backdrop.querySelector('#sgMemoBorderPopover');
        const tableToggleBtn = backdrop.querySelector('#sgMemoTableToggleBtn');
        const borderToggleBtn = backdrop.querySelector('#sgMemoBorderToggleBtn');

        if (tablePopover) tablePopover.classList.remove('is-open');
        if (borderPopover) borderPopover.classList.remove('is-open');
        if (tableToggleBtn) tableToggleBtn.classList.remove('is-open');
        if (borderToggleBtn) borderToggleBtn.classList.remove('is-open');

        lastActiveTableEl = null;
        selectedTableCells = [];

        if (noteObj) {
            editingNoteId = noteObj.id;
            if (modalTitleEl) modalTitleEl.textContent = '메모 수정';
            if (titleInputEl) titleInputEl.innerHTML = htmlToEditorValue(noteObj.title || '', true);
            if (textInputEl) {
                textInputEl.innerHTML = htmlToEditorValue(noteObj.text || '', true);
                attachColumnResizeHandlesToEditor(textInputEl);
            }
            setDraftImage(noteObj.imageUrl || '');
        } else {
            editingNoteId = null;
            if (modalTitleEl) modalTitleEl.textContent = '메모 추가';
            if (titleInputEl) titleInputEl.innerHTML = '';
            if (textInputEl) textInputEl.innerHTML = '';
            setDraftImage('');
        }

        backdrop.classList.add('is-open');
        lastFocusedEditableEl = titleInputEl || textInputEl;
        if (titleInputEl) titleInputEl.focus();
    }

    function bindStickyNoteInteractions(canvasEl) {
        if (!canvasEl) return;
        const state = ensureMemoBoardState();

        canvasEl.querySelectorAll('.sg-sticky-note').forEach((noteEl) => {
            const noteId = noteEl.dataset.noteId;
            const noteObj = state.notes.find((n) => n && n.id === noteId);
            if (!noteObj) return;

            noteEl.addEventListener('mousedown', (e) => {
                if (e.button !== 0) return;
                hideMemoContextMenu();

                normalizeZIndices(state.notes);
                const maxZ = state.notes.reduce((acc, n) => Math.max(acc, Number(n.z) || 0), 0);
                noteObj.z = maxZ + 1;
                noteEl.style.zIndex = String(noteObj.z);

                const startX = e.clientX;
                const startY = e.clientY;
                const origX = Number(noteObj.x) || 0;
                const origY = Number(noteObj.y) || 0;
                let moved = false;

                const onMouseMove = (moveEvt) => {
                    const dx = moveEvt.clientX - startX;
                    const dy = moveEvt.clientY - startY;
                    if (!moved && Math.hypot(dx, dy) < 4) return;
                    moved = true;
                    noteEl.classList.add('is-dragging');

                    const maxX = Math.max(8, canvasEl.clientWidth - noteEl.offsetWidth - 8);
                    const nextX = Math.max(8, Math.min(maxX, origX + dx));
                    const nextY = Math.max(8, origY + dy);

                    noteObj.x = nextX;
                    noteObj.y = nextY;
                    noteEl.style.left = `${nextX}px`;
                    noteEl.style.top = `${nextY}px`;
                    canvasEl.style.height = `${computeCanvasHeight(state.notes)}px`;
                };

                const onMouseUp = () => {
                    noteEl.classList.remove('is-dragging');
                    window.removeEventListener('mousemove', onMouseMove);
                    window.removeEventListener('mouseup', onMouseUp);

                    if (moved) {
                        saveIndependentMemoState();
                        mountSecondRowMemoBoard();
                    }
                };

                window.addEventListener('mousemove', onMouseMove);
                window.addEventListener('mouseup', onMouseUp);
            });

            noteEl.addEventListener('dblclick', (e) => {
                e.stopPropagation();
                hideMemoContextMenu();
                openMemoModal(noteObj);
            });

            noteEl.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                e.stopPropagation();
                openMemoContextMenu(e, noteObj.id);
            });
        });
    }

    function renderSecondRowMemoBoardHtml() {
        const state = ensureMemoBoardState();
        normalizeZIndices(state.notes);
        const allTags = getAllUniqueTagsFromNotes(state.notes);

        const tagChipsHtml = [
            `<button type="button" class="sg-memo-tag-chip ${state.activeTag === 'all' ? 'is-active' : ''}" data-memo-tag="all">전체 <span class="sg-memo-tag-count">${state.notes.length}</span></button>`,
            ...allTags.map((tag) => {
                const count = state.notes.filter((n) => extractTagsFromTitle(n.title || '').includes(tag)).length;
                const activeCls = state.activeTag === tag ? 'is-active' : '';
                return `<button type="button" class="sg-memo-tag-chip ${activeCls}" data-memo-tag="${localEscapeHtml(tag)}">#${localEscapeHtml(tag)} <span class="sg-memo-tag-count">${count}</span></button>`;
            })
        ].join('');

        const filteredNotes = state.activeTag === 'all'
            ? state.notes
            : state.notes.filter((n) => extractTagsFromTitle(n.title || '').includes(state.activeTag));

        const sortedNotes = filteredNotes
            .slice()
            .sort((a, b) => (Number(a.z) || 0) - (Number(b.z) || 0));

        const notesHtml = sortedNotes.map((n, idx) => {
            const theme = getStickyTheme(n.colorIdx);
            const x = Number.isFinite(Number(n.x)) ? Number(n.x) : 12;
            const y = Number.isFinite(Number(n.y)) ? Number(n.y) : 12;
            const z = Number.isFinite(Number(n.z)) ? Number(n.z) : idx + 1;
            const tilt = Number.isFinite(Number(n.tilt)) ? Number(n.tilt) : 0;
            const width = getNoteCardWidth(n);

            const titleViewHtml = htmlToEditorValue(n.title || '', false);
            const bodyViewHtml = htmlToEditorValue(n.text || '', false);

            return `
                <article
                    class="sg-sticky-note"
                    data-note-id="${localEscapeHtml(n.id)}"
                    style="left:${x}px;top:${y}px;z-index:${z};width:${width}px;background-color:${theme.bg};border-color:${theme.border};transform:rotate(${tilt}deg);"
                >
                    <span class="sg-sticky-tape" style="background-color:${theme.tape};"></span>
                    ${titleViewHtml ? `<div class="sg-sticky-title">${titleViewHtml}</div>` : ''}
                    ${n.imageUrl ? `<img class="sg-sticky-image" src="${localEscapeHtml(n.imageUrl)}" alt="메모 이미지" />` : ''}
                    ${bodyViewHtml ? `<div class="sg-sticky-text">${bodyViewHtml}</div>` : ''}
                </article>
            `;
        }).join('');

        const canvasHeight = computeCanvasHeight(state.notes);

        return `
            <div id="${ROW_ID}" class="sg-memo-board-row">
                <section id="${BOARD_ID}" class="sg-memo-board-card">
                    <div class="sg-memo-board-topbar">
                        <div class="sg-memo-board-left-controls">
                            <div class="sg-memo-tag-list">${tagChipsHtml}</div>
                        </div>
                            <button type="button" class="sg-memo-add-btn" id="sgMemoOpenAddBtn">+ 메모 추가</button>
                    </div>
                    <div class="sg-memo-canvas" style="min-height:${canvasHeight}px;height:${canvasHeight}px;">
                        ${notesHtml || '<div class="sg-memo-empty-hint">+ 메모 추가 버튼으로 포스트잇 메모를 만들어보세요.</div>'}
                    </div>
                </section>
            </div>
        `;
    }

    function mountSecondRowMemoBoard() {
        const root = document.getElementById(ROOT_ID);
        if (!root) return;

        injectIndependentMemoStyles();
        ensureMemoContextMenu();
        ensureMemoModal();

        let rowEl = document.getElementById(ROW_ID);
        if (!rowEl) {
            rowEl = document.createElement('div');
            rowEl.id = ROW_ID;
            rowEl.className = 'sg-memo-board-row';
            root.appendChild(rowEl);
        }

        rowEl.outerHTML = renderSecondRowMemoBoardHtml();
        rowEl = document.getElementById(ROW_ID);
        if (!rowEl) return;

        const addBtn = rowEl.querySelector('#sgMemoOpenAddBtn');
        if (addBtn) {
            addBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                hideMemoContextMenu();
                openMemoModal(null);
            });
        }

        rowEl.querySelectorAll('[data-memo-tag]').forEach((chipBtn) => {
            chipBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                hideMemoContextMenu();
                const state = ensureMemoBoardState();
                state.activeTag = chipBtn.dataset.memoTag || 'all';
                saveIndependentMemoState();
                mountSecondRowMemoBoard();
            });
        });

        const canvasEl = rowEl.querySelector('.sg-memo-canvas');
        bindStickyNoteInteractions(canvasEl);
    }

    if (!window.__sgMemoBoardDocClickBound) {
        window.__sgMemoBoardDocClickBound = true;
        document.addEventListener('click', (e) => {
            if (!e.target.closest('#sgStickyMemoContextMenu')) {
                hideMemoContextMenu();
            }
        });
    }

    if (!window.__sgMemoBoardRenderWrapped && typeof NS.renderHomeDashboard === 'function') {
        const origRender = NS.renderHomeDashboard;
        NS.renderHomeDashboard = function () {
            const res = origRender.apply(this, arguments);
            mountSecondRowMemoBoard();
            return res;
        };
        window.__sgMemoBoardRenderWrapped = true;
    }

    if (document.getElementById(ROOT_ID)) {
        mountSecondRowMemoBoard();
    }
})();