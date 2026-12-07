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
        DELETE_COLOR: '#c23b5a',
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
        { bg: '#e6f1f7', border: '#c3dce9', tape: 'rgba(140, 184, 208, 0.52)' }, // 하늘소라
        { bg: '#e6f9f6', border: '#b2e3dc', tape: 'rgba(122, 204, 192, 0.58)' }, // 민트스카이
        { bg: '#eef0ff', border: '#c5cbf5', tape: 'rgba(148, 158, 227, 0.58)' }, // 페리윙클
        { bg: '#f5efff', border: '#d6c8f5', tape: 'rgba(176, 156, 224, 0.58)' }, // 연보라스카이
        { bg: '#fff8e3', border: '#ebd89b', tape: 'rgba(227, 198, 109, 0.58)' }  // 연버터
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
                        <button type="button" class="sg-memo-fmt-btn" id="sgMemoBoldBtn" title="진한글씨"><b>B</b></button>
                        <button type="button" class="sg-memo-fmt-btn" id="sgMemoUnderlineBtn" title="밑줄추가"><u>U</u></button>
                        <span class="sg-memo-toolbar-divider"></span>
                        <div class="sg-memo-bg-group">
                            <span class="sg-memo-bg-label">배경색</span>
                            ${bgColorChipsHtml}
                        </div>
                    </div>
                    <div class="sg-memo-palette-grid">
                        ${textColorChipsHtml}
                    </div>
                </div>
                <div class="sg-memo-modal-row">
                    <label class="sg-memo-modal-label">제목</label>
                    <div class="sg-memo-title-editor" id="sgMemoTitleInput" contenteditable="true"></div>
                </div>
                <div class="sg-memo-modal-row">
                    <div class="sg-memo-body-header">
                        <label class="sg-memo-modal-label">메모 내용</label>
                        <div class="sg-memo-body-tools">
                            <button type="button" class="sg-memo-tool-pill" id="sgMemoTablePickerBtn">+ 표</button>
                            <button type="button" class="sg-memo-tool-pill" id="sgMemoBorderMenuBtn">테두리</button>
                            <div class="sg-memo-popover sg-table-size-popover" id="sgMemoTablePopover">
                                <div class="sg-table-size-label" id="sgTableSizeLabel">2행 × 3열 표 추가</div>
                                <div class="sg-table-grid-picker" id="sgTableGridPicker">${gridCellsHtml.join('')}</div>
                                <div class="sg-table-custom-row">
                                    <input type="number" min="1" max="12" value="2" class="sg-table-custom-input" id="sgTableRowsInput" />
                                    <span>×</span>
                                    <input type="number" min="1" max="8" value="3" class="sg-table-custom-input" id="sgTableColsInput" />
                                    <button type="button" class="sg-table-apply-btn" id="sgTableApplyBtn">넣기</button>
                                </div>
                            </div>
                            <div class="sg-memo-popover sg-border-icon-popover" id="sgMemoBorderPopover">
                                <div class="sg-border-icon-grid">${borderIconGridHtml}</div>
                            </div>
                        </div>
                    </div>
                    <div class="sg-memo-rich-editor" id="sgMemoTextInput" contenteditable="true"></div>
                </div>
                <div class="sg-memo-modal-row">
                    <label class="sg-memo-modal-label">이미지 첨부 (선택, Ctrl+V 붙여넣기 가능)</label>
                    <div class="sg-memo-img-actions">
                        <button type="button" class="sg-memo-img-btn" id="sgMemoPickImgBtn">이미지 선택</button>
                        <button type="button" class="sg-memo-img-clear-btn" id="sgMemoClearImgBtn">이미지 제거</button>
                        <input type="file" id="sgMemoFileInput" accept="image/*" style="display: none;" />
                    </div>
                    <div class="sg-memo-img-preview-box" id="sgMemoImgPreviewBox">
                        <img id="sgMemoImgPreviewImg" alt="첨부 이미지 미리보기" />
                    </div>
                </div>
                <div class="sg-memo-modal-footer">
                    <button type="button" class="sg-memo-cancel-btn" id="sgMemoCancelBtn">취소</button>
                    <button type="button" class="sg-memo-submit-btn" id="sgMemoSubmitBtn">붙이기</button>
                </div>
            </div>
        `;
        document.body.appendChild(backdrop);

        const titleInputEl = backdrop.querySelector('#sgMemoTitleInput');
        const editorEl = backdrop.querySelector('#sgMemoTextInput');
        const boldBtn = backdrop.querySelector('#sgMemoBoldBtn');
        const underlineBtn = backdrop.querySelector('#sgMemoUnderlineBtn');
        const tablePickerBtn = backdrop.querySelector('#sgMemoTablePickerBtn');
        const borderMenuBtn = backdrop.querySelector('#sgMemoBorderMenuBtn');
        const tablePopover = backdrop.querySelector('#sgMemoTablePopover');
        const borderPopover = backdrop.querySelector('#sgMemoBorderPopover');
        const sizeLabelEl = backdrop.querySelector('#sgTableSizeLabel');
        const rowsInputEl = backdrop.querySelector('#sgTableRowsInput');
        const colsInputEl = backdrop.querySelector('#sgTableColsInput');
        const applyTableBtn = backdrop.querySelector('#sgTableApplyBtn');

        const highlightGrid = (rHover, cHover) => {
            if (sizeLabelEl) sizeLabelEl.textContent = `${rHover}행 × ${cHover}열 표 추가`;
            if (rowsInputEl) rowsInputEl.value = String(rHover);
            if (colsInputEl) colsInputEl.value = String(cHover);
            backdrop.querySelectorAll('.sg-table-grid-cell').forEach((cellBtn) => {
                const r = Number(cellBtn.dataset.gridR);
                const c = Number(cellBtn.dataset.gridC);
                cellBtn.classList.toggle('is-picked', r <= rHover && c <= cHover);
            });
        };
        highlightGrid(2, 3);

        backdrop.querySelectorAll('.sg-table-grid-cell').forEach((cellBtn) => {
            cellBtn.addEventListener('mouseenter', () => {
                highlightGrid(Number(cellBtn.dataset.gridR), Number(cellBtn.dataset.gridC));
            });
            cellBtn.addEventListener('click', () => {
                const r = Number(cellBtn.dataset.gridR) || 2;
                const c = Number(cellBtn.dataset.gridC) || 3;
                tablePopover.classList.remove('is-open');
                tablePickerBtn.classList.remove('is-open');
                insertCustomTableIntoBody(backdrop, r, c);
            });
        });

        if (applyTableBtn) {
            applyTableBtn.addEventListener('click', () => {
                const r = Number(rowsInputEl && rowsInputEl.value) || 2;
                const c = Number(colsInputEl && colsInputEl.value) || 3;
                tablePopover.classList.remove('is-open');
                tablePickerBtn.classList.remove('is-open');
                insertCustomTableIntoBody(backdrop, r, c);
            });
        }

        if (tablePickerBtn) {
            tablePickerBtn.addEventListener('mousedown', (e) => e.preventDefault());
            tablePickerBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                borderPopover.classList.remove('is-open');
                borderMenuBtn.classList.remove('is-open');
                const nextOpen = !tablePopover.classList.contains('is-open');
                tablePopover.classList.toggle('is-open', nextOpen);
                tablePickerBtn.classList.toggle('is-open', nextOpen);
            });
        }

        if (borderMenuBtn) {
            borderMenuBtn.addEventListener('mousedown', (e) => e.preventDefault());
            borderMenuBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                tablePopover.classList.remove('is-open');
                tablePickerBtn.classList.remove('is-open');
                const nextOpen = !borderPopover.classList.contains('is-open');
                borderPopover.classList.toggle('is-open', nextOpen);
                borderMenuBtn.classList.toggle('is-open', nextOpen);
            });
        }

        backdrop.querySelectorAll('[data-border-preset]').forEach((btn) => {
            btn.addEventListener('mousedown', (e) => e.preventDefault());
            btn.addEventListener('click', () => {
                const preset = btn.dataset.borderPreset || 'all';
                borderPopover.classList.remove('is-open');
                borderMenuBtn.classList.remove('is-open');
                applySpreadsheetBorderPreset(backdrop, preset);
            });
        });

        backdrop.addEventListener('click', (e) => {
            if (!e.target.closest('.sg-memo-body-tools')) {
                tablePopover.classList.remove('is-open');
                borderPopover.classList.remove('is-open');
                tablePickerBtn.classList.remove('is-open');
                borderMenuBtn.classList.remove('is-open');
            }
            if (!e.target.closest('table.sg-memo-table') && !e.target.closest('.sg-memo-body-tools')) {
                clearSelectedTableCells(editorEl);
            }
        });

        if (titleInputEl) {
            titleInputEl.addEventListener('focus', () => {
                lastFocusedEditableEl = titleInputEl;
            });
            titleInputEl.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && !e.isComposing) {
                    e.preventDefault();
                    submitMemoModalForm(backdrop);
                }
            });
        }
        if (editorEl) {
            editorEl.addEventListener('focus', () => {
                lastFocusedEditableEl = editorEl;
            });
            editorEl.addEventListener('click', (e) => {
                lastFocusedEditableEl = editorEl;
                const tbl = e.target.closest('table.sg-memo-table');
                if (tbl) lastActiveTableEl = tbl;
            });
        }

        if (boldBtn) {
            boldBtn.addEventListener('mousedown', (e) => e.preventDefault());
            boldBtn.addEventListener('click', () => applyFormatToTarget(backdrop, 'bold'));
        }
        if (underlineBtn) {
            underlineBtn.addEventListener('mousedown', (e) => e.preventDefault());
            underlineBtn.addEventListener('click', () => applyFormatToTarget(backdrop, 'underline'));
        }

        backdrop.querySelectorAll('[data-memo-color]').forEach((chip) => {
            chip.addEventListener('mousedown', (e) => e.preventDefault());
            chip.addEventListener('click', () => {
                applyFormatToTarget(backdrop, 'color', chip.dataset.memoColor);
            });
        });
        backdrop.querySelectorAll('[data-memo-bg]').forEach((chip) => {
            chip.addEventListener('mousedown', (e) => e.preventDefault());
            chip.addEventListener('click', () => {
                applyFormatToTarget(backdrop, 'bgColor', chip.dataset.memoBg);
            });
        });

        const closeModal = () => {
            backdrop.classList.remove('is-open');
            tablePopover.classList.remove('is-open');
            borderPopover.classList.remove('is-open');
            tablePickerBtn.classList.remove('is-open');
            borderMenuBtn.classList.remove('is-open');
            clearSelectedTableCells(editorEl);
            editingNoteId = null;
            lastFocusedEditableEl = null;
            lastActiveTableEl = null;
            setDraftImage('');
        };

        backdrop.addEventListener('click', (e) => {
            if (e.target === backdrop) closeModal();
        });
        backdrop.querySelector('#sgMemoCancelBtn').addEventListener('click', closeModal);

        if (!window.__sgMemoModalEscBound) {
            window.__sgMemoModalEscBound = true;
            document.addEventListener('keydown', (e) => {
                if (e.key !== 'Escape') return;
                const activeBackdrop = document.getElementById('sgStickyMemoModalBackdrop');
                if (!activeBackdrop || !activeBackdrop.classList.contains('is-open')) return;

                const openPopovers = activeBackdrop.querySelectorAll('.sg-memo-popover.is-open');
                if (openPopovers.length > 0) {
                    openPopovers.forEach((p) => p.classList.remove('is-open'));
                    activeBackdrop.querySelectorAll('.sg-memo-tool-pill.is-open').forEach((b) => b.classList.remove('is-open'));
                    return;
                }

                e.preventDefault();
                closeModal();
            });
        }

        const fileInput = backdrop.querySelector('#sgMemoFileInput');
        backdrop.querySelector('#sgMemoPickImgBtn').addEventListener('click', () => fileInput.click());
        backdrop.querySelector('#sgMemoClearImgBtn').addEventListener('click', () => setDraftImage(''));

        fileInput.addEventListener('change', () => {
            const file = fileInput.files && fileInput.files[0];
            if (file) readImageFileToDataUrl(file);
            fileInput.value = '';
        });

        backdrop.addEventListener('paste', (e) => {
            const items = e.clipboardData && e.clipboardData.items;
            if (!items) return;
            for (let i = 0; i < items.length; i++) {
                if (items[i].type && items[i].type.startsWith('image/')) {
                    const file = items[i].getAsFile();
                    if (file) {
                        readImageFileToDataUrl(file);
                        break;
                    }
                }
            }
        });

        backdrop.querySelector('#sgMemoSubmitBtn').addEventListener('click', () => {
            submitMemoModalForm(backdrop);
        });

        return backdrop;
    }

    function openMemoModal(existingNote = null) {
        const state = ensureMemoBoardState();
        const backdrop = ensureMemoModal();
        const modalTitleEl = backdrop.querySelector('#sgMemoModalTitle');
        const submitBtnEl = backdrop.querySelector('#sgMemoSubmitBtn');
        const titleEl = backdrop.querySelector('#sgMemoTitleInput');
        const textEl = backdrop.querySelector('#sgMemoTextInput');

        lastActiveTableEl = null;
        selectedTableCells = [];

        if (existingNote) {
            editingNoteId = existingNote.id;
            if (modalTitleEl) modalTitleEl.textContent = '메모 수정';
            if (submitBtnEl) submitBtnEl.textContent = '수정 완료';
            if (titleEl) titleEl.innerHTML = htmlToEditorValue(existingNote.title || '', true);
            if (textEl) textEl.innerHTML = htmlToEditorValue(existingNote.text || '', true);
            setDraftImage(existingNote.imageUrl || '');
        } else {
            editingNoteId = null;
            if (modalTitleEl) modalTitleEl.textContent = '메모 추가';
            if (submitBtnEl) submitBtnEl.textContent = '붙이기';
            if (titleEl) {
                titleEl.innerHTML = state.activeTag && state.activeTag !== 'all' ? `#${localEscapeHtml(state.activeTag)} ` : '';
            }
            if (textEl) textEl.innerHTML = '';
            setDraftImage('');
        }

        if (textEl) {
            attachColumnResizeHandlesToEditor(textEl);
            const firstTbl = textEl.querySelector('table.sg-memo-table');
            if (firstTbl) {
                lastActiveTableEl = firstTbl;
            }
        }

        lastFocusedEditableEl = titleEl || textEl;
        backdrop.classList.add('is-open');
        if (titleEl) {
            titleEl.focus();
        }
    }

    function renderSecondRowHtml() {
        const state = ensureMemoBoardState();
        normalizeZIndices(state.notes);
        const activeTag = state.activeTag || 'all';
        const tags = getAllUniqueTagsFromNotes(state.notes);

        const tagChipsHtml = [
            `<button type="button" class="sg-memo-tag-chip ${activeTag === 'all' ? 'is-active' : ''}" data-memo-tag="all">
                <span>전체</span>
                <span class="sg-memo-tag-count">${state.notes.length}</span>
            </button>`,
            ...tags.map((tagName) => {
                const count = state.notes.filter((n) => {
                    if (!n) return false;
                    return extractTagsFromTitle(n.title || '').includes(tagName);
                }).length;
                const activeCls = activeTag === tagName ? 'is-active' : '';
                return `
                    <button type="button" class="sg-memo-tag-chip ${activeCls}" data-memo-tag="${localEscapeHtml(tagName)}">
                        <span>#${localEscapeHtml(tagName)}</span>
                        <span class="sg-memo-tag-count">${count}</span>
                    </button>
                `;
            })
        ].join('');

        const visibleNotes =
            activeTag === 'all'
                ? state.notes
                : state.notes.filter((n) => {
                    if (!n) return false;
                    return extractTagsFromTitle(n.title || '').includes(activeTag);
                });

        const canvasHeight = computeCanvasHeight(visibleNotes);

        const notesHtml = visibleNotes
            .map((note, orderIdx) => {
                const theme = getStickyTheme(note.colorIdx);
                const cardW = getNoteCardWidth(note);
                const x = Number.isFinite(Number(note.x)) ? Number(note.x) : 12;
                const y = Number.isFinite(Number(note.y)) ? Number(note.y) : 12;
                const z = Number.isFinite(Number(note.z)) ? Number(note.z) : orderIdx + 1;
                const tilt = Number.isFinite(Number(note.tilt)) ? Number(note.tilt) : 0;
                const safeTitleHtml = htmlToEditorValue(note.title || '', false);
                const safeBodyHtml = htmlToEditorValue(note.text || '', false);

                return `
                    <div class="sg-sticky-note" data-sticky-id="${localEscapeHtml(note.id)}" style="left:${x}px; top:${y}px; width:${cardW}px; transform: rotate(${tilt}deg); z-index:${z}; background-color:${theme.bg}; border-color:${theme.border};">
                        <span class="sg-sticky-tape" style="background-color:${theme.tape};"></span>
                        ${
                            safeTitleHtml
                                ? `<div class="sg-sticky-title">${safeTitleHtml}</div>`
                                : ''
                        }
                        ${
                            note.imageUrl
                                ? `<img class="sg-sticky-image" src="${localEscapeHtml(note.imageUrl)}" alt="첨부 메모 이미지" />`
                                : ''
                        }
                        ${
                            safeBodyHtml
                                ? `<div class="sg-sticky-text">${safeBodyHtml}</div>`
                                : ''
                        }
                    </div>
                `;
            })
            .join('');

        return `
            <div id="${ROW_ID}" class="sg-memo-board-row">
                <section id="${BOARD_ID}" class="sg-memo-board-card">
                    <div class="sg-memo-board-topbar">
                        <div class="sg-memo-board-left-controls">
                            <div class="sg-memo-tag-list">${tagChipsHtml}</div>
                        </div>
                            <button type="button" class="sg-memo-add-btn" data-memo-add="true">+ 메모추가</button>
                    </div>
                    <div class="sg-memo-canvas" style="height:${canvasHeight}px;">
                        ${
                            visibleNotes.length === 0
                                ? '<div class="sg-memo-empty-hint">메모추가 버튼으로 포스트잇 메모를 붙여보세요</div>'
                                : notesHtml
                        }
                    </div>
                </section>
            </div>
        `;
    }

    function expandCanvasIfNeeded(canvasEl, notes) {
        if (!canvasEl) return;
        const nextH = computeCanvasHeight(notes);
        canvasEl.style.height = `${nextH}px`;
    }

    function bindSecondRowEvents(boardEl) {
        if (!boardEl) return;
        const state = ensureMemoBoardState();

        const addBtn = boardEl.querySelector('[data-memo-add="true"]');
        if (addBtn) {
            addBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                hideMemoContextMenu();
                openMemoModal(null);
            });
        }

        boardEl.querySelectorAll('[data-memo-tag]').forEach((chipBtn) => {
            chipBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                hideMemoContextMenu();
                state.activeTag = chipBtn.dataset.memoTag || 'all';
                saveIndependentMemoState();
                mountSecondRowMemoBoard();
            });
        });

        const canvasEl = boardEl.querySelector('.sg-memo-canvas');
        boardEl.querySelectorAll('.sg-sticky-note').forEach((noteEl) => {
            const noteId = noteEl.dataset.stickyId;

            noteEl.addEventListener('dblclick', (e) => {
                e.preventDefault();
                e.stopPropagation();
                hideMemoContextMenu();
                const noteObj = state.notes.find((n) => n && n.id === noteId);
                if (noteObj) {
                    openMemoModal(noteObj);
                }
            });

            noteEl.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                e.stopPropagation();
                openMemoContextMenu(e, noteId);
            });

            noteEl.addEventListener('mousedown', (e) => {
                if (e.button !== 0 || !canvasEl) return;
                hideMemoContextMenu();

                const noteObj = state.notes.find((n) => n && n.id === noteId);
                if (!noteObj) return;

                noteEl.classList.add('is-dragging');
                const startX = e.clientX;
                const startY = e.clientY;
                const origX = Number(noteObj.x) || 0;
                const origY = Number(noteObj.y) || 0;

                const onMouseMove = (moveEvt) => {
                    const dx = moveEvt.clientX - startX;
                    const dy = moveEvt.clientY - startY;
                    const nextX = Math.max(4, Math.min(origX + dx, canvasEl.clientWidth - noteEl.offsetWidth - 4));
                    const nextY = Math.max(4, origY + dy);
                    noteObj.x = nextX;
                    noteObj.y = nextY;
                    noteEl.style.left = `${nextX}px`;
                    noteEl.style.top = `${nextY}px`;
                    expandCanvasIfNeeded(canvasEl, state.notes);
                };

                const onMouseUp = () => {
                    noteEl.classList.remove('is-dragging');
                    window.removeEventListener('mousemove', onMouseMove);
                    window.removeEventListener('mouseup', onMouseUp);
                    expandCanvasIfNeeded(canvasEl, state.notes);
                    saveIndependentMemoState();
                };

                window.addEventListener('mousemove', onMouseMove);
                window.addEventListener('mouseup', onMouseUp);
            });
        });

        if (!window.__sgMemoBoardDocClickBound) {
            window.__sgMemoBoardDocClickBound = true;
            document.addEventListener('click', () => hideMemoContextMenu());
        }
    }

    function mountSecondRowMemoBoard() {
        injectIndependentMemoStyles();
        const root = document.getElementById(ROOT_ID);
        if (!root) return;

        let rowEl = root.querySelector(`#${ROW_ID}`);
        const temp = document.createElement('div');
        temp.innerHTML = renderSecondRowHtml().trim();
        const nextRowEl = temp.firstElementChild;
        if (!nextRowEl) return;

        if (!rowEl) {
            root.appendChild(nextRowEl);
        } else {
            rowEl.replaceWith(nextRowEl);
        }

        bindSecondRowEvents(nextRowEl.querySelector(`#${BOARD_ID}`));
    }

    function syncMemoBoardSafely() {
        if (typeof NS.renderHomeDashboard === 'function' && !NS.renderHomeDashboard.__sgMemoBoardWrapped) {
            const orig = NS.renderHomeDashboard;
            NS.renderHomeDashboard = function () {
                const res = orig.apply(this, arguments);
                setTimeout(mountSecondRowMemoBoard, 0);
                return res;
            };
            NS.renderHomeDashboard.__sgMemoBoardWrapped = true;
        }
        const root = document.getElementById(ROOT_ID);
        if (root && !root.querySelector(`#${ROW_ID}`)) {
            mountSecondRowMemoBoard();
        }
    }

    function startDomWatcher() {
        if (window.__sgMemoBoardWatcher) return;
        const observer = new MutationObserver(() => {
            syncMemoBoardSafely();
        });
        observer.observe(document.body, { childList: true, subtree: true });
        window.__sgMemoBoardWatcher = observer;

        document.addEventListener('click', () => {
            setTimeout(syncMemoBoardSafely, 30);
        });
        if (!window.__sgMemoBoardInterval) {
            window.__sgMemoBoardInterval = setInterval(syncMemoBoardSafely, 400);
        }
    }

    startDomWatcher();
    syncMemoBoardSafely();
    mountSecondRowMemoBoard();
})();