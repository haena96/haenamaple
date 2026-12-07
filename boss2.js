/* =========================================================
    [파티보스] boss2.js
    script.js 에서 분리한 파티보스 전용 코드
    (등록 폼 / 파티 카드 / 보상 로테이션 / 그룹 / 파티보스 표)
    - 로드 순서: boss.js 뒤, script.js 앞
    - 밖에서 쓰는 함수: loadPartyBossData, refreshPartyBossTableIfVisible
   ========================================================= */

let partySaveDebounceTimer = null;

function schedulePartyBossStorageSave(delay = 150) {
    if (partySaveDebounceTimer) {
        clearTimeout(partySaveDebounceTimer);
    }
    partySaveDebounceTimer = setTimeout(() => {
        partySaveDebounceTimer = null;
        savePartyBossStorage();
    }, delay);
}

function flushPartyBossStorageSave() {
    if (partySaveDebounceTimer) {
        clearTimeout(partySaveDebounceTimer);
        partySaveDebounceTimer = null;
    }
    savePartyBossStorage();
}

function injectPartyBossTabStyles() {
    if (typeof document === "undefined" || document.getElementById("partyBossTabCustomStyles")) return;

    const style = document.createElement("style");
    style.id = "partyBossTabCustomStyles";
    style.textContent = `
        /* ==========================================
            📌 파티보스 전용 스타일
           ========================================== */
        .party-boss-header {
            margin-bottom: 20px;
        }
        .party-register-btn {
            padding: 10px 20px;
            background-color: #ffe599;
            border: none;
            border-radius: 6px;
            font-size: 14px;
            font-weight: bold;
            color: #000;
            cursor: pointer;
            transition: background 0.2s;
        }
        .party-register-btn:hover {
            background-color: #ffd966;
        }

        #partyBossPane {
    position: relative;
    min-height: 500px;
    padding-bottom: 180px;
    flex-shrink: 0;
}

        .party-register-box {
            position: absolute;
            top: 56px;
            left: 0;
            z-index: 500;
            background-color: #2c2c2c;
            border: 1px solid #666;
            border-radius: 8px;
            padding: 20px;
            width: 100%;
            max-width: 500px;
            margin-bottom: 0;
            box-shadow: 0 10px 28px rgba(0, 0, 0, 0.75);
        }
        .reg-box-title {
            font-size: 16px;
            font-weight: bold;
            color: #fff;
            margin-bottom: 15px;
            border-bottom: 1px solid #444;
            padding-bottom: 8px;
        }
        .reg-field {
            margin-bottom: 15px;
        }
        .reg-field label {
            display: block;
            font-size: 12px;
            color: #aaa;
            margin-bottom: 6px;
        }
        .reg-field input[type="text"], .reg-field select {
            width: 100%;
            padding: 8px;
            background: #1e1e1e;
            border: 1px solid #666;
            color: #fff;
            border-radius: 4px;
            font-size: 13px;
            outline: none;
        }
        .reg-char-grid {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            background: #1e1e1e;
            border: 1px solid #666;
            border-radius: 4px;
            padding: 10px;
            min-height: 90px;
        }
        .reg-char-item {
            width: 70px;
            background-color: #2c2c2c;
            border: 2px solid transparent;
            border-radius: 4px;
            text-align: center;
            cursor: pointer;
            overflow: hidden;
        }
        .reg-char-item.active {
            border: 3px double #ffe599;
        }
        .reg-char-img {
            width: 100%;
            height: 50px;
            background: #1e1e1e;
        }
        .reg-char-img img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        .reg-char-name {
            font-size: 11px;
            color: #fff;
            padding: 4px 0;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
        }
        .reg-btn-area {
            display: flex;
            gap: 10px;
            margin-top: 20px;
        }
        .reg-confirm-btn {
            flex: 1;
            padding: 8px;
            background: #ffe599;
            border: none;
            border-radius: 4px;
            font-weight: bold;
            cursor: pointer;
            color: #000;
        }
        .reg-cancel-btn {
            flex: 1;
            padding: 8px;
            background: #444;
            border: none;
            border-radius: 4px;
            font-weight: bold;
            cursor: pointer;
            color: #fff;
        }

        /* ==========================================
            📌 파티보스 상세 표 스타일
           ========================================== */
        .party-detail-area {
            margin-top: 28px;
            margin-bottom: 160px;
            width: 100%;
            max-width: 1100px;
        }

        .party-detail-title {
            font-size: 20px;
            font-weight: bold;
            color: #ffffff;
            margin-bottom: 16px;
        }
        .party-detail-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            width: 800px;
            max-width: 100%;
            margin-bottom: 16px;
        }

        .party-detail-header .party-detail-title {
            margin-bottom: 0;
        }

        .party-group-btn {
            padding: 5px 12px;
            background-color: #2c2c2c;
            border: 1px solid #666;
            border-radius: 4px;
            color: #ffe599;
            font-size: 13px;
            font-weight: bold;
            cursor: pointer;
            transition: background-color 0.2s, border-color 0.2s;
        }

        .party-group-btn:hover {
            background-color: #3a3a3a;
            border-color: #ffe599;
        }

        .party-top-table {
            width: 400px;
            border-collapse: collapse;
            table-layout: fixed;
            margin-bottom: 50px;
            border: 1px solid #d0d0d0;
        }

        .party-top-table th,
        .party-top-table td {
            height: 30px;
            line-height: 1.02;
            box-sizing: border-box;
            font-size: 17px;
            font-weight: normal;
            border: 1px solid #d0d0d0;
            text-align: center;
            vertical-align: middle;
        }

        .party-top-table th:first-child,
        .party-top-table td:first-child {
            width: 65%;
            background-color: #1e1e1e;
            color: #ffffff;
            padding: 1px 10px 4px;
            line-height: 1.02;
            vertical-align: middle;
        }

        .party-top-table th:last-child,
        .party-top-table td:last-child {
            width: 35%;
            background-color: #ffffff;
            color: #1e1e1e;
            padding: 0;
            vertical-align: middle;
        }

        .party-top-input {
            display: block;
            width: 100%;
            height: 100%;
            min-height: 24px;
            line-height: 1.02;
            border: none;
            background: transparent;
            color: #ffffff;
            font-size: 17px;
            font-weight: normal;
            text-align: center;
            outline: none;
            padding: 1px 10px 4px;
            box-sizing: border-box;
        }

        .party-main-table {
            width: 800px;
            max-width: 100%;
            margin-bottom: 0px; 
            border-collapse: collapse;
            border-spacing: 0;
            table-layout: fixed;
            font-size: 17px;
            font-weight: normal;
        }

        .party-main-table tr {
            margin: 0;
            padding: 0;
        }

        .party-main-table th,
        .party-main-table td {
            height: 30px;
            line-height: 1.02;
            padding: 2px 10px;
            margin: 0;
            box-sizing: border-box;
            vertical-align: middle;
            font-weight: normal;
        }

        .party-main-table td:nth-child(1),
        .party-main-table th:nth-child(1) {
            width: 15%;
            text-align: left;
        }

        .party-main-table td:nth-child(2),
        .party-main-table th:nth-child(2) {
            width: 13%;
        }

        .party-main-table td:nth-child(3),
        .party-main-table th:nth-child(3) {
            width: 13%;
        }

        .party-main-table td:nth-child(4),
        .party-main-table th:nth-child(4) {
            width: 13%;
        }

        .party-main-table td:nth-child(5),
        .party-main-table th:nth-child(5) {
            width: 10%;
        }

        .party-main-table td:nth-child(6),
        .party-main-table th:nth-child(6) {
            width: 36%;
        }

        .party-main-table tbody tr:nth-child(odd) td {
            background-color: #2f2f2f;
        }

        .party-main-table tbody tr:nth-child(even) td {
            background-color: #1e1e1e;
        }

        .party-memo-input {
            display: block;
            width: 100%;
            min-height: 22px;
            background: transparent;
            border: none;
            color: #ffffff;
            font: inherit;
            line-height: 22px;
            text-align: center;
            outline: none;
            margin: 0;
            padding: 0 4px;
            box-sizing: border-box;
            resize: none;
            overflow: hidden;
        }

        .party-memo-input::placeholder {
            color: rgba(255, 255, 255, 0.35);
            font-size: 12px;
        }

        .party-main-table,
        .party-main-table th,
        .party-main-table td,
        .party-main-table input,
        .party-top-table,
        .party-top-table th,
        .party-top-table td,
        .party-top-table input {
            font-weight: normal;
        }

        .party-group-box-list {
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin-top: 12px;
            padding-top: 10px;
            border-top: 1px solid #444;
            max-height: 160px;
            overflow-y: auto;
        }

        .party-group-box-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            padding: 5px 8px;
            background-color: #1e1e1e;
            border: 1px solid #444;
            border-radius: 4px;
            font-size: 12px;
            font-weight: bold;
        }

        .party-group-box-label {
            flex: 1;
            cursor: pointer;
            user-select: none;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
        }

        .party-group-box-label:hover {
            text-decoration: underline;
        }

        .party-group-box-delete {
            border: none;
            background: transparent;
            color: #aaa;
            font-size: 14px;
            font-weight: bold;
            line-height: 1;
            cursor: pointer;
            padding: 0 2px;
        }

        .party-group-box-delete:hover {
            color: #ff6b6b;
        }

        #partyBossPane .party-main-table {
            border-collapse: collapse;
        }

        #partyBossPane .party-main-table th,
        #partyBossPane .party-main-table td {
            vertical-align: middle !important;
            font-variant-numeric: tabular-nums;
        }

        /* 1열(보스 이름 열) 왼쪽 정렬 */
        #partyBossPane .party-main-table th:first-child,
        #partyBossPane .party-main-table td:first-child {
            text-align: left !important;
        }

        #partyBossPane .party-main-table td:first-child,
        #partyBossPane .party-main-table td:first-child * {
            text-align: left !important;
            justify-content: flex-start !important;
        }

        /* 2열 이후는 중앙 정렬 유지 */
        #partyBossPane .party-main-table th:not(:first-child),
        #partyBossPane .party-main-table td:not(:first-child) {
            text-align: center !important;
        }

        #partyBossPane .party-main-table td:not(:first-child),
        #partyBossPane .party-main-table td:not(:first-child) * {
            text-align: center !important;
            justify-content: center !important;
        }

        #partyBossPane .party-memo-input {
            text-align: center !important;
            box-sizing: border-box;
        }

        #partyTableContextMenu .context-menu-item {
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
            font-size: 13px !important;
            line-height: 1.4 !important;
        }

        #partyTableContextMenu .pt-ctx-icon {
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            width: 18px !important;
            min-width: 18px !important;
            flex: 0 0 18px !important;
            font-size: 13px !important;
            font-weight: 600 !important;
            line-height: 1 !important;
            text-align: center !important;
        }

        #partyTableContextMenu .pt-ctx-icon.is-plus {
            font-size: 16px !important;
            font-weight: 800 !important;
            transform: translateY(-0.5px);
        }

        #partyTableContextMenu .pt-ctx-label {
            display: inline-block !important;
            font-size: 13px !important;
            font-weight: 500 !important;
            line-height: 1.4 !important;
            text-align: left !important;
        }
    `;
    document.head.appendChild(style);
}

if (typeof document !== "undefined") {
    injectPartyBossTabStyles();
}

/* =========================================================
    [파티보스 등록 폼 제어 로직]
   ========================================================= */
let selectedCharDataForReg = null;

function openPartyRegisterBox() {
    const box = document.getElementById('partyRegisterBox');
    box.style.display = 'block';
    document.getElementById('regPartyName').value = '';
    document.getElementById('regServerSelect').value = 'scania';
    renderRegCharacterList('scania');
}

function closePartyRegisterBox() {
    document.getElementById('partyRegisterBox').style.display = 'none';
}

function onPartyServerChange() {
    let server = document.getElementById('regServerSelect').value;
    renderRegCharacterList(server);
}

function renderRegCharacterList(serverName) {
    const key = (serverName === 'farming') ? 'farming' : 'scania';
    const container = document.getElementById('regCharContainer');
    const tabs = (serverData[key] && Array.isArray(serverData[key].tabs)) ? serverData[key].tabs : [];

    let html = '';
    if (tabs.length === 0) {
        html = '<div style="color:#aaa; font-size:12px; padding:10px;">등록된 캐릭터가 없습니다. (보스 클타임에서 캐릭터를 먼저 추가해주세요)</div>';
    } else {
        tabs.forEach((tab, idx) => {
            html += `
                <div class="reg-char-item" onclick="selectRegCharacter('${key}', ${idx}, this)">
                    <div class="reg-char-img">
                        ${tab.imageUrl ? `<img src="${tab.imageUrl}" alt="${escapeHtmlText(tab.name)}">` : ''}
                    </div>
                    <div class="reg-char-name">${escapeHtmlText(tab.name)}</div>
                </div>
            `;
        });
    }
    container.innerHTML = html;
    document.getElementById('regBossSelect').innerHTML = '<option value="">캐릭터를 먼저 선택하세요</option>';
    selectedCharDataForReg = null;
}

function extractMembersFromPartyCol(partyCol) {
    if (!partyCol) return [];
    const memberItems = partyCol.querySelectorAll('.party-name-item');
    const members = [];

    if (memberItems.length > 0) {
        memberItems.forEach(item => {
            const name = item.textContent.trim();
            if (name) members.push(name);
        });
    } else {
        const rawText = partyCol.textContent.trim();
        if (rawText !== '') {
            rawText.split(',').map(m => m.trim()).filter(m => m.length > 0).forEach(m => members.push(m));
        }
    }
    return members;
}

function selectRegCharacter(serverName, tabIdx, element) {
    const key = (serverName === 'farming') ? 'farming' : 'scania';
    document.querySelectorAll('.reg-char-item').forEach(el => el.classList.remove('active'));
    element.classList.add('active');

    const tab = serverData[key].tabs[tabIdx];
    selectedCharDataForReg = tab;

    const pane = tab.paneElement;
    const rows = pane ? pane.querySelectorAll('.boss-table-wrapper tbody tr, .separate-table-wrapper tbody tr') : [];

    // 표에 등록된 보스는 파티원 유무와 상관없이 모두 목록에 표시
    let validBosses = [];
    rows.forEach(row => {
        const bossCol = row.querySelector('.boss-col');
        if (!bossCol || (!bossCol.innerHTML.trim() && !bossCol.textContent.trim())) return;

        validBosses.push({
            bossName: extractBossNameFromCell(bossCol),
            partyText: extractMembersFromPartyCol(row.querySelector('.party-col')).join(', ')
        });
    });

    const bossSelect = document.getElementById('regBossSelect');
    if (validBosses.length === 0) {
        bossSelect.innerHTML = '<option value="">등록된 보스가 없습니다.</option>';
    } else {
        let options = '<option value="">보스를 선택하세요</option>';
        validBosses.forEach((b, i) => {
            const partyLabel = b.partyText ? ` (${escapeHtmlText(b.partyText)})` : '';
            options += `<option value="${i}">${escapeHtmlText(b.bossName || '보스')}${partyLabel}</option>`;
        });
        bossSelect.innerHTML = options;
    }
}

function getThursdayWeekStartMs(dateInput) {
    const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
    if (isNaN(d.getTime())) {
        const now = new Date();
        const dayOfWeek = now.getDay();
        const daysSinceThursday = (dayOfWeek - 4 + 7) % 7;
        return new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysSinceThursday, 0, 0, 0, 0).getTime();
    }

    const dayOfWeek = d.getDay();
    const daysSinceThursday = (dayOfWeek - 4 + 7) % 7;
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() - daysSinceThursday, 0, 0, 0, 0).getTime();
}

function ensurePartyRewardRowsMap(party) {
    if (!party) return {};
    if (!party.rewardRowsByKey || typeof party.rewardRowsByKey !== 'object') {
        party.rewardRowsByKey = {};
    }

    if (Array.isArray(party.rewardRows) && party.rewardRows.length > 0) {
        party.rewardRows.forEach((r, idx) => {
            const key = `row-${idx}`;
            if (!party.rewardRowsByKey[key] && r) {
                party.rewardRowsByKey[key] = {
                    rotationMembers: Array.isArray(r.rotationMembers)
                        ? r.rotationMembers.map(s => String(s).trim()).filter(Boolean)
                        : [],
                    rotationStartDate: r.rotationStartDate || ''
                };
            }
        });
    }

    const legacyMembers = Array.isArray(party.rotationMembers)
        ? party.rotationMembers.map(s => String(s).trim()).filter(Boolean)
        : [];
    if (!party.rewardRowsByKey['row-0'] && legacyMembers.length > 0) {
        party.rewardRowsByKey['row-0'] = {
            rotationMembers: legacyMembers,
            rotationStartDate: party.rotationStartDate || ''
        };
    }

    return party.rewardRowsByKey;
}

function getRewardRowConfigByKey(party, key) {
    const map = ensurePartyRewardRowsMap(party);
    if (!map[key]) {
        map[key] = {
            rotationMembers: [],
            rotationStartDate: ''
        };
    }
    return map[key];
}

function getRewardTextByKey(party, key, nowDate = new Date()) {
    const rowCfg = getRewardRowConfigByKey(party, key);
    const rotationMembers = Array.isArray(rowCfg.rotationMembers)
        ? rowCfg.rotationMembers.map(s => String(s).trim()).filter(Boolean)
        : [];

    if (rotationMembers.length === 0) {
        return '';
    }

    const baseWeekStartMs = getThursdayWeekStartMs(rowCfg.rotationStartDate || nowDate);
    const currentWeekStartMs = getThursdayWeekStartMs(nowDate);
    const passedWeeks = Math.max(0, Math.floor((currentWeekStartMs - baseWeekStartMs) / ONE_WEEK_MS));
    const targetIdx = passedWeeks % rotationMembers.length;
    return rotationMembers[targetIdx];
}

function getAssignedGroupsInPartyTable(party) {
    ensureGroupIds(party);
    const bosses = Array.isArray(party && party.bosses) ? party.bosses : [];
    const groups = Array.isArray(party && party.groups) ? party.groups : [];
    const groupMap = new Map(groups.filter(g => g && g.id).map(g => [g.id, g]));
    const seenIds = new Set();
    const assigned = [];

    bosses.forEach(b => {
        if (b && b.groupId && groupMap.has(b.groupId) && !seenIds.has(b.groupId)) {
            seenIds.add(b.groupId);
            assigned.push(groupMap.get(b.groupId));
        }
    });

    return assigned;
}

function getOrderedTopRewardRows(party) {
    ensurePartyRewardRowsMap(party);
    const assignedGroups = getAssignedGroupsInPartyTable(party);
    const isMultiGroup = assignedGroups.length >= 2;

    let baseRows = [];
    if (isMultiGroup) {
        baseRows = assignedGroups.map((grp, gIdx) => {
            const rewardKey = `group-${grp.id}`;
            if (!party.rewardRowsByKey[rewardKey] && party.rewardRowsByKey[`row-${gIdx}`]) {
                party.rewardRowsByKey[rewardKey] = {
                    rotationMembers: party.rewardRowsByKey[`row-${gIdx}`].rotationMembers.slice(),
                    rotationStartDate: party.rewardRowsByKey[`row-${gIdx}`].rotationStartDate || ''
                };
            }
            getRewardRowConfigByKey(party, rewardKey);

            return {
                rewardKey: rewardKey,
                isMultiGroup: true,
                groupName: grp.name || '이름 없음',
                accentColor: grp.accentColor || '#ffe599'
            };
        });
    } else {
        getRewardRowConfigByKey(party, 'row-0');
        baseRows = [{
            rewardKey: 'row-0',
            isMultiGroup: false,
            groupName: '',
            accentColor: ''
        }];
    }

    if (!Array.isArray(party.rewardRowOrder)) {
        party.rewardRowOrder = [];
    }

    const rowByKey = new Map(baseRows.map(r => [r.rewardKey, r]));
    const ordered = [];
    const usedKeys = new Set();

    party.rewardRowOrder.forEach(k => {
        if (rowByKey.has(k) && !usedKeys.has(k)) {
            usedKeys.add(k);
            ordered.push(rowByKey.get(k));
        }
    });

    baseRows.forEach(r => {
        if (!usedKeys.has(r.rewardKey)) {
            usedKeys.add(r.rewardKey);
            ordered.push(r);
        }
    });

    party.rewardRowOrder = ordered.map(r => r.rewardKey);
    return ordered;
}

function removePartyTopRowContextMenu() {
    const existing = document.getElementById('partyTopRowContextMenu');
    if (existing) existing.remove();
}

function showPartyTopRowContextMenu(e, partyIdx, topRowIdx) {
    removePartyTopRowContextMenu();
    removePartyTableContextMenu();
    removePartyGroupSelectDropdown();
    if (typeof removeDynamicContextMenu === 'function') removeDynamicContextMenu();
    const renameBox = document.getElementById('partyCardRenameBox');
    if (renameBox) renameBox.style.display = 'none';
    const rotPopup = document.getElementById('partyRotationPopup');
    if (rotPopup) rotPopup.style.display = 'none';
    const groupBox = document.getElementById('partyGroupModalBox');
    if (groupBox) groupBox.style.display = 'none';

    const party = partyBossList[partyIdx];
    if (!party) return;

    const orderedRows = getOrderedTopRewardRows(party);
    if (!orderedRows[topRowIdx]) return;

    const menu = document.createElement('div');
    menu.id = 'partyTopRowContextMenu';
    menu.className = 'custom-context-menu';
    menu.style.display = 'block';
    menu.style.width = '145px';
    menu.style.zIndex = '9999';

    const left = Math.min(e.clientX, window.innerWidth - 160);
    const top = Math.min(e.clientY, window.innerHeight - 120);
    menu.style.left = Math.max(8, left) + 'px';
    menu.style.top = Math.max(8, top) + 'px';

    menu.innerHTML = `
        <div class="context-menu-item" id="ptTopMoveUp">▲ 위로 이동</div>
        <div class="context-menu-item" id="ptTopMoveDown">▼ 아래로 이동</div>
    `;

    document.body.appendChild(menu);

    menu.querySelector('#ptTopMoveUp').onclick = function() {
        if (topRowIdx > 0) {
            const order = party.rewardRowOrder.slice();
            const temp = order[topRowIdx];
            order[topRowIdx] = order[topRowIdx - 1];
            order[topRowIdx - 1] = temp;
            party.rewardRowOrder = order;
            flushPartyBossStorageSave();
            switchPartyDetail(partyIdx, false);
        }
        removePartyTopRowContextMenu();
    };

    menu.querySelector('#ptTopMoveDown').onclick = function() {
        if (topRowIdx < party.rewardRowOrder.length - 1) {
            const order = party.rewardRowOrder.slice();
            const temp = order[topRowIdx];
            order[topRowIdx] = order[topRowIdx + 1];
            order[topRowIdx + 1] = temp;
            party.rewardRowOrder = order;
            flushPartyBossStorageSave();
            switchPartyDetail(partyIdx, false);
        }
        removePartyTopRowContextMenu();
    };
}

let editingRotationPartyIdx = null;
let editingRotationKey = 'row-0';

function ensureExclusiveRotationPopup() {
    let popup = document.getElementById('partyRotationPopup');
    if (popup) return popup;

    popup = document.createElement('div');
    popup.id = 'partyRotationPopup';
    popup.style.cssText = [
        'display:none;',
        'position:fixed;',
        'background:#2c2c2c;',
        'border:1px solid #666;',
        'border-radius:6px;',
        'padding:10px;',
        'width:245px;',
        'box-shadow:0 6px 18px rgba(0,0,0,0.65);',
        'z-index:9999;'
    ].join('');

    popup.innerHTML = `
        <div style="color:#fff; font-size:12px; font-weight:bold; margin-bottom:8px;">보상독식 순번 (콤마 구분)</div>
        <div style="margin-bottom:8px;">
            <input type="text" id="partyRotationInput" placeholder="예: 파티원1, 파티원2, 파티원3" style="width:100%; padding:6px; background:#1e1e1e; border:1px solid #666; color:#fff; border-radius:4px; font-size:12px; outline:none; box-sizing:border-box;">
        </div>
        <div style="display:flex; gap:6px; justify-content:flex-end;">
            <button type="button" id="partyRotationConfirm" style="padding:4px 10px; background:#ffe599; border:none; border-radius:3px; font-weight:bold; cursor:pointer; color:#000; font-size:11px;">확인</button>
            <button type="button" id="partyRotationCancel" style="padding:4px 10px; background:#444; border:none; border-radius:3px; font-weight:bold; cursor:pointer; color:#fff; font-size:11px;">취소</button>
        </div>
    `;

    document.body.appendChild(popup);

    const input = document.getElementById('partyRotationInput');
    const confirmBtn = document.getElementById('partyRotationConfirm');
    const cancelBtn = document.getElementById('partyRotationCancel');

    function closeRotationPopup() {
        popup.style.display = 'none';
        editingRotationPartyIdx = null;
        editingRotationKey = 'row-0';
    }

    function applyRotationMembers() {
        if (editingRotationPartyIdx === null || !partyBossList[editingRotationPartyIdx]) {
            closeRotationPopup();
            return;
        }

        const members = input.value
            .split(',')
            .map(name => name.trim())
            .filter(Boolean);

        const party = partyBossList[editingRotationPartyIdx];
        const rowCfg = getRewardRowConfigByKey(party, editingRotationKey);
        rowCfg.rotationMembers = members;

        if (members.length > 0) {
            rowCfg.rotationStartDate = new Date().toISOString();
        } else {
            rowCfg.rotationStartDate = '';
        }

        if (editingRotationKey === 'row-0') {
            party.rotationMembers = members.slice();
            party.rotationStartDate = rowCfg.rotationStartDate;
            party.exclusiveReward = getRewardTextByKey(party, 'row-0');
        }

        flushPartyBossStorageSave();
        switchPartyDetail(editingRotationPartyIdx, false);
        closeRotationPopup();
    }

    confirmBtn.addEventListener('click', applyRotationMembers);
    cancelBtn.addEventListener('click', closeRotationPopup);
    input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            applyRotationMembers();
        } else if (e.key === 'Escape') {
            closeRotationPopup();
        }
    });

    return popup;
}

function openExclusiveRotationPopup(e, partyIdx, rewardKey = 'row-0') {
    if (!partyBossList[partyIdx]) return;
    editingRotationPartyIdx = partyIdx;
    editingRotationKey = rewardKey || 'row-0';

    removePartyTopRowContextMenu();
    removePartyTableContextMenu();
    removePartyGroupSelectDropdown();
    if (typeof removeDynamicContextMenu === 'function') removeDynamicContextMenu();
    const renameBox = document.getElementById('partyCardRenameBox');
    if (renameBox) renameBox.style.display = 'none';
    const regBox = document.getElementById('partyRegisterBox');
    if (regBox) regBox.style.display = 'none';
    const groupBox = document.getElementById('partyGroupModalBox');
    if (groupBox) groupBox.style.display = 'none';

    const popup = ensureExclusiveRotationPopup();
    const input = document.getElementById('partyRotationInput');
    const rowCfg = getRewardRowConfigByKey(partyBossList[partyIdx], editingRotationKey);
    const currentList = Array.isArray(rowCfg.rotationMembers)
        ? rowCfg.rotationMembers
        : [];

    input.value = currentList.join(', ');
    popup.style.display = 'block';

    const left = Math.min(e.clientX, window.innerWidth - 260);
    const top = Math.min(e.clientY, window.innerHeight - 130);
    popup.style.left = Math.max(8, left) + 'px';
    popup.style.top = Math.max(8, top) + 'px';

    input.focus();
    input.select();
}

let groupingPartyIdx = null;
let editingGroupItemIdx = null;

function escapeHtmlText(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function ensureGroupIds(party) {
    if (!party || !Array.isArray(party.groups)) return;
    party.groups.forEach((g, idx) => {
        if (!g.id) {
            g.id = `grp-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
        }
    });
}

function getBossCellGroupColor(party, bossEntry) {
    if (!party || !bossEntry || !bossEntry.groupId) return '';
    const groups = Array.isArray(party.groups) ? party.groups : [];
    const matchedGroup = groups.find(g => g.id === bossEntry.groupId);
    return matchedGroup ? (matchedGroup.accentColor || '') : '';
}

function removePartyGroupSelectDropdown() {
    const existing = document.getElementById('partyGroupSelectDropdown');
    if (existing) existing.remove();
}

function openPartyGroupSelectDropdown(e, partyIdx, bossIdx) {
    const party = partyBossList[partyIdx];
    if (!party || !Array.isArray(party.bosses) || !party.bosses[bossIdx]) return;

    ensureGroupIds(party);
    const groups = Array.isArray(party.groups) ? party.groups : [];
    const bossEntry = party.bosses[bossIdx];

    removePartyGroupSelectDropdown();
    removePartyTopRowContextMenu();
    removePartyTableContextMenu();
    if (typeof removeDynamicContextMenu === 'function') removeDynamicContextMenu();
    const rotPopup = document.getElementById('partyRotationPopup');
    if (rotPopup) rotPopup.style.display = 'none';
    const renameBox = document.getElementById('partyCardRenameBox');
    if (renameBox) renameBox.style.display = 'none';
    const regBox = document.getElementById('partyRegisterBox');
    if (regBox) regBox.style.display = 'none';
    const groupBox = document.getElementById('partyGroupModalBox');
    if (groupBox) groupBox.style.display = 'none';

    const dropdown = document.createElement('div');
    dropdown.id = 'partyGroupSelectDropdown';
    dropdown.style.cssText = [
        'position:fixed;',
        'background:#262626;',
        'border:1px solid #666;',
        'border-radius:8px;',
        'padding:6px;',
        'min-width:215px;',
        'max-width:280px;',
        'box-shadow:0 8px 22px rgba(0,0,0,0.7);',
        'z-index:9999;',
        'display:flex;',
        'flex-direction:column;',
        'gap:3px;'
    ].join('');

    function applySelectedGroup(selectedId) {
        bossEntry.groupId = selectedId || '';
        flushPartyBossStorageSave();
        removePartyGroupSelectDropdown();
        switchPartyDetail(partyIdx, false);
    }

    function createOptionRow(labelText, groupId, textColor, isSelected) {
        const item = document.createElement('div');
        item.textContent = labelText;
        item.style.cssText = [
            'padding:8px 12px;',
            'border-radius:5px;',
            'font-size:13.5px;',
            'line-height:1.35;',
            'cursor:pointer;',
            'user-select:none;',
            `color:${textColor};`,
            `background:${isSelected ? 'rgba(255, 229, 153, 0.16)' : 'transparent'};`,
            `font-weight:${isSelected ? 'bold' : 'normal'};`,
            'transition:background 0.15s;'
        ].join('');

        item.addEventListener('mouseenter', function() {
            this.style.background = '#383838';
        });

        item.addEventListener('mouseleave', function() {
            this.style.background = isSelected ? 'rgba(255, 229, 153, 0.16)' : 'transparent';
        });

        item.addEventListener('click', function(ev) {
            ev.stopPropagation();
            applySelectedGroup(groupId);
        });

        return item;
    }

    dropdown.appendChild(
        createOptionRow('그룹 해제 (기본색)', '', '#cccccc', !bossEntry.groupId)
    );

    groups.forEach(g => {
        const gId = g.id || '';
        const gName = g.name || '이름 없음';
        const gColor = g.accentColor || '#ffe599';
        dropdown.appendChild(
            createOptionRow(gName, gId, gColor, bossEntry.groupId === gId)
        );
    });

    document.body.appendChild(dropdown);

    const left = Math.min(e.clientX, window.innerWidth - 260);
    const top = Math.min(e.clientY, window.innerHeight - 240);
    dropdown.style.left = Math.max(8, left) + 'px';
    dropdown.style.top = Math.max(8, top) + 'px';
}

function renderGroupBoxItems(partyIdx) {
    const listEl = document.getElementById('partyGroupBoxList');
    if (!listEl) return;

    const party = partyBossList[partyIdx];
    ensureGroupIds(party);
    const groups = party && Array.isArray(party.groups) ? party.groups : [];

    if (groups.length === 0) {
        listEl.style.display = 'none';
        listEl.innerHTML = '';
        return;
    }

    listEl.style.display = 'flex';
    listEl.innerHTML = groups.map((g, gIdx) => {
        const labelText = escapeHtmlText(g.name || '이름 없음');
        const accentColor = escapeHtmlText(g.accentColor || '#ffe599');
        const isEditing = editingGroupItemIdx === gIdx;

        return `
            <div class="party-group-box-item" style="border-left: 3px solid ${accentColor}; ${isEditing ? 'border-color:#ffe599; background:#343434;' : ''}">
                <span class="party-group-box-label" data-group-idx="${gIdx}" style="color: ${accentColor};" title="더블클릭하여 이름·색상 수정">${labelText}</span>
                <button type="button" class="party-group-box-delete" data-group-idx="${gIdx}" title="삭제">×</button>
            </div>
        `;
    }).join('');

    listEl.querySelectorAll('.party-group-box-label').forEach(labelEl => {
        labelEl.addEventListener('dblclick', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const gIdx = parseInt(this.dataset.groupIdx, 10);
            loadGroupItemIntoModal(partyIdx, gIdx);
        });
    });

    listEl.querySelectorAll('.party-group-box-delete').forEach(delBtn => {
        delBtn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const gIdx = parseInt(this.dataset.groupIdx, 10);
            deletePartyGroupItem(partyIdx, gIdx);
        });
    });
}

function loadGroupItemIntoModal(partyIdx, groupIdx) {
    const party = partyBossList[partyIdx];
    if (!party || !Array.isArray(party.groups) || !party.groups[groupIdx]) return;

    groupingPartyIdx = partyIdx;
    editingGroupItemIdx = groupIdx;

    const targetGroup = party.groups[groupIdx];
    const titleEl = document.getElementById('partyGroupModalTitle');
    const nameInput = document.getElementById('partyGroupNameInput');
    const accentInput = document.getElementById('partyGroupAccentColor');
    const accentHex = document.getElementById('partyGroupAccentColorHex');

    if (titleEl) titleEl.textContent = "그룹 수정";
    if (nameInput) {
        nameInput.value = targetGroup.name || '';
        nameInput.focus();
        nameInput.select();
    }
    const colorVal = targetGroup.accentColor || '#ffe599';
    if (accentInput) accentInput.value = colorVal;
    if (accentHex) accentHex.textContent = colorVal;

    renderGroupBoxItems(partyIdx);
}

function ensurePartyGroupModalBox() {
    let box = document.getElementById('partyGroupModalBox');
    if (box) return box;

    box = document.createElement('div');
    box.id = 'partyGroupModalBox';
    box.style.cssText = [
        'display:none;',
        'position:fixed;',
        'background:#2c2c2c;',
        'border:1px solid #666;',
        'border-radius:6px;',
        'padding:14px;',
        'width:250px;',
        'box-shadow:0 8px 22px rgba(0,0,0,0.65);',
        'z-index:9999;'
    ].join('');

    box.innerHTML = `
        <div id="partyGroupModalTitle" style="color:#fff; font-size:13px; font-weight:bold; margin-bottom:10px; border-bottom:1px solid #444; padding-bottom:6px;">그룹화 설정</div>

        <div style="margin-bottom:10px;">
            <label for="partyGroupNameInput" style="display:block; color:#ccc; font-size:11px; margin-bottom:4px;">그룹화 이름</label>
            <input type="text" id="partyGroupNameInput" placeholder="그룹 이름 입력" style="width:100%; padding:6px 8px; background:#1e1e1e; border:1px solid #666; color:#fff; border-radius:4px; font-size:12px; outline:none; box-sizing:border-box;">
        </div>

        <div style="margin-bottom:12px;">
            <label for="partyGroupAccentColor" style="display:block; color:#ccc; font-size:11px; margin-bottom:4px;">강조색상</label>
            <div style="display:flex; align-items:center; gap:8px; background:#1e1e1e; border:1px solid #666; border-radius:4px; padding:5px 8px;">
                <input type="color" id="partyGroupAccentColor" value="#ffe599" style="width:26px; height:22px; border:none; background:transparent; cursor:pointer; padding:0;">
                <span id="partyGroupAccentColorHex" style="color:#ddd; font-size:11px;">#ffe599</span>
            </div>
        </div>

        <div style="display:flex; gap:6px; justify-content:flex-end;">
            <button type="button" id="partyGroupConfirmBtn" style="padding:5px 12px; background:#ffe599; border:none; border-radius:4px; font-weight:bold; cursor:pointer; color:#000; font-size:12px;">확인</button>
            <button type="button" id="partyGroupCancelBtn" style="padding:5px 12px; background:#444; border:none; border-radius:4px; font-weight:bold; cursor:pointer; color:#fff; font-size:12px;">취소</button>
        </div>

        <div id="partyGroupBoxList" class="party-group-box-list" style="display:none;"></div>
    `;

    document.body.appendChild(box);

    const nameInput = document.getElementById('partyGroupNameInput');
    const accentInput = document.getElementById('partyGroupAccentColor');
    const accentHex = document.getElementById('partyGroupAccentColorHex');
    const confirmBtn = document.getElementById('partyGroupConfirmBtn');
    const cancelBtn = document.getElementById('partyGroupCancelBtn');

    accentInput.addEventListener('input', function() {
        accentHex.textContent = this.value;
    });

    function closeGroupBox() {
        box.style.display = 'none';
        groupingPartyIdx = null;
        editingGroupItemIdx = null;
    }

    function submitGroupSettings() {
        if (groupingPartyIdx === null || !partyBossList[groupingPartyIdx]) {
            closeGroupBox();
            return;
        }

        const party = partyBossList[groupingPartyIdx];
        if (!Array.isArray(party.groups)) {
            party.groups = [];
        }
        ensureGroupIds(party);

        const nextName = nameInput.value.trim() || '이름 없음';
        const nextColor = accentInput.value || '#ffe599';

        if (editingGroupItemIdx !== null && party.groups[editingGroupItemIdx]) {
            party.groups[editingGroupItemIdx].name = nextName;
            party.groups[editingGroupItemIdx].accentColor = nextColor;
        } else {
            party.groups.push({
                id: `grp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                name: nextName,
                accentColor: nextColor
            });
        }

        const activePartyIdx = groupingPartyIdx;
        editingGroupItemIdx = null;
        flushPartyBossStorageSave();
        switchPartyDetail(activePartyIdx, false);

        const reopenedBox = ensurePartyGroupModalBox();
        document.getElementById('partyGroupModalTitle').textContent = "그룹화 설정";
        const newNameInput = document.getElementById('partyGroupNameInput');
        const newAccentInput = document.getElementById('partyGroupAccentColor');
        const newAccentHex = document.getElementById('partyGroupAccentColorHex');
        newNameInput.value = '';
        newAccentInput.value = '#ffe599';
        newAccentHex.textContent = '#ffe599';
        renderGroupBoxItems(activePartyIdx);
        reopenedBox.style.display = 'block';
        newNameInput.focus();
    }

    confirmBtn.addEventListener('click', submitGroupSettings);
    cancelBtn.addEventListener('click', closeGroupBox);

    [nameInput, accentInput].forEach(el => {
        el.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                submitGroupSettings();
            } else if (e.key === 'Escape') {
                closeGroupBox();
            }
        });
    });

    return box;
}

function positionGroupModalBox(box, e) {
    box.style.display = 'block';
    const btnRect = e && e.currentTarget && e.currentTarget.getBoundingClientRect
        ? e.currentTarget.getBoundingClientRect()
        : null;
    const anchorX = btnRect ? btnRect.right - 250 : (e ? e.clientX : 100);
    const anchorY = btnRect ? btnRect.bottom + 6 : (e ? e.clientY + 6 : 100);

    const left = Math.min(anchorX, window.innerWidth - 265);
    const top = Math.min(anchorY, window.innerHeight - 260);
    box.style.left = Math.max(8, left) + 'px';
    box.style.top = Math.max(8, top) + 'px';
}

function openPartyGroupModalBox(e, partyIdx, groupIdx = null) {
    if (!partyBossList[partyIdx]) return;
    const party = partyBossList[partyIdx];
    ensureGroupIds(party);
    const groups = Array.isArray(party.groups) ? party.groups : [];

    groupingPartyIdx = partyIdx;
    editingGroupItemIdx = (typeof groupIdx === 'number' && groups[groupIdx]) ? groupIdx : null;

    removePartyTopRowContextMenu();
    removePartyTableContextMenu();
    removePartyGroupSelectDropdown();
    if (typeof removeDynamicContextMenu === 'function') removeDynamicContextMenu();
    const rotPopup = document.getElementById('partyRotationPopup');
    if (rotPopup) rotPopup.style.display = 'none';
    const renameBox = document.getElementById('partyCardRenameBox');
    if (renameBox) renameBox.style.display = 'none';
    const regBox = document.getElementById('partyRegisterBox');
    if (regBox) regBox.style.display = 'none';

    const box = ensurePartyGroupModalBox();
    const titleEl = document.getElementById('partyGroupModalTitle');
    const nameInput = document.getElementById('partyGroupNameInput');
    const accentInput = document.getElementById('partyGroupAccentColor');
    const accentHex = document.getElementById('partyGroupAccentColorHex');

    if (editingGroupItemIdx !== null) {
        const targetGroup = groups[editingGroupItemIdx];
        titleEl.textContent = "그룹 수정";
        nameInput.value = targetGroup.name || '';
        const colorVal = targetGroup.accentColor || '#ffe599';
        accentInput.value = colorVal;
        accentHex.textContent = colorVal;
    } else {
        titleEl.textContent = "그룹화 설정";
        nameInput.value = '';
        accentInput.value = '#ffe599';
        accentHex.textContent = '#ffe599';
    }

    renderGroupBoxItems(partyIdx);
    positionGroupModalBox(box, e);
    nameInput.focus();
    nameInput.select();
}

function deletePartyGroupItem(partyIdx, groupIdx) {
    const party = partyBossList[partyIdx];
    if (!party || !Array.isArray(party.groups) || !party.groups[groupIdx]) return;

    const removedGroup = party.groups[groupIdx];
    if (removedGroup && removedGroup.id && Array.isArray(party.bosses)) {
        party.bosses.forEach(b => {
            if (b && b.groupId === removedGroup.id) {
                b.groupId = '';
            }
        });
    }

    party.groups.splice(groupIdx, 1);
    if (editingGroupItemIdx === groupIdx) {
        editingGroupItemIdx = null;
        const titleEl = document.getElementById('partyGroupModalTitle');
        const nameInput = document.getElementById('partyGroupNameInput');
        const accentInput = document.getElementById('partyGroupAccentColor');
        const accentHex = document.getElementById('partyGroupAccentColorHex');
        if (titleEl) titleEl.textContent = "그룹화 설정";
        if (nameInput) nameInput.value = '';
        if (accentInput) accentInput.value = '#ffe599';
        if (accentHex) accentHex.textContent = '#ffe599';
    }
    flushPartyBossStorageSave();
    switchPartyDetail(partyIdx, false);
    const box = document.getElementById('partyGroupModalBox');
    if (box) box.style.display = 'block';
    renderGroupBoxItems(partyIdx);
}

let editingPartyCardIdx = null;

function ensurePartyEditBox() {
    let box = document.getElementById('partyCardRenameBox');
    if (box) return box;

    box = document.createElement('div');
    box.id = 'partyCardRenameBox';
    box.style.cssText = [
        'display:none;',
        'position:fixed;',
        'background:#2c2c2c;',
        'border:1px solid #555;',
        'border-radius:6px;',
        'padding:10px;',
        'width:220px;',
        'box-shadow:0 4px 15px rgba(0,0,0,0.55);',
        'z-index:9999;'
    ].join('');

    box.innerHTML = `
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
            <div style="color:#fff; font-size:12px; font-weight:bold;">파티보스 이름 수정</div>
            <button type="button" id="partyCardDeleteBtn" style="padding:2px 6px; background:#5a2525; color:#ffb3b3; border:1px solid #8f3b3b; border-radius:3px; font-weight:bold; cursor:pointer; font-size:11px; line-height:1.2;">삭제</button>
        </div>
        <div style="margin-bottom:8px;">
            <input type="text" id="partyCardRenameInput" style="width:100%; padding:6px; background:#1e1e1e; border:1px solid #666; color:#fff; border-radius:4px; font-size:12px; outline:none; box-sizing:border-box;">
        </div>
        <div style="display:flex; gap:6px; justify-content:flex-end;">
            <button type="button" id="partyCardRenameConfirm" style="padding:4px 10px; background:#ffe599; border:none; border-radius:3px; font-weight:bold; cursor:pointer; color:#000; font-size:11px;">확인</button>
            <button type="button" id="partyCardRenameCancel" style="padding:4px 10px; background:#444; border:none; border-radius:3px; font-weight:bold; cursor:pointer; color:#fff; font-size:11px;">취소</button>
        </div>
    `;

    document.body.appendChild(box);

    const input = document.getElementById('partyCardRenameInput');
    const confirmBtn = document.getElementById('partyCardRenameConfirm');
    const cancelBtn = document.getElementById('partyCardRenameCancel');
    const deleteBtn = document.getElementById('partyCardDeleteBtn');

    function closeRenameBox() {
        box.style.display = 'none';
        editingPartyCardIdx = null;
    }

    function applyRename() {
        if (editingPartyCardIdx === null || !partyBossList[editingPartyCardIdx]) {
            closeRenameBox();
            return;
        }
        const nextName = input.value.trim();
        if (nextName) {
            partyBossList[editingPartyCardIdx].partyName = nextName;
            flushPartyBossStorageSave();
            renderPartyNavAndCards();

            const activeIdx = parseInt(localStorage.getItem('mapleActivePartyIdx') || '-1', 10);
            if (activeIdx === editingPartyCardIdx) {
                switchPartyDetail(editingPartyCardIdx, false);
            }
        }
        closeRenameBox();
    }

    function deletePartyCardAndTable() {
        if (editingPartyCardIdx === null || !partyBossList[editingPartyCardIdx]) {
            closeRenameBox();
            return;
        }

        const removedIdx = editingPartyCardIdx;
        partyBossList.splice(removedIdx, 1);
        flushPartyBossStorageSave();
        renderPartyNavAndCards();

        const detailArea = document.getElementById('partyDetailArea');
        const currentActiveIdx = parseInt(localStorage.getItem('mapleActivePartyIdx') || '-1', 10);

        if (partyBossList.length === 0) {
            localStorage.setItem('mapleActivePartyIdx', '-1');
            if (detailArea) {
                detailArea.innerHTML = '';
            }
        } else {
            let nextIdx = currentActiveIdx;
            if (currentActiveIdx === removedIdx) {
                nextIdx = Math.min(removedIdx, partyBossList.length - 1);
            } else if (currentActiveIdx > removedIdx) {
                nextIdx = currentActiveIdx - 1;
            }
            localStorage.setItem('mapleActivePartyIdx', String(nextIdx));
            switchPartyDetail(nextIdx, false);
        }

        closeRenameBox();
    }

    confirmBtn.addEventListener('click', applyRename);
    cancelBtn.addEventListener('click', closeRenameBox);
    deleteBtn.addEventListener('click', deletePartyCardAndTable);
    input.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            applyRename();
        } else if (e.key === 'Escape') {
            closeRenameBox();
        }
    });

    return box;
}

function openPartyCardRenameBox(e, idx) {
    if (!partyBossList[idx]) return;
    editingPartyCardIdx = idx;

    removePartyTopRowContextMenu();
    removePartyTableContextMenu();
    removePartyGroupSelectDropdown();
    if (typeof removeDynamicContextMenu === 'function') removeDynamicContextMenu();
    const regBox = document.getElementById('partyRegisterBox');
    if (regBox) regBox.style.display = 'none';
    const rotPopup = document.getElementById('partyRotationPopup');
    if (rotPopup) rotPopup.style.display = 'none';
    const groupBox = document.getElementById('partyGroupModalBox');
    if (groupBox) groupBox.style.display = 'none';

    const box = ensurePartyEditBox();
    const input = document.getElementById('partyCardRenameInput');

    input.value = partyBossList[idx].partyName || '';
    box.style.display = 'block';

    const left = Math.min(e.clientX, window.innerWidth - 240);
    const top = Math.min(e.clientY, window.innerHeight - 120);
    box.style.left = Math.max(8, left) + 'px';
    box.style.top = Math.max(8, top) + 'px';

    input.focus();
    input.select();
}

function removePartyTableContextMenu() {
    const existing = document.getElementById('partyTableContextMenu');
    if (existing) existing.remove();
}

function showPartyTableContextMenu(e, partyIdx, bossIdx) {
    injectPartyBossTabStyles();
    removePartyTopRowContextMenu();
    removePartyTableContextMenu();
    removePartyGroupSelectDropdown();
    if (typeof removeDynamicContextMenu === 'function') removeDynamicContextMenu();
    const renameBox = document.getElementById('partyCardRenameBox');
    if (renameBox) renameBox.style.display = 'none';
    const rotPopup = document.getElementById('partyRotationPopup');
    if (rotPopup) rotPopup.style.display = 'none';
    const groupBox = document.getElementById('partyGroupModalBox');
    if (groupBox) groupBox.style.display = 'none';

    const menu = document.createElement('div');
    menu.id = 'partyTableContextMenu';
    menu.className = 'custom-context-menu';
    menu.style.display = 'block';
    menu.style.width = '160px';
    menu.style.zIndex = '9999';

    const left = Math.min(e.clientX, window.innerWidth - 175);
    const top = Math.min(e.clientY, window.innerHeight - 230);
    menu.style.left = Math.max(8, left) + 'px';
    menu.style.top = Math.max(8, top) + 'px';

    menu.innerHTML = `
        <div class="context-menu-item" id="ptMenuMoveUp"><span class="pt-ctx-icon">▲</span><span class="pt-ctx-label">위로 이동</span></div>
        <div class="context-menu-item" id="ptMenuMoveDown"><span class="pt-ctx-icon">▼</span><span class="pt-ctx-label">아래로 이동</span></div>
        <div class="context-menu-item" id="ptMenuAddAbove"><span class="pt-ctx-icon is-plus">+</span><span class="pt-ctx-label">위에 행 추가</span></div>
        <div class="context-menu-item" id="ptMenuAddBelow"><span class="pt-ctx-icon is-plus">+</span><span class="pt-ctx-label">아래에 행 추가</span></div>
        <div class="context-menu-item delete-text" id="ptMenuDelete"><span class="pt-ctx-icon">✖</span><span class="pt-ctx-label">기록 삭제</span></div>
    `;

    document.body.appendChild(menu);

    const party = partyBossList[partyIdx];
    if (!party || !Array.isArray(party.bosses)) return;

    menu.querySelector('#ptMenuMoveUp').onclick = function() {
        if (bossIdx > 0) {
            const temp = party.bosses[bossIdx];
            party.bosses[bossIdx] = party.bosses[bossIdx - 1];
            party.bosses[bossIdx - 1] = temp;
            flushPartyBossStorageSave();
            switchPartyDetail(partyIdx, false);
        }
        removePartyTableContextMenu();
    };

    menu.querySelector('#ptMenuMoveDown').onclick = function() {
        if (bossIdx < party.bosses.length - 1) {
            const temp = party.bosses[bossIdx];
            party.bosses[bossIdx] = party.bosses[bossIdx + 1];
            party.bosses[bossIdx + 1] = temp;
            flushPartyBossStorageSave();
            switchPartyDetail(partyIdx, false);
        }
        removePartyTableContextMenu();
    };

    function createBlankPartyRow() {
        return {
            rowId: '',
            bossName: '',
            serverName: party.serverName || 'scania',
            charName: '',
            others: [],
            memo: '',
            groupId: '',
            isBlankRow: true
        };
    }

    menu.querySelector('#ptMenuAddAbove').onclick = function() {
        party.bosses.splice(bossIdx, 0, createBlankPartyRow());
        flushPartyBossStorageSave();
        switchPartyDetail(partyIdx, false);
        removePartyTableContextMenu();
    };

    menu.querySelector('#ptMenuAddBelow').onclick = function() {
        party.bosses.splice(bossIdx + 1, 0, createBlankPartyRow());
        flushPartyBossStorageSave();
        switchPartyDetail(partyIdx, false);
        removePartyTableContextMenu();
    };

    menu.querySelector('#ptMenuDelete').onclick = function() {
        party.bosses.splice(bossIdx, 1);
        flushPartyBossStorageSave();
        switchPartyDetail(partyIdx, false);
        removePartyTableContextMenu();
    };
}

let partyBossList = [];

function loadPartyBossData() {
    const saved = localStorage.getItem('maplePartyBossData');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            partyBossList = (Array.isArray(parsed) ? parsed : []).map(party => {
                const normalizedGroups = Array.isArray(party.groups)
                    ? party.groups.map((g, gIdx) => ({
                        id: (g && g.id) || `grp-${Date.now()}-${gIdx}-${Math.random().toString(36).slice(2, 6)}`,
                        name: (g && g.name) || '',
                        accentColor: (g && (g.accentColor || g.bgColor || g.fontColor)) || '#ffe599'
                    }))
                    : [];

                const rawBosses = Array.isArray(party.bosses)
                    ? party.bosses
                    : (party.bossName ? [{
                        rowId: party.rowId || '',
                        bossName: parseBossSelectionText(party.bossName || '').bossName,
                        serverName: party.serverName || 'scania',
                        charName: party.charName || '',
                        others: parseBossSelectionText(party.bossName || '').others,
                        memo: party.memo || '',
                        groupId: party.groupId || '',
                        isBlankRow: false
                    }] : []);

                const normalizedBosses = rawBosses.map(b => {
                    const parsedInfo = parseBossSelectionText(b.bossName || '');
                    return {
                        rowId: b.rowId || '',
                        bossName: parsedInfo.bossName || '',
                        serverName: b.serverName || party.serverName || 'scania',
                        charName: b.charName || party.charName || '',
                        others: Array.isArray(b.others) ? b.others : parsedInfo.others,
                        memo: b.memo || '',
                        groupId: b.groupId || '',
                        isBlankRow: !!b.isBlankRow
                    };
                });

                const rotationMembers = Array.isArray(party.rotationMembers)
                    ? party.rotationMembers.map(s => String(s).trim()).filter(Boolean)
                    : [];

                const rewardRowsByKey = {};
                if (party.rewardRowsByKey && typeof party.rewardRowsByKey === 'object') {
                    Object.keys(party.rewardRowsByKey).forEach(k => {
                        const cfg = party.rewardRowsByKey[k];
                        rewardRowsByKey[k] = {
                            rotationMembers: Array.isArray(cfg && cfg.rotationMembers)
                                ? cfg.rotationMembers.map(s => String(s).trim()).filter(Boolean)
                                : [],
                            rotationStartDate: (cfg && cfg.rotationStartDate) || ''
                        };
                    });
                }

                if (Array.isArray(party.rewardRows) && party.rewardRows.length > 0) {
                    party.rewardRows.forEach((r, idx) => {
                        const key = `row-${idx}`;
                        if (!rewardRowsByKey[key] && r) {
                            rewardRowsByKey[key] = {
                                rotationMembers: Array.isArray(r.rotationMembers)
                                    ? r.rotationMembers.map(s => String(s).trim()).filter(Boolean)
                                    : [],
                                rotationStartDate: r.rotationStartDate || ''
                            };
                        }
                    });
                }

                if (!rewardRowsByKey['row-0'] && rotationMembers.length > 0) {
                    rewardRowsByKey['row-0'] = {
                        rotationMembers: rotationMembers,
                        rotationStartDate: party.rotationStartDate || new Date().toISOString()
                    };
                }

                const normalizedParty = {
                    partyName: party.partyName || '',
                    serverName: party.serverName || 'scania',
                    charName: party.charName || '',
                    exclusiveReward: '',
                    rotationMembers: rewardRowsByKey['row-0'] ? rewardRowsByKey['row-0'].rotationMembers.slice() : [],
                    rotationStartDate: rewardRowsByKey['row-0'] ? rewardRowsByKey['row-0'].rotationStartDate : '',
                    rewardRowsByKey: rewardRowsByKey,
                    rewardRowOrder: Array.isArray(party.rewardRowOrder) ? party.rewardRowOrder.slice() : [],
                    groups: normalizedGroups,
                    bosses: normalizedBosses
                };

                normalizedParty.exclusiveReward = getRewardTextByKey(normalizedParty, 'row-0');

                return normalizedParty;
            });

            renderPartyNavAndCards();

            const savedActiveIdx = parseInt(localStorage.getItem('mapleActivePartyIdx') || '-1', 10);
            if (!isNaN(savedActiveIdx) && savedActiveIdx >= 0 && savedActiveIdx < partyBossList.length) {
                switchPartyDetail(savedActiveIdx, false);
            }
        } catch (e) {
            console.error("파티보스 데이터 파싱 실패:", e);
        }
    }
}

function savePartyBossStorage() {
    localStorage.setItem('maplePartyBossData', JSON.stringify(partyBossList));
}

function renderPartyNavAndCards() {
    const cardContainer = document.getElementById('partyCardContainer');
    if (!cardContainer) return;

    let cardHtml = '';

    partyBossList.forEach((party, idx) => {
        cardHtml += `
            <div class="party-card-item" data-party-idx="${idx}" onclick="switchPartyDetail(${idx})" style="background:#2c2c2c; border:1px solid #555; border-radius:6px; padding:12px 20px; color:#fff; cursor:pointer; font-weight:bold; font-size:14px; display:inline-flex; align-items:center; transition:border-color 0.2s;" onmouseover="this.style.borderColor='#ffe599'" onmouseout="this.style.borderColor='#555'">
                <span>${escapeHtmlText(party.partyName)}</span>
            </div>
        `;
    });

    cardContainer.innerHTML = cardHtml;

    cardContainer.querySelectorAll('.party-card-item').forEach(cardEl => {
        cardEl.addEventListener('contextmenu', function(e) {
            e.preventDefault();
            e.stopPropagation();
            const idx = parseInt(this.dataset.partyIdx, 10);
            openPartyCardRenameBox(e, idx);
        });
    });
}

function parseBossSelectionText(rawText) {
    const str = String(rawText || '').trim();
    const match = str.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
    if (!match) {
        return {
            bossName: str,
            others: []
        };
    }
    const bossName = match[1].trim();
    const others = match[2]
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);

    return { bossName, others };
}

function extractBossNameFromCell(bossCol) {
    if (!bossCol) return '';
    const dataName = (bossCol.getAttribute('data-boss-name') || '').trim();
    if (dataName) return dataName;

    const img = bossCol.querySelector('img');
    if (img && (img.alt || '').trim()) {
        return img.alt.trim();
    }

    return (bossCol.textContent || '').trim();
}

function getCharacterBossRows(serverName, charName) {
    const key = (serverName === 'farming') ? 'farming' : 'scania';
    const serverObj = serverData && serverData[key];
    if (!serverObj || !Array.isArray(serverObj.tabs)) return [];

    const tab = serverObj.tabs.find(t => t.name === charName);
    if (!tab) return [];

    if (tab.paneElement) {
        return Array.from(tab.paneElement.querySelectorAll('.boss-table-wrapper tbody tr, .separate-table-wrapper tbody tr'));
    }

    if (tab.htmlContent) {
        const tempContainer = document.createElement('div');
        tempContainer.innerHTML = tab.htmlContent;
        return Array.from(tempContainer.querySelectorAll('.boss-table-wrapper tbody tr, .separate-table-wrapper tbody tr'));
    }

    return [];
}

function findMatchingBossRowId(serverName, charName, rawBossText) {
    const parsed = parseBossSelectionText(rawBossText);
    const rows = getCharacterBossRows(serverName, charName);

    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        const bossCol = row.querySelector('.boss-col');
        const partyCol = row.querySelector('.party-col');
        if (!bossCol) continue;

        const colBossName = extractBossNameFromCell(bossCol);
        const members = extractMembersFromPartyCol(partyCol);
        const partyStr = members.join(', ');
        const normalizedRaw = parsed.others.length > 0
            ? `${parsed.bossName || '보스'} (${parsed.others.join(', ')})`
            : parsed.bossName;

        if (`${colBossName || '보스'} (${partyStr})` === normalizedRaw || (colBossName && colBossName === parsed.bossName)) {
            let rowId = row.getAttribute('data-boss-row-id');
            if (!rowId) {
                rowId = `boss-row-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
                row.setAttribute('data-boss-row-id', rowId);
                if (typeof saveBossData === 'function') {
                    saveBossData();
                }
            }
            return rowId;
        }
    }
    return '';
}

function savePartyCard() {
    const partyNameInput = document.getElementById('regPartyName');
    const serverSelect = document.getElementById('regServerSelect');
    const bossSelect = document.getElementById('regBossSelect');

    const partyName = partyNameInput.value.trim();
    const serverName = serverSelect.value;

    if (!partyName) {
        alert("파티 이름을 입력해주세요!");
        partyNameInput.focus();
        return;
    }

    if (!selectedCharDataForReg) {
        alert("캐릭터를 선택해주세요!");
        return;
    }

    if (!bossSelect.value) {
        alert("보스를 선택해주세요!");
        return;
    }

    const selectedBossText = bossSelect.options[bossSelect.selectedIndex].text;
    const charName = selectedCharDataForReg.name;
    const parsed = parseBossSelectionText(selectedBossText);
    const matchedRowId = findMatchingBossRowId(serverName, charName, selectedBossText);

    const bossEntry = {
        rowId: matchedRowId,
        bossName: parsed.bossName,
        serverName: serverName,
        charName: charName,
        others: parsed.others,
        memo: '',
        groupId: '',
        isBlankRow: false
    };

    const existingIndex = partyBossList.findIndex(
        item => item.partyName === partyName
    );

    let targetIdx = existingIndex;

    if (existingIndex !== -1) {
        const targetParty = partyBossList[existingIndex];
        if (!Array.isArray(targetParty.bosses)) {
            targetParty.bosses = [];
        }

        const isDuplicateBoss = targetParty.bosses.some(b => {
            if (b.isBlankRow) return false;
            const sameChar = (b.charName || '') === charName;
            const sameRowOrBoss =
                (matchedRowId && b.rowId === matchedRowId) ||
                (!matchedRowId && parseBossSelectionText(b.bossName || '').bossName === parsed.bossName);
            return sameChar && sameRowOrBoss;
        });

        if (!isDuplicateBoss) {
            targetParty.bosses.push(bossEntry);
        }
    } else {
        partyBossList.push({
            partyName: partyName,
            serverName: serverName,
            charName: charName,
            exclusiveReward: '',
            rotationMembers: [],
            rotationStartDate: '',
            rewardRowsByKey: {},
            rewardRowOrder: [],
            groups: [],
            bosses: [bossEntry]
        });
        targetIdx = partyBossList.length - 1;
    }

    flushPartyBossStorageSave();
    renderPartyNavAndCards();
    closePartyRegisterBox();

    if (targetIdx >= 0) {
        switchPartyDetail(targetIdx);
    }
}

function buildPartySlots(bossEntry, fallbackParty, liveOthersOverride = null) {
    const parsed = parseBossSelectionText((bossEntry && bossEntry.bossName) || '');
    const others = Array.isArray(liveOthersOverride)
        ? liveOthersOverride
        : (Array.isArray(bossEntry && bossEntry.others) && bossEntry.others.length > 0
            ? bossEntry.others
            : parsed.others);
    const pureBossName = parsed.bossName;

    if (bossEntry && bossEntry.isBlankRow) {
        return ['', '', ''];
    }
    if (!pureBossName && (!others || others.length === 0)) {
        return ['', '', ''];
    }

    const me = ((bossEntry && bossEntry.charName) || '').trim();
    const filteredOthers = (others || []).filter(name => name !== me);
    const totalMembers = me ? [me, ...filteredOthers] : [...filteredOthers];

    if (totalMembers.length === 2) {
        return [totalMembers[0], '', totalMembers[1]];
    }

    return [
        totalMembers[0] || '',
        totalMembers[1] || '',
        totalMembers[2] || ''
    ];
}

function getLiveBossRowInfo(bossEntry, fallbackParty) {
    const serverName = bossEntry.serverName || (fallbackParty && fallbackParty.serverName) || 'scania';
    const charName = bossEntry.charName || '';
    const parsedInitial = parseBossSelectionText(bossEntry.bossName || '');
    let liveBossName = parsedInitial.bossName || '';
    let latestTime = '';
    let liveOthers = Array.isArray(bossEntry.others) ? bossEntry.others.slice() : parsedInitial.others.slice();

    const rows = getCharacterBossRows(serverName, charName);
    if (rows.length === 0) {
        return { bossName: liveBossName, latestTime, liveOthers };
    }

    let matchedRow = null;

    if (bossEntry.rowId) {
        matchedRow = rows.find(r => r.getAttribute('data-boss-row-id') === bossEntry.rowId) || null;
    }

    if (!matchedRow && liveBossName) {
        matchedRow = rows.find(r => {
            const colName = extractBossNameFromCell(r.querySelector('.boss-col'));
            return colName === liveBossName;
        }) || null;
    }

    if (matchedRow) {
        const updatedName = extractBossNameFromCell(matchedRow.querySelector('.boss-col'));
        if (updatedName) {
            liveBossName = updatedName;
        }

        const partyCol = matchedRow.querySelector('.party-col');
        if (partyCol) {
            const currentMembers = extractMembersFromPartyCol(partyCol);
            if (currentMembers.length > 0) {
                liveOthers = currentMembers;
            }
        }

        const timeInputs = Array.from(matchedRow.querySelectorAll('.num-col .time-input'));
        for (let i = timeInputs.length - 1; i >= 0; i--) {
            const val = String(timeInputs[i].value || timeInputs[i].getAttribute('value') || '').trim();
            if (val) {
                latestTime = val;
                break;
            }
        }
    }

    return { bossName: liveBossName, latestTime, liveOthers };
}

function refreshPartyBossTableIfVisible() {
    injectPartyBossTabStyles();
    const partyPane = document.getElementById('partyBossPane');
    if (!partyPane || partyBossList.length === 0) return;

    const savedActiveIdx = parseInt(localStorage.getItem('mapleActivePartyIdx') || '0', 10);
    const targetIdx = (!isNaN(savedActiveIdx) && savedActiveIdx >= 0 && savedActiveIdx < partyBossList.length)
        ? savedActiveIdx
        : 0;

    switchPartyDetail(targetIdx, false);
    schedulePartyBossStorageSave(150);
}

function switchPartyDetail(idx, shouldSwitchMenu = true) {
    injectPartyBossTabStyles();

    if (shouldSwitchMenu) {
        switchMenu('partyBoss');
    }

    const party = partyBossList[idx];
    const pane = document.getElementById('partyBossPane');
    if (!party || !pane) return;

    ensureGroupIds(party);
    ensurePartyRewardRowsMap(party);
    localStorage.setItem('mapleActivePartyIdx', String(idx));

    let detailArea = document.getElementById('partyDetailArea');
    if (!detailArea) {
        detailArea = document.createElement('div');
        detailArea.id = 'partyDetailArea';
        detailArea.className = 'party-detail-area';
        pane.appendChild(detailArea);
    }

    const bosses = Array.isArray(party.bosses) ? party.bosses : [];

    const rowsHtml = bosses.map((b, bIdx) => {
        const parsedFallback = parseBossSelectionText(b.bossName || '');
        const liveInfo = b.isBlankRow
            ? { bossName: '', latestTime: '', liveOthers: [] }
            : getLiveBossRowInfo(b, party);
        const pureBossName = b.isBlankRow ? '' : (liveInfo.bossName || parsedFallback.bossName || '');
        const slots = buildPartySlots(b, party, liveInfo.liveOthers);
        const safeMemo = escapeHtmlText(b.memo || '');
        const bossFontColor = getBossCellGroupColor(party, b);
        const bossCellStyle = bossFontColor
            ? `color: ${escapeHtmlText(bossFontColor)}; font-weight: bold; cursor: pointer;`
            : `cursor: pointer;`;

        return `
            <tr class="party-boss-row" data-boss-idx="${bIdx}">
                <td class="party-boss-name-cell" style="${bossCellStyle}" title="더블클릭하여 그룹 선택">${escapeHtmlText(pureBossName)}</td>
                <td>${escapeHtmlText(slots[0])}</td>
                <td>${escapeHtmlText(slots[1])}</td>
                <td>${escapeHtmlText(slots[2])}</td>
                <td>${b.isBlankRow ? '' : escapeHtmlText(liveInfo.latestTime)}</td>
                <td>
                    <textarea
                        rows="1"
                        class="party-memo-input"
                        oninput="autoGrowPartyMemo(this); updatePartyBossMemo(${idx}, ${bIdx}, this.value)"
                    >${safeMemo}</textarea>
                </td>
            </tr>
        `;
    }).join('');

    const orderedTopRows = getOrderedTopRewardRows(party);
    party.exclusiveReward = getRewardTextByKey(party, 'row-0', new Date());

    const topRowsHtml = orderedTopRows.map((rowItem, topRowIdx) => {
        const rewardKey = rowItem.rewardKey;
        const rowRewardText = escapeHtmlText(getRewardTextByKey(party, rewardKey, new Date()));

        if (rowItem.isMultiGroup) {
            const grpNameSafe = escapeHtmlText(rowItem.groupName || '이름 없음');
            const grpColorSafe = escapeHtmlText(rowItem.accentColor || '#ffe599');
            return `
                <tr data-reward-key="${escapeHtmlText(rewardKey)}" data-top-row-idx="${topRowIdx}">
                    <th style="cursor:default; user-select:none;">이번 주 <span style="color:${grpColorSafe};">${grpNameSafe}</span> 보상독식</th>
                    <th class="party-reward-cell" style="background-color:${grpColorSafe}; color:#000000; font-weight:normal; cursor:default; user-select:none;"><span>${rowRewardText}</span></th>
                </tr>
            `;
        }

        return `
            <tr data-reward-key="${escapeHtmlText(rewardKey)}" data-top-row-idx="${topRowIdx}">
                <th style="cursor:default; user-select:none;">이번 주 보상독식</th>
                <th class="party-reward-cell" style="cursor:default; user-select:none;"><span>${rowRewardText}</span></th>
            </tr>
        `;
    }).join('');

    detailArea.innerHTML = `
        <div class="party-detail-header">
            <div class="party-detail-title">${escapeHtmlText(party.partyName)}</div>
            <button type="button" class="party-group-btn" onclick="openPartyGroupModalBox(event, ${idx})">+그룹화</button>
        </div>

        <table class="party-top-table">
            <colgroup>
                <col style="width: 65%;">
                <col style="width: 35%;">
            </colgroup>
            <thead>
                ${topRowsHtml}
            </thead>
        </table>

        <table class="party-main-table">
            <tbody>
                ${rowsHtml}
            </tbody>
        </table>
    `;

    detailArea.querySelectorAll('.party-top-table tr').forEach(topTr => {
        const rewardKey = topTr.dataset.rewardKey || 'row-0';
        const topRowIdx = parseInt(topTr.dataset.topRowIdx || '0', 10);
        const firstColTh = topTr.querySelector('th:first-child');
        const rewardCell = topTr.querySelector('th:last-child, td:last-child');

        if (firstColTh) {
            firstColTh.addEventListener('contextmenu', function(e) {
                e.preventDefault();
                e.stopPropagation();
                showPartyTopRowContextMenu(e, idx, topRowIdx);
            });
        }

        if (rewardCell) {
            rewardCell.addEventListener('contextmenu', function(e) {
                e.preventDefault();
                e.stopPropagation();
                openExclusiveRotationPopup(e, idx, rewardKey);
            });
        }
    });

    detailArea.querySelectorAll('.party-memo-input').forEach(autoGrowPartyMemo);

    detailArea.querySelectorAll('.party-main-table tbody tr').forEach(tr => {
        const bIdx = parseInt(tr.dataset.bossIdx, 10);

        const firstColCell = tr.querySelector('td:first-child');
        if (firstColCell) {
            firstColCell.addEventListener('dblclick', function(e) {
                e.preventDefault();
                e.stopPropagation();
                openPartyGroupSelectDropdown(e, idx, bIdx);
            });
        }

        tr.addEventListener('contextmenu', function(e) {
            e.preventDefault();
            e.stopPropagation();
            showPartyTableContextMenu(e, idx, bIdx);
        });
    });
}

// 메모: 엔터로 줄이 늘어나고 백스페이스로 줄어듦 (한 행의 높이만 변하므로 교차색상은 그대로)
const PARTY_MEMO_LINE_HEIGHT = 22; // .party-memo-input 의 line-height(px)와 같아야 함

function autoGrowPartyMemo(el) {
    el.style.height = 'auto';
    const wrapped = Math.round(el.scrollHeight / PARTY_MEMO_LINE_HEIGHT);   // 긴 글이 자동 줄바꿈된 경우
    const lines = Math.max(el.value.split('\n').length, wrapped, 1);       // 엔터로 만든 빈 줄 포함
    el.style.height = (lines * PARTY_MEMO_LINE_HEIGHT) + 'px';
}

function updatePartyBossMemo(partyIdx, bossIdx, value) {
    if (!partyBossList[partyIdx] || !Array.isArray(partyBossList[partyIdx].bosses)) return;
    if (!partyBossList[partyIdx].bosses[bossIdx]) return;
    partyBossList[partyIdx].bosses[bossIdx].memo = value;
    schedulePartyBossStorageSave(150);
}

document.addEventListener('click', function(e) {
    removePartyTopRowContextMenu();
    removePartyTableContextMenu();

    const groupDropdown = document.getElementById('partyGroupSelectDropdown');
    if (groupDropdown && !groupDropdown.contains(e.target) && !e.target.closest('.party-main-table tbody tr td:first-child')) {
        removePartyGroupSelectDropdown();
    }

    const groupBox = document.getElementById('partyGroupModalBox');
    if (groupBox && groupBox.style.display !== 'none') {
        if (!groupBox.contains(e.target) && !e.target.closest('.party-group-btn')) {
            groupBox.style.display = 'none';
            groupingPartyIdx = null;
            editingGroupItemIdx = null;
        }
    }

    const rotationPopup = document.getElementById('partyRotationPopup');
    if (rotationPopup && rotationPopup.style.display !== 'none') {
        if (!rotationPopup.contains(e.target) && !e.target.closest('.party-top-table th:last-child, .party-top-table td:last-child')) {
            rotationPopup.style.display = 'none';
            editingRotationPartyIdx = null;
            editingRotationKey = 'row-0';
        }
    }

    const renameBox = document.getElementById('partyCardRenameBox');
    if (renameBox && renameBox.style.display !== 'none') {
        if (!renameBox.contains(e.target) && !e.target.closest('.party-card-item')) {
            renameBox.style.display = 'none';
            editingPartyCardIdx = null;
        }
    }

    const box = document.getElementById('partyRegisterBox');
    if (!box || box.style.display === 'none') return;

    const clickedInsideBox = box.contains(e.target);
    const clickedRegisterBtn = e.target.closest('.party-register-btn');

    if (!clickedInsideBox && !clickedRegisterBtn) {
        closePartyRegisterBox();
    }
});

document.addEventListener('DOMContentLoaded', function() {
    injectPartyBossTabStyles();
    loadPartyBossData();
});