/**
 * Taeafi v3.3 — Printable Weekly / Monthly Summary Report
 * File: pages/report.js
 */

(function () {
    'use strict';

    function esc(t) {
        return String(t == null ? '' : t)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    function collectReport(daysBack, hideHabit) {
        var user = StorageManager.getUser() || {};
        var recovery = StorageManager.getRecoveryData() || {};
        var stats = null;
        try {
            if (typeof RecoveryCounter !== 'undefined' && typeof RecoveryCounter.getRecoveryStats === 'function') {
                stats = RecoveryCounter.getRecoveryStats();
            }
        } catch (e) {}

        var cutoff = Date.now() - daysBack * 86400000;
        var relapses = Array.isArray(recovery.relapses) ? recovery.relapses : [];
        var recentRelapses = relapses.filter(function (item) {
            var raw = typeof item === 'string' ? item : (item && (item.date || item.timestamp));
            return raw && new Date(raw).getTime() >= cutoff;
        });

        var urge = (typeof TaeafiUrgeTracker !== 'undefined' && TaeafiUrgeTracker.getSummary)
            ? TaeafiUrgeTracker.getSummary(daysBack)
            : { total: 0, resisted: 0, rate: 0, topTrigger: '—' };

        var wellness = (typeof TaeafiWellness !== 'undefined' && TaeafiWellness.getSummary)
            ? TaeafiWellness.getSummary(daysBack)
            : { days: 0, avgSleep: 0, avgWater: 0, avgMood: null };

        var savings = (typeof TaeafiSavings !== 'undefined' && TaeafiSavings.getSummary)
            ? TaeafiSavings.getSummary()
            : { currency: 'ر.س', savedMoney: 0, savedHours: 0, days: 0 };

        var alt = (typeof TaeafiAltHabits !== 'undefined' && TaeafiAltHabits.getSummary)
            ? TaeafiAltHabits.getSummary(daysBack)
            : { count: 0, checks: 0 };

        var reviews = (typeof TaeafiEveningReview !== 'undefined' && TaeafiEveningReview.getCount)
            ? TaeafiEveningReview.getCount(daysBack)
            : 0;

        var journalEntries = StorageManager.get('journal_entries') || [];
        var recentJournal = Array.isArray(journalEntries)
            ? journalEntries.filter(function (e) { return e && e.date && new Date(e.date).getTime() >= cutoff; }).length
            : 0;

        var xp = (typeof XPSystem !== 'undefined') ? (XPSystem.xp || 0) : 0;
        var level = (typeof XPSystem !== 'undefined') ? (XPSystem.level || 1) : 1;
        var levelName = (typeof XPSystem !== 'undefined' && XPSystem.getLevelName) ? XPSystem.getLevelName() : 'مبتدئ';

        return {
            periodLabel: daysBack === 7 ? 'التقرير الأسبوعي (آخر 7 أيام)' : 'التقرير الشهري (آخر 30 يوماً)',
            userName: user.name || 'مستخدم تعافي',
            habitLabel: hideHabit ? 'مخفي للخصوصية' : (stats && stats.habitTitle ? stats.habitTitle : '—'),
            currentStreak: stats && stats.isActive ? Math.floor(stats.days || 0) : 0,
            relapseCount: recentRelapses.length,
            urge: urge,
            wellness: wellness,
            savings: savings,
            alt: alt,
            reviews: reviews,
            journalCount: recentJournal,
            xp: xp,
            level: level,
            levelName: levelName
        };
    }

    function buildTextSummary(r) {
        return [
            '📋 ' + r.periodLabel + ' — تعافي',
            'الاسم: ' + r.userName,
            'الثبات الحالي: ' + r.currentStreak + ' يوم',
            'الانتكاسات في الفترة: ' + r.relapseCount,
            'موجات الرغبة: ' + r.urge.total + ' (نسبة المقاومة: ' + r.urge.rate + '%)',
            'أكثر محفّز متكرر: ' + r.urge.topTrigger,
            'متوسط النوم: ' + (r.wellness.avgSleep || '—') + ' ساعة | متوسط الماء: ' + (r.wellness.avgWater || '—') + ' كوب',
            'إنجاز العادات البديلة: ' + r.alt.checks + ' مرّة',
            'مراجعات المساء: ' + r.reviews + ' | المذكرات: ' + r.journalCount,
            'المال الموفّر: ' + Math.round(r.savings.savedMoney) + ' ' + r.savings.currency,
            'المستوى: ' + r.level + ' (' + r.levelName + ') — ' + r.xp + ' XP'
        ].join('\n');
    }

    function renderReportPage() {
        var main = document.getElementById('main-content');
        if (!main) return;

        var daysBack = window.__taeafiReportDays || 7;
        var hideHabit = window.__taeafiReportHideHabit !== false;
        var r = collectReport(daysBack, hideHabit);
        var todayStr = new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });

        main.innerHTML = `
            <div class="animate-fade-in v33-page">
                <div class="v33-no-print">
                    <h1 class="heading-underline">
                        <i class="fas fa-file-alt" style="margin-left: 8px; color: #0D6B6E;"></i>
                        التقرير الأسبوعي والشهري
                    </h1>

                    <div class="v33-tabs">
                        <button type="button" class="v33-tab ${daysBack === 7 ? 'active' : ''}" data-rep-days="7">أسبوعي (7 أيام)</button>
                        <button type="button" class="v33-tab ${daysBack === 30 ? 'active' : ''}" data-rep-days="30">شهري (30 يوماً)</button>
                    </div>

                    <div class="v33-toggle-row" style="margin-bottom:14px;">
                        <span style="font-size:13px;font-weight:700;">إخفاء اسم العادة في التقرير</span>
                        <button type="button" class="v33-toggle-btn ${hideHabit ? 'on' : ''}" id="rep-privacy-toggle" aria-label="إخفاء اسم العادة"></button>
                    </div>

                    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:18px;">
                        <button class="btn btn-primary" style="flex:1;min-width:140px;" id="rep-print-btn">
                            <i class="fas fa-print"></i> طباعة / حفظ PDF
                        </button>
                        <button class="btn btn-outline" style="flex:1;min-width:140px;" id="rep-copy-btn">
                            <i class="fas fa-copy"></i> نسخ الملخص النصي
                        </button>
                    </div>
                </div>

                <div class="v33-panel" id="v33-printable-report">
                    <div class="v33-report-header">
                        <div>
                            <h2 style="margin:0 0 4px;font-size:20px;color:var(--primary);">
                                <i class="fas fa-leaf"></i> ${esc(r.periodLabel)}
                            </h2>
                            <div style="font-size:12px;color:var(--text-secondary);">
                                الاسم: <strong>${esc(r.userName)}</strong> • العادة: <strong>${esc(r.habitLabel)}</strong>
                            </div>
                        </div>
                        <div style="font-size:12px;color:var(--text-tertiary);">تاريخ التقرير: ${todayStr}</div>
                    </div>

                    <div class="v33-stats-grid">
                        <div class="v33-stat-card">
                            <div class="v33-stat-value" style="color:var(--primary);">${r.currentStreak}</div>
                            <div class="v33-stat-label">أيام الثبات الحالي</div>
                        </div>
                        <div class="v33-stat-card">
                            <div class="v33-stat-value" style="color:${r.relapseCount === 0 ? '#4CAF50' : '#F44336'};">${r.relapseCount}</div>
                            <div class="v33-stat-label">انتكاسات الفترة</div>
                        </div>
                        <div class="v33-stat-card">
                            <div class="v33-stat-value" style="color:#4CAF50;">${r.urge.rate}%</div>
                            <div class="v33-stat-label">نسبة مقاومة الرغبات</div>
                        </div>
                        <div class="v33-stat-card">
                            <div class="v33-stat-value" style="color:#FF9800;">${r.xp}</div>
                            <div class="v33-stat-label">XP (${esc(r.levelName)})</div>
                        </div>
                    </div>

                    <table class="v33-report-table">
                        <thead>
                            <tr>
                                <th>المؤشر</th>
                                <th>القيمة</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr><td>عدد موجات الرغبة المسجلة</td><td>${r.urge.total} (${r.urge.resisted} مقاومة ناجحة)</td></tr>
                            <tr><td>أكثر محفّز متكرر</td><td>${esc(r.urge.topTrigger)}</td></tr>
                            <tr><td>متوسط ساعات النوم</td><td>${r.wellness.avgSleep ? r.wellness.avgSleep + ' ساعة' : 'لا توجد بيانات'}</td></tr>
                            <tr><td>متوسط شرب الماء</td><td>${r.wellness.avgWater ? r.wellness.avgWater + ' كوب' : 'لا توجد بيانات'}</td></tr>
                            <tr><td>مرات تنفيذ العادات البديلة</td><td>${r.alt.checks} مرة (من ${r.alt.count} عادات)</td></tr>
                            <tr><td>مراجعات المساء المكتملة</td><td>${r.reviews} مراجعة</td></tr>
                            <tr><td>المذكرات اليومية المضافة</td><td>${r.journalCount} مذكرة</td></tr>
                            <tr><td>المال الموفّر التقديري</td><td>${Math.round(r.savings.savedMoney)} ${esc(r.savings.currency)}</td></tr>
                            <tr><td>الوقت المستعاد التقديري</td><td>${Math.round(r.savings.savedHours * 10) / 10} ساعة</td></tr>
                        </tbody>
                    </table>

                    <p style="margin:16px 0 0;font-size:12px;color:var(--text-tertiary);text-align:center;">
                        أُعدّ هذا التقرير محلياً داخل منصة تعافي — جميع بياناتك محفوظة على جهازك فقط.
                    </p>
                </div>
            </div>
        `;

        main.querySelectorAll('[data-rep-days]').forEach(function (tab) {
            tab.addEventListener('click', function () {
                window.__taeafiReportDays = Number(tab.dataset.repDays) || 7;
                renderReportPage();
            });
        });

        main.querySelector('#rep-privacy-toggle').addEventListener('click', function () {
            window.__taeafiReportHideHabit = !hideHabit;
            renderReportPage();
        });

        main.querySelector('#rep-print-btn').addEventListener('click', function () {
            window.print();
        });

        main.querySelector('#rep-copy-btn').addEventListener('click', function () {
            var text = buildTextSummary(r);
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).then(function () {
                    if (typeof showToast === 'function') showToast('تم نسخ ملخص التقرير إلى الحافظة');
                }).catch(function () {
                    if (typeof showToast === 'function') showToast('تعذر النسخ، يمكنك استخدام الطباعة');
                });
            } else {
                if (typeof showToast === 'function') showToast('استخدم زر الطباعة / PDF لحفظ التقرير');
            }
        });
    }

    window.renderReportPage = renderReportPage;
})();
