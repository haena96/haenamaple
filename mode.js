/* =========================================================
    [모드 관리 + 저장소 분리]  ※ 반드시 index.html 에서 가장 먼저 로드
    - 신나공 모드: 기존 키 그대로 사용 (기존 데이터 100% 유지)
    - 초웅 모드  : 모든 localStorage 키 앞에 'choung::' 를 자동으로 붙여 저장
    - 기존 스크립트(boss.js, mvp.js, account.js ...)는 수정 없이
      localStorage.getItem / setItem 을 그대로 쓰면 현재 모드 데이터만 읽고 씁니다.
   ========================================================= */
(function () {
    'use strict';

    var MODE_KEY = 'mapleAppMode';        // 현재 모드 (두 모드 공통, 접두어 없음)
    var LAST_MENU_KEY = 'mapleLastMenu';  // 모드별 마지막 메뉴 (접두어 적용됨)
    var CHOUNG_PREFIX = 'choung::';

    // 두 모드가 같이 쓰길 원하는 키가 있으면 여기에 추가 (기본: 없음 = 완전 분리)
    //  · account_api_boss_list_shared_v1 = 재화관리 '보스설정' 창(보스 이미지/결정석 가격)만 신나공·초웅 공용
   // mode.js
var SHARED_KEYS = [
    MODE_KEY,
    'account_api_boss_list_shared_v1',
    'maple_sunday_events_archive_v1',
    'mapleNexonApiKeysAll_v1'
];

    var ls;
    try { ls = window.localStorage; } catch (e) { ls = null; }
    if (!ls) {
        window.MapleMode = {
            id: 'shinnagong', isChoung: false, choungCharacters: {}, choungFrameCharacters: [],
            pick: function (a) { return a; }, switchTo: function () {},
            getApiKeys: function () { return { primaryIdKey: '', secondIdKey: '' }; }, setApiKeys: function () {}
        };
        return;
    }

    var proto = Storage.prototype;
    var rawGet = proto.getItem;
    var rawSet = proto.setItem;
    var rawRemove = proto.removeItem;
    var rawKey = proto.key;
    var rawClear = proto.clear;
    var lenDesc = Object.getOwnPropertyDescriptor(proto, 'length');
    var rawLen = function () { return lenDesc.get.call(ls); };

    // ★ 초웅 모드 캐릭터 목록 (체크리스트 · 가계부 · API 모두 이 목록 하나를 공유)
    //   이름을 바꾸거나 추가하면 체크리스트 캐릭터 목록이 다음 새로고침 때 자동으로 교체됩니다.
    var CHOUNG_CHARACTERS = {
        scania: ['초웅', '뿌엉', '쪼웅', '뿌시공', '미칼'],
        farming: ['미스터출', '과숙', '난태영', '괜출']
    };
    // 가계부 액자(최대 6개) · API.js 액자별 캐릭터. 액자 번호 0~5 순서 (초웅 계정 캐릭터만, 남는 칸은 ???)
    var CHOUNG_FRAME_CHARACTERS = ['초웅', '뿌엉', '쪼웅', '뿌시공', '미칼'];

    var mode = 'shinnagong';
    try { if (rawGet.call(ls, MODE_KEY) === 'choung') mode = 'choung'; } catch (e) {}
    var isChoung = mode === 'choung';

    function isShared(k) { return SHARED_KEYS.indexOf(k) !== -1; }
    function phys(k) {
        k = String(k);
        if (isShared(k)) return k;
        return isChoung ? CHOUNG_PREFIX + k : k;
    }
    function allRawKeys() {
        var out = [];
        for (var i = 0, n = rawLen(); i < n; i++) out.push(rawKey.call(ls, i));
        return out;
    }
    // 현재 모드에서 "보이는" 키 (접두어 제거된 논리 키)
    function visibleKeys() {
        return allRawKeys().filter(function (k) {
            if (k === null) return false;
            if (isChoung) return k.indexOf(CHOUNG_PREFIX) === 0;
            return k.indexOf(CHOUNG_PREFIX) !== 0 && !isShared(k);
        }).map(function (k) { return isChoung ? k.slice(CHOUNG_PREFIX.length) : k; });
    }

    proto.getItem = function (k) {
        return this === ls ? rawGet.call(this, phys(k)) : rawGet.call(this, k);
    };
    proto.setItem = function (k, v) {
        return this === ls ? rawSet.call(this, phys(k), v) : rawSet.call(this, k, v);
    };
    proto.removeItem = function (k) {
        return this === ls ? rawRemove.call(this, phys(k)) : rawRemove.call(this, k);
    };
    proto.key = function (i) {
        if (this !== ls) return rawKey.call(this, i);
        var list = visibleKeys();
        return i >= 0 && i < list.length ? list[i] : null;
    };
    proto.clear = function () {
        if (this !== ls) return rawClear.call(this);
        // 현재 모드 데이터만 삭제 (다른 모드 데이터는 보호)
        visibleKeys().forEach(function (k) { rawRemove.call(ls, phys(k)); });
    };
    Object.defineProperty(proto, 'length', {
        configurable: true,
        get: function () { return this === ls ? visibleKeys().length : lenDesc.get.call(this); }
    });

    // ---- 넥슨 Open API 키 4개 (신나공 / 신나공 파밍캐 / 초웅 / 초웅 파밍캐) ----
    // 코드에는 키를 넣지 않고, 사이드바 'API키 설정' 팝업에서 입력한 값을 localStorage에만 저장합니다.
    var ALL_API_KEYS_STORE = 'mapleNexonApiKeysAll_v1';
    function cleanKey(v) { return String(v || '').trim(); }

    function readAllApiKeys() {
        var o = {};
        try { o = JSON.parse(rawGet.call(ls, ALL_API_KEYS_STORE) || '{}') || {}; } catch (e) {}
        return {
            shin: cleanKey(o.shin),
            shinFarm: cleanKey(o.shinFarm),
            choung: cleanKey(o.choung),
            choungFarm: cleanKey(o.choungFarm)
        };
    }
    function writeAllApiKeys(obj) {
        obj = obj || {};
        rawSet.call(ls, ALL_API_KEYS_STORE, JSON.stringify({
            shin: cleanKey(obj.shin),
            shinFarm: cleanKey(obj.shinFarm),
            choung: cleanKey(obj.choung),
            choungFarm: cleanKey(obj.choungFarm)
        }));
    }
    // 현재 모드 기준으로 primary / second 로 변환 (기존 파일들과 호환)
    function readApiKeys() {
        var a = readAllApiKeys();
        return isChoung
            ? { primaryIdKey: a.choung, secondIdKey: a.choungFarm }
            : { primaryIdKey: a.shin, secondIdKey: a.shinFarm };
    }
    function writeApiKeys(primary, second) {
        var a = readAllApiKeys();
        if (isChoung) {
            if (primary !== undefined) a.choung = primary;
            if (second !== undefined) a.choungFarm = second;
        } else {
            if (primary !== undefined) a.shin = primary;
            if (second !== undefined) a.shinFarm = second;
        }
        writeAllApiKeys(a);
    }
    if (isChoung) {
        var storedKeys = readApiKeys();
        if (storedKeys.primaryIdKey) window.MAPLE_NEXON_API_KEY = storedKeys.primaryIdKey;
    }

    // 새로고침 전에 저장해 둔 "이 모드에서 마지막으로 보던 메뉴"를 미리 읽어 둠
    // (Checklist.js 가 부팅하면서 switchMenu('home')을 호출해 덮어쓰기 전에 확보)
    var initialMenu = null;
    try { initialMenu = rawGet.call(ls, phys(LAST_MENU_KEY)); } catch (e) {}

    window.MapleMode = {
        id: mode,
        isChoung: isChoung,
        initialMenu: initialMenu,
        // 신나공 모드(접두어 없는 원본) 값을 초웅 모드에서도 읽어야 할 때 사용 (읽기 전용)
        peekShinnagong: function (k) { try { return rawGet.call(ls, String(k)); } catch (e) { return null; } },
        choungCharacters: CHOUNG_CHARACTERS,
        choungFrameCharacters: CHOUNG_FRAME_CHARACTERS,
        LAST_MENU_KEY: LAST_MENU_KEY,
        // MapleMode.pick(신나공용 값, 초웅용 값)
        pick: function (shinValue, choungValue) { return isChoung ? choungValue : shinValue; },
        getApiKeys: readApiKeys,
        getAllApiKeys: readAllApiKeys,
        setAllApiKeys: writeAllApiKeys,
        setApiKeys: writeApiKeys,
        switchTo: function (nextMode) {
            nextMode = nextMode === 'choung' ? 'choung' : 'shinnagong';
            if (nextMode === mode) return;
            try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
            setTimeout(function () {
                try { rawSet.call(ls, MODE_KEY, nextMode); } catch (e) {}
                try { sessionStorage.removeItem('activeNavTab'); } catch (e) {}
                location.reload();
            }, 60);
        }
    };
    window.isChoungMapleMode = isChoung; // Checklist.js 호환

    document.documentElement.setAttribute('data-maple-mode', mode);
    document.title = isChoung ? '초웅의 메이플 대시보드' : '신나공의 메이플 대시보드';
})();