/* =========================================================
    [마스터 규격] 내비게이션 & 메뉴 제어
    - 모드(신나공/초웅)는 mode.js(MapleMode)가 관리하고, 저장소는 모드별로 자동 분리됨
    - 모드 전환 = 해당 모드 데이터로 페이지를 다시 불러오는 방식 (데이터 섞임 방지)
   ========================================================= */
const profileImgEl = typeof document !== "undefined" ? document.getElementById("sidebarProfileImg") : null;
const DEFAULT_PROFILE_IMG = (profileImgEl && profileImgEl.getAttribute("src")) || "";
const CHOUNG_PROFILE_IMG = (profileImgEl && profileImgEl.getAttribute("data-choung-src")) || "";

if (typeof window.ONE_WEEK_MS === "undefined") {
    window.ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;
}

let isChoungMapleMode = !!(window.MapleMode && window.MapleMode.isChoung);

function applyChoungMapleVisualState(active) {
    isChoungMapleMode = !!active;
    window.isChoungMapleMode = isChoungMapleMode;

    const sidebarTitle = document.querySelector("aside .site-title");
    const profileImg = document.getElementById("sidebarProfileImg");
    const bottomLink = document.getElementById("switchChoungMaple");

    document.body.classList.toggle("mode-choung", isChoungMapleMode);

    if (isChoungMapleMode) {
        if (profileImg && CHOUNG_PROFILE_IMG) profileImg.src = CHOUNG_PROFILE_IMG;
        if (sidebarTitle) sidebarTitle.textContent = "초웅의 메이플";
        if (bottomLink) bottomLink.textContent = "🍒 신나공의 메이플";
    } else {
        if (profileImg && DEFAULT_PROFILE_IMG) profileImg.src = DEFAULT_PROFILE_IMG;
        if (sidebarTitle) sidebarTitle.textContent = "신나공의 메이플";
        if (bottomLink) bottomLink.textContent = "🍒 초웅의 메이플";
    }
}

// 하단 링크: 현재 모드의 반대 모드로 전환
function toggleChoungMaple(event) {
    if (event) event.preventDefault();
    if (!window.MapleMode) {
        alert('mode.js 파일이 로드되지 않았습니다.\nmode.js를 index.html과 같은 폴더에 넣었는지 확인해 주세요.');
        return;
    }
    window.MapleMode.switchTo(isChoungMapleMode ? 'shinnagong' : 'choung');
}

// 페이지가 그려지기 전에 모드별 프로필/타이틀을 바로 적용 (깜빡임 방지)
applyChoungMapleVisualState(isChoungMapleMode);

/* ---- 모드별 "마지막 메뉴" 기억 (키는 localStorage 분리 규칙에 따라 모드마다 따로 저장됨) ---- */
const LAST_MENU_KEY = (window.MapleMode && window.MapleMode.LAST_MENU_KEY) || 'mapleLastMenu';
const RESTORABLE_MENUS = ['home', 'boss', 'partyBoss', 'mvpMain', 'mvpCalc', 'account'];
let persistLastMenu = false;      // 자동 부팅 호출이 끝나기 전에는 저장하지 않음
let userInteracted = false;       // 사용자가 직접 조작했는가

['pointerdown', 'keydown'].forEach(evt => {
    document.addEventListener(evt, () => { userInteracted = true; persistLastMenu = true; }, true);
});
window.addEventListener('load', () => setTimeout(() => { persistLastMenu = true; }, 800));

function saveLastMenu(menuName) {
    // 새로고침/모드 전환 시 항상 홈 대시보드를 1순번으로 띄우기 위해 마지막 메뉴 저장을 비활성화
    return;
}

function restoreLastMenu() {
    if (userInteracted) return;
    if (typeof switchMenu === 'function') {
        switchMenu('home');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    restoreLastMenu();
    // Checklist.js 등이 늦게 홈으로 되돌리는 경우를 대비해 한 번 더 보정
    window.addEventListener('load', () => setTimeout(restoreLastMenu, 0));
});

// 🔑 API키 설정: 클릭한 위치에 입력 팝업 표시 (4개 키 한 번에 관리)
function closeApiKeyPopup() {
    const old = document.getElementById('apiKeyPopup');
    if (old) old.remove();
    document.removeEventListener('mousedown', onApiKeyPopupOutside, true);
    document.removeEventListener('keydown', onApiKeyPopupEsc, true);
}
function onApiKeyPopupOutside(e) {
    const pop = document.getElementById('apiKeyPopup');
    if (pop && !pop.contains(e.target)) closeApiKeyPopup();
}
function onApiKeyPopupEsc(e) {
    if (e.key === 'Escape') closeApiKeyPopup();
}

function openApiKeyPopup(event) {
    if (event) event.preventDefault();
    if (!window.MapleMode || !window.MapleMode.getAllApiKeys) {
        alert('mode.js 파일이 로드되지 않았습니다.');
        return;
    }
    if (document.getElementById('apiKeyPopup')) { closeApiKeyPopup(); return; }

    const keys = window.MapleMode.getAllApiKeys();
    const rows = [
        ['shin', '신나공'],
        ['shinFarm', '신나공 파밍캐'],
        ['choung', '초웅'],
        ['choungFarm', '초웅 파밍캐']
    ];

    const pop = document.createElement('div');
    pop.id = 'apiKeyPopup';
    pop.className = 'api-key-popup';
    pop.innerHTML =
        '<div class="api-key-title">🔑 API키 설정</div>' +
        rows.map(function (r) {
            return '<label class="api-key-row"><span>' + r[1] + '</span>' +
                '<input type="password" data-key="' + r[0] + '" placeholder="live_..." autocomplete="off" spellcheck="false"></label>';
        }).join('') +
        '<label class="api-key-show"><input type="checkbox" id="apiKeyShow"> 키 보기</label>' +
        '<div class="api-key-btns">' +
        '<button type="button" class="api-key-save">저장</button>' +
        '<button type="button" class="api-key-cancel">취소</button></div>';
    document.body.appendChild(pop);

    pop.querySelectorAll('input[data-key]').forEach(function (inp) {
        inp.value = keys[inp.getAttribute('data-key')] || '';
    });
    pop.querySelector('#apiKeyShow').addEventListener('change', function (e) {
        pop.querySelectorAll('input[data-key]').forEach(function (inp) {
            inp.type = e.target.checked ? 'text' : 'password';
        });
    });
    pop.querySelector('.api-key-cancel').addEventListener('click', closeApiKeyPopup);
    pop.querySelector('.api-key-save').addEventListener('click', function () {
        const next = {};
        pop.querySelectorAll('input[data-key]').forEach(function (inp) {
            next[inp.getAttribute('data-key')] = inp.value.trim();
        });
        window.MapleMode.setAllApiKeys(next);
        closeApiKeyPopup();
        location.reload(); // 새 키로 다시 불러오기
    });

    // 클릭한 지점에 띄우되, 화면 밖으로 나가지 않게 보정
    const x = event ? event.clientX : 20;
    const y = event ? event.clientY : 20;
    const w = pop.offsetWidth, h = pop.offsetHeight;
    pop.style.left = Math.max(8, Math.min(x, window.innerWidth - w - 8)) + 'px';
    pop.style.top = Math.max(8, Math.min(y, window.innerHeight - h - 8)) + 'px';

    setTimeout(function () {
        document.addEventListener('mousedown', onApiKeyPopupOutside, true);
        document.addEventListener('keydown', onApiKeyPopupEsc, true);
    }, 0);
}

function setSubMenuExpanded(parentLi, expand) {
    if (!parentLi) return;
    const subMenu = parentLi.querySelector('.sub-menu');

    if (expand) {
        parentLi.classList.add('open');
        if (subMenu) {
            subMenu.style.maxHeight = subMenu.scrollHeight + 'px';
        }
    } else {
        if (subMenu) {
            subMenu.style.maxHeight = subMenu.scrollHeight + 'px';
            requestAnimationFrame(() => {
                parentLi.classList.remove('open');
                subMenu.style.maxHeight = '0px';
            });
        } else {
            parentLi.classList.remove('open');
        }
    }
}

document.addEventListener("DOMContentLoaded", function() {
    document.querySelectorAll('.has-sub.open').forEach(li => setSubMenuExpanded(li, true));
});

function toggleSubMenu(event) {
    event.preventDefault();
    const parentLi = event.currentTarget.closest('.has-sub');
    const willOpen = !parentLi.classList.contains('open');
    setSubMenuExpanded(parentLi, willOpen);
    if (willOpen) {
        switchMenu('boss', { keepSubMenuState: true });
    }
}

function toggleMvpSubMenu(event) {
    event.preventDefault();
    const parentLi = event.currentTarget.closest('.has-sub');
    const willOpen = !parentLi.classList.contains('open');
    setSubMenuExpanded(parentLi, willOpen);
    if (willOpen) {
        switchMenu('mvpMain', { keepSubMenuState: true });
    }
}

function toggleFinanceSubMenu(event) {
    event.preventDefault();
    switchMenu('account');
}

function switchMenu(menuName, options = {}) {
    const keepSubMenuState = !!options.keepSubMenuState;

    document.querySelectorAll('.menu-list a').forEach(a => a.classList.remove('active'));
    document.querySelectorAll('.sub-menu a').forEach(a => a.classList.remove('sub-active'));

    const paneIds = [
        'homePane',
        'bossMainContainer',
        'partyBossPane',
        'mvpPane',
        'mvpCalcPane',
        'accountPane',
        'itemRecordPane',
        'itemPane'
    ];

    paneIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.classList.remove('active');
            el.style.display = 'none';
        }
    });

    const mainContainer = document.getElementById('mainContainer');
    if (mainContainer) {
        mainContainer.className = '';
    }

    if (menuName === 'home' || menuName === 'choungMaple') {
        const homeEl = document.getElementById('homePane');
        if (homeEl) {
            homeEl.classList.add('active');
            homeEl.style.display = 'block';
        }
        mainContainer?.classList.add('theme-home');
    } else if (menuName === 'boss') {
        const menuEl = document.getElementById('menuBoss');
        menuEl?.classList.add('active');
        const parentLi = menuEl?.closest('.has-sub');
        if (!keepSubMenuState && parentLi) {
            setSubMenuExpanded(parentLi, true);
        }
        const savedServer = localStorage.getItem('mapleActiveServer') || 'scania';
        const activeServer = (savedServer === 'farming') ? 'farming' : 'scania';
        const subIdMap = {
            scania: 'subScania',
            farming: 'subFarming'
        };
        document.getElementById(subIdMap[activeServer] || 'subScania')?.classList.add('sub-active');
        const bossMain = document.getElementById('bossMainContainer');
        if (bossMain) {
            bossMain.classList.add('active');
            bossMain.style.display = 'block';
        }
        mainContainer?.classList.add('theme-boss');
    } else if (menuName === 'partyBoss') {
        injectPartyBossTabStyles();
        const menuEl = document.getElementById('menuBoss');
        menuEl?.classList.add('active');
        const parentLi = menuEl?.closest('.has-sub');
        if (!keepSubMenuState && parentLi) {
            setSubMenuExpanded(parentLi, true);
        }
        document.getElementById('subPartyBoss')?.classList.add('sub-active');
        const partyEl = document.getElementById('partyBossPane');
        if (partyEl) {
            partyEl.classList.add('active');
            partyEl.style.display = 'block';
        }
        mainContainer?.classList.add('theme-boss');
        if (typeof refreshPartyBossTableIfVisible === 'function') {
            refreshPartyBossTableIfVisible();
        }
    } else if (menuName === 'mvpMain') {
        if (typeof ensureMvpPaneHtml === 'function') ensureMvpPaneHtml();
        const menuEl = document.getElementById('menuMvp');
        menuEl?.classList.add('active');
        const parentLi = menuEl?.closest('.has-sub');
        if (!keepSubMenuState && parentLi) {
            setSubMenuExpanded(parentLi, true);
        }
        document.getElementById('subMvpMain')?.classList.add('sub-active');
        const mvpEl = document.getElementById('mvpPane');
        if (mvpEl) {
            mvpEl.classList.add('active');
            mvpEl.style.display = 'block';
        }
        if (typeof syncThirdRowCardHeights === 'function') {
            requestAnimationFrame(() => syncThirdRowCardHeights());
        }
        mainContainer?.classList.add('theme-mvp');
    } else if (menuName === 'mvpCalc') {
        const menuEl = document.getElementById('menuMvp');
        menuEl?.classList.add('active');
        const parentLi = menuEl?.closest('.has-sub');
        if (!keepSubMenuState && parentLi) {
            setSubMenuExpanded(parentLi, true);
        }
        document.getElementById('subMvpCalc')?.classList.add('sub-active');
        const calcEl = document.getElementById('mvpCalcPane');
        if (calcEl) {
            calcEl.classList.add('active');
            calcEl.style.display = 'flex';
        }
        mainContainer?.classList.add('theme-mvp');
    } else if (menuName === 'account') {
        const menuEl = document.getElementById('menuFinance');
        menuEl?.classList.add('active');
        const accEl = document.getElementById('accountPane');
        if (accEl) {
            accEl.classList.add('active');
            accEl.style.display = 'block';
        }
        mainContainer?.classList.add('theme-account');
    }

    saveLastMenu(menuName === 'choungMaple' ? 'home' : menuName);
}