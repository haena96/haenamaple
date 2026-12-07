(function applyMvpStylesFromJs() {
    const styleId = 'mvp-dynamic-style';
    const existingStyle = document.getElementById(styleId);
    if (existingStyle) existingStyle.remove();

    const styleEl = document.createElement('style');
    styleEl.id = styleId;
    styleEl.textContent = `
/* ==========================================
    📌 MVP메인 카드 · 1단 · 3단 스타일 (1100px 본문 규격)
   ========================================== */
#mvpPane {
    width: 1100px;
    min-width: 1100px;
    max-width: 1100px;
    flex-shrink: 0;
    box-sizing: border-box;
}

.mvp-top-card {
    background-color: #ffffff;
    border: none;
    border-radius: 14px;
    padding: 15px;
    box-shadow: 0 4px 16px rgba(130, 108, 45, 0.07);
    width: 1100px;
    min-width: 1100px;
    max-width: 1100px;
    flex-shrink: 0;
    box-sizing: border-box;
    font-weight: normal;
    margin-bottom: 18px;
}

.mvp-top-summary-bar {
    display: grid;
    grid-template-columns: 160px 160px 250px 250px 250px;
    justify-content: center;
    width: 100%;
    min-width: 0;
    background-color: #ffffff;
    padding: 4px 0;
    box-sizing: border-box;
}

.mvp-top-stat {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 8px;
    padding: 4px 8px;
    border-right: 1px solid #e6dec8;
    min-width: 0;
}

.mvp-top-stat:last-child {
    border-right: none;
}

.mvp-top-label {
    font-size: 13px;
    font-weight: 600;
    color: #5e5242;
    white-space: nowrap;
}

.mvp-top-value {
    font-size: 20px;
    font-weight: 700;
    color: #5e5242;
    line-height: 1.2;
    white-space: nowrap;
}

#mvpTargetTier {
    cursor: pointer;
    user-select: none;
}

/* ==========================================
    📌 MVP메인 2단 카드 전용 디자인
   ========================================== */
.mvp-bottom-card {
    background-color: #ffffff;
    border: none;
    border-radius: 14px;
    padding: 16px;
    box-shadow: 0 4px 16px rgba(130, 108, 45, 0.07);
    width: 1100px;
    min-width: 1100px;
    max-width: 1100px;
    flex-shrink: 0;
    box-sizing: border-box;
    font-weight: normal;
}

.mvp-board-grid {
    display: flex;
    justify-content: space-between;
    align-items: stretch;
    gap: 12px;
    width: 1068px;
    min-width: 1068px;
    box-sizing: border-box;
}

.mvp-left-col {
    width: 224px;
    min-width: 224px;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    align-self: stretch;
    gap: 12px;
}

.mvp-right-pair {
    display: flex;
    align-items: stretch;
    gap: 12px;
    margin-left: auto;
    flex-shrink: 0;
}

.mvp-center-col,
.mvp-right-col {
    width: 410px;
    min-width: 410px;
    display: flex;
    flex-direction: column;
    align-self: stretch;
    flex-shrink: 0;
}

.mvp-bottom-card .mvp-side-table,
.mvp-bottom-card .mvp-week-table,
.mvp-bottom-card .mvp-forecast-table {
    width: 100%;
    min-width: 100%;
    border-collapse: collapse;
    border-spacing: 0;
    table-layout: fixed;
    font-size: 13px;
    color: #55493a;
    background-color: #fdfbf5;
    border: none !important;
    border-radius: 14px;
    box-shadow: none;
    overflow: hidden;
    padding: 10px 12px;
}

#mvpPane .mvp-bottom-card .mvp-payment-summary-table,
#mvpPane .mvp-bottom-card .mvp-payment-summary-table *,
#mvpPane .mvp-bottom-card .mvp-payment-summary-table *::before,
#mvpPane .mvp-bottom-card .mvp-payment-summary-table *::after {
    text-decoration: none !important;
    text-decoration-line: none !important;
    -webkit-text-decoration: none !important;
    -webkit-text-decoration-line: none !important;
    border-bottom: none !important;
    background-image: none !important;
    box-shadow: none !important;
    user-select: none !important;
    -webkit-user-select: none !important;
}

#mvpPane .mvp-bottom-card .mvp-payment-summary-table {
    flex: 0 0 auto;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 0;
    background-color: transparent !important;
    border: none !important;
    border-radius: 0;
    overflow: visible;
}

#mvpPane .mvp-bottom-card .mvp-payment-summary-table tbody {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
}

/* 주당 결제금액 · 1일작 기준 칩 배경 */
#mvpPane .mvp-bottom-card .mvp-payment-summary-table tbody tr {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    min-height: 52px;
    padding: 9px 14px;
    background-color: #f7f3e8 !important;
    border: 1px solid #dfd2b6 !important;
    border-radius: 999px;
    box-sizing: border-box;
}

#mvpPane .mvp-bottom-card .mvp-payment-summary-table th,
#mvpPane .mvp-bottom-card .mvp-payment-summary-table td,
#mvpPane .mvp-bottom-card .mvp-payment-summary-table th *,
#mvpPane .mvp-bottom-card .mvp-payment-summary-table td * {
    height: auto !important;
    padding: 0 !important;
    border: none !important;
    border-bottom: none !important;
    text-decoration: none !important;
    background-color: transparent !important;
    font-size: 14px !important;
    white-space: nowrap;
}

#mvpPane .mvp-bottom-card .mvp-payment-summary-table th {
    font-weight: 700;
    color: #4a3e2e;
    text-align: left !important;
}

#mvpPane .mvp-bottom-card .mvp-payment-summary-table tbody tr td:nth-child(2),
#mvpPane .mvp-bottom-card .mvp-payment-summary-table tbody tr td:nth-child(2) *,
#mvpPane .mvp-bottom-card table tr td:nth-child(2):has(#mvpWeeklyPaymentDisplay),
#mvpPane .mvp-bottom-card table tr td:nth-child(2):has(#mvpDailyStandardDisplay),
#mvpWeeklyPaymentDisplay,
#mvpDailyStandardDisplay {
    font-size: 14px !important;
    font-weight: 700 !important;
    color: #4a3e2e;
    text-align: right !important;
    text-decoration: none !important;
    border-bottom: none !important;
    justify-content: flex-end !important;
}

#mvpPane .mvp-bottom-card .mvp-tier-guide-box {
    margin-top: auto;
    width: 100%;
    background-color: #fdfbf5;
    border-radius: 14px;
    padding: 12px 10px;
    box-sizing: border-box;
}

#mvpPane .mvp-bottom-card .mvp-tier-guide-table,
#mvpPane .mvp-bottom-card .mvp-week-table,
#mvpPane .mvp-bottom-card .mvp-forecast-table {
    border-collapse: collapse !important;
    border-spacing: 0 !important;
    background-color: #fdfbf5 !important;
    border-radius: 14px !important;
    border: none !important;
    overflow: hidden;
}

#mvpPane .mvp-bottom-card .mvp-tier-guide-table {
    display: table !important;
    width: 100% !important;
    min-width: 100% !important;
    padding: 0 !important;
    margin: 0 !important;
    border-radius: 0 !important;
}

#mvpPane .mvp-bottom-card .mvp-week-table,
#mvpPane .mvp-bottom-card .mvp-forecast-table {
    flex: 1 1 auto;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    padding: 10px 12px 10px !important;
}

#mvpPane .mvp-bottom-card .mvp-week-table thead,
#mvpPane .mvp-bottom-card .mvp-week-table tbody,
#mvpPane .mvp-bottom-card .mvp-forecast-table thead,
#mvpPane .mvp-bottom-card .mvp-forecast-table tbody {
    display: table;
    width: 100%;
    table-layout: fixed;
    border-collapse: collapse;
    border-spacing: 0;
}

#mvpPane .mvp-bottom-card .mvp-week-table tbody,
#mvpPane .mvp-bottom-card .mvp-forecast-table tbody {
    flex: 1 1 auto;
}

#mvpPane .mvp-bottom-card .mvp-tier-guide-table thead tr,
#mvpPane .mvp-bottom-card .mvp-week-table thead tr,
#mvpPane .mvp-bottom-card .mvp-forecast-table thead tr {
    background-color: #8c7c64 !important;
}

#mvpPane .mvp-bottom-card .mvp-tier-guide-table thead th,
#mvpPane .mvp-bottom-card .mvp-week-table thead th,
#mvpPane .mvp-bottom-card .mvp-forecast-table thead th {
    height: 30px !important;
    padding: 5px 8px !important;
    line-height: 1.2 !important;
    vertical-align: middle !important;
    background-color: #8c7c64 !important;
    color: #ffffff !important;
    font-size: 13px !important;
    font-weight: 700 !important;
    text-align: center !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: 0 4px 0 #fdfbf5;
    box-sizing: border-box;
    white-space: nowrap;
}

#mvpPane .mvp-bottom-card .mvp-tier-guide-table thead th:first-child,
#mvpPane .mvp-bottom-card .mvp-week-table thead th:first-child,
#mvpPane .mvp-bottom-card .mvp-forecast-table thead th:first-child {
    border-top-left-radius: 8px !important;
    border-bottom-left-radius: 8px !important;
}

#mvpPane .mvp-bottom-card .mvp-tier-guide-table thead th:last-child,
#mvpPane .mvp-bottom-card .mvp-week-table thead th:last-child,
#mvpPane .mvp-bottom-card .mvp-forecast-table thead th:last-child {
    border-top-right-radius: 8px !important;
    border-bottom-right-radius: 8px !important;
}

#mvpPane .mvp-bottom-card .mvp-tier-guide-table tbody tr,
#mvpPane .mvp-bottom-card .mvp-week-table tbody tr,
#mvpPane .mvp-bottom-card .mvp-forecast-table tbody tr {
    border: none !important;
    border-bottom: none !important;
}

#mvpPane .mvp-bottom-card .mvp-tier-guide-table tbody tr:nth-child(odd) td,
#mvpPane .mvp-bottom-card .mvp-week-table tbody tr:nth-child(odd) td,
#mvpPane .mvp-bottom-card .mvp-forecast-table tbody tr:nth-child(odd) td {
    background-color: #fdfbf5 !important;
}

#mvpPane .mvp-bottom-card .mvp-tier-guide-table tbody tr:nth-child(even) td,
#mvpPane .mvp-bottom-card .mvp-week-table tbody tr:nth-child(even) td,
#mvpPane .mvp-bottom-card .mvp-forecast-table tbody tr:nth-child(even) td {
    background-color: #f7f3e8 !important;
}

#mvpPane .mvp-bottom-card .mvp-tier-guide-table tbody td,
#mvpPane .mvp-bottom-card .mvp-week-table tbody td,
#mvpPane .mvp-bottom-card .mvp-forecast-table tbody td {
    height: 31px !important;
    padding: 4px 6px !important;
    line-height: 1.25 !important;
    font-size: 13px !important;
    font-weight: 500;
    color: #55493a;
    text-align: center;
    vertical-align: middle;
    border: none !important;
    border-radius: 0 !important;
    box-sizing: border-box;
    white-space: nowrap;
}

#mvpPane .mvp-bottom-card .mvp-week-table tbody td:not(:first-child),
#mvpPane .mvp-bottom-card .mvp-forecast-table tbody td:not(:first-child) {
    border-left: 1px solid #dfd2b6 !important;
}

#mvpPane .mvp-bottom-card .mvp-tier-guide-table tbody td,
#mvpPane .mvp-bottom-card .mvp-tier-guide-table tbody td:not(:first-child) {
    border-left: none !important;
    border-right: none !important;
    height: 30px !important;
    padding: 3px 4px !important;
}

#mvpPane .mvp-bottom-card .mvp-tier-guide-table tbody td:first-child,
#mvpPane .mvp-bottom-card .mvp-week-table tbody td:first-child,
#mvpPane .mvp-bottom-card .mvp-forecast-table tbody td:first-child {
    font-weight: 700;
    color: #4a3e2e;
}

.mvp-bottom-card .mvp-week-label-col {
    width: 24%;
}

.mvp-cell-input {
    width: 100%;
    height: 100%;
    border: none;
    background: transparent;
    color: #5e5242;
    font-size: 13px;
    font-weight: 500;
    text-align: center;
    outline: none;
    padding: 0 2px;
}

.mvp-cell-input.mvp-align-right {
    text-align: center;
    padding-right: 2px;
}

.mvp-cell-input:focus {
    background-color: #fff8dc;
}

.mvp-cell-display {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #5e5242;
    font-size: 13px;
    font-weight: 500;
    line-height: 1.2;
    padding: 0 2px;
    user-select: none;
    cursor: default;
    box-sizing: border-box;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.mvp-bottom-card .mvp-cell-display {
    background-color: transparent !important;
    color: #55493a;
    font-size: 13px;
    line-height: 1.25;
    padding: 0 4px;
}

.mvp-cell-display.mvp-align-right {
    justify-content: center;
    text-align: center;
    padding-right: 2px;
}

/* ==========================================
    📌 3단 카드 영역: 양쪽 카드 높이 동기화 + 스크롤바 숨김(마우스 스크롤 유지)
   ========================================== */
.mvp-third-row {
    display: flex;
    flex-direction: row;
    align-items: stretch;
    justify-content: space-between;
    gap: 18px;
    width: 1100px;
    min-width: 1100px;
    max-width: 1100px;
    margin-top: 18px;
    flex-shrink: 0;
    box-sizing: border-box;
}

.mvp-sub-card {
    background-color: #ffffff;
    border: none;
    border-radius: 14px;
    padding: 15px;
    box-shadow: 0 4px 16px rgba(130, 108, 45, 0.07);
    box-sizing: border-box;
    color: #5e5242;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
}

.mvp-cash-item-card {
    width: 325px;
    min-width: 325px;
    max-width: 325px;
}

.mvp-cash-pay-card {
    width: 757px;
    min-width: 757px;
    max-width: 757px;
}

.mvp-sub-card-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    height: 28px;
    margin-bottom: 12px;
    flex-shrink: 0;
}

.mvp-sub-card-title-group {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
}

.mvp-sub-card-title {
    font-size: 16px;
    font-weight: 700;
    color: #5e5242;
    line-height: 1.3;
    margin: 0;
    white-space: nowrap;
}

.mvp-cash-pay-header-actions {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;
}

.mvp-sort-chip-btn,
.mvp-archive-chip-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 26px;
    padding: 0 12px;
    border: 1px solid #d8c8a8;
    border-radius: 999px;
    background-color: #fbf6ea;
    color: #5e5242;
    font-size: 12px;
    font-weight: 600;
    line-height: 1;
    cursor: pointer;
    white-space: nowrap;
    box-sizing: border-box;
}

.mvp-sort-chip-btn:hover,
.mvp-archive-chip-btn:hover {
    background-color: #f3ead6;
    border-color: #c6b28b;
}

.mvp-sort-chip-btn:active,
.mvp-archive-chip-btn.is-active {
    background-color: #8c7c64;
    border-color: #8c7c64;
    color: #ffffff;
}

.mvp-jump-chip-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    padding: 0;
    border: 1px solid #d8c8a8;
    border-radius: 999px;
    background-color: #fbf6ea;
    color: #5e5242;
    font-size: 10px;
    font-weight: 700;
    line-height: 1;
    cursor: pointer;
    box-sizing: border-box;
}

.mvp-jump-arrow {
    display: inline-block;
    line-height: 1;
}

.mvp-jump-arrow-up {
    transform: translateY(-1.5px);
}

.mvp-jump-arrow-down {
    transform: translateY(-1.5px);
}

.mvp-jump-chip-btn:hover {
    background-color: #f3ead6;
    border-color: #c6b28b;
}

.mvp-jump-chip-btn:active {
    background-color: #8c7c64;
    border-color: #8c7c64;
    color: #ffffff;
}

.mvp-cash-table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    table-layout: fixed;
    font-size: 13px;
    color: #5e5242;
    background-color: #ffffff;
    border: 1px solid #e2d6bc;
    border-radius: 8px;
    overflow: hidden;
}

.mvp-cash-table thead th {
    height: 34px;
    padding: 4px 8px;
    background-color: #8c7c64;
    color: #ffffff;
    font-weight: 600;
    text-align: center !important;
    vertical-align: middle;
    border-right: 1px solid rgba(255, 255, 255, 0.22);
    border-bottom: 1px solid #cbbda2;
    box-sizing: border-box;
    white-space: nowrap;
}

#mvpCashPayTable thead th {
    position: sticky;
    top: 0;
    z-index: 2;
    background-color: #8c7c64;
    box-shadow: inset 0 -1px 0 #cbbda2;
}

.mvp-cash-table thead th:last-child {
    border-right: none;
}

.mvp-cash-table tbody td {
    height: 30px;
    padding: 2px 6px;
    background-color: #ffffff;
    color: #5e5242;
    font-weight: 500;
    text-align: center !important;
    vertical-align: middle;
    border-right: 1px solid #eadfc7;
    border-bottom: 1px solid #eadfc7;
    box-sizing: border-box;
    white-space: nowrap;
}

.mvp-cash-table tbody td:last-child {
    border-right: none;
}

.mvp-cash-table tbody tr:last-child td {
    border-bottom: none;
}

.mvp-cash-pay-table-shell {
    position: relative;
    width: 100%;
    height: 634px;
    overflow-y: auto;
    overflow-x: hidden;
    scrollbar-width: none;
    -ms-overflow-style: none;
    border: 1px solid #e2d6bc;
    border-radius: 8px;
    background-color: #ffffff;
    box-sizing: border-box;
}

.mvp-cash-pay-table-shell::-webkit-scrollbar {
    display: none;
    width: 0;
    height: 0;
}

#mvpCashPayTable.mvp-cash-table {
    border: none;
    border-radius: 0;
    width: 100%;
    overflow: visible;
}

.mvp-cash-input {
    width: 100% !important;
    height: 100%;
    border: none;
    background: transparent;
    color: #5e5242;
    font-size: 13px;
    font-weight: 500;
    text-align: center !important;
    justify-content: center !important;
    outline: none;
    padding: 0 4px;
    box-sizing: border-box !important;
}

.mvp-cash-input.mvp-align-right,
.mvp-cash-input.mvp-align-left {
    text-align: center !important;
    padding-left: 4px;
    padding-right: 4px;
}

.mvp-cash-input:focus {
    background-color: #fff8dc;
}

#mvpPane #mvpCashItemBody,
#mvpPane #mvpCashPayBody,
#mvpPane #mvpCashItemBody tr,
#mvpPane #mvpCashPayBody tr,
#mvpPane #mvpCashItemBody th,
#mvpPane #mvpCashPayBody td,
#mvpPane table:has(#mvpCashItemBody) th,
#mvpPane table:has(#mvpCashPayBody) th {
    text-align: center !important;
}

.mvp-cash-input.mvp-cash-item-combo-input {
    width: 100% !important;
    height: 100% !important;
    border: none !important;
    border-radius: 0 !important;
    background-color: #fff8dc !important;
    color: #5e5242;
    font-size: 13px;
    font-weight: 500;
    text-align: center !important;
    padding: 0 4px !important;
    box-sizing: border-box !important;
    outline: none;
    box-shadow: none !important;
}

.mvp-item-dropdown-menu {
    position: fixed;
    z-index: 9999;
    background-color: #ffffff;
    border: 1px solid #d8c8a8;
    border-radius: 10px;
    padding: 6px;
    box-shadow: 0 8px 20px rgba(94, 82, 66, 0.12);
    box-sizing: border-box;
    max-height: 190px;
    overflow-y: auto;
    scrollbar-width: none;
    -ms-overflow-style: none;
}

.mvp-item-dropdown-menu::-webkit-scrollbar {
    display: none;
}

.mvp-item-dropdown-option {
    padding: 7px 10px;
    border-radius: 6px;
    font-size: 13px;
    font-weight: 500;
    color: #5e5242;
    cursor: pointer;
    text-align: left;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.mvp-item-dropdown-option:hover,
.mvp-item-dropdown-option.active {
    background-color: #f3ead6;
    color: #3f362b;
    font-weight: 600;
}

.mvp-item-dropdown-empty {
    padding: 7px 10px;
    font-size: 12px;
    color: #8c7c64;
    text-align: left;
}

.mvp-tier-dropdown-menu {
    max-height: none;
    overflow-y: visible;
    text-align: center;
}

.mvp-tier-dropdown-menu .mvp-item-dropdown-option {
    text-align: center;
}

/* ==========================================
    📌 기준일 달력 (1단 카드 바로 아래 부착)
   ========================================== */
.mvp-base-calendar {
    position: fixed;
    z-index: 9999;
    width: 280px;
    padding: 12px;
    background-color: #ffffff;
    border: 1px solid #d8c8a8;
    border-top: 1px solid #e6dec8;
    border-radius: 0 0 14px 14px;
    box-shadow: 0 10px 24px rgba(94, 82, 66, 0.16);
    box-sizing: border-box;
    color: #5e5242;
    font-size: 13px;
    font-weight: 500;
    user-select: none;
}

.mvp-cal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
}

.mvp-cal-title {
    font-size: 14px;
    font-weight: 700;
}

.mvp-cal-nav {
    width: 26px;
    height: 26px;
    border: 1px solid #d8c8a8;
    border-radius: 999px;
    background-color: #fbf6ea;
    color: #5e5242;
    font-size: 10px;
    cursor: pointer;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
}

.mvp-cal-nav svg { width: 8px; height: 8px; display: block; }

.mvp-cal-nav:hover {
    background-color: #f3ead6;
    border-color: #c6b28b;
}

.mvp-cal-weekdays,
.mvp-cal-grid {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 2px;
}

.mvp-cal-weekdays span {
    text-align: center;
    font-size: 12px;
    font-weight: 600;
    color: #8c7c64;
    padding: 4px 0;
}

.mvp-cal-day {
    height: 32px;
    border: none;
    border-radius: 8px;
    background-color: transparent;
    color: #5e5242;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    padding: 0;
}

.mvp-cal-day:hover {
    background-color: #f3ead6;
}

.mvp-cal-day.is-today {
    box-shadow: inset 0 0 0 1px #8c7c64;
}

.mvp-cal-day.is-selected {
    background-color: #8c7c64;
    color: #ffffff;
    font-weight: 700;
}

.mvp-cal-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid #eadfc7;
}

.mvp-cal-today-btn {
    height: 26px;
    padding: 0 12px;
    border: 1px solid #d8c8a8;
    border-radius: 999px;
    background-color: #fbf6ea;
    color: #5e5242;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
}

.mvp-cal-today-btn:hover {
    background-color: #f3ead6;
    border-color: #c6b28b;
}

.mvp-cal-hint {
    font-size: 11px;
    color: #8c7c64;
}

.mvp-base-calendar.is-floating { border-top-color: #d8c8a8; border-radius: 14px; }
    `;
    document.head.appendChild(styleEl);
})();

/* =========================================================
    [MVP HTML 구조 생성] MVP메인 화면 마크업
   ========================================================= */
const MVP_CASH_ITEM_ROW_COUNT = 20;
const MVP_CASH_PAY_ROW_COUNT = 50;

function ensureMvpPaneHtml() {
    const mvpPane = document.getElementById('mvpPane');
    if (!mvpPane) return;
    if (mvpPane.dataset.mvpRendered === '1' && document.getElementById('mvpWeekTableBody')) {
        return;
    }

    const cashItemRowsHtml = Array.from({ length: MVP_CASH_ITEM_ROW_COUNT }, () => (
        '<tr><td><input type="text" class="mvp-cash-input mvp-align-left"></td><td><input type="text" class="mvp-cash-input mvp-align-right"></td></tr>'
    )).join('\n');

    const cashPayRowsHtml = Array.from({ length: MVP_CASH_PAY_ROW_COUNT }, () => (
        '<tr><td><input type="text" class="mvp-cash-input"></td><td><input type="text" class="mvp-cash-input mvp-align-left"></td><td><input type="text" class="mvp-cash-input mvp-align-right"></td><td><input type="text" class="mvp-cash-input mvp-align-right"></td><td><input type="text" class="mvp-cash-input mvp-align-left"></td></tr>'
    )).join('\n');

    mvpPane.innerHTML = `
        <div class="mvp-top-card">
            <div class="mvp-top-summary-bar">
                <div class="mvp-top-stat">
                    <div class="mvp-top-label">기준일</div>
                    <div class="mvp-top-value" id="mvpBaseDate">today</div>
                </div>
                <div class="mvp-top-stat">
                    <div class="mvp-top-label">목표등급</div>
                    <div class="mvp-top-value" id="mvpTargetTier">-</div>
                </div>
                <div class="mvp-top-stat">
                    <div class="mvp-top-label">목표금액</div>
                    <div class="mvp-top-value" id="mvpGoalAmount">0</div>
                </div>
                <div class="mvp-top-stat">
                    <div class="mvp-top-label">총누적금액</div>
                    <div class="mvp-top-value" id="mvpTotalAccumulated">0</div>
                </div>
                <div class="mvp-top-stat">
                    <div class="mvp-top-label">남은금액</div>
                    <div class="mvp-top-value" id="mvpRemainAmount">0</div>
                </div>
            </div>
            <span id="mvpTotalCarryover" style="display:none;" aria-hidden="true">0</span>
        </div>

        <div class="mvp-bottom-card">
            <div class="mvp-board-grid">
                <div class="mvp-left-col">
                    <table class="mvp-side-table mvp-payment-summary-table">
                        <tbody>
                            <tr>
                                <th>주당 결제금액</th>
                                <td><div class="mvp-cell-display mvp-align-right" id="mvpWeeklyPaymentDisplay"></div></td>
                            </tr>
                            <tr>
                                <th>1일작 기준</th>
                                <td><div class="mvp-cell-display mvp-align-right" id="mvpDailyStandardDisplay"></div></td>
                            </tr>
                        </tbody>
                    </table>

                    <div class="mvp-tier-guide-box">
                        <table class="mvp-side-table mvp-tier-guide-table">
                            <thead>
                                <tr>
                                    <th>등급</th>
                                    <th>구매금액</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>브론즈</td>
                                    <td>150,000원</td>
                                </tr>
                                <tr>
                                    <td>실버</td>
                                    <td>300,000원</td>
                                </tr>
                                <tr>
                                    <td>골드</td>
                                    <td>600,000원</td>
                                </tr>
                                <tr>
                                    <td>다이아</td>
                                    <td>900,000원</td>
                                </tr>
                                <tr>
                                    <td>레드</td>
                                    <td>1,500,000원</td>
                                </tr>
                                <tr>
                                    <td>블랙</td>
                                    <td>2,500,000원</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="mvp-right-pair">
                    <div class="mvp-center-col">
                        <table class="mvp-week-table" id="mvpWeekTable">
                            <thead>
                                <tr>
                                    <th class="mvp-week-label-col"></th>
                                    <th>시작기간</th>
                                    <th>종료기간</th>
                                    <th>사용금액</th>
                                </tr>
                            </thead>
                            <tbody id="mvpWeekTableBody"></tbody>
                        </table>
                    </div>

                    <div class="mvp-right-col">
                        <table class="mvp-forecast-table" id="mvpForecastTable">
                            <colgroup>
                                <col style="width: 25%;">
                                <col style="width: 25%;">
                                <col style="width: 25%;">
                                <col style="width: 25%;">
                            </colgroup>
                            <thead>
                                <tr>
                                    <th colspan="2">예상등급</th>
                                    <th>목표금액까지</th>
                                    <th>사용이월금액</th>
                                </tr>
                            </thead>
                            <tbody id="mvpForecastTableBody"></tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>

        <div class="mvp-third-row">
            <section class="mvp-sub-card mvp-cash-item-card" id="mvpCashItemCard">
                <div class="mvp-sub-card-header">
                    <h3 class="mvp-sub-card-title">캐쉬물품가격</h3>
                </div>
                <table class="mvp-cash-table" id="mvpCashItemTable">
                    <colgroup>
                        <col style="width: 50%;">
                        <col style="width: 50%;">
                    </colgroup>
                    <thead>
                        <tr>
                            <th>물품명</th>
                            <th>가격</th>
                        </tr>
                    </thead>
                    <tbody id="mvpCashItemBody">
${cashItemRowsHtml}
                    </tbody>
                </table>
            </section>

            <section class="mvp-sub-card mvp-cash-pay-card" id="mvpCashPayCard">
                <div class="mvp-sub-card-header">
                    <div class="mvp-sub-card-title-group">
                        <h3 class="mvp-sub-card-title" id="mvpCashPayTitle">캐쉬결제금액</h3>
                        <button type="button" class="mvp-sort-chip-btn" id="mvpCashPaySortChip" title="날짜순 정렬">정렬</button>
                    </div>
                    <div class="mvp-cash-pay-header-actions">
                        <button type="button" class="mvp-archive-chip-btn" id="mvpCashPayArchiveChip" aria-pressed="false">이전 결제</button>
                        <button type="button" class="mvp-jump-chip-btn" id="mvpCashPayScrollTopChip" title="맨 위로 이동" aria-label="맨 위로 이동"><span class="mvp-jump-arrow mvp-jump-arrow-up">▲</span></button>
                        <button type="button" class="mvp-jump-chip-btn" id="mvpCashPayScrollBottomChip" title="맨 아래로 이동" aria-label="맨 아래로 이동"><span class="mvp-jump-arrow mvp-jump-arrow-down">▼</span></button>
                    </div>
                </div>
                <div class="mvp-cash-pay-table-shell" id="mvpCashPayScroll">
                    <table class="mvp-cash-table" id="mvpCashPayTable">
                        <colgroup>
                            <col style="width: 18%;">
                            <col style="width: 24%;">
                            <col style="width: 12%;">
                            <col style="width: 18%;">
                            <col style="width: 28%;">
                        </colgroup>
                        <thead>
                            <tr>
                                <th>구매일</th>
                                <th>물품명</th>
                                <th>개수</th>
                                <th>금액</th>
                                <th>메모</th>
                            </tr>
                        </thead>
                        <tbody id="mvpCashPayBody">
${cashPayRowsHtml}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    `;

    mvpPane.dataset.mvpRendered = '1';
}

/* =========================================================
    [MVP 화면 유지 가드]
    Checklist.js 는 window 'load' 때마다 switchMenu('home') 을 자동 호출한다.
    새로고침 직후 이미지 로딩이 늦어 load 가 뒤늦게 오면, 그 사이에 눌러둔
    MVP 화면이 홈(대시보드)으로 되돌아가 버린다.
    → MVP 화면을 선택한 상태에서는 '사용자 조작이 아닌 자동 switchMenu 호출'을 무시한다.
    → 사용자가 메뉴를 직접 누르면(클릭/키 입력 중의 호출) 항상 정상 이동한다.
   ========================================================= */
let mvpActiveTabSelected = false;
let mvpUserEventActive = false;

function clearMvpActiveSelection() {
    mvpActiveTabSelected = false;
    try {
        sessionStorage.removeItem('activeNavTab');
    } catch (_) {}
}

function activateMvpPaneView() {
    ensureMvpPaneHtml();
    const mvpPane = document.getElementById('mvpPane');
    if (!mvpPane) return;

    mvpActiveTabSelected = true;
    try {
        sessionStorage.setItem('activeNavTab', 'mvp');
    } catch (_) {}

    mvpPane.style.display = 'block';
    mvpPane.classList.add('active', 'is-active', 'show');
    mvpPane.removeAttribute('hidden');

    if (typeof window.syncThirdRowCardHeights === 'function') {
        requestAnimationFrame(() => window.syncThirdRowCardHeights());
    }
}

function positionBaseDatePicker(baseDateEl, hiddenDateInput) {
    if (!baseDateEl || !hiddenDateInput) return;
    const anchor = baseDateEl.closest('.mvp-top-stat') || baseDateEl;
    const rect = anchor.getBoundingClientRect();
    const pickerWidth = 190;
    const left = Math.max(8, Math.min(rect.left + (rect.width - pickerWidth) / 2, window.innerWidth - pickerWidth - 8));
    const top = Math.max(8, Math.min(rect.bottom + 4, window.innerHeight - 44));
    hiddenDateInput.style.left = Math.round(left) + 'px';
    hiddenDateInput.style.top = Math.round(top) + 'px';
}

// switchMenu 를 한 번만 감싼다. (원본 함수는 이 클로저 안에만 보관 → 다른 파일의 래퍼와 서로 꼬이지 않음)
function installMvpSwitchMenuGuard() {
    if (window.__mvpSwitchMenuGuardInstalled) return;
    if (typeof window.switchMenu !== 'function') return;
    window.__mvpSwitchMenuGuardInstalled = true;

    const original = window.switchMenu;
    window.switchMenu = function(menuName) {
        const isMvpTarget = (menuName === 'mvpMain' || menuName === 'mvpCalc');

        if (isMvpTarget) {
            mvpActiveTabSelected = true;
            try {
                sessionStorage.setItem('activeNavTab', 'mvp');
            } catch (_) {}
        } else if (mvpActiveTabSelected) {
            // MVP 화면을 보고 있는데 사용자 조작 없이 다른 화면으로 바꾸려는 호출 → 무시
            if (!mvpUserEventActive) return;
            clearMvpActiveSelection();
        }

        return original.apply(this, arguments);
    };
}

function initMvpNavigationGuard() {
    if (document.documentElement.dataset.mvpNavGuardBound === '1') return;
    document.documentElement.dataset.mvpNavGuardBound = '1';

    // 사용자 조작(클릭/키 입력)이 처리되는 동안만 true
    ['pointerdown', 'mousedown', 'click', 'keydown'].forEach(evtName => {
        document.addEventListener(evtName, function() {
            mvpUserEventActive = true;
            setTimeout(function() { mvpUserEventActive = false; }, 0);
        }, true);
    });

    installMvpSwitchMenuGuard();
    window.addEventListener('load', installMvpSwitchMenuGuard);
}

const MVP_STORAGE_KEY = 'mapleMvpMainTableData';
const MVP_CASH_ITEMS_STORAGE_KEY = 'mapleMvpCashItemRows';
const MVP_CASH_PAY_STORAGE_KEY = 'mapleMvpCashPayRows';
const MVP_ARCHIVED_PAY_STORAGE_KEY = 'mapleMvpArchivedCashPayRows';
const MVP_CARRYOVER_LEDGER_STORAGE_KEY = 'mapleMvpCarryoverLedger';

const MVP_WEEK_LABELS = [
    '이번 주',
    '12주차',
    '11주차',
    '10주차',
    '9주차',
    '8주차',
    '7주차',
    '6주차',
    '5주차',
    '4주차',
    '3주차',
    '2주차',
    '1주차'
];

const MVP_TIER_PRICES = {
    '브론즈': 150000,
    '실버': 300000,
    '골드': 600000,
    '다이아': 900000,
    '레드': 1500000,
    '블랙': 2500000
};

const MVP_TIER_THRESHOLDS = [
    { tier: '블랙', minAmount: 2500000 },
    { tier: '레드', minAmount: 1500000 },
    { tier: '다이아', minAmount: 900000 },
    { tier: '골드', minAmount: 600000 },
    { tier: '실버', minAmount: 300000 },
    { tier: '브론즈', minAmount: 150000 }
];

const MVP_CARRYOVER_CAP = 10000000;
const MVP_BLACK_TIER_AMOUNT = 2500000;
const MVP_CARRYOVER_TARGET_AMOUNT = 2500000;
const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

let mvpMainData = {
    baseDate: 'today',
    targetTier: '',
    weeklyPayment: '',
    dailyStandard: '',
    carryoverPool: 0,
    remainingCarryoverAfterCalc: 0,
    weeks: MVP_WEEK_LABELS.map(() => ({
        startDate: '',
        endDate: '',
        usedAmount: '',
        expectedTier1: '',
        expectedTier2: '',
        toGoal: '',
        usedCarryover: ''
    }))
};

let mvpArchivedCashPayRows = [];
let isViewingArchivedCashPay = false;
let activePayRowsSnapshot = null;

function parseMvpAmount(val) {
    if (typeof val === 'number') {
        return Number.isFinite(val) ? val : 0;
    }
    const cleaned = String(val ?? '').replace(/[^0-9.-]/g, '').trim();
    if (!cleaned || cleaned === '-' || cleaned === '.') return 0;
    const num = Number(cleaned);
    return Number.isFinite(num) ? num : 0;
}

function formatMvpWon(amount) {
    const safeNum = Math.round(Number.isFinite(amount) ? amount : 0);
    return `${safeNum.toLocaleString('ko-KR')}원`;
}

function formatMvpCount(count) {
    const safeNum = Math.round(Number.isFinite(count) ? count : 0);
    return `${safeNum.toLocaleString('ko-KR')}개`;
}

function loadArchivedCashPayRows() {
    const raw = localStorage.getItem(MVP_ARCHIVED_PAY_STORAGE_KEY);
    if (!raw) {
        mvpArchivedCashPayRows = [];
        return;
    }
    try {
        const parsed = JSON.parse(raw);
        mvpArchivedCashPayRows = Array.isArray(parsed)
            ? parsed.filter(item => item && typeof item === 'object')
            : [];
    } catch (_) {
        mvpArchivedCashPayRows = [];
    }
}

function saveArchivedCashPayRows() {
    try {
        localStorage.setItem(MVP_ARCHIVED_PAY_STORAGE_KEY, JSON.stringify(mvpArchivedCashPayRows));
    } catch (_) {}
}

function loadMvpMainData() {
    const saved = localStorage.getItem(MVP_STORAGE_KEY);
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (parsed) {
                mvpMainData.baseDate = parsed.baseDate || 'today';
                mvpMainData.targetTier = parsed.targetTier ?? '';
                mvpMainData.weeklyPayment = parsed.weeklyPayment ?? '';
                mvpMainData.dailyStandard = parsed.dailyStandard ?? '';
                mvpMainData.carryoverPool = Math.min(
                    MVP_CARRYOVER_CAP,
                    Math.max(0, parseMvpAmount(parsed.carryoverPool))
                );
                mvpMainData.remainingCarryoverAfterCalc = Math.min(
                    MVP_CARRYOVER_CAP,
                    Math.max(0, parseMvpAmount(parsed.remainingCarryoverAfterCalc))
                );
                if (Array.isArray(parsed.weeks) && parsed.weeks.length === MVP_WEEK_LABELS.length) {
                    mvpMainData.weeks = parsed.weeks;
                }
            }
        } catch (e) {
            console.error('MVP 메인 데이터 불러오기 실패:', e);
        }
    }
}

function saveMvpMainData() {
    try {
        localStorage.setItem(MVP_STORAGE_KEY, JSON.stringify(mvpMainData));
    } catch (_) {}
}

function escapeMvpHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function formatDateToMmDd(dateStr) {
    const match = String(dateStr || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return dateStr || 'today';
    return `${match[2]}/${match[3]}`;
}

function formatLocalDateToMmDd(dateObj) {
    const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
    const dd = String(dateObj.getDate()).padStart(2, '0');
    return `${mm}/${dd}`;
}

function toDayStartDate(year, monthIndex, day) {
    return new Date(year, monthIndex, day, 0, 0, 0, 0);
}

function getEffectiveBaseDateObj() {
    const raw = String(mvpMainData.baseDate || 'today').trim();
    if (!raw || raw.toLowerCase() === 'today') {
        const now = new Date();
        return toDayStartDate(now.getFullYear(), now.getMonth(), now.getDate());
    }

    const isoMatch = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (isoMatch) {
        return toDayStartDate(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
    }

    const mdMatch = raw.match(/^(\d{1,2})\/(\d{1,2})$/);
    if (mdMatch) {
        const now = new Date();
        const month = Number(mdMatch[1]) - 1;
        const day = Number(mdMatch[2]);
        let year = now.getFullYear();
        if (now.getMonth() === 11 && month === 0) {
            year += 1;
        } else if (now.getMonth() === 0 && month === 11) {
            year -= 1;
        }
        return toDayStartDate(year, month, day);
    }

    const fallback = new Date(raw);
    if (!isNaN(fallback.getTime())) {
        return toDayStartDate(fallback.getFullYear(), fallback.getMonth(), fallback.getDate());
    }

    const now = new Date();
    return toDayStartDate(now.getFullYear(), now.getMonth(), now.getDate());
}

// 매주 목요일(dayOfWeek === 4) 0시 기준 주간 시작일 계산
function getCurrentThursdayStart(baseDateObj) {
    const dayOfWeek = baseDateObj.getDay();
    const diffSinceThursday = (dayOfWeek - 4 + 7) % 7;
    return toDayStartDate(
        baseDateObj.getFullYear(),
        baseDateObj.getMonth(),
        baseDateObj.getDate() - diffSinceThursday
    );
}

function getBaseCutoffWindow() {
    const baseObj = getEffectiveBaseDateObj();
    const currentThursday = getCurrentThursdayStart(baseObj);
    const anchorEndObj = toDayStartDate(
        currentThursday.getFullYear(),
        currentThursday.getMonth(),
        currentThursday.getDate() + 6
    );
    const cutoffStartObj = toDayStartDate(
        anchorEndObj.getFullYear(),
        anchorEndObj.getMonth(),
        anchorEndObj.getDate() - 90
    );
    return {
        baseObj,
        currentThursday,
        anchorEndObj,
        cutoffStartObj,
        cutoffStartMs: cutoffStartObj.getTime(),
        referenceYear: currentThursday.getFullYear(),
        referenceMonth: currentThursday.getMonth()
    };
}

function parsePurchaseDateObj(rawVal, referenceYear, referenceMonth = null) {
    const str = String(rawVal ?? '').trim();
    if (!str) return null;

    const ymdMatch = str.match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})$/);
    if (ymdMatch) {
        const y = Number(ymdMatch[1]);
        const m = Number(ymdMatch[2]) - 1;
        const d = Number(ymdMatch[3]);
        const dt = toDayStartDate(y, m, d);
        return dt.getMonth() === m && dt.getDate() === d ? dt : null;
    }

    const mdMatch = str.match(/^(\d{1,2})[./-](\d{1,2})$/);
    if (mdMatch) {
        const m = Number(mdMatch[1]) - 1;
        const d = Number(mdMatch[2]);
        let year = Number.isFinite(referenceYear) ? referenceYear : new Date().getFullYear();

        if (typeof referenceMonth === 'number') {
            if (referenceMonth === 0 && m === 11) {
                year -= 1;
            } else if (referenceMonth === 11 && m === 0) {
                year += 1;
            }
        }

        const dt = toDayStartDate(year, m, d);
        return dt.getMonth() === m && dt.getDate() === d ? dt : null;
    }

    return null;
}

function getTierByAmount(amount) {
    const safeAmount = Number.isFinite(amount) ? amount : 0;
    for (const item of MVP_TIER_THRESHOLDS) {
        if (safeAmount >= item.minAmount) {
            return item.tier;
        }
    }
    return '-';
}

function getTotalCarryoverAmount() {
    if (
        typeof mvpMainData.remainingCarryoverAfterCalc === 'number' &&
        Number.isFinite(mvpMainData.remainingCarryoverAfterCalc)
    ) {
        return Math.min(MVP_CARRYOVER_CAP, Math.max(0, mvpMainData.remainingCarryoverAfterCalc));
    }
    return Math.min(MVP_CARRYOVER_CAP, Math.max(0, parseMvpAmount(mvpMainData.carryoverPool)));
}

function getAllPurchaseRecordsUnified() {
    const payBody = document.getElementById('mvpCashPayBody');
    const bodyRecords = payBody
        ? Array.from(payBody.querySelectorAll('tr')).map((tr, idx) => {
            const inputs = tr.querySelectorAll('td input');
            return {
                date: inputs[0]?.value ?? '',
                item: inputs[1]?.value ?? '',
                count: inputs[2]?.value ?? '',
                amount: inputs[3]?.value ?? '',
                memo: inputs[4]?.value ?? '',
                _idx: idx
            };
        })
        : [];

    const snapshotRecords = Array.isArray(activePayRowsSnapshot)
        ? activePayRowsSnapshot.map((snap, idx) => ({
            date: snap?.[0]?.value ?? '',
            item: snap?.[1]?.value ?? '',
            count: snap?.[2]?.value ?? '',
            amount: snap?.[3]?.value ?? '',
            memo: snap?.[4]?.value ?? '',
            _idx: idx
        }))
        : [];

    const archivedRecords = Array.isArray(mvpArchivedCashPayRows)
        ? mvpArchivedCashPayRows.map((rec, idx) => ({
            date: rec?.date ?? '',
            item: rec?.item ?? '',
            count: rec?.count ?? '',
            amount: rec?.amount ?? '',
            memo: rec?.memo ?? '',
            _idx: idx
        }))
        : [];

    const combined = isViewingArchivedCashPay
        ? [...snapshotRecords, ...bodyRecords]
        : [...bodyRecords, ...archivedRecords];

    const seen = new Set();
    return combined.filter(rec => {
        const amt = parseMvpAmount(rec.amount);
        const dtStr = String(rec.date ?? '').trim();
        if (!dtStr || amt === 0) return false;
        const sig = `${dtStr}|${String(rec.item ?? '').trim()}|${String(rec.count ?? '').trim()}|${amt}|${String(rec.memo ?? '').trim()}|${rec._idx}`;
        if (seen.has(sig)) return false;
        seen.add(sig);
        return true;
    });
}

function getCashPayEntries(referenceYear, referenceMonth = null) {
    const records = getAllPurchaseRecordsUnified();
    const entries = [];
    for (const rec of records) {
        const dateObj = parsePurchaseDateObj(rec.date, referenceYear, referenceMonth);
        if (!dateObj) continue;
        entries.push({
            dateObj,
            timeMs: dateObj.getTime(),
            amount: parseMvpAmount(rec.amount),
            rawKey: `${String(rec.date ?? '').trim()}|${String(rec.item ?? '').trim()}|${String(rec.count ?? '').trim()}|${parseMvpAmount(rec.amount)}|${String(rec.memo ?? '').trim()}|${rec._idx}`
        });
    }
    return entries;
}

function loadCarryoverLedgerState() {
    try {
        const raw = localStorage.getItem(MVP_CARRYOVER_LEDGER_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
                return {
                    balance: Math.min(MVP_CARRYOVER_CAP, Math.max(0, parseMvpAmount(parsed.balance))),
                    creditedKeys: Array.isArray(parsed.creditedKeys) ? parsed.creditedKeys.map(String) : [],
                    lastWindowExcessBaseline: Math.max(0, parseMvpAmount(parsed.lastWindowExcessBaseline))
                };
            }
        }
    } catch (_) {}

    return {
        balance: Math.min(MVP_CARRYOVER_CAP, Math.max(0, parseMvpAmount(mvpMainData.carryoverPool))),
        creditedKeys: [],
        lastWindowExcessBaseline: 0
    };
}

function saveCarryoverLedgerState(state) {
    try {
        localStorage.setItem(MVP_CARRYOVER_LEDGER_STORAGE_KEY, JSON.stringify({
            balance: Math.min(MVP_CARRYOVER_CAP, Math.max(0, parseMvpAmount(state.balance))),
            creditedKeys: Array.from(new Set((state.creditedKeys || []).map(String))),
            lastWindowExcessBaseline: Math.max(0, parseMvpAmount(state.lastWindowExcessBaseline))
        }));
    } catch (_) {}
}

/**
 * 목요일 0시 기준 주간 버킷 → 과거부터 1주씩 전진하는 13주 슬라이딩 윈도우 시뮬레이션
 *
 * [적립] 윈도우 합계(S) - 250만 - (이 윈도우 안에서 이미 적립 처리된 금액) = 신규 적립액
 *        → 같은 결제금액이 여러 윈도우에서 중복 적립되지 않음
 *        → 적립 처리된 금액은 가장 오래된 주차 결제분부터 소진 표시
 *        → 적립 잔액 최대 1,000만 원, 기한 없음
 * [사용] 현재 주 이전의 윈도우에서 S < 250만 이면 부족분만큼 잔액에서 자동 차감
 *        (현재 주 윈도우의 사용분은 syncWeekPeriodsAndUsedAmounts 의 '사용이월금액' 열에서 계산)
 */
function simulateWeeklyBucketsAndCarryover(cashEntries, currentThursday) {
    if (!Array.isArray(cashEntries) || cashEntries.length === 0) {
        return { weeklyBuckets: new Map(), accumulatedCarryoverPool: 0 };
    }

    const WINDOW_WEEKS = 13;

    let earliestMs = Infinity;
    for (const entry of cashEntries) {
        if (entry.timeMs < earliestMs) earliestMs = entry.timeMs;
    }

    const earliestThursday = getCurrentThursdayStart(new Date(earliestMs));
    const totalWeeks = Math.max(
        1,
        Math.round((currentThursday.getTime() - earliestThursday.getTime()) / ONE_WEEK_MS) + 1
    );

    // 1) 주간 버킷: 인덱스 0 = 가장 과거 주, totalWeeks-1 = 이번 주
    const weeklyPay = new Array(totalWeeks).fill(0);
    const weeklyBuckets = new Map();

    for (const entry of cashEntries) {
        const entryThursday = getCurrentThursdayStart(entry.dateObj);
        const key = entryThursday.getTime();
        weeklyBuckets.set(key, (weeklyBuckets.get(key) || 0) + entry.amount);

        const weekIdx = Math.round((key - earliestThursday.getTime()) / ONE_WEEK_MS);
        if (weekIdx >= 0 && weekIdx < totalWeeks) {
            weeklyPay[weekIdx] += entry.amount;
        }
    }

    // 2) 주차별로 "이미 적립 처리된 금액" 추적 (중복 적립 방지)
    const creditedByWeek = new Array(totalWeeks).fill(0);
    let pool = 0;

    // 3) 과거 → 현재 순차 슬라이딩 윈도우
    for (let endIdx = 0; endIdx < totalWeeks; endIdx++) {
        const startIdx = Math.max(0, endIdx - (WINDOW_WEEKS - 1));

        let windowSum = 0;
        let creditedInWindow = 0;
        for (let w = startIdx; w <= endIdx; w++) {
            windowSum += weeklyPay[w];
            creditedInWindow += creditedByWeek[w];
        }

        // (a) 블랙(250만) 미달 → 부족분만큼 이월금 차감 (현재 주 윈도우는 표에서 따로 계산하므로 제외)
        if (endIdx < totalWeeks - 1 && windowSum < MVP_CARRYOVER_TARGET_AMOUNT && pool > 0) {
            pool -= Math.min(pool, MVP_CARRYOVER_TARGET_AMOUNT - windowSum);
        }

        // (b) 250만 초과분 중 아직 적립되지 않은 금액만 신규 적립
        let newCredit = Math.max(0, windowSum - MVP_CARRYOVER_TARGET_AMOUNT - creditedInWindow);
        if (newCredit > 0) {
            for (let w = startIdx; w <= endIdx && newCredit > 0; w++) {
                const available = weeklyPay[w] - creditedByWeek[w];
                if (available <= 0) continue;
                const take = Math.min(available, newCredit);
                creditedByWeek[w] += take;
                newCredit -= take;
                pool = Math.min(MVP_CARRYOVER_CAP, pool + take);
            }
        }
    }

    return {
        weeklyBuckets,
        accumulatedCarryoverPool: Math.max(0, pool)
    };
}

function getTierGuideNames() {
    const tierRows = document.querySelectorAll('.mvp-tier-guide-table tbody tr');
    const names = [];
    tierRows.forEach(tr => {
        const firstCell = tr.querySelector('td:first-child');
        const txt = firstCell ? firstCell.textContent.trim() : '';
        if (txt) names.push(txt);
    });
    if (names.length > 0) return names;
    return Object.keys(MVP_TIER_PRICES);
}

function getTargetGoalAmount() {
    const tierName = String(mvpMainData.targetTier || '').trim();
    if (Object.prototype.hasOwnProperty.call(MVP_TIER_PRICES, tierName)) {
        return MVP_TIER_PRICES[tierName];
    }

    const tierRows = document.querySelectorAll('.mvp-tier-guide-table tbody tr');
    for (const tr of tierRows) {
        const label = tr.querySelector('td:first-child')?.textContent.trim();
        if (label === tierName) {
            const priceText = tr.querySelector('td:last-child')?.textContent || '';
            return parseMvpAmount(priceText);
        }
    }
    return 0;
}

/**
 * 주간 기간/사용금액 산출 및 이월금 사용/차감, 목표금액까지/예상등급 계산
 * - 목표등급을 레드로 설정하더라도 이월금은 250만 원(블랙)을 채우기 위해 사용
 * - 목표금액 - (누적금액 + 사용이월금액) <= 0 이면 "달성", 아니면 부족 금액 표기
 */
function syncWeekPeriodsAndUsedAmounts() {
    const {
        currentThursday,
        anchorEndObj,
        cutoffStartObj,
        referenceYear,
        referenceMonth
    } = getBaseCutoffWindow();

    const cashEntries = getCashPayEntries(referenceYear, referenceMonth);
    const goalAmount = getTargetGoalAmount();
    const targetTierName = String(mvpMainData.targetTier || '').trim();
    const anchorEndMs = anchorEndObj.getTime();
    const cutoffStartMs = cutoffStartObj.getTime();

    if (!Array.isArray(mvpMainData.weeks) || mvpMainData.weeks.length !== MVP_WEEK_LABELS.length) {
        mvpMainData.weeks = MVP_WEEK_LABELS.map(() => ({
            startDate: '',
            endDate: '',
            usedAmount: '',
            expectedTier1: '',
            expectedTier2: '',
            toGoal: '',
            usedCarryover: ''
        }));
    }

    const { weeklyBuckets, accumulatedCarryoverPool } = simulateWeeklyBucketsAndCarryover(
        cashEntries,
        currentThursday
    );

    let remainingCarryoverPool = accumulatedCarryoverPool;
    const allCreditedKeys = cashEntries.map(e => e.rawKey);
    saveCarryoverLedgerState({
        balance: accumulatedCarryoverPool,
        creditedKeys: allCreditedKeys,
        lastWindowExcessBaseline: Math.max(0, cashEntries.reduce((acc, e) => {
            if (e.timeMs >= cutoffStartMs && e.timeMs <= anchorEndMs) return acc + e.amount;
            return acc;
        }, 0) - MVP_CARRYOVER_TARGET_AMOUNT)
    });
    mvpMainData.carryoverPool = accumulatedCarryoverPool;

    for (let idx = 0; idx < MVP_WEEK_LABELS.length; idx++) {
        const startObj = toDayStartDate(
            currentThursday.getFullYear(),
            currentThursday.getMonth(),
            currentThursday.getDate() - idx * 7
        );
        const endObj = toDayStartDate(
            startObj.getFullYear(),
            startObj.getMonth(),
            startObj.getDate() + 6
        );

        const forecastStartObj = toDayStartDate(
            currentThursday.getFullYear(),
            currentThursday.getMonth(),
            currentThursday.getDate() + idx * 7
        );

        const rowRangeStartObj = toDayStartDate(
            cutoffStartObj.getFullYear(),
            cutoffStartObj.getMonth(),
            cutoffStartObj.getDate() + idx * 7
        );
        const rowRangeStartMs = rowRangeStartObj.getTime();

        const weekSum = weeklyBuckets.get(startObj.getTime()) || 0;

        let forecastSum = 0;
        for (const entry of cashEntries) {
            if (entry.timeMs >= rowRangeStartMs && entry.timeMs <= anchorEndMs) {
                forecastSum += entry.amount;
            }
        }

        // 목표등급과 상관없이 250만 원(블랙) 기준 부족분을 이월금에서 끌어와 사용(남은 잔액은 다음 행으로 이월)
        const neededForBlack250 = Math.max(0, MVP_CARRYOVER_TARGET_AMOUNT - forecastSum);
        const usedCarryoverForRow = Math.min(neededForBlack250, remainingCarryoverPool);
        remainingCarryoverPool = Math.max(0, remainingCarryoverPool - usedCarryoverForRow);

        const effectiveAmount = forecastSum + usedCarryoverForRow;
        const toGoalValue = goalAmount - effectiveAmount;
        const isGoalAchieved = goalAmount > 0 && toGoalValue <= 0;

        let expectedTier = effectiveAmount > 0 ? getTierByAmount(effectiveAmount) : '-';
        if (isGoalAchieved && targetTierName) {
            expectedTier = targetTierName;
        }

        mvpMainData.weeks[idx] = {
            ...(mvpMainData.weeks[idx] || {}),
            startDate: formatLocalDateToMmDd(startObj),
            endDate: formatLocalDateToMmDd(endObj),
            usedAmount: formatMvpWon(weekSum),
            expectedTier1: `${formatLocalDateToMmDd(forecastStartObj)}~`,
            expectedTier2: expectedTier,
            toGoal: goalAmount > 0 && toGoalValue <= 0 ? '달성' : formatMvpWon(Math.max(0, toGoalValue)),
            usedCarryover: formatMvpWon(usedCarryoverForRow)
        };
    }

    mvpMainData.remainingCarryoverAfterCalc = remainingCarryoverPool;
}

function getTotalUsedAmountFromMiddleTable() {
    let total = 0;
    const weeks = Array.isArray(mvpMainData.weeks) ? mvpMainData.weeks : [];
    for (let i = 0; i < MVP_WEEK_LABELS.length; i++) {
        const row = weeks[i] || {};
        total += parseMvpAmount(row.usedAmount);
    }
    return total;
}

function updateMvpTopSummaryFormulas() {
    const goalEl = document.getElementById('mvpGoalAmount');
    const totalCarryoverEl = document.getElementById('mvpTotalCarryover');
    const totalEl = document.getElementById('mvpTotalAccumulated');
    const remainEl = document.getElementById('mvpRemainAmount');
    const weeklyDisplay = document.getElementById('mvpWeeklyPaymentDisplay');
    const dailyDisplay = document.getElementById('mvpDailyStandardDisplay');

    const goalAmount = getTargetGoalAmount();
    const totalAccumulated = getTotalUsedAmountFromMiddleTable();
    const totalCarryoverAmount = getTotalCarryoverAmount();
    const remainAmount = Math.max(0, goalAmount - totalAccumulated);
    const weeklyPaymentAmount = goalAmount / 13;
    const dailyStandardAmount = goalAmount / 3;

    mvpMainData.weeklyPayment = formatMvpWon(weeklyPaymentAmount);
    mvpMainData.dailyStandard = formatMvpWon(dailyStandardAmount);

    if (goalEl) goalEl.textContent = formatMvpWon(goalAmount);
    if (totalEl) totalEl.textContent = formatMvpWon(totalAccumulated);
    if (totalCarryoverEl) totalCarryoverEl.textContent = formatMvpWon(totalCarryoverAmount);
    if (remainEl) remainEl.textContent = formatMvpWon(remainAmount);
    if (weeklyDisplay) {
        weeklyDisplay.classList.remove('mvp-align-right');
        weeklyDisplay.textContent = mvpMainData.weeklyPayment;
    }
    if (dailyDisplay) {
        dailyDisplay.classList.remove('mvp-align-right');
        dailyDisplay.textContent = mvpMainData.dailyStandard;
    }
}

function refreshMvpUsedAmountsAndSummary() {
    syncWeekPeriodsAndUsedAmounts();
    updateMvpTopSummaryFormulas();
    saveMvpMainData();

    const weekBody = document.getElementById('mvpWeekTableBody');
    if (weekBody) {
        weekBody.querySelectorAll('tr').forEach((tr, idx) => {
            const row = mvpMainData.weeks[idx] || {};
            const startEl = tr.querySelector('[data-field="startDate"]');
            const endEl = tr.querySelector('[data-field="endDate"]');
            const usedEl = tr.querySelector('[data-field="usedAmount"]');
            if (startEl) startEl.textContent = row.startDate || '';
            if (endEl) endEl.textContent = row.endDate || '';
            if (usedEl) usedEl.textContent = row.usedAmount || '';
        });
    }

    const forecastBody = document.getElementById('mvpForecastTableBody');
    if (forecastBody) {
        forecastBody.querySelectorAll('tr').forEach((tr, idx) => {
            const row = mvpMainData.weeks[idx] || {};
            const exp1El = tr.querySelector('[data-field="expectedTier1"]');
            const exp2El = tr.querySelector('[data-field="expectedTier2"]');
            const toGoalEl = tr.querySelector('[data-field="toGoal"]');
            const carryoverEl = tr.querySelector('[data-field="usedCarryover"]');
            if (exp1El) exp1El.textContent = row.expectedTier1 || '';
            if (exp2El) exp2El.textContent = row.expectedTier2 || '-';
            if (toGoalEl) toGoalEl.textContent = row.toGoal || '';
            if (carryoverEl) carryoverEl.textContent = row.usedCarryover || '0원';
        });
    }
}

/* 공용 달력 팝업: 날짜 칸 아래에 기준일 달력과 같은 디자인으로 표시 */
const MVP_CAL_PREV_SVG = '<svg viewBox="0 0 8 8"><path d="M6.25 .5 1.75 4l4.5 3.5z" fill="currentColor"/></svg>';
const MVP_CAL_NEXT_SVG = '<svg viewBox="0 0 8 8"><path d="M1.75 .5 6.25 4l-4.5 3.5z" fill="currentColor"/></svg>';

window.MapleDatePopup = (function() {
    let el = null, cfg = null, y = 0, m = 0;
    const pad = n => String(n).padStart(2, '0');
    const iso = (yy, mm, dd) => yy + '-' + pad(mm + 1) + '-' + pad(dd);
    const isOpen = () => !!el && el.style.display !== 'none';

    function close() { if (el) el.style.display = 'none'; cfg = null; }

    function position() {
        if (!isOpen()) return;
        if (!cfg.anchor.isConnected) return close();
        const r = cfg.anchor.getBoundingClientRect();
        const w = el.offsetWidth, h = el.offsetHeight;
        const flip = r.bottom + 4 + h > innerHeight - 8 && r.top - h - 4 >= 8;
        el.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
        el.style.top = (flip ? r.top - h - 4 : r.bottom + 4) + 'px';
    }

    function render() {
        const sel = (cfg.value.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/) || []).slice(1).map(Number);
        const today = new Date();
        let cells = '<span></span>'.repeat(new Date(y, m, 1).getDay());
        for (let d = 1, last = new Date(y, m + 1, 0).getDate(); d <= last; d++) {
            const cls = ['mvp-cal-day'];
            if (sel[0] === y && sel[1] - 1 === m && sel[2] === d) cls.push('is-selected');
            if (today.getFullYear() === y && today.getMonth() === m && today.getDate() === d) cls.push('is-today');
            cells += '<button type="button" class="' + cls.join(' ') + '" data-iso="' + iso(y, m, d) + '">' + d + '</button>';
        }
        el.innerHTML =
            '<div class="mvp-cal-header">' +
                '<button type="button" class="mvp-cal-nav" data-nav="-1">' + MVP_CAL_PREV_SVG + '</button>' +
                '<div class="mvp-cal-title">' + y + '년 ' + (m + 1) + '월</div>' +
                '<button type="button" class="mvp-cal-nav" data-nav="1">' + MVP_CAL_NEXT_SVG + '</button>' +
            '</div>' +
            '<div class="mvp-cal-weekdays">' + [...'일월화수목금토'].map(w => '<span>' + w + '</span>').join('') + '</div>' +
            '<div class="mvp-cal-grid">' + cells + '</div>' +
            '<div class="mvp-cal-footer"><button type="button" class="mvp-cal-today-btn" data-today="1">오늘</button>' +
            '<span class="mvp-cal-hint">Esc : 닫기</span></div>';
    }

    function init() {
        el = document.createElement('div');
        el.className = 'mvp-base-calendar is-floating';
        el.style.cssText = 'display:none;z-index:10010';
        document.body.appendChild(el);

        el.addEventListener('mousedown', e => e.preventDefault()); // 입력칸 포커스 유지
        el.addEventListener('click', e => {
            e.stopPropagation();
            const nav = e.target.closest('[data-nav]'), day = e.target.closest('[data-iso]');
            if (nav) {
                m += Number(nav.dataset.nav);
                if (m < 0) { m = 11; y--; } else if (m > 11) { m = 0; y++; }
                render(); position();
            } else if (day || e.target.closest('[data-today]')) {
                const n = new Date(), pick = cfg.onSelect;
                const v = day ? day.dataset.iso : iso(n.getFullYear(), n.getMonth(), n.getDate());
                close(); pick(v);
            }
        });
        document.addEventListener('click', e => {
            if (isOpen() && !el.contains(e.target) && !cfg.anchor.contains(e.target)) close();
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && isOpen()) { e.preventDefault(); e.stopPropagation(); close(); }
        }, true);
        document.addEventListener('scroll', position, true);
        addEventListener('resize', position);
    }

    return {
        open(opts) {
            if (!el) init();
            cfg = { anchor: opts.anchor, value: opts.value || '', onSelect: opts.onSelect };
            const p = cfg.value.match(/^(\d{4})-(\d{1,2})/), now = new Date();
            y = p ? Number(p[1]) : now.getFullYear();
            m = p ? Number(p[2]) - 1 : now.getMonth();
            render();
            el.style.display = 'block';
            position();
        },
        close
    };
})();

function initMvpBaseDatePicker() {
    const baseDateEl = document.getElementById('mvpBaseDate');
    const baseStatEl = baseDateEl ? baseDateEl.closest('.mvp-top-stat') : null;
    if (!baseDateEl || baseDateEl.dataset.baseDateBound === '1') return;
    baseDateEl.dataset.baseDateBound = '1';
    baseDateEl.style.cursor = 'pointer';

    // 이전 버전의 숨김 날짜 입력창 제거
    const legacyInput = document.getElementById('mvpBaseDateHiddenPicker');
    if (legacyInput) legacyInput.remove();

    let calEl = document.getElementById('mvpBaseDateCalendar');
    if (!calEl) {
        calEl = document.createElement('div');
        calEl.id = 'mvpBaseDateCalendar';
        calEl.className = 'mvp-base-calendar';
        calEl.style.display = 'none';
        document.body.appendChild(calEl);
    }

    let viewYear = new Date().getFullYear();
    let viewMonth = new Date().getMonth();
    const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

    function syncBaseDateDisplay() {
        const raw = (mvpMainData.baseDate || 'today').trim() || 'today';
        mvpMainData.baseDate = raw;
        baseDateEl.textContent = raw === 'today' ? 'today' : formatDateToMmDd(raw);
    }

    function toIso(y, m, d) {
        return y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    }

    function isCalendarOpen() {
        return calEl.style.display !== 'none';
    }

    function closeCalendar() {
        calEl.style.display = 'none';
    }

    // 1단 카드 바로 아래에 딱 붙여서 표시 (좌측은 기준일 칸에 맞춤)
    function positionCalendar() {
        const card = (baseStatEl && baseStatEl.closest('.mvp-top-card')) || baseStatEl || baseDateEl;
        const cardRect = card.getBoundingClientRect();
        const statRect = (baseStatEl || baseDateEl).getBoundingClientRect();
        const width = calEl.offsetWidth || 280;
        const left = Math.max(8, Math.min(statRect.left, window.innerWidth - width - 8));
        calEl.style.left = Math.round(left) + 'px';
        calEl.style.top = Math.round(cardRect.bottom) + 'px';
    }

    function renderCalendar() {
        const selected = getEffectiveBaseDateObj();
        const now = new Date();
        const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
        const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

        let cells = '';
        for (let i = 0; i < firstWeekday; i++) {
            cells += '<span class="mvp-cal-empty"></span>';
        }
        for (let d = 1; d <= daysInMonth; d++) {
            const cls = ['mvp-cal-day'];
            if (selected.getFullYear() === viewYear && selected.getMonth() === viewMonth && selected.getDate() === d) {
                cls.push('is-selected');
            }
            if (now.getFullYear() === viewYear && now.getMonth() === viewMonth && now.getDate() === d) {
                cls.push('is-today');
            }
            cells += '<button type="button" class="' + cls.join(' ') + '" data-iso="' + toIso(viewYear, viewMonth, d) + '">' + d + '</button>';
        }

        calEl.innerHTML =
            '<div class="mvp-cal-header">' +
                '<button type="button" class="mvp-cal-nav" data-cal-nav="-1" aria-label="이전 달">' + MVP_CAL_PREV_SVG + '</button>' +
                '<div class="mvp-cal-title">' + viewYear + '년 ' + (viewMonth + 1) + '월</div>' +
                '<button type="button" class="mvp-cal-nav" data-cal-nav="1" aria-label="다음 달">' + MVP_CAL_NEXT_SVG + '</button>' +
            '</div>' +
            '<div class="mvp-cal-weekdays">' + WEEKDAYS.map(w => '<span>' + w + '</span>').join('') + '</div>' +
            '<div class="mvp-cal-grid">' + cells + '</div>' +
            '<div class="mvp-cal-footer">' +
                '<button type="button" class="mvp-cal-today-btn" data-cal-today="1">오늘</button>' +
                '<span class="mvp-cal-hint">Esc : today로 설정</span>' +
            '</div>';
    }

    function applyBaseDateChange(nextVal) {
        mvpMainData.baseDate = nextVal || 'today';
        syncBaseDateDisplay();

        // 1) 상단 표는 즉시 갱신
        refreshMvpUsedAmountsAndSummary();

        // 2) 무거운 재분류는 화면이 먼저 그려진 뒤 처리
        setTimeout(function() {
            if (typeof window.reclassifyCashPayByBaseDate === 'function') {
                window.reclassifyCashPayByBaseDate();
            }
        }, 0);
    }

    function openCalendar() {
        const selected = getEffectiveBaseDateObj();
        viewYear = selected.getFullYear();
        viewMonth = selected.getMonth();
        renderCalendar();
        calEl.style.display = 'block';
        positionCalendar();
    }

    function toggleCalendar() {
        if (isCalendarOpen()) {
            closeCalendar();
        } else {
            openCalendar();
        }
    }

    syncBaseDateDisplay();

    (baseStatEl || baseDateEl).addEventListener('click', function(e) {
        if (e.button !== 0) return;
        toggleCalendar();
    });

    calEl.addEventListener('click', function(e) {
        e.stopPropagation();

        const navBtn = e.target.closest('[data-cal-nav]');
        if (navBtn) {
            viewMonth += Number(navBtn.dataset.calNav);
            if (viewMonth < 0) { viewMonth = 11; viewYear -= 1; }
            if (viewMonth > 11) { viewMonth = 0; viewYear += 1; }
            renderCalendar();
            return;
        }

        const todayBtn = e.target.closest('[data-cal-today]');
        if (todayBtn) {
            applyBaseDateChange('today');
            closeCalendar();
            return;
        }

        const dayBtn = e.target.closest('[data-iso]');
        if (dayBtn) {
            applyBaseDateChange(dayBtn.dataset.iso);
            closeCalendar();
        }
    });

    // 달력이 열린 상태에서 Esc → today 로 설정하고 닫기
    document.addEventListener('keydown', function(e) {
        if (e.key !== 'Escape' || !isCalendarOpen()) return;
        e.preventDefault();
        e.stopPropagation();
        applyBaseDateChange('today');
        closeCalendar();
    }, true);

    document.addEventListener('click', function(e) {
        if (!isCalendarOpen()) return;
        const insideStat = baseStatEl && baseStatEl.contains(e.target);
        if (!calEl.contains(e.target) && !insideStat) {
            closeCalendar();
        }
    });

    document.addEventListener('scroll', function() {
        if (isCalendarOpen()) positionCalendar();
    }, true);

    window.addEventListener('resize', function() {
        if (isCalendarOpen()) positionCalendar();
    });
}

function initMvpTargetTierDropdown() {
    const targetTierEl = document.getElementById('mvpTargetTier');
    const targetStatEl = targetTierEl ? targetTierEl.closest('.mvp-top-stat') : null;
    if (!targetTierEl || targetTierEl.dataset.tierBound === '1') return;
    targetTierEl.dataset.tierBound = '1';

    let tierMenuEl = document.getElementById('mvpTargetTierDropdownMenu');
    if (!tierMenuEl) {
        tierMenuEl = document.createElement('div');
        tierMenuEl.id = 'mvpTargetTierDropdownMenu';
        tierMenuEl.className = 'mvp-item-dropdown-menu mvp-tier-dropdown-menu';
        tierMenuEl.style.display = 'none';
        document.body.appendChild(tierMenuEl);
    }

    function syncTargetTierDisplay() {
        targetTierEl.textContent = mvpMainData.targetTier || '-';
    }

    function positionTierMenu() {
        const anchor = targetStatEl || targetTierEl;
        const rect = anchor.getBoundingClientRect();
        const width = Math.max(130, rect.width);

        tierMenuEl.style.width = width + 'px';
        tierMenuEl.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)) + 'px';
        tierMenuEl.style.top = (rect.bottom + 6) + 'px';
    }

    function closeTierMenu() {
        tierMenuEl.style.display = 'none';
    }

    function renderTierOptions() {
        const tiers = getTierGuideNames();
        tierMenuEl.innerHTML = '';

        tiers.forEach(tierName => {
            const opt = document.createElement('div');
            opt.className = 'mvp-item-dropdown-option';
            if (mvpMainData.targetTier === tierName) {
                opt.classList.add('active');
            }
            opt.textContent = tierName;

            opt.addEventListener('click', function(e) {
                e.stopPropagation();
                mvpMainData.targetTier = tierName;
                syncTargetTierDisplay();
                refreshMvpUsedAmountsAndSummary();
                closeTierMenu();
            });

            tierMenuEl.appendChild(opt);
        });
    }

    function openTierMenu() {
        if (tierMenuEl.style.display === 'block') {
            closeTierMenu();
            return;
        }
        renderTierOptions();
        tierMenuEl.style.display = 'block';
        positionTierMenu();
    }

    syncTargetTierDisplay();

    targetTierEl.addEventListener('click', function(e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        openTierMenu();
    });

    if (targetStatEl) {
        targetStatEl.addEventListener('click', function(e) {
            if (e.button !== 0) return;
            e.stopPropagation();
            openTierMenu();
        });
    }

    document.addEventListener('click', function(e) {
        if (tierMenuEl.style.display !== 'none') {
            const clickedAnchor = (targetStatEl && targetStatEl.contains(e.target)) || targetTierEl.contains(e.target);
            if (!tierMenuEl.contains(e.target) && !clickedAnchor) {
                closeTierMenu();
            }
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && tierMenuEl.style.display !== 'none') {
            closeTierMenu();
        }
    });

    document.addEventListener('scroll', closeTierMenu, true);

    window.addEventListener('resize', function() {
        if (tierMenuEl.style.display !== 'none') {
            positionTierMenu();
        }
    });
}

function renderMvpMainBoard() {
    ensureMvpPaneHtml();
    syncWeekPeriodsAndUsedAmounts();

    const weekBody = document.getElementById('mvpWeekTableBody');
    const forecastBody = document.getElementById('mvpForecastTableBody');
    const weeklyDisplay = document.getElementById('mvpWeeklyPaymentDisplay');
    const dailyDisplay = document.getElementById('mvpDailyStandardDisplay');
    const targetTierEl = document.getElementById('mvpTargetTier');

    if (targetTierEl) {
        targetTierEl.textContent = mvpMainData.targetTier || '-';
    }

    if (weekBody && forecastBody) {
        if (weeklyDisplay) {
            weeklyDisplay.classList.remove('mvp-align-right');
            weeklyDisplay.textContent = mvpMainData.weeklyPayment || '';
        }
        if (dailyDisplay) {
            dailyDisplay.classList.remove('mvp-align-right');
            dailyDisplay.textContent = mvpMainData.dailyStandard || '';
        }

        weekBody.innerHTML = MVP_WEEK_LABELS.map((label, idx) => {
            const row = mvpMainData.weeks[idx] || {};
            return `
                <tr>
                    <td>${escapeMvpHtml(label)}</td>
                    <td><div class="mvp-cell-display" data-week-idx="${idx}" data-field="startDate">${escapeMvpHtml(row.startDate || '')}</div></td>
                    <td><div class="mvp-cell-display" data-week-idx="${idx}" data-field="endDate">${escapeMvpHtml(row.endDate || '')}</div></td>
                    <td><div class="mvp-cell-display" data-week-idx="${idx}" data-field="usedAmount">${escapeMvpHtml(row.usedAmount || '')}</div></td>
                </tr>
            `;
        }).join('');

        forecastBody.innerHTML = MVP_WEEK_LABELS.map((_, idx) => {
            const row = mvpMainData.weeks[idx] || {};
            return `
                <tr>
                    <td><div class="mvp-cell-display" data-week-idx="${idx}" data-field="expectedTier1">${escapeMvpHtml(row.expectedTier1 || '')}</div></td>
                    <td><div class="mvp-cell-display" data-week-idx="${idx}" data-field="expectedTier2">${escapeMvpHtml(row.expectedTier2 || '-')}</div></td>
                    <td><div class="mvp-cell-display" data-week-idx="${idx}" data-field="toGoal">${escapeMvpHtml(row.toGoal || '')}</div></td>
                    <td><div class="mvp-cell-display" data-week-idx="${idx}" data-field="usedCarryover">${escapeMvpHtml(row.usedCarryover || '0원')}</div></td>
                </tr>
            `;
        }).join('');
    }

    updateMvpTopSummaryFormulas();
}

function setMvpBottomFormulaValues(updates = {}) {
    if (typeof updates.weeklyPayment === 'string' || typeof updates.weeklyPayment === 'number') {
        mvpMainData.weeklyPayment = String(updates.weeklyPayment);
    }
    if (typeof updates.dailyStandard === 'string' || typeof updates.dailyStandard === 'number') {
        mvpMainData.dailyStandard = String(updates.dailyStandard);
    }
    if (typeof updates.carryoverPool === 'string' || typeof updates.carryoverPool === 'number') {
        const nextBal = Math.min(
            MVP_CARRYOVER_CAP,
            Math.max(0, parseMvpAmount(updates.carryoverPool))
        );
        mvpMainData.carryoverPool = nextBal;
        mvpMainData.remainingCarryoverAfterCalc = nextBal;
        saveCarryoverLedgerState({
            balance: nextBal,
            creditedKeys: loadCarryoverLedgerState().creditedKeys,
            lastWindowExcessBaseline: loadCarryoverLedgerState().lastWindowExcessBaseline
        });
    }
    if (Array.isArray(updates.weeks)) {
        updates.weeks.forEach((w, idx) => {
            if (mvpMainData.weeks[idx] && w && typeof w === 'object') {
                const { startDate, endDate, usedAmount, expectedTier1, expectedTier2, toGoal, usedCarryover, ...rest } = w;
                mvpMainData.weeks[idx] = { ...mvpMainData.weeks[idx], ...rest };
            }
        });
    }
    saveMvpMainData();
    renderMvpMainBoard();
}

function bootMvpMainModule() {
    ensureMvpPaneHtml();
    loadMvpMainData();
    loadArchivedCashPayRows();
    renderMvpMainBoard();
    initMvpBaseDatePicker();
    initMvpTargetTierDropdown();
    try {
        initMvpNavigationGuard();
    } catch (err) {
        console.error('MVP 네비게이션 가드 초기화 오류:', err);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootMvpMainModule);
} else {
    bootMvpMainModule();
}

(function initMvpCashItemDropdown() {
    document.querySelectorAll('.mvp-item-dropdown-popup, .mvp-date-picker-popup').forEach(el => el.remove());

    let activeInput = null;
    let menuEl = null;

    let rowMenuEl = null;
    let targetRow = null;
    let targetBody = null;
    let isReclassifyingRows = false;

    function isRowEmpty(rowObj) {
        if (!rowObj) return true;
        return ![rowObj.date, rowObj.item, rowObj.count, rowObj.amount, rowObj.memo]
            .some(v => String(v ?? '').trim() !== '');
    }

    function snapshotRow(tr) {
        return Array.from(tr.querySelectorAll('td input')).map(inp => ({
            value: inp.value,
            type: inp.type,
            selectedFromDropdown: inp.dataset.selectedFromDropdown || '',
            manualAmount: inp.dataset.manualAmount || ''
        }));
    }

    function applySnapshotToRowQuiet(tr, snap) {
        const inputs = Array.from(tr.querySelectorAll('td input'));
        inputs.forEach((inp, idx) => {
            const data = snap[idx] || { value: '', type: 'text', selectedFromDropdown: '', manualAmount: '' };
            inp.type = 'text';
            inp.readOnly = false;
            inp.value = data.value || '';
            inp.dataset.snapshotOnFocus = data.value || '';
            inp.dataset.overwriteArmed = '0';
            inp.dataset.userTypedInSession = '0';
            if (data.selectedFromDropdown === '1') {
                inp.dataset.selectedFromDropdown = '1';
            } else {
                delete inp.dataset.selectedFromDropdown;
            }
            if (data.manualAmount === '1') {
                inp.dataset.manualAmount = '1';
            } else {
                delete inp.dataset.manualAmount;
            }
        });
    }

    function clearRowQuiet(tr) {
        tr.querySelectorAll('td input').forEach(inp => {
            inp.type = 'text';
            inp.readOnly = false;
            inp.value = '';
            inp.dataset.snapshotOnFocus = '';
            inp.dataset.overwriteArmed = '0';
            inp.dataset.userTypedInSession = '0';
            delete inp.dataset.selectedFromDropdown;
            delete inp.dataset.manualAmount;
            if (document.activeElement === inp) {
                inp.blur();
            }
        });
    }

    function recordToSnapshot(rec) {
        const safe = rec || {};
        return [
            { value: safe.date || '', type: 'text', selectedFromDropdown: '', manualAmount: '' },
            { value: safe.item || '', type: 'text', selectedFromDropdown: safe.item ? '1' : '', manualAmount: '' },
            { value: safe.count || '', type: 'text', selectedFromDropdown: '', manualAmount: '' },
            { value: safe.amount || '', type: 'text', selectedFromDropdown: '', manualAmount: safe.manualAmount || '' },
            { value: safe.memo || '', type: 'text', selectedFromDropdown: '', manualAmount: '' }
        ];
    }

    function snapshotToRecord(snap) {
        const arr = Array.isArray(snap) ? snap : [];
        return {
            date: arr[0]?.value || '',
            item: arr[1]?.value || '',
            count: arr[2]?.value || '',
            amount: arr[3]?.value || '',
            memo: arr[4]?.value || '',
            manualAmount: arr[3]?.manualAmount || ''
        };
    }

    function readThirdRowStorage() {
        let items = [];
        let pays = [];
        try {
            const rawItems = localStorage.getItem(MVP_CASH_ITEMS_STORAGE_KEY);
            if (rawItems) {
                const parsed = JSON.parse(rawItems);
                if (Array.isArray(parsed)) items = parsed;
            }
        } catch (_) {}
        try {
            const rawPays = localStorage.getItem(MVP_CASH_PAY_STORAGE_KEY);
            if (rawPays) {
                const parsed = JSON.parse(rawPays);
                if (Array.isArray(parsed)) pays = parsed;
            }
        } catch (_) {}
        return { items, pays };
    }

    function writeThirdRowStorage(items, pays) {
        try {
            localStorage.setItem(MVP_CASH_ITEMS_STORAGE_KEY, JSON.stringify(items));
        } catch (_) {}
        try {
            localStorage.setItem(MVP_CASH_PAY_STORAGE_KEY, JSON.stringify(pays));
        } catch (_) {}
    }

    function serializeCashItemBodyRows() {
        const itemBody = document.getElementById('mvpCashItemBody');
        if (!itemBody) return [];
        return Array.from(itemBody.querySelectorAll('tr')).map(tr => {
            const inputs = tr.querySelectorAll('td input');
            return {
                name: inputs[0]?.value ?? '',
                price: inputs[1]?.value ?? ''
            };
        });
    }

    function serializeCashPayBodyRows() {
        const payBody = document.getElementById('mvpCashPayBody');
        if (!payBody) return [];
        return Array.from(payBody.querySelectorAll('tr')).map(tr => {
            const inputs = tr.querySelectorAll('td input');
            return {
                date: inputs[0]?.value ?? '',
                item: inputs[1]?.value ?? '',
                count: inputs[2]?.value ?? '',
                amount: inputs[3]?.value ?? '',
                memo: inputs[4]?.value ?? '',
                manualAmount: inputs[3]?.dataset.manualAmount === '1' ? '1' : ''
            };
        });
    }

    function sortRecordsByDate(records, direction = 'asc') {
        const { referenceYear, referenceMonth } = getBaseCutoffWindow();
        const nonEmpty = (Array.isArray(records) ? records : []).filter(r => !isRowEmpty(r));

        return nonEmpty
            .map((rec, originalIdx) => {
                const dtObj = parsePurchaseDateObj(rec.date, referenceYear, referenceMonth);
                const hasValidDate = Boolean(dtObj);
                const timeMs = hasValidDate ? dtObj.getTime() : (direction === 'desc' ? -Infinity : Infinity);
                return { rec, originalIdx, timeMs, hasValidDate };
            })
            .sort((a, b) => {
                if (a.hasValidDate && b.hasValidDate && a.timeMs !== b.timeMs) {
                    return direction === 'desc'
                        ? (b.timeMs - a.timeMs)
                        : (a.timeMs - b.timeMs);
                }
                if (a.hasValidDate !== b.hasValidDate) {
                    return a.hasValidDate ? -1 : 1;
                }
                return a.originalIdx - b.originalIdx;
            })
            .map(item => item.rec);
    }

    function saveThirdRowTablesToStorage() {
        const items = serializeCashItemBodyRows();
        const pays = isViewingArchivedCashPay
            ? (Array.isArray(activePayRowsSnapshot)
                ? activePayRowsSnapshot.map(snap => snapshotToRecord(snap)).filter(r => !isRowEmpty(r))
                : [])
            : serializeCashPayBodyRows().filter(r => !isRowEmpty(r));

        writeThirdRowStorage(items, pays);
    }

    function restoreThirdRowTablesFromStorage() {
        const { items, pays } = readThirdRowStorage();

        const itemBody = document.getElementById('mvpCashItemBody');
        if (itemBody && items.length > 0) {
            const itemRows = Array.from(itemBody.querySelectorAll('tr'));
            itemRows.forEach((tr, idx) => {
                const rec = items[idx] || { name: '', price: '' };
                const inputs = tr.querySelectorAll('td input');
                if (inputs[0]) inputs[0].value = rec.name ?? '';
                if (inputs[1]) inputs[1].value = rec.price ?? '';
            });
        }

        const payBody = document.getElementById('mvpCashPayBody');
        if (payBody && pays.length > 0) {
            populatePayBodyWithRecords(payBody, pays);
        }
    }

    function syncThirdRowCardHeights() {
        const itemCard = document.getElementById('mvpCashItemCard');
        const payCard = document.getElementById('mvpCashPayCard');
        const shellBox = document.getElementById('mvpCashPayScroll');
        if (!itemCard || !payCard || !shellBox) return;

        itemCard.style.height = 'auto';
        payCard.style.height = 'auto';

        const leftHeight = Math.round(itemCard.getBoundingClientRect().height);
        if (leftHeight > 0) {
            payCard.style.height = leftHeight + 'px';

            const headerEl = payCard.querySelector('.mvp-sub-card-header');
            const headerHeight = headerEl ? Math.round(headerEl.getBoundingClientRect().height) + 12 : 40;
            const shellHeight = Math.max(120, leftHeight - 30 - headerHeight);

            shellBox.style.height = shellHeight + 'px';
            shellBox.style.maxHeight = shellHeight + 'px';
        }
    }

    function initScrollJumpChips() {
        const topBtn = document.getElementById('mvpCashPayScrollTopChip');
        const bottomBtn = document.getElementById('mvpCashPayScrollBottomChip');
        const shellBox = document.getElementById('mvpCashPayScroll');

        if (topBtn && topBtn.dataset.jumpBound !== '1') {
            topBtn.dataset.jumpBound = '1';
            topBtn.addEventListener('click', function(e) {
                if (e.button !== 0 || !shellBox) return;
                e.preventDefault();
                e.stopPropagation();
                shellBox.scrollTo({ top: 0, behavior: 'smooth' });
            });
        }

        if (bottomBtn && bottomBtn.dataset.jumpBound !== '1') {
            bottomBtn.dataset.jumpBound = '1';
            bottomBtn.addEventListener('click', function(e) {
                if (e.button !== 0 || !shellBox) return;
                e.preventDefault();
                e.stopPropagation();
                shellBox.scrollTo({ top: shellBox.scrollHeight, behavior: 'smooth' });
            });
        }
    }

    function updateArchiveChipUI() {
        const chipBtn = document.getElementById('mvpCashPayArchiveChip');
        const sortBtn = document.getElementById('mvpCashPaySortChip');
        const titleEl = document.getElementById('mvpCashPayTitle');

        if (titleEl) titleEl.textContent = '캐쉬결제금액';
        if (sortBtn) {
            sortBtn.textContent = '정렬';
        }
        if (chipBtn) {
            chipBtn.textContent = '이전 결제';
            chipBtn.classList.toggle('is-active', isViewingArchivedCashPay);
            chipBtn.setAttribute('aria-pressed', isViewingArchivedCashPay ? 'true' : 'false');
        }
    }

    function sortCurrentCashPayView() {
        const payBody = document.getElementById('mvpCashPayBody');
        if (!payBody) return;

        closeDropdownMenu();
        closeRowMenu();

        const direction = isViewingArchivedCashPay ? 'desc' : 'asc';
        const currentRecords = serializeCashPayBodyRows().filter(r => !isRowEmpty(r));
        const sortedRecords = sortRecordsByDate(currentRecords, direction);

        populatePayBodyWithRecords(payBody, sortedRecords);

        if (isViewingArchivedCashPay) {
            mvpArchivedCashPayRows = sortedRecords;
            saveArchivedCashPayRows();
        } else {
            writeThirdRowStorage(serializeCashItemBodyRows(), sortedRecords);
        }

        bindCashPayCells();
        bindCashCellEditBehavior();
        bindCashUnitFormatters();
        bindCashRowContextMenus();
        bindAllMvpEnterRules();
        syncAllCashUnitInputs();

        if (typeof refreshMvpUsedAmountsAndSummary === 'function') {
            refreshMvpUsedAmountsAndSummary();
        }
    }

    function initSortChipButton() {
        const sortBtn = document.getElementById('mvpCashPaySortChip');
        if (!sortBtn || sortBtn.dataset.sortChipBound === '1') return;
        sortBtn.dataset.sortChipBound = '1';

        sortBtn.addEventListener('click', function(e) {
            if (e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            sortCurrentCashPayView();
        });

        updateArchiveChipUI();
    }

    function persistCurrentArchivedViewIfNeeded() {
        if (!isViewingArchivedCashPay) return;
        const payBody = document.getElementById('mvpCashPayBody');
        if (!payBody) return;

        const nextList = [];
        payBody.querySelectorAll('tr').forEach(tr => {
            const rec = snapshotToRecord(snapshotRow(tr));
            if (!isRowEmpty(rec)) {
                nextList.push(rec);
            }
        });
        mvpArchivedCashPayRows = nextList;
        saveArchivedCashPayRows();
    }

    function notifyCashPayChanged() {
        if (!isReclassifyingRows) {
            reclassifyCashPayByBaseDate();
        } else if (isViewingArchivedCashPay) {
            persistCurrentArchivedViewIfNeeded();
        }
        saveThirdRowTablesToStorage();
        updateArchiveChipUI();
        syncThirdRowCardHeights();
        if (typeof refreshMvpUsedAmountsAndSummary === 'function') {
            refreshMvpUsedAmountsAndSummary();
        }
    }

    function formatUnitCellInput(inp, suffix) {
        if (!inp) return;
        const raw = String(inp.value ?? '').trim();
        if (!raw) {
            inp.value = '';
            return;
        }
        const num = parseMvpAmount(raw);
        inp.value = suffix === '개' ? formatMvpCount(num) : formatMvpWon(num);
    }

    function stripUnitForEdit(inp) {
        if (!inp || inp.type === 'date') return;
        const raw = String(inp.value ?? '').trim();
        if (!raw) return;
        const cleaned = raw.replace(/[^0-9.-]/g, '').trim();
        if (cleaned && cleaned !== '-' && cleaned !== '.') {
            inp.value = cleaned;
        }
    }

    function syncAllCashUnitInputs() {
        const itemBody = document.getElementById('mvpCashItemBody');
        if (itemBody) {
            itemBody.querySelectorAll('tr td:nth-child(2) input').forEach(inp => {
                if (document.activeElement !== inp) formatUnitCellInput(inp, '원');
            });
        }

        const payBody = document.getElementById('mvpCashPayBody');
        if (payBody) {
            payBody.querySelectorAll('tr td:nth-child(3) input').forEach(inp => {
                if (document.activeElement !== inp) formatUnitCellInput(inp, '개');
            });
            payBody.querySelectorAll('tr td:nth-child(4) input').forEach(inp => {
                if (document.activeElement !== inp) formatUnitCellInput(inp, '원');
            });
        }
    }

    function getCashItemPriceMap() {
        const itemBody = document.getElementById('mvpCashItemBody');
        const map = new Map();
        if (!itemBody) return map;

        itemBody.querySelectorAll('tr').forEach(tr => {
            const nameInput = tr.querySelector('td:first-child input');
            const priceInput = tr.querySelector('td:nth-child(2) input');
            const name = nameInput ? nameInput.value.trim() : '';
            const price = priceInput ? parseMvpAmount(priceInput.value) : 0;
            if (name && !map.has(name)) map.set(name, price);
        });

        return map;
    }

    function getCashItemNames() {
        return Array.from(getCashItemPriceMap().keys());
    }

    function tryAutoCalcPayRowAmount(tr, forceCalc = false) {
        if (!tr) return false;
        const itemInput = tr.querySelector('td:nth-child(2) input');
        const countInput = tr.querySelector('td:nth-child(3) input');
        const amountInput = tr.querySelector('td:nth-child(4) input');
        if (!itemInput || !countInput || !amountInput) return false;

        if (!forceCalc && amountInput.dataset.manualAmount === '1') return false;

        const itemName = itemInput.value.trim();
        const countRaw = String(countInput.value ?? '').trim();
        if (!itemName || !countRaw) return false;

        const priceMap = getCashItemPriceMap();
        if (!priceMap.has(itemName)) return false;

        const totalAmount = priceMap.get(itemName) * parseMvpAmount(countRaw);
        const formatted = formatMvpWon(totalAmount);
        if (amountInput.value !== formatted) {
            amountInput.value = formatted;
            return true;
        }
        return false;
    }

    function isRowBeforeCutoff(rec, cutoffStartMs, referenceYear, referenceMonth) {
        if (!rec || isRowEmpty(rec)) return false;
        const rawDate = String(rec.date ?? '').trim();
        if (!rawDate) return false;
        const parsedDate = parsePurchaseDateObj(rawDate, referenceYear, referenceMonth);
        if (!parsedDate) return false;
        return parsedDate.getTime() < cutoffStartMs;
    }

    function makeRecordSignature(rec) {
        return JSON.stringify([
            String(rec.date ?? '').trim(),
            String(rec.item ?? '').trim(),
            String(rec.count ?? '').trim(),
            String(rec.amount ?? '').trim(),
            String(rec.memo ?? '').trim()
        ]);
    }

    function populatePayBodyWithRecords(payBody, records) {
        const cleanRecords = Array.isArray(records) ? records.filter(r => !isRowEmpty(r)) : [];
        const rowCount = Math.max(MVP_CASH_PAY_ROW_COUNT, cleanRecords.length);
        const rows = ensurePayBodyRowCount(payBody, rowCount);

        rows.forEach((tr, idx) => {
            if (idx < cleanRecords.length) {
                applySnapshotToRowQuiet(tr, recordToSnapshot(cleanRecords[idx]));
            } else {
                clearRowQuiet(tr);
            }
        });
    }

    function reclassifyCashPayByBaseDate() {
        const payBody = document.getElementById('mvpCashPayBody');
        if (!payBody || isReclassifyingRows) return false;

        isReclassifyingRows = true;
        let changed = false;

        try {
            const { cutoffStartMs, referenceYear, referenceMonth } = getBaseCutoffWindow();

            const activeSourceRecords = isViewingArchivedCashPay && Array.isArray(activePayRowsSnapshot)
                ? activePayRowsSnapshot.map(snap => snapshotToRecord(snap)).filter(r => !isRowEmpty(r))
                : serializeCashPayBodyRows().filter(r => !isRowEmpty(r));

            const archivedSourceRecords = isViewingArchivedCashPay
                ? serializeCashPayBodyRows().filter(r => !isRowEmpty(r))
                : mvpArchivedCashPayRows.filter(r => !isRowEmpty(r));

            const allRecords = [...activeSourceRecords, ...archivedSourceRecords];
            const nextActiveRecords = [];
            const nextArchivedRecords = [];
            const seenActive = new Set();
            const seenArchived = new Set();

            for (const rec of allRecords) {
                const sig = makeRecordSignature(rec);
                if (isRowBeforeCutoff(rec, cutoffStartMs, referenceYear, referenceMonth)) {
                    if (!seenArchived.has(sig)) {
                        seenArchived.add(sig);
                        nextArchivedRecords.push(rec);
                    }
                } else {
                    if (!seenActive.has(sig)) {
                        seenActive.add(sig);
                        nextActiveRecords.push(rec);
                    }
                }
            }

            const prevActiveJson = JSON.stringify(activeSourceRecords);
            const nextActiveJson = JSON.stringify(nextActiveRecords);
            const prevArchivedJson = JSON.stringify(archivedSourceRecords);
            const nextArchivedJson = JSON.stringify(nextArchivedRecords);

            if (prevActiveJson !== nextActiveJson || prevArchivedJson !== nextArchivedJson) {
                changed = true;
            }

            mvpArchivedCashPayRows = nextArchivedRecords;
            saveArchivedCashPayRows();

            if (isViewingArchivedCashPay) {
                activePayRowsSnapshot = Array.from(
                    { length: Math.max(MVP_CASH_PAY_ROW_COUNT, nextActiveRecords.length) },
                    (_, i) => nextActiveRecords[i] ? recordToSnapshot(nextActiveRecords[i]) : []
                );
                populatePayBodyWithRecords(payBody, nextArchivedRecords);
            } else {
                activePayRowsSnapshot = null;
                populatePayBodyWithRecords(payBody, nextActiveRecords);
            }

            writeThirdRowStorage(serializeCashItemBodyRows(), nextActiveRecords);
        } finally {
            isReclassifyingRows = false;
        }

        if (changed) {
            bindCashPayCells();
            bindCashCellEditBehavior();
            bindCashUnitFormatters();
            bindCashRowContextMenus();
            bindAllMvpEnterRules();
            syncAllCashUnitInputs();
            if (typeof refreshMvpUsedAmountsAndSummary === 'function') {
                refreshMvpUsedAmountsAndSummary();
            }
        }

        return changed;
    }

    window.reclassifyCashPayByBaseDate = function() {
        reclassifyCashPayByBaseDate();
        updateArchiveChipUI();
        syncThirdRowCardHeights();
        if (typeof refreshMvpUsedAmountsAndSummary === 'function') {
            refreshMvpUsedAmountsAndSummary();
        }
    };

    function deleteRowRecordQuiet(tbody, tr) {
        if (!tbody || !tr) return;
        const rows = Array.from(tbody.querySelectorAll('tr'));
        const idx = rows.indexOf(tr);
        if (idx < 0) return;

        for (let i = idx; i < rows.length - 1; i++) {
            applySnapshotToRowQuiet(rows[i], snapshotRow(rows[i + 1]));
        }
        clearRowQuiet(rows[rows.length - 1]);
    }

    function ensurePayBodyRowCount(payBody, targetCount) {
        const currentRows = Array.from(payBody.querySelectorAll('tr'));
        if (currentRows.length === targetCount) return currentRows;

        if (currentRows.length > targetCount) {
            for (let i = targetCount; i < currentRows.length; i++) {
                currentRows[i].remove();
            }
            return Array.from(payBody.querySelectorAll('tr'));
        }

        const frag = document.createDocumentFragment();
        for (let i = currentRows.length; i < targetCount; i++) {
            const tr = document.createElement('tr');
            tr.innerHTML = '<td><input type="text" class="mvp-cash-input"></td><td><input type="text" class="mvp-cash-input mvp-align-left"></td><td><input type="text" class="mvp-cash-input mvp-align-right"></td><td><input type="text" class="mvp-cash-input mvp-align-right"></td><td><input type="text" class="mvp-cash-input mvp-align-left"></td>';
            frag.appendChild(tr);
        }
        payBody.appendChild(frag);
        return Array.from(payBody.querySelectorAll('tr'));
    }

    function captureActivePayRowsSnapshot() {
        const payBody = document.getElementById('mvpCashPayBody');
        if (!payBody) return [];
        return Array.from(payBody.querySelectorAll('tr')).map(tr => snapshotRow(tr));
    }

    function restoreActivePayRowsSnapshot() {
        const payBody = document.getElementById('mvpCashPayBody');
        if (!payBody) return;
        const snapList = Array.isArray(activePayRowsSnapshot) && activePayRowsSnapshot.length > 0
            ? activePayRowsSnapshot
            : Array.from({ length: MVP_CASH_PAY_ROW_COUNT }, () => []);

        const records = snapList.map(snap => snapshotToRecord(snap)).filter(r => !isRowEmpty(r));
        populatePayBodyWithRecords(payBody, records);
        activePayRowsSnapshot = null;
    }

    function renderArchivedRowsInPayBody() {
        const payBody = document.getElementById('mvpCashPayBody');
        if (!payBody) return;

        const nonEmptyArchived = mvpArchivedCashPayRows.filter(r => !isRowEmpty(r));
        populatePayBodyWithRecords(payBody, nonEmptyArchived);
    }

    function toggleArchiveView() {
        closeDropdownMenu();
        closeRowMenu();

        if (!isViewingArchivedCashPay) {
            reclassifyCashPayByBaseDate();
            activePayRowsSnapshot = captureActivePayRowsSnapshot();
            isViewingArchivedCashPay = true;
            renderArchivedRowsInPayBody();
        } else {
            persistCurrentArchivedViewIfNeeded();
            isViewingArchivedCashPay = false;
            restoreActivePayRowsSnapshot();
            reclassifyCashPayByBaseDate();
        }

        bindCashPayCells();
        bindCashCellEditBehavior();
        bindCashUnitFormatters();
        bindCashRowContextMenus();
        bindAllMvpEnterRules();
        syncAllCashUnitInputs();
        saveThirdRowTablesToStorage();

        const shellBox = document.getElementById('mvpCashPayScroll');
        if (shellBox) shellBox.scrollTop = 0;

        updateArchiveChipUI();
        syncThirdRowCardHeights();
        if (typeof refreshMvpUsedAmountsAndSummary === 'function') {
            refreshMvpUsedAmountsAndSummary();
        }
    }

    function initArchiveChipButton() {
        const chipBtn = document.getElementById('mvpCashPayArchiveChip');
        if (!chipBtn || chipBtn.dataset.archiveChipBound === '1') return;
        chipBtn.dataset.archiveChipBound = '1';

        chipBtn.addEventListener('click', function(e) {
            if (e.button !== 0) return;
            e.preventDefault();
            e.stopPropagation();
            toggleArchiveView();
        });

        updateArchiveChipUI();
    }

    function recalcAllCashPayRowsFromItemTable(forceFromPriceChange = false) {
        const payBody = document.getElementById('mvpCashPayBody');
        if (!payBody) return;

        let anyUpdated = false;
        payBody.querySelectorAll('tr').forEach(tr => {
            const amountInput = tr.querySelector('td:nth-child(4) input');
            if (forceFromPriceChange && amountInput) {
                delete amountInput.dataset.manualAmount;
            }
            if (tryAutoCalcPayRowAmount(tr, forceFromPriceChange)) {
                anyUpdated = true;
            }
        });

        if (anyUpdated) {
            notifyCashPayChanged();
        }
    }

    function ensureDropdownMenu() {
        if (menuEl) return menuEl;

        menuEl = document.createElement('div');
        menuEl.className = 'mvp-item-dropdown-menu';
        menuEl.style.display = 'none';

        menuEl.addEventListener('mousedown', function(e) {
            e.preventDefault();
        });

        menuEl.addEventListener('click', function(e) {
            e.stopPropagation();
        });

        document.body.appendChild(menuEl);
        return menuEl;
    }

    function positionDropdownMenu(inputEl) {
        if (!menuEl || !inputEl) return;
        const rect = inputEl.getBoundingClientRect();
        const width = Math.max(150, rect.width);

        menuEl.style.width = width + 'px';
        menuEl.style.left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8)) + 'px';
        menuEl.style.top = (rect.bottom + 4) + 'px';
    }

    function selectValue(val) {
        if (activeInput) {
            const parentTr = activeInput.closest('tr');
            const amountInput = parentTr ? parentTr.querySelector('td:nth-child(4) input') : null;
            if (amountInput) delete amountInput.dataset.manualAmount;

            activeInput.dataset.overwriteArmed = '0';
            activeInput.dataset.snapshotOnFocus = val;
            activeInput.value = val;
            activeInput.dataset.selectedFromDropdown = '1';
            tryAutoCalcPayRowAmount(parentTr, true);
            activeInput.blur();
            notifyCashPayChanged();
        }
        closeDropdownMenu();
    }

    function renderOptions(keyword = '', showAll = false) {
        const menu = ensureDropdownMenu();
        const allNames = getCashItemNames();
        const q = showAll ? '' : String(keyword || '').trim().toLowerCase();

        const filtered = q
            ? allNames.filter(name => name.toLowerCase().includes(q))
            : allNames;

        menu.innerHTML = '';

        if (filtered.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'mvp-item-dropdown-empty';
            empty.textContent = allNames.length === 0
                ? '등록된 물품이 없습니다.'
                : '일치하는 물품이 없습니다.';
            menu.appendChild(empty);
            return;
        }

        const frag = document.createDocumentFragment();
        filtered.forEach(name => {
            const opt = document.createElement('div');
            opt.className = 'mvp-item-dropdown-option';
            opt.textContent = name;
            opt.addEventListener('click', function(e) {
                e.stopPropagation();
                selectValue(name);
            });
            frag.appendChild(opt);
        });
        menu.appendChild(frag);
    }

    function openDropdown(inputEl) {
        closeRowMenu();

        if (activeInput && activeInput !== inputEl) {
            activeInput.classList.remove('mvp-cash-item-combo-input');
        }
        activeInput = inputEl;
        inputEl.classList.add('mvp-cash-item-combo-input');

        const menu = ensureDropdownMenu();
        renderOptions('', true);
        menu.style.display = 'block';
        positionDropdownMenu(inputEl);
    }

    function closeDropdownMenu() {
        if (menuEl) menuEl.style.display = 'none';
        if (activeInput) activeInput.classList.remove('mvp-cash-item-combo-input');
        activeInput = null;
    }

    function bindCashCellEditBehavior() {
        ['mvpCashItemBody', 'mvpCashPayBody'].forEach(bodyId => {
            const tbody = document.getElementById(bodyId);
            if (!tbody) return;

            tbody.querySelectorAll('tr td input').forEach(inp => {
                inp.readOnly = false;
                if (inp.dataset.cellEditBound === '1') return;
                inp.dataset.cellEditBound = '1';

                inp.addEventListener('focus', function() {
                    if (this.type === 'date') return;
                    this.dataset.snapshotOnFocus = this.value;
                    this.dataset.overwriteArmed = this.value !== '' ? '1' : '0';
                    this.dataset.userTypedInSession = '0';
                });

                inp.addEventListener('keydown', function(e) {
                    if (e.key === 'Escape') {
                        e.preventDefault();
                        e.stopPropagation();
                        this.dataset.overwriteArmed = '0';
                        this.dataset.userTypedInSession = '1';
                        this.dataset.snapshotOnFocus = '';
                        this.value = '';
                        delete this.dataset.selectedFromDropdown;
                        delete this.dataset.manualAmount;
                        if (activeInput === this) closeDropdownMenu();
                        closeRowMenu();
                        this.blur();
                        notifyCashPayChanged();
                        return;
                    }

                    if (
                        this.dataset.overwriteArmed === '1' &&
                        !e.ctrlKey &&
                        !e.metaKey &&
                        !e.altKey &&
                        !e.isComposing &&
                        e.key.length === 1
                    ) {
                        this.dataset.overwriteArmed = '0';
                        this.dataset.userTypedInSession = '1';
                        this.value = '';
                    }
                });

                inp.addEventListener('input', function() {
                    if (this.dataset.overwriteArmed === '1') {
                        const prev = this.dataset.snapshotOnFocus ?? '';
                        if (this.value.startsWith(prev) && this.value.length > prev.length) {
                            this.value = this.value.slice(prev.length);
                        }
                        this.dataset.overwriteArmed = '0';
                    }
                    this.dataset.userTypedInSession = '1';
                });

                inp.addEventListener('blur', function() {
                    if (this.type === 'date') return;
                    const hadTyped = this.dataset.userTypedInSession === '1';
                    const snap = this.dataset.snapshotOnFocus;
                    if (!hadTyped && typeof snap === 'string' && this.value !== snap) {
                        this.value = snap;
                    }
                    this.dataset.overwriteArmed = '0';
                    this.dataset.userTypedInSession = '0';
                });
            });
        });
    }

    function moveRowUp(tbody, tr) {
        const rows = Array.from(tbody.querySelectorAll('tr'));
        const idx = rows.indexOf(tr);
        if (idx <= 0) return;

        const prevTr = rows[idx - 1];
        const curSnap = snapshotRow(tr);
        const prevSnap = snapshotRow(prevTr);

        applySnapshotToRowQuiet(prevTr, curSnap);
        applySnapshotToRowQuiet(tr, prevSnap);
    }

    function moveRowDown(tbody, tr) {
        const rows = Array.from(tbody.querySelectorAll('tr'));
        const idx = rows.indexOf(tr);
        if (idx < 0 || idx >= rows.length - 1) return;

        const nextTr = rows[idx + 1];
        const curSnap = snapshotRow(tr);
        const nextSnap = snapshotRow(nextTr);

        applySnapshotToRowQuiet(nextTr, curSnap);
        applySnapshotToRowQuiet(tr, nextSnap);
    }

    function ensureRowContextMenu() {
        if (rowMenuEl) return rowMenuEl;

        rowMenuEl = document.createElement('div');
        rowMenuEl.className = 'mvp-row-context-menu';
        rowMenuEl.style.cssText = [
            'display:none;',
            'position:fixed;',
            'z-index:10000;',
            'width:160px;',
            'background-color:#fcfaf4;',
            'border:1px solid #d8c8a8;',
            'border-radius:12px;',
            'padding:6px;',
            'box-shadow:0 10px 24px rgba(94,82,66,0.16);',
            'box-sizing:border-box;',
            'user-select:none;',
            'flex-direction:column;'
        ].join('');

        rowMenuEl.innerHTML = `
            <button type="button" data-row-action="up" style="display:flex;align-items:center;gap:8px;width:100%;padding:9px 12px;border:none;border-radius:8px;background:transparent;color:#5e5242;font-size:13px;font-weight:600;text-align:left;cursor:pointer;box-sizing:border-box;">
                <span style="display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;font-size:12px;font-weight:700;line-height:1;color:#5e5242;flex-shrink:0;">▲</span>
                <span>위로 이동</span>
            </button>
            <button type="button" data-row-action="down" style="display:flex;align-items:center;gap:8px;width:100%;padding:9px 12px;border:none;border-radius:8px;background:transparent;color:#5e5242;font-size:13px;font-weight:600;text-align:left;cursor:pointer;box-sizing:border-box;">
                <span style="display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;font-size:12px;font-weight:700;line-height:1;color:#5e5242;flex-shrink:0;">▼</span>
                <span>아래로 이동</span>
            </button>
            <div style="height:1px;background-color:#eadfc7;margin:5px 4px;"></div>
            <button type="button" data-row-action="delete" style="display:flex;align-items:center;gap:8px;width:100%;padding:9px 12px;border:none;border-radius:8px;background:transparent;color:#d9534f;font-size:13px;font-weight:600;text-align:left;cursor:pointer;box-sizing:border-box;">
                <span style="display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;font-size:12px;font-weight:700;line-height:1;color:#d9534f;flex-shrink:0;">✕</span>
                <span>기록 삭제</span>
            </button>
        `;

        rowMenuEl.querySelectorAll('button[data-row-action]').forEach(btn => {
            const isDel = btn.dataset.rowAction === 'delete';
            btn.addEventListener('mouseenter', function() {
                this.style.backgroundColor = isDel ? '#fdf0ef' : '#f3ead6';
            });
            btn.addEventListener('mouseleave', function() {
                this.style.backgroundColor = 'transparent';
            });
        });

        rowMenuEl.addEventListener('mousedown', function(e) {
            e.preventDefault();
        });

        rowMenuEl.addEventListener('click', function(e) {
            e.stopPropagation();
            const btn = e.target.closest('[data-row-action]');
            const savedRow = targetRow;
            const savedBody = targetBody;
            if (!btn || !savedRow || !savedBody) return;

            const action = btn.dataset.rowAction;
            if (action === 'up') {
                moveRowUp(savedBody, savedRow);
            } else if (action === 'down') {
                moveRowDown(savedBody, savedRow);
            } else if (action === 'delete') {
                deleteRowRecordQuiet(savedBody, savedRow);
            }
            closeRowMenu();
            syncAllCashUnitInputs();
            notifyCashPayChanged();
        });

        document.body.appendChild(rowMenuEl);
        return rowMenuEl;
    }

    function openRowMenu(e, tbody, tr) {
        closeDropdownMenu();

        targetBody = tbody;
        targetRow = tr;

        const popup = ensureRowContextMenu();
        popup.style.display = 'flex';

        const width = 160;
        const height = 132;
        const left = Math.max(8, Math.min(e.clientX, window.innerWidth - width - 8));
        const top = Math.max(8, Math.min(e.clientY, window.innerHeight - height - 8));

        popup.style.left = left + 'px';
        popup.style.top = top + 'px';
    }

    function closeRowMenu() {
        if (rowMenuEl) rowMenuEl.style.display = 'none';
        targetRow = null;
        targetBody = null;
    }

    function bindCashRowContextMenus() {
        ['mvpCashItemTable', 'mvpCashPayTable'].forEach(tableId => {
            const tableEl = document.getElementById(tableId);
            const tbody = tableEl ? tableEl.querySelector('tbody') : null;
            if (!tbody || tbody.dataset.rowCtxBound === '1') return;
            tbody.dataset.rowCtxBound = '1';

            tbody.addEventListener('contextmenu', function(e) {
                const tr = e.target.closest('tr');
                if (!tr) return;
                e.preventDefault();
                e.stopPropagation();
                openRowMenu(e, tbody, tr);
            });
        });
    }

    function bindCashItemTableListeners() {
        const itemBody = document.getElementById('mvpCashItemBody');
        if (!itemBody || itemBody.dataset.itemRecalcBound === '1') return;
        itemBody.dataset.itemRecalcBound = '1';

        itemBody.addEventListener('input', function(e) {
            const isPriceCol = Boolean(e.target && e.target.closest('td:nth-child(2)'));
            saveThirdRowTablesToStorage();
            recalcAllCashPayRowsFromItemTable(isPriceCol);
        });
        itemBody.addEventListener('blur', function(e) {
            const isPriceCol = Boolean(e.target && e.target.closest('td:nth-child(2)'));
            saveThirdRowTablesToStorage();
            recalcAllCashPayRowsFromItemTable(isPriceCol);
        }, true);
    }

    function bindCashUnitFormatters() {
        const itemBody = document.getElementById('mvpCashItemBody');
        if (itemBody) {
            itemBody.querySelectorAll('tr td:nth-child(2) input').forEach(inp => {
                if (inp.dataset.unitFmtBound === '1') return;
                inp.dataset.unitFmtBound = '1';

                inp.addEventListener('focus', function() {
                    stripUnitForEdit(this);
                });
                inp.addEventListener('blur', function() {
                    formatUnitCellInput(this, '원');
                    saveThirdRowTablesToStorage();
                    recalcAllCashPayRowsFromItemTable(true);
                });
            });
        }

        const payBody = document.getElementById('mvpCashPayBody');
        if (payBody) {
            payBody.querySelectorAll('tr td:nth-child(3) input').forEach(inp => {
                if (inp.dataset.unitFmtBound === '1') return;
                inp.dataset.unitFmtBound = '1';

                inp.addEventListener('focus', function() {
                    stripUnitForEdit(this);
                });
                inp.addEventListener('input', function() {
                    const tr = this.closest('tr');
                    const amountInput = tr ? tr.querySelector('td:nth-child(4) input') : null;
                    if (amountInput) delete amountInput.dataset.manualAmount;
                    tryAutoCalcPayRowAmount(tr, false);
                    saveThirdRowTablesToStorage();
                });
                inp.addEventListener('blur', function() {
                    const tr = this.closest('tr');
                    tryAutoCalcPayRowAmount(tr, false);
                    formatUnitCellInput(this, '개');
                    notifyCashPayChanged();
                });
            });

            payBody.querySelectorAll('tr td:nth-child(4) input').forEach(inp => {
                if (inp.dataset.unitFmtBound === '1') return;
                inp.dataset.unitFmtBound = '1';

                inp.addEventListener('focus', function() {
                    stripUnitForEdit(this);
                });
                inp.addEventListener('input', function() {
                    this.dataset.manualAmount = '1';
                    saveThirdRowTablesToStorage();
                });
                inp.addEventListener('blur', function() {
                    if (String(this.value ?? '').trim() !== '') {
                        this.dataset.manualAmount = '1';
                    } else {
                        delete this.dataset.manualAmount;
                    }
                    formatUnitCellInput(this, '원');
                    notifyCashPayChanged();
                });
            });
        }
    }

    function handleCashItemEnter(inputEl) {
        const currentTd = inputEl.closest('td');
        const currentTr = inputEl.closest('tr');
        const itemBody = document.getElementById('mvpCashItemBody');
        if (!currentTd || !currentTr || !itemBody) {
            inputEl.blur();
            return;
        }

        const tds = Array.from(currentTr.children);
        const colIndex = tds.indexOf(currentTd);
        const rows = Array.from(itemBody.querySelectorAll('tr'));
        const rowIndex = rows.indexOf(currentTr);

        if (colIndex === 0) {
            const priceInput = currentTr.querySelector('td:nth-child(2) input');
            if (priceInput) {
                priceInput.focus();
                priceInput.select();
                return;
            }
        } else if (colIndex === 1) {
            const nextTr = rows[rowIndex + 1];
            if (nextTr) {
                const nextNameInput = nextTr.querySelector('td:first-child input');
                if (nextNameInput) {
                    nextNameInput.focus();
                    nextNameInput.select();
                    return;
                }
            }
        }

        inputEl.blur();
    }

    function bindCashPayCells() {
        const payBody = document.getElementById('mvpCashPayBody');
        if (!payBody) return;

        if (payBody.dataset.cashPayCalcBound !== '1') {
            payBody.dataset.cashPayCalcBound = '1';
            const liveRefresh = function() {
                updateArchiveChipUI();
                if (isViewingArchivedCashPay) {
                    persistCurrentArchivedViewIfNeeded();
                }
                refreshMvpUsedAmountsAndSummary();   // 보관 보기 여부와 상관없이 항상 실시간 반영
                saveThirdRowTablesToStorage();
            };
            payBody.addEventListener('input', liveRefresh);
            payBody.addEventListener('change', liveRefresh);
        }

        payBody.querySelectorAll('tr td:nth-child(1) input').forEach(inp => {
            inp.removeAttribute('placeholder');
            if (!inp.value || inp.value === 'yyyy-mm-dd' || inp.value === '년-월-일') {
                inp.type = 'text';
                inp.value = '';
            } else {
                inp.type = 'text';
            }

            if (inp.dataset.nativeDateBound === '1') return;
            inp.dataset.nativeDateBound = '1';

            inp.addEventListener('click', function(e) {
                if (e.button !== 0) return;
                closeDropdownMenu();
                closeRowMenu();

                const cell = this;
                cell.focus();
                MapleDatePopup.open({
                    anchor: cell,
                    value: cell.value,
                    onSelect: iso => {
                        cell.dataset.snapshotOnFocus = iso;   // blur 시 이전 값으로 복귀 방지
                        cell.dataset.userTypedInSession = '1';
                        cell.value = iso;
                        cell.dispatchEvent(new Event('input', { bubbles: true }));
                        cell.dispatchEvent(new Event('change', { bubbles: true }));
                    }
                });
            });

            inp.addEventListener('change', function() {
                this.type = 'text';
                notifyCashPayChanged();
            });

            inp.addEventListener('blur', function() {
                this.type = 'text';
                notifyCashPayChanged();
            });
        });

        payBody.querySelectorAll('tr td:nth-child(2) input').forEach(inp => {
            if (inp.dataset.itemComboBound === '1') return;
            inp.dataset.itemComboBound = '1';

            inp.addEventListener('click', function(e) {
                if (e.button !== 0) return;
                e.stopPropagation();
                openDropdown(this);
            });

            inp.addEventListener('input', function() {
                delete this.dataset.selectedFromDropdown;
                const tr = this.closest('tr');
                const amountInput = tr ? tr.querySelector('td:nth-child(4) input') : null;
                if (amountInput) delete amountInput.dataset.manualAmount;
                tryAutoCalcPayRowAmount(tr, false);
                saveThirdRowTablesToStorage();
                if (activeInput === this) {
                    renderOptions(this.value, false);
                    positionDropdownMenu(this);
                }
            });
        });
    }

    function handleCashPayEnter(inputEl) {
        const currentTd = inputEl.closest('td');
        const currentTr = inputEl.closest('tr');
        if (!currentTd || !currentTr) {
            inputEl.blur();
            return;
        }

        const tds = Array.from(currentTr.children);
        const colIndex = tds.indexOf(currentTd);

        if (colIndex >= 0 && colIndex < tds.length - 1) {
            const nextInput = tds[colIndex + 1]?.querySelector('input');
            if (nextInput) {
                nextInput.focus();
                if (nextInput.type !== 'date' && typeof nextInput.select === 'function') {
                    nextInput.select();
                }
                return;
            }
        }

        inputEl.blur();
    }

    function bindAllMvpEnterRules() {
        const itemBody = document.getElementById('mvpCashItemBody');
        if (itemBody) {
            itemBody.querySelectorAll('tr td input').forEach(inp => {
                if (inp.dataset.cashItemEnterBound === '1') return;
                inp.dataset.cashItemEnterBound = '1';

                inp.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter' && !e.isComposing) {
                        e.preventDefault();
                        handleCashItemEnter(this);
                    }
                });
            });
        }

        const payBody = document.getElementById('mvpCashPayBody');
        if (payBody) {
            payBody.querySelectorAll('tr td input').forEach(inp => {
                if (inp.dataset.cashPayEnterBound === '1') return;
                inp.dataset.cashPayEnterBound = '1';

                inp.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter' && !e.isComposing) {
                        e.preventDefault();
                        e.stopPropagation();
                        if (activeInput === this) closeDropdownMenu();
                        handleCashPayEnter(this);
                    }
                });
            });
        }

        const mvpPane = document.getElementById('mvpPane');
        if (mvpPane) {
            mvpPane.querySelectorAll('input').forEach(inp => {
                if (inp.dataset.mvpEnterDoneBound === '1') return;
                inp.dataset.mvpEnterDoneBound = '1';

                inp.addEventListener('keydown', function(e) {
                    if (e.defaultPrevented) return;
                    if (e.key === 'Enter' && !e.isComposing) {
                        e.preventDefault();
                        if (activeInput === this) closeDropdownMenu();
                        this.blur();
                    } else if (e.key === 'Escape') {
                        e.preventDefault();
                        if (activeInput === this) closeDropdownMenu();
                        closeRowMenu();
                        this.blur();
                    }
                });
            });
        }
    }

    document.addEventListener('click', function(e) {
        if (menuEl && menuEl.style.display !== 'none') {
            if (!menuEl.contains(e.target) && e.target !== activeInput) closeDropdownMenu();
        }
        if (rowMenuEl && rowMenuEl.style.display !== 'none') {
            if (!rowMenuEl.contains(e.target)) closeRowMenu();
        }
    });

    document.addEventListener('scroll', function(e) {
        if (e.target && e.target.id === 'mvpCashPayScroll') return;
        closeDropdownMenu();
        closeRowMenu();
    }, true);

    window.addEventListener('resize', function() {
        if (activeInput && menuEl && menuEl.style.display !== 'none') {
            positionDropdownMenu(activeInput);
        }
        closeRowMenu();
        syncThirdRowCardHeights();
    });

    window.syncThirdRowCardHeights = syncThirdRowCardHeights;

    function init() {
        ensureMvpPaneHtml();
        loadArchivedCashPayRows();
        restoreThirdRowTablesFromStorage();
        initSortChipButton();
        initArchiveChipButton();
        initScrollJumpChips();
        initMvpNavigationGuard();
        reclassifyCashPayByBaseDate();
        bindCashPayCells();
        bindCashItemTableListeners();
        bindCashCellEditBehavior();
        bindCashUnitFormatters();
        bindCashRowContextMenus();
        bindAllMvpEnterRules();
        syncAllCashUnitInputs();
        recalcAllCashPayRowsFromItemTable(false);
        notifyCashPayChanged();
        requestAnimationFrame(() => {
            syncThirdRowCardHeights();
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();