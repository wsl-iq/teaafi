/**
 * Taeafi v3.3 — Urge Tracker (Wave Intensity & Trend)
 * File: pages/urge-tracker.js
 */

(function () {
    'use strict';

    var STORAGE_KEY = 'urge_logs';
    var TRIGGERS = ['توتر وقلق', 'ملل وفراغ', 'وحدة', 'سهر وإرهاق', 'تصفح الهاتف', 'غضب', 'رفقة / مكان', 'أفكار عابرة'];

    function esc(t) {
        return String(t == null ? '' : t)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    function loadLogs() {
        var list = StorageManager.get(STORAGE_KEY, []);
        return Array.isArray(list) ? list : [];
    }

    function saveLogs(list) {
        StorageManager.set(STORAGE_KEY, list);
    }

    function dateKey(d) {
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function renderUrgeTrackerPage() {
        var main = document.getElementById('main-content');
        if (!main) return;

        var logs = loadLogs();
        var total = logs.length;
        var resisted = logs.filter(function (l) { return l.outcome === 'resisted'; }).length;
        var resistRate = total > 0 ? Math.round((resisted / total) * 100) : 0;
        var avgIntensity = total > 0
            ? (Math.round((logs.reduce(function (s, l) { return s + (Number(l.intensity) || 0); }, 0) / total) * 10) / 10)
            : 0;

        // Top trigger & peak hour
        var triggerCounts = {};
        var hourCounts = {};
        logs.forEach(function (l) {
            if (l.trigger) triggerCounts[l.trigger] = (triggerCounts[l.trigger] || 0) + 1;
            if (l.timestamp) {
                var h = new Date(l.timestamp).getHours();
                hourCounts[h] = (hourCounts[h] || 0) + 1;
            }
        });
        var topTrigger = Object.keys(triggerCounts).sort(function (a, b) { return triggerCounts[b] - triggerCounts[a]; })[0] || '—';
        var peakHourRaw = Object.keys(hourCounts).sort(function (a, b) { return hourCounts[b] - hourCounts[a]; })[0];
        var peakHour = peakHourRaw !== undefined ? (String(peakHourRaw).padStart(2, '0') + ':00') : '—';

        // 10-day average intensity chart
        var chartDays = [];
        for (var i = 9; i >= 0; i--) {
            var d = new Date();
            d.setDate(d.getDate() - i);
            var key = dateKey(d);
            var dayLogs = logs.filter(function (l) { return l.date === key; });
            var avg = dayLogs.length > 0
                ? dayLogs.reduce(function (s, l) { return s + (Number(l.intensity) || 0); }, 0) / dayLogs.length
                : 0;
            chartDays.push({
                label: d.getDate() + '/' + (d.getMonth() + 1),
                count: dayLogs.length,
                avg: Math.round(avg * 10) / 10
            });
        }

        var selectedTrigger = TRIGGERS[0];

        main.innerHTML = `
            <div class="animate-fade-in v33-page">
                <h1 class="heading-underline">
                    <i class="fas fa-wave-square" style="margin-left: 8px; color: #FF9800;"></i>
                    متتبّع موجات الرغبة
                </h1>

                <div class="v33-hero">
                    <h2><i class="fas fa-water"></i> الرغبة موجة.. تعلو ثم تهدأ</h2>
                    <p>سجّل كل موجة رغبة لتكتشف أنماطك وتراقب كيف تقل شدتها مع مرور الأيام.</p>
                </div>

                <div class="v33-stats-grid">
                    <div class="v33-stat-card">
                        <div class="v33-stat-icon" style="background:#FFF3E0;color:#FF9800;"><i class="fas fa-bolt"></i></div>
                        <div class="v33-stat-value">${total}</div>
                        <div class="v33-stat-label">إجمالي الموجات المسجلة</div>
                    </div>
                    <div class="v33-stat-card">
                        <div class="v33-stat-icon" style="background:#E8F5E9;color:#4CAF50;"><i class="fas fa-shield-alt"></i></div>
                        <div class="v33-stat-value">${resistRate}%</div>
                        <div class="v33-stat-label">نسبة المقاومة الناجحة</div>
                    </div>
                    <div class="v33-stat-card">
                        <div class="v33-stat-icon" style="background:#FCE4EC;color:#E91E63;"><i class="fas fa-tachometer-alt"></i></div>
                        <div class="v33-stat-value">${avgIntensity}/10</div>
                        <div class="v33-stat-label">متوسط الشدة</div>
                    </div>
                    <div class="v33-stat-card">
                        <div class="v33-stat-icon" style="background:#E3F2FD;color:#2196F3;"><i class="fas fa-clock"></i></div>
                        <div class="v33-stat-value">${peakHour}</div>
                        <div class="v33-stat-label">أكثر ساعة خطورة</div>
                    </div>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-plus-circle"></i> تسجيل موجة رغبة الآن</h3>
                    <div class="v33-field" style="margin-bottom:14px;">
                        <label for="urge-intensity">شدة الرغبة: <strong id="urge-intensity-val" style="color:#FF9800;">5</strong> / 10</label>
                        <input id="urge-intensity" type="range" min="1" max="10" value="5" style="width:100%;accent-color:var(--primary);">
                    </div>
                    <div class="v33-field" style="margin-bottom:12px;">
                        <label>المحفّز أو السبب:</label>
                        <div class="v33-chips" id="urge-triggers">
                            ${TRIGGERS.map(function (t, i) {
                                return '<button type="button" class="v33-chip ' + (i === 0 ? 'active' : '') + '" data-urge-trigger="' + esc(t) + '">' + esc(t) + '</button>';
                            }).join('')}
                        </div>
                    </div>
                    <div class="v33-form-row">
                        <div class="v33-field">
                            <label for="urge-duration">مدة الموجة (دقائق)</label>
                            <input id="urge-duration" type="number" min="1" max="240" value="10" class="v33-input">
                        </div>
                        <div class="v33-field">
                            <label for="urge-outcome">النتيجة</label>
                            <select id="urge-outcome" class="v33-select">
                                <option value="resisted">قاومت الموجة بنجاح 💪</option>
                                <option value="slipped">ضعفت / تعثرت</option>
                            </select>
                        </div>
                    </div>
                    <div class="v33-field" style="margin-bottom:12px;">
                        <label for="urge-note">ملاحظة سريعة (اختياري)</label>
                        <input id="urge-note" type="text" class="v33-input" placeholder="ما الذي ساعدك أو ماذا كنت تفعل وقتها؟">
                    </div>
                    <button class="btn btn-primary" style="width:100%;" id="urge-save-btn">
                        <i class="fas fa-check"></i> حفظ الموجة
                    </button>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-chart-bar"></i> متوسط شدة الموجات — آخر 10 أيام</h3>
                    <div class="v33-bar-chart">
                        ${chartDays.map(function (cd) {
                            var h = cd.avg > 0 ? Math.max(10, Math.round((cd.avg / 10) * 100)) : 4;
                            var cls = cd.avg === 0 ? 'empty' : cd.avg >= 7 ? 'danger' : cd.avg >= 4 ? 'warn' : 'ok';
                            return `
                                <div class="v33-bar-col" title="${cd.label}: ${cd.count} موجات، متوسط ${cd.avg}">
                                    <span class="v33-bar-val">${cd.avg > 0 ? cd.avg : ''}</span>
                                    <div class="v33-bar ${cls}" style="height:${h}%;"></div>
                                    <span class="v33-bar-label">${cd.label}</span>
                                </div>
                            `;
                        }).join('')}
                    </div>
                    <p style="font-size:12px;color:var(--text-secondary);margin:10px 0 0;">
                        أكثر محفّز متكرر: <strong style="color:var(--primary);">${esc(topTrigger)}</strong>
                    </p>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-history"></i> آخر السجلات</h3>
                    ${logs.length === 0 ? `
                        <div class="v33-empty">
                            <i class="fas fa-water"></i>
                            لا توجد موجات مسجلة بعد. تسجيل الموجات يساعدك على السيطرة عليها.
                        </div>
                    ` : logs.slice(0, 15).map(function (l, i) {
                        var isRes = l.outcome === 'resisted';
                        return `
                            <div class="v33-list-item">
                                <div style="flex:1;">
                                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                                        <span style="font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:${isRes ? 'rgba(76,175,80,0.14)' : 'rgba(244,67,54,0.14)'};color:${isRes ? '#2E7D32' : '#C62828'};">
                                            ${isRes ? 'مقاومة ✓' : 'تعثّر'}
                                        </span>
                                        <strong style="font-size:13px;color:var(--text-primary);">شدة ${l.intensity}/10</strong>
                                        <span style="font-size:12px;color:var(--text-secondary);">${esc(l.trigger)}</span>
                                    </div>
                                    <div style="font-size:11px;color:var(--text-tertiary);">
                                        ${esc(l.date)} • ${l.duration || 0} دقيقة ${l.note ? ' • ' + esc(l.note) : ''}
                                    </div>
                                </div>
                                <button type="button" class="v33-icon-btn danger" data-urge-del="${i}" title="حذف">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;

        var slider = main.querySelector('#urge-intensity');
        var valEl = main.querySelector('#urge-intensity-val');
        slider.addEventListener('input', function () {
            valEl.textContent = slider.value;
            valEl.style.color = Number(slider.value) >= 7 ? '#F44336' : Number(slider.value) >= 4 ? '#FF9800' : '#4CAF50';
        });

        main.querySelectorAll('[data-urge-trigger]').forEach(function (chip) {
            chip.addEventListener('click', function () {
                main.querySelectorAll('[data-urge-trigger]').forEach(function (c) { c.classList.remove('active'); });
                chip.classList.add('active');
                selectedTrigger = chip.dataset.urgeTrigger;
            });
        });

        main.querySelector('#urge-save-btn').addEventListener('click', function () {
            var now = new Date();
            var outcome = main.querySelector('#urge-outcome').value || 'resisted';
            logs.unshift({
                id: Date.now(),
                date: dateKey(now),
                timestamp: now.toISOString(),
                intensity: Number(slider.value) || 5,
                duration: Math.max(1, Number(main.querySelector('#urge-duration').value) || 10),
                trigger: selectedTrigger,
                outcome: outcome,
                note: (main.querySelector('#urge-note').value || '').trim()
            });
            saveLogs(logs);
            if (outcome === 'resisted' && typeof XPSystem !== 'undefined' && typeof XPSystem.addXP === 'function') {
                XPSystem.addXP('urge_resisted');
            }
            if (typeof showToast === 'function') {
                showToast(outcome === 'resisted' ? 'أحسنت! تم تسجيل مقاومتك للموجة' : 'لا بأس، تعلّم من المحفّز وأكمل');
            }
            renderUrgeTrackerPage();
        });

        main.querySelectorAll('[data-urge-del]').forEach(function (btn) {
            btn.addEventListener('click', async function () {
                var idx = Number(btn.dataset.urgeDel);
                var ok = typeof window.taeafiConfirm === 'function'
                    ? await window.taeafiConfirm({ title: 'حذف السجل', message: 'هل تريد حذف هذا السجل؟', type: 'danger', confirmText: 'حذف', cancelText: 'إلغاء' })
                    : true;
                if (!ok) return;
                logs.splice(idx, 1);
                saveLogs(logs);
                renderUrgeTrackerPage();
            });
        });
    }

    window.renderUrgeTrackerPage = renderUrgeTrackerPage;
    window.TaeafiUrgeTracker = {
        getSummary: function (daysBack) {
            var cutoff = Date.now() - (daysBack || 7) * 86400000;
            var recent = loadLogs().filter(function (l) {
                return new Date(l.timestamp || l.date).getTime() >= cutoff;
            });
            var resisted = recent.filter(function (l) { return l.outcome === 'resisted'; }).length;
            var trig = {};
            recent.forEach(function (l) { if (l.trigger) trig[l.trigger] = (trig[l.trigger] || 0) + 1; });
            var topTrigger = Object.keys(trig).sort(function (a, b) { return trig[b] - trig[a]; })[0] || '—';
            return {
                total: recent.length,
                resisted: resisted,
                rate: recent.length > 0 ? Math.round((resisted / recent.length) * 100) : 0,
                topTrigger: topTrigger
            };
        }
    };
})();
