/**
 * Taeafi v3.3 — Daily Sleep, Water & Mood Tracker with Relapse Correlation
 * File: pages/wellness-tracker.js
 */

(function () {
    'use strict';

    var STORAGE_KEY = 'daily_wellness_logs';
    var MOODS = [
        { id: 0, label: 'ممتاز', icon: 'fa-laugh-beam', color: '#4CAF50' },
        { id: 1, label: 'جيد', icon: 'fa-smile', color: '#8BC34A' },
        { id: 2, label: 'عادي', icon: 'fa-meh', color: '#FFC107' },
        { id: 3, label: 'متعب', icon: 'fa-frown', color: '#FF9800' },
        { id: 4, label: 'سيء', icon: 'fa-sad-tear', color: '#F44336' }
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

    function loadLogs() {
        var d = StorageManager.get(STORAGE_KEY, {});
        return d && typeof d === 'object' && !Array.isArray(d) ? d : {};
    }

    function saveLogs(logs) {
        StorageManager.set(STORAGE_KEY, logs);
    }

    function getRelapseDateSet() {
        var set = {};
        try {
            var r = StorageManager.getRecoveryData();
            if (r && Array.isArray(r.relapses)) {
                r.relapses.forEach(function (item) {
                    var raw = typeof item === 'string' ? item : (item && (item.date || item.timestamp));
                    if (raw) set[String(raw).split('T')[0]] = true;
                });
            }
        } catch (e) {}
        return set;
    }

    function computeCorrelation(logs) {
        var relapseDates = getRelapseDateSet();
        var keys = Object.keys(logs);
        var clean = [], relapsed = [];
        keys.forEach(function (k) {
            if (relapseDates[k]) relapsed.push(logs[k]);
            else clean.push(logs[k]);
        });
        function avg(arr, field) {
            if (!arr.length) return null;
            return Math.round((arr.reduce(function (s, x) { return s + (Number(x[field]) || 0); }, 0) / arr.length) * 10) / 10;
        }
        return {
            totalDays: keys.length,
            cleanCount: clean.length,
            relapseCount: relapsed.length,
            cleanSleep: avg(clean, 'sleepHours'),
            relapseSleep: avg(relapsed, 'sleepHours'),
            cleanWater: avg(clean, 'waterCups'),
            relapseWater: avg(relapsed, 'waterCups')
        };
    }

    function renderWellnessTrackerPage() {
        var main = document.getElementById('main-content');
        if (!main) return;

        var logs = loadLogs();
        var tk = todayKey();
        var current = logs[tk] || { sleepHours: 7, waterCups: 4, mood: 1, note: '' };
        var corr = computeCorrelation(logs);

        var last7 = [];
        for (var i = 6; i >= 0; i--) {
            var d = new Date();
            d.setDate(d.getDate() - i);
            var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
            last7.push({
                label: d.getDate() + '/' + (d.getMonth() + 1),
                entry: logs[key] || null
            });
        }

        main.innerHTML = `
            <div class="animate-fade-in v33-page">
                <h1 class="heading-underline">
                    <i class="fas fa-heartbeat" style="margin-left: 8px; color: #2196F3;"></i>
                    النوم والماء والمزاج
                </h1>

                <div class="v33-hero">
                    <h2><i class="fas fa-balance-scale"></i> جسدك المرتاح يدعم ثباتك</h2>
                    <p>سجّل ساعات نومك وشرب الماء ومزاجك اليومي لتكتشف علاقتها المباشرة بأيام ثباتك أو تعثرك.</p>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-calendar-day"></i> تسجيل اليوم (${tk})</h3>

                    <div class="v33-field" style="margin-bottom:16px;">
                        <label for="wl-sleep">ساعات النوم الليلة الماضية: <strong id="wl-sleep-val" style="color:var(--primary);">${current.sleepHours}</strong> ساعة</label>
                        <input id="wl-sleep" type="range" min="1" max="12" step="0.5" value="${current.sleepHours}" style="width:100%;accent-color:var(--primary);">
                    </div>

                    <div class="v33-field" style="margin-bottom:16px;">
                        <label>أكواب الماء اليوم (الهدف: 8 أكواب)</label>
                        <div class="v33-water-control">
                            <button type="button" class="v33-water-circle" id="wl-water-minus" aria-label="إنقاص كوب ماء">-</button>
                            <div class="v33-water-count" id="wl-water-val">${current.waterCups}</div>
                            <button type="button" class="v33-water-circle" id="wl-water-plus" aria-label="زيادة كوب ماء">+</button>
                        </div>
                        <div class="v33-water-cups" id="wl-cups-visual"></div>
                    </div>

                    <div class="v33-field" style="margin-bottom:16px;">
                        <label>مزاجك العام اليوم</label>
                        <div style="display:flex;justify-content:space-around;gap:6px;flex-wrap:wrap;" id="wl-moods">
                            ${MOODS.map(function (m) {
                                var sel = Number(current.mood) === m.id;
                                return `
                                    <button type="button" data-wl-mood="${m.id}" style="border:1px solid ${sel ? m.color : 'var(--border-light)'};background:${sel ? 'var(--primary-light)' : 'var(--surface-variant)'};border-radius:12px;padding:10px 12px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:60px;">
                                        <i class="fas ${m.icon}" style="font-size:24px;color:${m.color};"></i>
                                        <span style="font-size:11px;font-weight:700;color:var(--text-primary);">${m.label}</span>
                                    </button>
                                `;
                            }).join('')}
                        </div>
                    </div>

                    <button class="btn btn-primary" style="width:100%;" id="wl-save-btn">
                        <i class="fas fa-save"></i> حفظ سجل اليوم
                    </button>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-moon"></i> النوم في آخر 7 أيام</h3>
                    <div class="v33-bar-chart">
                        ${last7.map(function (item) {
                            var sh = item.entry ? Number(item.entry.sleepHours) || 0 : 0;
                            var h = sh > 0 ? Math.max(10, Math.min(100, Math.round((sh / 10) * 100))) : 4;
                            var cls = sh === 0 ? 'empty' : sh >= 7 ? 'ok' : sh >= 5 ? 'warn' : 'danger';
                            return `
                                <div class="v33-bar-col">
                                    <span class="v33-bar-val">${sh > 0 ? sh : ''}</span>
                                    <div class="v33-bar ${cls}" style="height:${h}%;"></div>
                                    <span class="v33-bar-label">${item.label}</span>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-brain"></i> تحليل العلاقة بالتعافي</h3>
                    ${corr.totalDays === 0 ? `
                        <div class="v33-empty">
                            <i class="fas fa-chart-area"></i>
                            ابدأ بالتسجيل اليومي ليظهر لك تحليل العلاقة بين نومك ومائك وثباتك.
                        </div>
                    ` : `
                        <div class="v33-form-row">
                            <div class="v33-stat-card">
                                <div class="v33-stat-label">متوسط النوم في أيام الثبات (${corr.cleanCount})</div>
                                <div class="v33-stat-value" style="color:#4CAF50;">${corr.cleanSleep !== null ? corr.cleanSleep + ' س' : '—'}</div>
                            </div>
                            <div class="v33-stat-card">
                                <div class="v33-stat-label">متوسط النوم في أيام التعثّر (${corr.relapseCount})</div>
                                <div class="v33-stat-value" style="color:#F44336;">${corr.relapseSleep !== null ? corr.relapseSleep + ' س' : '—'}</div>
                            </div>
                        </div>
                        <div class="v33-form-row" style="margin-bottom:0;">
                            <div class="v33-stat-card">
                                <div class="v33-stat-label">متوسط الماء في أيام الثبات</div>
                                <div class="v33-stat-value" style="color:#2196F3;">${corr.cleanWater !== null ? corr.cleanWater + ' كوب' : '—'}</div>
                            </div>
                            <div class="v33-stat-card">
                                <div class="v33-stat-label">متوسط الماء في أيام التعثّر</div>
                                <div class="v33-stat-value" style="color:#FF9800;">${corr.relapseWater !== null ? corr.relapseWater + ' كوب' : '—'}</div>
                            </div>
                        </div>
                    `}
                </div>
            </div>
        `;

        var sleepInput = main.querySelector('#wl-sleep');
        var sleepVal = main.querySelector('#wl-sleep-val');
        var waterCount = Number(current.waterCups) || 0;
        var selectedMood = Number(current.mood);
        if (isNaN(selectedMood)) selectedMood = 1;

        function renderCups() {
            var el = main.querySelector('#wl-cups-visual');
            var countEl = main.querySelector('#wl-water-val');
            if (countEl) countEl.textContent = waterCount;
            if (!el) return;
            var html = '';
            var total = Math.max(8, waterCount);
            for (var c = 1; c <= total; c++) {
                html += '<span class="v33-cup ' + (c <= waterCount ? 'filled' : '') + '"></span>';
            }
            el.innerHTML = html;
        }
        renderCups();

        sleepInput.addEventListener('input', function () {
            sleepVal.textContent = sleepInput.value;
        });

        main.querySelector('#wl-water-minus').addEventListener('click', function () {
            waterCount = Math.max(0, waterCount - 1);
            renderCups();
        });
        main.querySelector('#wl-water-plus').addEventListener('click', function () {
            waterCount = Math.min(20, waterCount + 1);
            renderCups();
        });

        main.querySelectorAll('[data-wl-mood]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                selectedMood = Number(btn.dataset.wlMood);
                main.querySelectorAll('[data-wl-mood]').forEach(function (b) {
                    b.style.background = 'var(--surface-variant)';
                    b.style.borderColor = 'var(--border-light)';
                });
                var m = MOODS.find(function (x) { return x.id === selectedMood; });
                btn.style.background = 'var(--primary-light)';
                btn.style.borderColor = m ? m.color : 'var(--primary)';
            });
        });

        main.querySelector('#wl-save-btn').addEventListener('click', function () {
            var alreadyToday = !!logs[tk];
            logs[tk] = {
                date: tk,
                sleepHours: Number(sleepInput.value) || 7,
                waterCups: waterCount,
                mood: selectedMood,
                updatedAt: new Date().toISOString()
            };
            saveLogs(logs);
            if (!alreadyToday && typeof XPSystem !== 'undefined' && typeof XPSystem.addXP === 'function') {
                XPSystem.addXP('daily_wellness');
            }
            if (typeof showToast === 'function') showToast('تم حفظ متابعة النوم والماء والمزاج');
            renderWellnessTrackerPage();
        });
    }

    window.renderWellnessTrackerPage = renderWellnessTrackerPage;
    window.TaeafiWellness = {
        getSummary: function (daysBack) {
            var logs = loadLogs();
            var cutoff = Date.now() - (daysBack || 7) * 86400000;
            var entries = Object.keys(logs).filter(function (k) {
                return new Date(k).getTime() >= cutoff;
            }).map(function (k) { return logs[k]; });
            if (!entries.length) return { days: 0, avgSleep: 0, avgWater: 0, avgMood: null };
            var avgSleep = Math.round((entries.reduce(function (s, e) { return s + (Number(e.sleepHours) || 0); }, 0) / entries.length) * 10) / 10;
            var avgWater = Math.round((entries.reduce(function (s, e) { return s + (Number(e.waterCups) || 0); }, 0) / entries.length) * 10) / 10;
            var avgMood = Math.round((entries.reduce(function (s, e) { return s + (Number(e.mood) || 0); }, 0) / entries.length) * 10) / 10;
            return { days: entries.length, avgSleep: avgSleep, avgWater: avgWater, avgMood: avgMood };
        }
    };
})();
