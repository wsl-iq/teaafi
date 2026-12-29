/**
 * Taeafi v3.3 — Positive Replacement Habits
 * File: pages/alternative-habits.js
 */

(function () {
    'use strict';

    var STORAGE_KEY = 'alternative_habits';
    var PRESETS = [
        { title: 'المشي 20 دقيقة', icon: 'fa-walking', target: '20 دقيقة' },
        { title: 'قراءة 10 صفحات', icon: 'fa-book-open', target: '10 صفحات' },
        { title: 'شرب 8 أكواب ماء', icon: 'fa-tint', target: '8 أكواب' },
        { title: 'حفظ آيات أو أذكار', icon: 'fa-mosque', target: '15 دقيقة' },
        { title: 'رياضة خفيفة بالمنزل', icon: 'fa-dumbbell', target: '15 دقيقة' }
    ];

    function esc(t) {
        return String(t == null ? '' : t)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    function todayKey() {
        var d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function last7Keys() {
        var arr = [];
        var labels = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];
        for (var i = 6; i >= 0; i--) {
            var d = new Date();
            d.setDate(d.getDate() - i);
            var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
            arr.push({ key: key, label: labels[d.getDay()] });
        }
        return arr;
    }

    function loadHabits() {
        var list = StorageManager.get(STORAGE_KEY, []);
        return Array.isArray(list) ? list : [];
    }

    function saveHabits(list) {
        StorageManager.set(STORAGE_KEY, list);
    }

    function calcStreak(doneDates) {
        var set = {};
        (doneDates || []).forEach(function (k) { set[k] = true; });
        var streak = 0;
        var d = new Date();
        // If not checked today, start counting from yesterday
        var tk = todayKey();
        if (!set[tk]) d.setDate(d.getDate() - 1);
        for (var i = 0; i < 365; i++) {
            var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
            if (set[key]) {
                streak++;
                d.setDate(d.getDate() - 1);
            } else {
                break;
            }
        }
        return streak;
    }

    function renderAlternativeHabitsPage() {
        var main = document.getElementById('main-content');
        if (!main) return;

        var habits = loadHabits();
        var today = todayKey();
        var week = last7Keys();
        var doneToday = habits.filter(function (h) { return (h.doneDates || []).indexOf(today) !== -1; }).length;
        var completionPct = habits.length > 0 ? Math.round((doneToday / habits.length) * 100) : 0;

        main.innerHTML = `
            <div class="animate-fade-in v33-page">
                <h1 class="heading-underline">
                    <i class="fas fa-seedling" style="margin-left: 8px; color: #4CAF50;"></i>
                    العادات الإيجابية البديلة
                </h1>

                <div class="v33-hero">
                    <h2><i class="fas fa-exchange-alt"></i> لا تترك فراغاً.. استبدل العادة بأخرى نافعة</h2>
                    <p>اربط كل عادة تريد تركها بفعل إيجابي يومي وتابع سلسلة التزامك على مدار الأسبوع.</p>
                </div>

                <div class="v33-panel">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                        <strong style="font-size:14px;color:var(--text-primary);">إنجاز اليوم</strong>
                        <span style="font-size:14px;font-weight:800;color:#4CAF50;">${doneToday} / ${habits.length} (${completionPct}%)</span>
                    </div>
                    <div class="v33-progress-track">
                        <div class="v33-progress-fill" style="width:${completionPct}%;background:linear-gradient(90deg,#4CAF50,#26A69A);"></div>
                    </div>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-plus-circle"></i> إضافة عادة بديلة</h3>
                    <div class="v33-chips" style="margin-bottom:12px;">
                        ${PRESETS.map(function (p, i) {
                            return '<button type="button" class="v33-chip" data-alt-preset="' + i + '"><i class="fas ' + p.icon + '"></i> ' + esc(p.title) + '</button>';
                        }).join('')}
                    </div>
                    <div class="v33-form-row">
                        <div class="v33-field">
                            <label for="alt-title">العادة الإيجابية البديلة</label>
                            <input id="alt-title" type="text" class="v33-input" placeholder="مثال: المشي 20 دقيقة">
                        </div>
                        <div class="v33-field">
                            <label for="alt-target">الهدف اليومي</label>
                            <input id="alt-target" type="text" class="v33-input" placeholder="مثال: 20 دقيقة / 10 صفحات">
                        </div>
                        <div class="v33-field">
                            <label for="alt-replaces">بدلاً عن (اختياري)</label>
                            <input id="alt-replaces" type="text" class="v33-input" placeholder="مثال: تصفح الهاتف / التدخين">
                        </div>
                    </div>
                    <button class="btn btn-primary" style="width:100%;" id="alt-add-btn">
                        <i class="fas fa-plus"></i> إضافة العادة البديلة
                    </button>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-tasks"></i> عاداتي البديلة (${habits.length})</h3>
                    ${habits.length === 0 ? `
                        <div class="v33-empty">
                            <i class="fas fa-leaf"></i>
                            لم تُضف عادات بديلة بعد. اختر من الاقتراحات الجاهزة أو أضف عادتك الخاصة!
                        </div>
                    ` : habits.map(function (h, i) {
                        var isDone = (h.doneDates || []).indexOf(today) !== -1;
                        var streak = calcStreak(h.doneDates);
                        return `
                            <div class="v33-list-item">
                                <button type="button" class="v33-check-circle ${isDone ? 'done' : ''}" data-alt-toggle="${i}" aria-label="إتمام العادة">
                                    <i class="fas fa-check"></i>
                                </button>
                                <div style="flex:1;min-width:0;">
                                    <div style="font-size:15px;font-weight:700;color:var(--text-primary);${isDone ? 'text-decoration:line-through;opacity:0.75;' : ''}">
                                        ${esc(h.title)}
                                    </div>
                                    <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">
                                        ${h.target ? 'الهدف: ' + esc(h.target) + ' • ' : ''}
                                        ${h.replaces ? 'بدلاً عن: ' + esc(h.replaces) + ' • ' : ''}
                                        <span style="color:#FF9800;font-weight:700;"><i class="fas fa-fire"></i> ${streak} يوم متتالي</span>
                                    </div>
                                    <div class="v33-week-dots">
                                        ${week.map(function (w) {
                                            var wDone = (h.doneDates || []).indexOf(w.key) !== -1;
                                            return '<span class="v33-week-dot ' + (wDone ? 'done' : '') + '" title="' + w.key + '">' + w.label + '</span>';
                                        }).join('')}
                                    </div>
                                </div>
                                <button type="button" class="v33-icon-btn danger" data-alt-del="${i}" title="حذف">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;

        main.querySelectorAll('[data-alt-preset]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var p = PRESETS[Number(btn.dataset.altPreset)];
                if (!p) return;
                main.querySelector('#alt-title').value = p.title;
                main.querySelector('#alt-target').value = p.target;
                main.querySelector('#alt-title').focus();
            });
        });

        main.querySelector('#alt-add-btn').addEventListener('click', function () {
            var title = (main.querySelector('#alt-title').value || '').trim();
            var target = (main.querySelector('#alt-target').value || '').trim();
            var replaces = (main.querySelector('#alt-replaces').value || '').trim();
            if (!title) {
                if (typeof showToast === 'function') showToast('اكتب اسم العادة البديلة أولاً');
                return;
            }
            habits.unshift({
                id: Date.now(),
                title: title,
                target: target,
                replaces: replaces,
                doneDates: [],
                createdAt: today
            });
            saveHabits(habits);
            if (typeof showToast === 'function') showToast('تمت إضافة العادة البديلة');
            renderAlternativeHabitsPage();
        });

        main.querySelectorAll('[data-alt-toggle]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var idx = Number(btn.dataset.altToggle);
                var h = habits[idx];
                if (!h) return;
                h.doneDates = Array.isArray(h.doneDates) ? h.doneDates : [];
                var pos = h.doneDates.indexOf(today);
                if (pos === -1) {
                    h.doneDates.push(today);
                    var xpKey = 'alt_xp_' + h.id + '_' + today;
                    if (!StorageManager.get(xpKey) && typeof XPSystem !== 'undefined' && typeof XPSystem.addXP === 'function') {
                        StorageManager.set(xpKey, true);
                        XPSystem.addXP('alt_habit_done');
                    }
                } else {
                    h.doneDates.splice(pos, 1);
                }
                saveHabits(habits);
                renderAlternativeHabitsPage();
            });
        });

        main.querySelectorAll('[data-alt-del]').forEach(function (btn) {
            btn.addEventListener('click', async function () {
                var idx = Number(btn.dataset.altDel);
                var ok = typeof window.taeafiConfirm === 'function'
                    ? await window.taeafiConfirm({ title: 'حذف العادة البديلة', message: 'هل تريد حذف هذه العادة وسجلها؟', type: 'danger', confirmText: 'حذف', cancelText: 'إلغاء' })
                    : true;
                if (!ok) return;
                habits.splice(idx, 1);
                saveHabits(habits);
                renderAlternativeHabitsPage();
            });
        });
    }

    window.renderAlternativeHabitsPage = renderAlternativeHabitsPage;
    window.TaeafiAltHabits = {
        getSummary: function (daysBack) {
            var list = loadHabits();
            var cutoff = Date.now() - (daysBack || 7) * 86400000;
            var totalChecks = 0;
            list.forEach(function (h) {
                (h.doneDates || []).forEach(function (dt) {
                    if (new Date(dt).getTime() >= cutoff) totalChecks++;
                });
            });
            return { count: list.length, checks: totalChecks };
        }
    };
})();
