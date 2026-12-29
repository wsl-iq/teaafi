/**
 * Taeafi v3.3 — Time & Money Saved Calculator
 * File: pages/savings.js
 */

(function () {
    'use strict';

    var STORAGE_KEY = 'savings_data';
    var CURRENCIES = [
        { code: 'د.ع', name: 'دينار عراقي' },
        { code: 'ر.س', name: 'ريال سعودي' },
        { code: 'د.إ', name: 'درهم إماراتي' },
        { code: 'ج.م', name: 'جنيه مصري' },
        { code: 'د.أ', name: 'دينار أردني' },
        { code: 'د.ك', name: 'دينار كويتي' },
        { code: '$', name: 'دولار أمريكي' },
        { code: '€', name: 'يورو' }
    ];

    function esc(t) {
        return String(t == null ? '' : t)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    function loadData() {
        var d = StorageManager.get(STORAGE_KEY, null);
        if (!d || typeof d !== 'object') {
            return {
                currency: 'ر.س',
                dailyCost: 0,
                dailyMinutes: 30,
                manualStartDate: '',
                useRecoveryCounter: true,
                goals: []
            };
        }
        return {
            currency: d.currency || 'ر.س',
            dailyCost: Number(d.dailyCost) || 0,
            dailyMinutes: Number(d.dailyMinutes) || 0,
            manualStartDate: d.manualStartDate || '',
            useRecoveryCounter: d.useRecoveryCounter !== false,
            goals: Array.isArray(d.goals) ? d.goals : []
        };
    }

    function saveData(data) {
        StorageManager.set(STORAGE_KEY, data);
    }

    function getActiveDays(data) {
        if (data.useRecoveryCounter) {
            try {
                if (typeof RecoveryCounter !== 'undefined' && typeof RecoveryCounter.getRecoveryStats === 'function') {
                    var stats = RecoveryCounter.getRecoveryStats();
                    if (stats && stats.isActive && typeof stats.days === 'number') {
                        return Math.max(0, stats.days + (stats.hours ? stats.hours / 24 : 0));
                    }
                }
            } catch (e) {}
            try {
                var r = StorageManager.getRecoveryData();
                if (r && r.startDate) {
                    var diff = Date.now() - new Date(r.startDate).getTime();
                    if (diff > 0) return diff / 86400000;
                }
            } catch (e) {}
        }
        if (data.manualStartDate) {
            var diff2 = Date.now() - new Date(data.manualStartDate).getTime();
            if (diff2 > 0) return diff2 / 86400000;
        }
        return 0;
    }

    function formatMoney(num, currency) {
        var rounded = num >= 100 ? Math.round(num) : Math.round(num * 10) / 10;
        return rounded.toLocaleString('ar-EG') + ' ' + esc(currency);
    }

    function formatHours(totalHours) {
        if (totalHours < 1) return Math.round(totalHours * 60) + ' دقيقة';
        if (totalHours < 24) return (Math.round(totalHours * 10) / 10) + ' ساعة';
        var days = Math.floor(totalHours / 24);
        var rem = Math.round(totalHours % 24);
        return days + ' يوم' + (rem > 0 ? ' و ' + rem + ' س' : '');
    }

    function renderSavingsPage() {
        var main = document.getElementById('main-content');
        if (!main) return;

        var data = loadData();
        var days = getActiveDays(data);
        var wholeDays = Math.floor(days);
        var savedMoney = days * data.dailyCost;
        var savedHours = (days * data.dailyMinutes) / 60;
        var yearlyMoney = 365 * data.dailyCost;
        var yearlyHours = (365 * data.dailyMinutes) / 60;
        var booksEquiv = Math.floor(savedHours / 6);

        main.innerHTML = `
            <div class="animate-fade-in v33-page">
                <h1 class="heading-underline">
                    <i class="fas fa-piggy-bank" style="margin-left: 8px; color: #4CAF50;"></i>
                    حاسبة الوقت والمال الموفَّر
                </h1>

                <div class="v33-hero">
                    <h2><i class="fas fa-coins"></i> قيمة ثباتك بالأرقام</h2>
                    <p>كل يوم تستمر فيه بالتعافي يعيد إليك وقتاً ثميناً ومالاً يمكنك توجيهه لهدف نافع أو صدقة.</p>
                </div>

                <div class="v33-stats-grid">
                    <div class="v33-stat-card">
                        <div class="v33-stat-icon" style="background:#E8F5E9;color:#4CAF50;">
                            <i class="fas fa-wallet"></i>
                        </div>
                        <div class="v33-stat-value">${formatMoney(savedMoney, data.currency)}</div>
                        <div class="v33-stat-label">المال الموفَّر حتى الآن</div>
                    </div>
                    <div class="v33-stat-card">
                        <div class="v33-stat-icon" style="background:#E3F2FD;color:#2196F3;">
                            <i class="fas fa-hourglass-half"></i>
                        </div>
                        <div class="v33-stat-value">${formatHours(savedHours)}</div>
                        <div class="v33-stat-label">الوقت المستعاد</div>
                    </div>
                    <div class="v33-stat-card">
                        <div class="v33-stat-icon" style="background:#FFF3E0;color:#FF9800;">
                            <i class="fas fa-calendar-check"></i>
                        </div>
                        <div class="v33-stat-value">${wholeDays} يوم</div>
                        <div class="v33-stat-label">مدة الحساب</div>
                    </div>
                    <div class="v33-stat-card">
                        <div class="v33-stat-icon" style="background:#F3E5F5;color:#9C27B0;">
                            <i class="fas fa-book-open"></i>
                        </div>
                        <div class="v33-stat-value">${booksEquiv}</div>
                        <div class="v33-stat-label">كتب كان يمكنك قراءتها</div>
                    </div>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-chart-line"></i> التوقع خلال سنة كاملة</h3>
                    <div class="v33-form-row">
                        <div class="v33-list-item" style="margin:0;">
                            <div>
                                <div style="font-size:12px;color:var(--text-secondary);">التوفير السنوي المتوقع</div>
                                <div style="font-size:20px;font-weight:800;color:#4CAF50;">${formatMoney(yearlyMoney, data.currency)}</div>
                            </div>
                            <i class="fas fa-coins" style="color:#4CAF50;font-size:22px;"></i>
                        </div>
                        <div class="v33-list-item" style="margin:0;">
                            <div>
                                <div style="font-size:12px;color:var(--text-secondary);">الوقت السنوي المستعاد</div>
                                <div style="font-size:20px;font-weight:800;color:#2196F3;">${formatHours(yearlyHours)}</div>
                            </div>
                            <i class="fas fa-clock" style="color:#2196F3;font-size:22px;"></i>
                        </div>
                    </div>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-sliders-h"></i> إعدادات الحساب</h3>
                    <div class="v33-form-row">
                        <div class="v33-field">
                            <label for="sav-cost">المصروف اليومي السابق</label>
                            <input id="sav-cost" type="number" min="0" step="0.5" class="v33-input" value="${data.dailyCost}">
                        </div>
                        <div class="v33-field">
                            <label for="sav-currency">العملة</label>
                            <select id="sav-currency" class="v33-select">
                                ${CURRENCIES.map(function (c) {
                                    return '<option value="' + esc(c.code) + '"' + (data.currency === c.code ? ' selected' : '') + '>' + esc(c.name) + ' (' + esc(c.code) + ')</option>';
                                }).join('')}
                            </select>
                        </div>
                        <div class="v33-field">
                            <label for="sav-minutes">الوقت اليومي المستهلك (دقيقة)</label>
                            <input id="sav-minutes" type="number" min="0" step="5" class="v33-input" value="${data.dailyMinutes}">
                        </div>
                    </div>
                    <div class="v33-toggle-row" style="margin-bottom:12px;">
                        <div>
                            <div style="font-size:13px;font-weight:700;color:var(--text-primary);">الربط التلقائي بعدّاد التعافي</div>
                            <div style="font-size:11px;color:var(--text-secondary);">يستخدم عدد أيام رحلتك النشطة تلقائياً</div>
                        </div>
                        <button type="button" class="v33-toggle-btn ${data.useRecoveryCounter ? 'on' : ''}" id="sav-auto-toggle" aria-label="الربط التلقائي بعداد التعافي"></button>
                    </div>
                    <div class="v33-field" id="sav-manual-wrap" style="margin-bottom:12px;display:${data.useRecoveryCounter ? 'none' : 'flex'};">
                        <label for="sav-date">تاريخ بداية الحساب يدوياً</label>
                        <input id="sav-date" type="date" class="v33-input" value="${esc(data.manualStartDate)}">
                    </div>
                    <button class="btn btn-primary" style="width:100%;" id="sav-save-btn">
                        <i class="fas fa-save"></i> حفظ الإعدادات وتحديث الحسبة
                    </button>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-bullseye"></i> أهدافي التحفيزية (ادخار أو صدقة)</h3>
                    <div class="v33-form-row">
                        <div class="v33-field">
                            <label for="sav-goal-title">اسم الهدف</label>
                            <input id="sav-goal-title" type="text" class="v33-input" placeholder="مثال: صدقة شهرية / جهاز جديد">
                        </div>
                        <div class="v33-field">
                            <label for="sav-goal-amount">المبلغ المطلوب (${esc(data.currency)})</label>
                            <input id="sav-goal-amount" type="number" min="1" step="1" class="v33-input" placeholder="مثال: 500">
                        </div>
                        <div class="v33-field">
                            <label for="sav-goal-type">النوع</label>
                            <select id="sav-goal-type" class="v33-select">
                                <option value="charity">صدقة / خير</option>
                                <option value="saving">ادخار شخصي</option>
                                <option value="reward">مكافأة لنفسي</option>
                            </select>
                        </div>
                    </div>
                    <button class="btn btn-outline" style="width:100%;margin-bottom:14px;" id="sav-add-goal-btn">
                        <i class="fas fa-plus"></i> إضافة هدف تحفيزي
                    </button>

                    ${data.goals.length === 0 ? `
                        <div class="v33-empty">
                            <i class="fas fa-flag-checkered"></i>
                            لم تضف أهدافاً بعد. حوّل ما توفّره إلى هدف يفرحك!
                        </div>
                    ` : data.goals.map(function (g, idx) {
                        var pct = g.amount > 0 ? Math.min(100, Math.round((savedMoney / g.amount) * 100)) : 0;
                        var icon = g.type === 'charity' ? 'fa-hand-holding-heart' : g.type === 'reward' ? 'fa-gift' : 'fa-piggy-bank';
                        var done = pct >= 100;
                        return `
                            <div class="v33-list-item" style="flex-direction:column;gap:8px;">
                                <div style="display:flex;justify-content:space-between;align-items:center;width:100%;gap:10px;">
                                    <div style="display:flex;align-items:center;gap:10px;">
                                        <span class="v33-stat-icon" style="margin:0;width:36px;height:36px;font-size:15px;">
                                            <i class="fas ${icon}"></i>
                                        </span>
                                        <div>
                                            <div style="font-weight:700;font-size:14px;color:var(--text-primary);">${esc(g.title)} ${done ? '<span style="color:#4CAF50;">✓ مكتمل</span>' : ''}</div>
                                            <div style="font-size:12px;color:var(--text-secondary);">الهدف: ${formatMoney(g.amount, data.currency)} • التقدم: ${pct}%</div>
                                        </div>
                                    </div>
                                    <button type="button" class="v33-icon-btn danger" data-del-goal="${idx}" title="حذف">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                                <div class="v33-progress-track">
                                    <div class="v33-progress-fill" style="width:${pct}%;"></div>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;

        var autoToggle = main.querySelector('#sav-auto-toggle');
        var manualWrap = main.querySelector('#sav-manual-wrap');
        var useAuto = data.useRecoveryCounter;
        if (autoToggle) {
            autoToggle.addEventListener('click', function () {
                useAuto = !useAuto;
                autoToggle.classList.toggle('on', useAuto);
                if (manualWrap) manualWrap.style.display = useAuto ? 'none' : 'flex';
            });
        }

        main.querySelector('#sav-save-btn').addEventListener('click', function () {
            data.dailyCost = Math.max(0, Number(main.querySelector('#sav-cost').value) || 0);
            data.currency = main.querySelector('#sav-currency').value || 'ر.س';
            data.dailyMinutes = Math.max(0, Number(main.querySelector('#sav-minutes').value) || 0);
            data.useRecoveryCounter = useAuto;
            var dateInput = main.querySelector('#sav-date');
            if (dateInput) data.manualStartDate = dateInput.value || '';
            saveData(data);
            if (typeof showToast === 'function') showToast('تم تحديث حاسبة التوفير بنجاح');
            renderSavingsPage();
        });

        main.querySelector('#sav-add-goal-btn').addEventListener('click', function () {
            var title = (main.querySelector('#sav-goal-title').value || '').trim();
            var amount = Number(main.querySelector('#sav-goal-amount').value) || 0;
            var type = main.querySelector('#sav-goal-type').value || 'saving';
            if (!title || amount <= 0) {
                if (typeof showToast === 'function') showToast('أدخل اسم الهدف ومبلغاً صحيحاً');
                return;
            }
            data.goals.unshift({ id: Date.now(), title: title, amount: amount, type: type });
            saveData(data);
            if (typeof showToast === 'function') showToast('تمت إضافة الهدف التحفيزي');
            renderSavingsPage();
        });

        main.querySelectorAll('[data-del-goal]').forEach(function (btn) {
            btn.addEventListener('click', async function () {
                var idx = Number(btn.dataset.delGoal);
                var ok = typeof window.taeafiConfirm === 'function'
                    ? await window.taeafiConfirm({ title: 'حذف الهدف', message: 'هل تريد حذف هذا الهدف التحفيزي؟', type: 'danger', confirmText: 'حذف', cancelText: 'إلغاء' })
                    : true;
                if (!ok) return;
                data.goals.splice(idx, 1);
                saveData(data);
                renderSavingsPage();
            });
        });
    }

    window.renderSavingsPage = renderSavingsPage;
    window.TaeafiSavings = {
        getSummary: function () {
            var data = loadData();
            var days = getActiveDays(data);
            return {
                currency: data.currency,
                savedMoney: days * data.dailyCost,
                savedHours: (days * data.dailyMinutes) / 60,
                days: Math.floor(days)
            };
        }
    };
})();
