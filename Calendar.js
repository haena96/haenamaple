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
        PASTEL_RED: '#d67878',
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