/**
 * Taeafi v3.3 — Evening Review Companion (3-Question Reflection + Journal Sync)
 * File: pages/evening-review.js
 */

(function () {
    'use strict';

    var STORAGE_KEY = 'evening_reviews';

    function esc(t) {
        return String(t == null ? '' : t)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    function todayKey() {
        var d = new Date();
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }

    function loadReviews() {
        var list = StorageManager.get(STORAGE_KEY, []);
        return Array.isArray(list) ? list : [];
    }

    function saveReviews(list) {
        StorageManager.set(STORAGE_KEY, list);
    }

    function syncToJournal(review) {
        try {
            var entries = StorageManager.get('journal_entries') || [];
            if (!Array.isArray(entries)) entries = [];
            var summary =
                '🌙 مراجعة المساء:\n' +
                '• إنجاز اليوم: ' + review.win + '\n' +
                '• أصعب لحظة: ' + review.challenge + '\n' +
                '• نيتي لغد: ' + review.intention;

            var existing = entries.find(function (e) { return e.date === review.date; });
            if (existing) {
                if (String(existing.text || '').indexOf('مراجعة المساء:') === -1) {
                    existing.text = (existing.text ? existing.text + '\n\n' : '') + summary;
                } else {
                    existing.text = existing.text.replace(/🌙 مراجعة المساء:[\s\S]*$/, summary);
                }
                existing.mood = review.status === 'clean' ? 1 : 2;
            } else {
                entries.push({
                    date: review.date,
                    mood: review.status === 'clean' ? 1 : 2,
                    text: summary,
                    timestamp: Date.now()
                });
            }
            StorageManager.set('journal_entries', entries);
        } catch (e) {}
    }

    function renderEveningReviewPage() {
        var main = document.getElementById('main-content');
        if (!main) return;

        var reviews = loadReviews();
        var tk = todayKey();
        var today = reviews.find(function (r) { return r.date === tk; }) || null;
        var selectedStatus = today ? today.status : 'clean';

        main.innerHTML = `
            <div class="animate-fade-in v33-page">
                <h1 class="heading-underline">
                    <i class="fas fa-moon" style="margin-left: 8px; color: #5C6BC0;"></i>
                    مراجعة المساء
                </h1>

                <div class="v33-hero">
                    <h2><i class="fas fa-star"></i> دقيقتان قبل النوم تصنعان فرقاً كبيراً</h2>
                    <p>أجب باختصار عن هذه الأسئلة الثلاثة؛ تُحفظ مراجعتك تلقائياً هنا وفي «مذكراتي اليومية».</p>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-feather-alt"></i> مراجعة يوم ${tk}</h3>

                    <div class="v33-tabs" style="margin-bottom:14px;">
                        <button type="button" class="v33-tab ${selectedStatus === 'clean' ? 'active' : ''}" data-er-status="clean">
                            <i class="fas fa-check-circle"></i> يوم ثابت
                        </button>
                        <button type="button" class="v33-tab ${selectedStatus === 'learned' ? 'active' : ''}" data-er-status="learned">
                            <i class="fas fa-sync-alt"></i> تعلّمت من تعثّر
                        </button>
                    </div>

                    <div class="v33-field" style="margin-bottom:12px;">
                        <label for="er-win">1. ما الذي أنجزته اليوم وأفخر به؟</label>
                        <textarea id="er-win" class="v33-textarea" placeholder="ولو كان إنجازاً صغيراً: قاومت رغبة، مشيت، صليت في وقتها...">${today ? esc(today.win) : ''}</textarea>
                    </div>

                    <div class="v33-field" style="margin-bottom:12px;">
                        <label for="er-challenge">2. ما أصعب لحظة واجهتني اليوم وكيف تصرفت؟</label>
                        <textarea id="er-challenge" class="v33-textarea" placeholder="اكتب الموقف الذي تحدّاك وماذا تعلمت منه...">${today ? esc(today.challenge) : ''}</textarea>
                    </div>

                    <div class="v33-field" style="margin-bottom:14px;">
                        <label for="er-intention">3. ما نيتي وهدفي الصغير ليوم غد؟</label>
                        <textarea id="er-intention" class="v33-textarea" placeholder="خطوة واحدة واضحة وقابلة للتطبيق غداً...">${today ? esc(today.intention) : ''}</textarea>
                    </div>

                    <button class="btn btn-primary" style="width:100%;" id="er-save-btn">
                        <i class="fas fa-save"></i> ${today ? 'تحديث مراجعة اليوم' : 'حفظ المراجعة وكسب نقاط XP'}
                    </button>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-history"></i> مراجعاتي السابقة (${reviews.length})</h3>
                    ${reviews.length === 0 ? `
                        <div class="v33-empty">
                            <i class="fas fa-moon"></i>
                            لم تسجل أي مراجعة مسائية بعد. اختم يومك بوعي وامتنان.
                        </div>
                    ` : reviews.slice(0, 14).map(function (r, i) {
                        var isClean = r.status === 'clean';
                        return `
                            <div class="v33-list-item">
                                <div style="flex:1;">
                                    <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
                                        <strong style="font-size:13px;color:var(--text-primary);">${esc(r.date)}</strong>
                                        <span style="font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:${isClean ? 'rgba(76,175,80,0.14)' : 'rgba(255,152,0,0.14)'};color:${isClean ? '#2E7D32' : '#E65100'};">
                                            ${isClean ? 'يوم ثابت ✓' : 'تعلّم من تعثّر'}
                                        </span>
                                    </div>
                                    <div style="font-size:12px;color:var(--text-secondary);line-height:1.8;">
                                        <div><strong>إنجاز:</strong> ${esc(r.win)}</div>
                                        <div><strong>تحدٍ:</strong> ${esc(r.challenge)}</div>
                                        <div><strong>نية الغد:</strong> ${esc(r.intention)}</div>
                                    </div>
                                </div>
                                <button type="button" class="v33-icon-btn danger" data-er-del="${i}" title="حذف">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;

        main.querySelectorAll('[data-er-status]').forEach(function (tab) {
            tab.addEventListener('click', function () {
                selectedStatus = tab.dataset.erStatus;
                main.querySelectorAll('[data-er-status]').forEach(function (t) { t.classList.remove('active'); });
                tab.classList.add('active');
            });
        });

        main.querySelector('#er-save-btn').addEventListener('click', function () {
            var win = (main.querySelector('#er-win').value || '').trim();
            var challenge = (main.querySelector('#er-challenge').value || '').trim();
            var intention = (main.querySelector('#er-intention').value || '').trim();
            if (!win && !challenge && !intention) {
                if (typeof showToast === 'function') showToast('اكتب إجابة واحدة على الأقل');
                return;
            }
            var record = {
                date: tk,
                status: selectedStatus,
                win: win || '—',
                challenge: challenge || '—',
                intention: intention || '—',
                updatedAt: new Date().toISOString()
            };
            var idx = reviews.findIndex(function (r) { return r.date === tk; });
            var isNew = idx === -1;
            if (isNew) reviews.unshift(record);
            else reviews[idx] = record;

            saveReviews(reviews);
            syncToJournal(record);

            if (isNew && typeof XPSystem !== 'undefined' && typeof XPSystem.addXP === 'function') {
                XPSystem.addXP('evening_review');
            }
            if (typeof showToast === 'function') showToast('تم حفظ مراجعة المساء وربطها بالمذكرات');
            renderEveningReviewPage();
        });

        main.querySelectorAll('[data-er-del]').forEach(function (btn) {
            btn.addEventListener('click', async function () {
                var idx = Number(btn.dataset.erDel);
                var ok = typeof window.taeafiConfirm === 'function'
                    ? await window.taeafiConfirm({ title: 'حذف المراجعة', message: 'هل تريد حذف هذه المراجعة المسائية؟', type: 'danger', confirmText: 'حذف', cancelText: 'إلغاء' })
                    : true;
                if (!ok) return;
                reviews.splice(idx, 1);
                saveReviews(reviews);
                renderEveningReviewPage();
            });
        });
    }

    window.renderEveningReviewPage = renderEveningReviewPage;
    window.TaeafiEveningReview = {
        getCount: function (daysBack) {
            var cutoff = Date.now() - (daysBack || 7) * 86400000;
            return loadReviews().filter(function (r) { return new Date(r.date).getTime() >= cutoff; }).length;
        }
    };
})();
