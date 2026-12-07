/* =========================================================
    [캐릭터명 기반 원스톱 스케줄러 & 썬데이 공지 아카이브 모듈] API.js
- 사용자가 ocid를 직접 입력할 필요 없이 characterName으로 ocid 자동 조회
- scheduler/character-state의 boss_contents(registration_flag === "true") 반영
- 주간 보스 + 월간 보스(cycle === "bossMonthly") 추출 및 400 날짜 Fallback 지원
- 이벤트/공지 목록에서 '썬데이' 키워드 항목 조회, 핵심 칩/상세/이미지 URL 추출 및 영구 누적 저장
- account_api.js [동기화 -> 예] 버튼과 자동 연결
   ========================================================= */
(function (global) {
    const NEXON_BASE = 'https://open.api.nexon.com/maplestory/v1';
    const STORAGE_KEY = 'maple_nexon_frame_api_config_v1';
    const SUNDAY_ARCHIVE_KEY = 'maple_sunday_events_archive_v1';
    const VALID_DIFFS = ['EASY', 'NORMAL', 'HARD', 'CHAOS', 'EXTREME'];

    // 액자(0~5)별 기본 캐릭터 설정
    const DEFAULT_CONFIG_SHIN = {
        0: { characterName: '신나공', apiKey: '' },
        1: { characterName: '탐나공', apiKey: '' },
        2: { characterName: '샘나공', apiKey: '' },
        3: { characterName: '재밋공', apiKey: '' },
        4: { characterName: '서든잘하는', apiKey: '' },
        5: { characterName: '', apiKey: '' }
    };
    // 초웅 모드: mode.js 의 CHOUNG_FRAME_CHARACTERS 를 액자 0~5 에 순서대로 연결
    const CHOUNG_FRAME_NAMES = (window.MapleMode && window.MapleMode.choungFrameCharacters) || [];
    const DEFAULT_CONFIG = (window.MapleMode && window.MapleMode.isChoung)
        ? [0, 1, 2, 3, 4, 5].reduce((acc, i) => {
            acc[i] = { characterName: CHOUNG_FRAME_NAMES[i] || '', apiKey: '' };
            return acc;
        }, {})
        : DEFAULT_CONFIG_SHIN;

    function getKstDateOffsetString(dayOffset = 0) {
        const now = new Date();
        const kst = new Date(now.getTime() + 9 * 60 * 60 * 1000 + dayOffset * 86400 * 1000);
        return kst.toISOString().slice(0, 10);
    }

    function getTodayKstDate() {
        return getKstDateOffsetString(0);
    }

    function getYesterdayKstDate() {
        return getKstDateOffsetString(-1);
    }

    function normalizeFrameIndex(frameIdx) {
        const idx = Number(frameIdx);
        return Number.isInteger(idx) && idx >= 0 && idx <= 5 ? idx : 0;
    }

    function loadConfig() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const parsed = raw ? JSON.parse(raw) : {};
            const result = {};
            for (let i = 0; i < 6; i += 1) {
                result[i] = {
                    characterName: String(
                        parsed?.[i]?.characterName ?? DEFAULT_CONFIG[i].characterName ?? ''
                    ).trim(),
                    apiKey: '' // 키는 저장소에서 읽지 않음 (🔑 API키 설정 값만 사용)
                };
            }
            return result;
        } catch (e) {
            return {
                0: { ...DEFAULT_CONFIG[0] },
                1: { ...DEFAULT_CONFIG[1] },
                2: { ...DEFAULT_CONFIG[2] },
                3: { ...DEFAULT_CONFIG[3] },
                4: { ...DEFAULT_CONFIG[4] },
                5: { ...DEFAULT_CONFIG[5] }
            };
        }
    }

    function saveConfig(cfg) {
        try {
            const safe = {};
            Object.keys(cfg || {}).forEach((k) => {
                safe[k] = { characterName: String(cfg[k]?.characterName || '').trim() };
            });
            localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
        } catch (e) {
            console.warn('[MapleNexonAPI] 설정 저장 실패:', e);
        }
    }

    function extractImageUrlsFromTextOrHtml(rawStr) {
        const raw = String(rawStr || '');
        const urls = [];

        const imgTagRegex = /<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi;
        let match;
        while ((match = imgTagRegex.exec(raw)) !== null) {
            const url = String(match[1] || '').trim();
            if (url && !urls.includes(url)) {
                urls.push(url);
            }
        }

        const sectionMatch = raw.match(/\[공지 이미지\]\s*\n([\s\S]*?)(?:\n\n|$)/);
        if (sectionMatch && sectionMatch[1]) {
            sectionMatch[1]
                .split('\n')
                .map((s) => s.trim())
                .filter((s) => /^https?:\/\//i.test(s))
                .forEach((url) => {
                    if (!urls.includes(url)) urls.push(url);
                });
        }

        return urls;
    }

    function loadSundayArchive() {
        try {
            const raw = localStorage.getItem(SUNDAY_ARCHIVE_KEY);
            const parsed = raw ? JSON.parse(raw) : {};
            if (!parsed || typeof parsed !== 'object') return {};

            const normalized = {};
            Object.keys(parsed).forEach((dateKey) => {
                const entry = parsed[dateKey];
                if (typeof entry === 'string') {
                    const imageUrls = extractImageUrlsFromTextOrHtml(entry);
                    normalized[dateKey] = {
                        chips: extractSundayChips(entry),
                        detail: entry,
                        imageUrl: imageUrls[0] || '',
                        imageUrls
                    };
                } else if (entry && typeof entry === 'object') {
                    const detailText = String(entry.detail || entry.text || '').trim();
                    const chips = Array.isArray(entry.chips) && entry.chips.length
                        ? entry.chips.slice(0, 1)
                        : extractSundayChips(detailText);

                    const fromObjUrls = Array.isArray(entry.imageUrls)
                        ? entry.imageUrls.map((u) => String(u || '').trim()).filter(Boolean)
                        : [];
                    const explicitSingleUrl = typeof entry.imageUrl === 'string' ? entry.imageUrl.trim() : '';
                    const extractedUrls = extractImageUrlsFromTextOrHtml(detailText);
                    const mergedUrls = Array.from(
                        new Set([
                            ...(explicitSingleUrl ? [explicitSingleUrl] : []),
                            ...fromObjUrls,
                            ...extractedUrls
                        ])
                    );

                    normalized[dateKey] = {
                        chips,
                        detail: detailText,
                        imageUrl: explicitSingleUrl || mergedUrls[0] || '',
                        imageUrls: mergedUrls
                    };
                }
            });
            return normalized;
        } catch (e) {
            console.warn('[MapleNexonAPI] 썬데이 아카이브 로드 실패:', e);
            return {};
        }
    }

    function saveSundayArchive(archiveObj) {
        try {
            localStorage.setItem(SUNDAY_ARCHIVE_KEY, JSON.stringify(archiveObj || {}));
        } catch (e) {
            console.warn('[MapleNexonAPI] 썬데이 아카이브 저장 실패:', e);
        }
    }

    function extractSundayChips(text) {
        const clean = String(text || '').replace(/\s+/g, ' ');
        const hasOrderHalfPrice =
            /주문서\s*반값/i.test(clean) ||
            (/주문서/i.test(clean) && /반값/i.test(clean));

        const rules = [
            { label: '미라클', patterns: [/미라클\s*타임/i, /미라클/i] },
            { label: '샤타포스', patterns: [/샤이닝\s*스타포스/i, /샤타포스/i] },
            { label: '스타포스', patterns: [/스타포스/i] },
            { label: '어빌리티', patterns: [/어빌리티\s*반값/i, /어빌리티/i] },
            { label: '솔에르다', patterns: [/사냥\s*시\s*솔에르다/i, /접속\s*시\s*솔에르다/i, /솔\s*에르다/i, /솔에르다/i] },
            { label: '주문서반값', patterns: [hasOrderHalfPrice ? /.+/ : /주문서\s*반값/i] },
            { label: '헥사스텟', patterns: [/헥사\s*스탯/i, /헥사스텟/i, /HEX\s*A\s*스탯/i, /HEXA\s*스탯/i] },
            { label: '소울', patterns: [/소울\s*획득\s*5배/i, /소울/i] },
            { label: '몬파', patterns: [/몬스터파크/i, /몬파/i] },
            { label: '경험치', patterns: [/룬\s*경험치/i, /콤보\s*킬/i, /트레저\s*헌터\s*3배/i, /경험치/i] },
            { label: '몬컬', patterns: [/몬컬\s*의문의\s*모몽\s*지급/i, /몬컬\s*등록\s*확률/i, /몬컬/i] }
        ];

        for (const rule of rules) {
            if (rule.patterns.some((re) => re.test(clean))) {
                return [rule.label];
            }
        }

        if (clean.includes('썬데이')) {
            return ['썬데이'];
        }

        return [];
    }

    function reextractArchiveChips() {
        const updated = {};
        Object.keys(sundayArchiveByDate || {}).forEach((dateKey) => {
            const entry = sundayArchiveByDate[dateKey] || {};
            const detail = String(entry.detail || '').trim();
            const imageUrls = Array.isArray(entry.imageUrls) && entry.imageUrls.length
                ? entry.imageUrls
                : extractImageUrlsFromTextOrHtml(detail);
            updated[dateKey] = {
                chips: extractSundayChips(detail),
                detail,
                imageUrl: String(entry.imageUrl || imageUrls[0] || '').trim(),
                imageUrls
            };
        });
        sundayArchiveByDate = updated;
        saveSundayArchive(sundayArchiveByDate);
        syncSundayArchiveGlobals();
        if (global.ShinnagongDashboard && typeof global.ShinnagongDashboard.renderHomeDashboard === 'function') {
            global.ShinnagongDashboard.renderHomeDashboard();
        }
        return sundayArchiveByDate;
    }

    let frameConfig = loadConfig();
    const ocidCacheByName = {};
    let sundayArchiveByDate = loadSundayArchive();

    function syncSundayArchiveGlobals() {
        const flatMap = {};
        Object.keys(sundayArchiveByDate).forEach((dateKey) => {
            flatMap[dateKey] = sundayArchiveByDate[dateKey]?.detail || '';
        });

        global.MapleNexonAPI = global.MapleNexonAPI || {};
        global.MapleNexonAPI.sundayArchiveByDate = sundayArchiveByDate;
        global.MapleNexonAPI.sundayEventsByDate = flatMap;

        if (global.ShinnagongDashboard) {
            global.ShinnagongDashboard.sundayArchiveByDate = sundayArchiveByDate;
            global.ShinnagongDashboard.sundayEventsByDate = flatMap;
        }
    }

    syncSundayArchiveGlobals();

    function normalizeDifficulty(diff) {
        const upper = String(diff || '')
            .trim()
            .toUpperCase();
        return VALID_DIFFS.includes(upper) ? upper : '';
    }

    function detectFrameLabelFromUi(frameIdx, fallbackLabel = '') {
        const idx = normalizeFrameIndex(frameIdx);
        const direct = String(fallbackLabel || '').trim();
        if (direct && direct !== '???') return direct;

        if (typeof global.accountState === 'object' && Array.isArray(global.accountState?.frames)) {
            const stateLabel = String(global.accountState.frames[idx]?.label || '').trim();
            if (stateLabel && stateLabel !== '???') return stateLabel;
        }

        const frameEls = document.querySelectorAll(
            '[data-frame-index], .account-frame-card, .account-char-item'
        );
        for (const el of frameEls) {
            const attrIdx = el.getAttribute('data-frame-index');
            if (attrIdx !== null && Number(attrIdx) === idx) {
                const labelEl = el.querySelector('.account-frame-label, .label, span');
                const txt = String((labelEl || el).textContent || '').trim();
                if (txt && txt !== '???') return txt;
            }
        }

        return '';
    }

    function getAllCandidateApiKeys(explicitApiKey = '') {
        const dashKeys = global.ShinnagongDashboard?.dashboardApiKeys || {};
        const modeKeys = (global.MapleMode && global.MapleMode.getApiKeys) ? global.MapleMode.getApiKeys() : {};
        const rawList = [
            explicitApiKey,
            global.MAPLE_NEXON_API_KEY,
            modeKeys.primaryIdKey,
            modeKeys.secondIdKey,
            dashKeys.primaryIdKey,
            dashKeys.secondIdKey
        ];
        const unique = [];
        rawList.forEach((k) => {
            const clean = String(k || '').trim();
            if (clean && !unique.includes(clean)) unique.push(clean);
        });
        return unique;
    }

    function resolveEffectiveApiKey(frameIdx, explicitApiKey = '') {
        const idx = normalizeFrameIndex(frameIdx);
        const candidates = [
            explicitApiKey,
            frameConfig[idx]?.apiKey,
            ...getAllCandidateApiKeys()
        ];

        for (const key of candidates) {
            const clean = String(key || '').trim();
            if (clean) return clean;
        }
        return '';
    }

    function resolveEffectiveCharacterName(frameIdx, explicitName = '', fallbackLabel = '') {
        const idx = normalizeFrameIndex(frameIdx);
        const direct = String(explicitName || '').trim();
        if (direct && direct !== '???') return direct;

        const savedName = String(frameConfig[idx]?.characterName || '').trim();
        if (savedName && savedName !== '???') return savedName;

        return detectFrameLabelFromUi(idx, fallbackLabel);
    }

    // 1) 캐릭터명으로 ocid 자동 조회 (캐시 지원)
    async function resolveOcidByCharacterName(characterName, apiKey) {
        const cleanName = String(characterName || '').trim();
        const cleanKey = String(apiKey || '').trim();
        if (!cleanName || !cleanKey) {
            throw new Error('캐릭터명과 API 키가 필요합니다.');
        }

        if (ocidCacheByName[cleanName]) {
            return ocidCacheByName[cleanName];
        }

        const url = `${NEXON_BASE}/id?character_name=${encodeURIComponent(cleanName)}`;
        const res = await fetch(url, {
            headers: { 'x-nxopen-api-key': cleanKey }
        });
        if (!res.ok) {
            throw new Error(`OCID 조회 실패 (${res.status})`);
        }

        const data = await res.json();
        if (!data?.ocid) {
            throw new Error('응답에 ocid가 없습니다.');
        }

        ocidCacheByName[cleanName] = data.ocid;
        return data.ocid;
    }

    // 2) ocid로 스케줄러 상태 조회 (400 발생 시 date 생략 / 전일 순으로 재시도)
    async function fetchSchedulerStateByOcid(ocid, apiKey, dateStr = getTodayKstDate()) {
        const cleanKey = String(apiKey || '').trim();
        if (!ocid || !cleanKey) {
            throw new Error('OCID와 API 키가 필요합니다.');
        }

        const headers = { 'x-nxopen-api-key': cleanKey };
        const encodedOcid = encodeURIComponent(ocid);
        const candidates = [];

        if (dateStr) {
            candidates.push(
                `${NEXON_BASE}/scheduler/character-state?ocid=${encodedOcid}&date=${encodeURIComponent(
                    dateStr
                )}`
            );
        }
        candidates.push(`${NEXON_BASE}/scheduler/character-state?ocid=${encodedOcid}`);

        const yesterday = getYesterdayKstDate();
        if (yesterday !== dateStr) {
            candidates.push(
                `${NEXON_BASE}/scheduler/character-state?ocid=${encodedOcid}&date=${encodeURIComponent(
                    yesterday
                )}`
            );
        }

        let lastStatus = 400;
        let lastBody = '';

        for (const url of candidates) {
            const res = await fetch(url, { headers });
            if (res.ok) {
                return res.json();
            }
            lastStatus = res.status;
            lastBody = await res.text().catch(() => '');
            if (res.status !== 400) break;
        }

        throw new Error(`스케줄러 조회 실패 (${lastStatus})${lastBody ? `: ${lastBody}` : ''}`);
    }

    // 3) 응답의 boss_contents에서 등록된 주간/월간 보스 추출
    function parseRegisteredBosses(schedulerResponse) {
        const list = Array.isArray(schedulerResponse?.boss_contents)
            ? schedulerResponse.boss_contents
            : [];

        const registered = list.filter(
            (item) => item && String(item.registration_flag).toLowerCase() === 'true'
        );

        const uniqueMap = new Map();
        registered.forEach((item) => {
            const bossName = String(item.content_name || '').trim();
            if (!bossName) return;
            const isMonthly = item.cycle === 'bossMonthly';
            const difficulty = normalizeDifficulty(item.difficulty);
            const key = `${isMonthly ? 'monthly' : 'weekly'}:${bossName}`;
            if (!uniqueMap.has(key)) {
                uniqueMap.set(key, {
                    bossName,
                    difficulty,
                    checked: true,
                    isMonthly,
                    cycle: item.cycle || ''
                });
            }
        });

        return Array.from(uniqueMap.values());
    }

    function parseRegisteredWeeklyBosses(schedulerResponse) {
        return parseRegisteredBosses(schedulerResponse).filter((item) => !item.isMonthly);
    }

    function htmlToReadableLines(html) {
        return String(html || '')
            .replace(/<style[\s\S]*?<\/style>/gi, ' ')
            .replace(/<script[\s\S]*?<\/script>/gi, ' ')
            .replace(/<(br|\/p|\/div|\/li|\/tr|\/h[1-6])[^>]*>/gi, '\n')
            .replace(/<[^>]*>/g, ' ')
            .replace(/&nbsp;/gi, ' ')
            .replace(/&amp;/gi, '&')
            .replace(/&lt;/gi, '<')
            .replace(/&gt;/gi, '>')
            .replace(/&quot;/gi, '"')
            .split('\n')
            .map((line) => line.replace(/\s+/g, ' ').trim())
            .filter(Boolean)
            .join('\n');
    }

    // 4) 이벤트/공지 목록에서 '썬데이' 키워드가 포함된 항목 조회 및 아카이브 누적
    async function fetchSundayCalendarEvents(apiKey) {
        const candidateKeys = getAllCandidateApiKeys(apiKey);
        if (!candidateKeys.length) {
            syncSundayArchiveGlobals();
            return sundayArchiveByDate;
        }

        let listData = null;
        let workingKey = '';

        for (const key of candidateKeys) {
            const headers = { 'x-nxopen-api-key': key };
            try {
                const listRes = await fetch(`${NEXON_BASE}/notice-event`, { headers });
                if (listRes.ok) {
                    listData = await listRes.json();
                    workingKey = key;
                    break;
                }
            } catch (err) {
                console.warn('[MapleNexonAPI] 이벤트 목록 호출 중 오류:', err);
            }
        }

        if (!listData || !workingKey) {
            syncSundayArchiveGlobals();
            return sundayArchiveByDate;
        }

        const headers = { 'x-nxopen-api-key': workingKey };
        const items = Array.isArray(listData?.event_notice)
            ? listData.event_notice
            : Array.isArray(listData?.notice)
              ? listData.notice
              : [];

        const sundayNotices = items.filter((item) => {
            const title = String(item?.title || '');
            return title.includes('썬데이');
        });

        // 기존 기록을 유지하면서 새로 조회된 항목만 병합
        const mergedArchive = { ...sundayArchiveByDate };

        for (const notice of sundayNotices) {
            const noticeId = notice?.notice_id;
            const title = String(notice?.title || '').trim();
            let detailLines = '';
            let imageUrls = [];

            if (noticeId !== undefined && noticeId !== null) {
                try {
                    const detailRes = await fetch(
                        `${NEXON_BASE}/notice-event/detail?notice_id=${encodeURIComponent(noticeId)}`,
                        { headers }
                    );
                    if (detailRes.ok) {
                        const detailJson = await detailRes.json();
                        const rawContents = detailJson?.contents || '';
                        detailLines = htmlToReadableLines(rawContents);
                        imageUrls = extractImageUrlsFromTextOrHtml(rawContents);
                    }
                } catch (err) {
                    console.warn('[MapleNexonAPI] 썬데이 상세 조회 실패:', err);
                }
            }

            const imgText = imageUrls.length ? `[공지 이미지]\n${imageUrls.join('\n')}` : '';
            const combinedText = [title, detailLines, imgText].filter(Boolean).join('\n\n');
            const dateMatches = combinedText.match(/\b(20\d{2})[-./](\d{1,2})[-./](\d{1,2})\b/g) || [];
            const normalizedDates = dateMatches.map((d) => {
                const parts = d.split(/[-./]/);
                return `${parts[0]}-${String(parts[1]).padStart(2, '0')}-${String(parts[2]).padStart(2, '0')}`;
            });

            const targetSundays = [];
            if (normalizedDates.length >= 2) {
                const start = new Date(`${normalizedDates[0]}T00:00:00+09:00`);
                const end = new Date(`${normalizedDates[1]}T00:00:00+09:00`);
                if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && start <= end) {
                    for (let cur = new Date(start); cur <= end; cur.setDate(cur.getDate() + 1)) {
                        if (cur.getDay() === 0) {
                            const y = cur.getFullYear();
                            const m = String(cur.getMonth() + 1).padStart(2, '0');
                            const day = String(cur.getDate()).padStart(2, '0');
                            targetSundays.push(`${y}-${m}-${day}`);
                        }
                    }
                }
            } else if (normalizedDates.length === 1) {
                const single = new Date(`${normalizedDates[0]}T00:00:00+09:00`);
                if (!Number.isNaN(single.getTime()) && single.getDay() === 0) {
                    targetSundays.push(normalizedDates[0]);
                }
            }

            if (!targetSundays.length && notice?.date) {
                const base = new Date(String(notice.date).slice(0, 10) + 'T00:00:00+09:00');
                if (!Number.isNaN(base.getTime())) {
                    const diffToSunday = (7 - base.getDay()) % 7;
                    base.setDate(base.getDate() + diffToSunday);
                    const y = base.getFullYear();
                    const m = String(base.getMonth() + 1).padStart(2, '0');
                    const day = String(base.getDate()).padStart(2, '0');
                    targetSundays.push(`${y}-${m}-${day}`);
                }
            }

            const chips = extractSundayChips(`${title}\n${detailLines}`);
            const primaryImageUrl = imageUrls[0] || '';

            targetSundays.forEach((sunKey) => {
                const prev = mergedArchive[sunKey];
                if (!prev) {
                    mergedArchive[sunKey] = {
                        chips,
                        detail: combinedText,
                        imageUrl: primaryImageUrl,
                        imageUrls
                    };
                } else {
                    const nextDetail = prev.detail && prev.detail.includes(title)
                        ? prev.detail
                        : prev.detail
                          ? `${prev.detail}\n\n${combinedText}`
                          : combinedText;
                    const nextChips = chips.length ? chips : (prev.chips || []);
                    const nextImageUrl = primaryImageUrl || prev.imageUrl || '';
                    const nextImageUrls = Array.from(new Set([...(prev.imageUrls || []), ...imageUrls]));
                    mergedArchive[sunKey] = {
                        chips: nextChips.slice(0, 1),
                        detail: nextDetail,
                        imageUrl: nextImageUrl,
                        imageUrls: nextImageUrls
                    };
                }
            });
        }

        sundayArchiveByDate = mergedArchive;
        saveSundayArchive(sundayArchiveByDate);
        syncSundayArchiveGlobals();

        if (global.ShinnagongDashboard && typeof global.ShinnagongDashboard.renderHomeDashboard === 'function') {
            global.ShinnagongDashboard.renderHomeDashboard();
        }

        return sundayArchiveByDate;
    }

    // 5) 캐릭터 이름 + API 키만 주면 ocid 조회 -> 스케줄러 조회 -> 액자 반영까지 한 번에 실행
    async function applyByCharacterName({
        frameIdx = 0,
        characterName,
        apiKey,
        dateStr = getTodayKstDate(),
        clearFirst = true
    }) {
        const idx = normalizeFrameIndex(frameIdx);
        const resolvedName = resolveEffectiveCharacterName(idx, characterName);
        const resolvedKey = resolveEffectiveApiKey(idx, apiKey);

        if (!resolvedName || !resolvedKey) {
            throw new Error(
                !resolvedName
                    ? `액자 ${idx + 1}번에 동기화할 캐릭터명이 없습니다.`
                    : '넥슨 Open API 키가 설정되지 않았습니다.'
            );
        }

        frameConfig[idx] = {
            characterName: resolvedName,
            apiKey: resolvedKey
        };
        saveConfig(frameConfig);

        const ocid = await resolveOcidByCharacterName(resolvedName, resolvedKey);
        const state = await fetchSchedulerStateByOcid(ocid, resolvedKey, dateStr);
        const bossList = parseRegisteredBosses(state);

        if (typeof global.syncNexonBossesForFrame === 'function') {
            global.syncNexonBossesForFrame(idx, bossList, { clearFirst });
        }

        return { ocid, state, bossList, characterName: resolvedName, frameIndex: idx };
    }

    // 액자별 캐릭터/키 설정 및 자동 동기화 연결
    function setFrameCharacter(frameIdx, { characterName, apiKey } = {}) {
        const idx = normalizeFrameIndex(frameIdx);
        frameConfig[idx] = {
            characterName:
                typeof characterName === 'string'
                    ? characterName.trim()
                    : frameConfig[idx].characterName,
            apiKey: typeof apiKey === 'string' ? apiKey.trim() : frameConfig[idx].apiKey
        };
        saveConfig(frameConfig);
    }

    function setSharedApiKey(apiKey) {
        const cleanKey = String(apiKey || '').trim();
        global.MAPLE_NEXON_API_KEY = cleanKey;
        for (let i = 0; i < 6; i += 1) {
            frameConfig[i] = {
                ...frameConfig[i],
                apiKey: cleanKey
            };
        }
        saveConfig(frameConfig);
    }

    function configureAllFrames({ apiKey, frameCharacters = {} } = {}) {
        const cleanKey = String(apiKey || '').trim();
        if (cleanKey) {
            setSharedApiKey(cleanKey);
        }

        Object.keys(frameCharacters).forEach((rawIdx) => {
            const idx = normalizeFrameIndex(rawIdx);
            const charName = String(frameCharacters[rawIdx] || '').trim();
            frameConfig[idx] = {
                characterName: charName,
                apiKey: cleanKey || frameConfig[idx]?.apiKey || ''
            };
        });

        saveConfig(frameConfig);
        return getAllFrameCredentials();
    }

    function getAllFrameCredentials() {
        const copy = {};
        for (let i = 0; i < 6; i += 1) {
            copy[i] = { ...frameConfig[i] };
        }
        return copy;
    }

    async function syncFrame(frameIdx = 0, options = {}) {
        const idx = normalizeFrameIndex(frameIdx);
        const cfg = frameConfig[idx] || {};
        const characterName = resolveEffectiveCharacterName(
            idx,
            cfg.characterName,
            options.frameLabel
        );
        const apiKey = resolveEffectiveApiKey(idx, cfg.apiKey);

        if (!characterName || !apiKey) {
            console.warn('[MapleNexonAPI] 동기화 조건 미충족:', {
                frameIndex: idx,
                hasCharacterName: Boolean(characterName),
                hasApiKey: Boolean(apiKey)
            });
            return null;
        }

        return applyByCharacterName({
            frameIdx: idx,
            characterName,
            apiKey,
            dateStr: options.dateStr || getTodayKstDate(),
            clearFirst: options.clearFirst !== false
        });
    }

    // account_api.js [동기화 -> 예] 클릭 시 호출되는 훅
    global.onAccountApiSyncConfirm = async function onAccountApiSyncConfirm(payload = {}) {
        const idx = normalizeFrameIndex(payload.frameIndex);
        const frameLabel = String(payload.frameLabel || '').trim();

        if (frameLabel && frameLabel !== '???' && !frameConfig[idx]?.characterName) {
            setFrameCharacter(idx, { characterName: frameLabel });
        }

        try {
            const result = await syncFrame(idx, {
                frameLabel,
                clearFirst: true
            });
            if (!result) {
                alert(
                    '동기화에 필요한 캐릭터명 또는 넥슨 Open API 키가 없습니다.\n' +
                        '왼쪽 사이드바 하단 "🔑 API키 설정"에서 키를 입력해 주세요.'
                );
            }
            return result;
        } catch (err) {
            console.error('[MapleNexonAPI] 동기화 오류:', err);
            alert(`동기화 중 오류가 발생했습니다.\n${err.message || err}`);
            return null;
        }
    };

    // 브라우저 콘솔(F12) 또는 로컬 설정으로 키를 주입할 수 있도록 유지
    configureAllFrames({
        apiKey: global.MAPLE_NEXON_API_KEY || '',
        frameCharacters: (window.MapleMode && window.MapleMode.isChoung) ? CHOUNG_FRAME_NAMES.slice(0, 6).reduce((acc, n, i) => {
            if (n) acc[i] = n;
            return acc;
        }, {}) : {
            0: '신나공',
            1: '탐나공',
            2: '샘나공',
            3: '재밋공',
            4: '서든잘하는'
        }
    });

    // API.js 하단: 초웅 모드에서도 썬데이 공지 동기화 실행
if (global.MapleMode && global.MapleMode.isChoung) {
    fetchSundayCalendarEvents().catch(function (err) {
        console.warn('[MapleNexonAPI] 초웅 모드 썬데이 동기화 실패:', err);
    });
}

    global.MapleNexonAPI = Object.assign(global.MapleNexonAPI || {}, {
        fetchOcid: resolveOcidByCharacterName,
        fetchSchedulerState: fetchSchedulerStateByOcid,
        parseSchedulerBosses: parseRegisteredBosses,
        parseRegisteredWeeklyBosses,
        fetchSundayCalendarEvents,
        extractSundayChips,
        reextractArchiveChips,
        get sundayArchiveByDate() {
            return sundayArchiveByDate;
        },
        set sundayArchiveByDate(val) {
            sundayArchiveByDate = val && typeof val === 'object' ? val : {};
            saveSundayArchive(sundayArchiveByDate);
            syncSundayArchiveGlobals();
        },
        syncFrameFromScheduler: applyByCharacterName,
        applyByCharacterName,
        setFrameCredentials: setFrameCharacter,
        setSharedApiKey,
        configureAllFrames,
        getAllFrameCredentials,
        getFrameCredentials: (frameIdx = 0) => ({
            ...(frameConfig[normalizeFrameIndex(frameIdx)] || {})
        }),
        syncSavedFrame: syncFrame,
        syncForActiveFrame(frameIdx) {
            const idx = normalizeFrameIndex(frameIdx);
            const cfg = frameConfig[idx] || {};
            const characterName = resolveEffectiveCharacterName(idx, cfg.characterName);
            const apiKey = resolveEffectiveApiKey(idx, cfg.apiKey);

            if (characterName && apiKey) {
                syncFrame(idx, { clearFirst: true }).catch((err) => {
                    console.warn('[MapleNexonAPI] 자동 동기화 실패:', err);
                });
                return true;
            }
            return false;
        }
    });
})(window);