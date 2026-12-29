/**
 * Taeafi v3.3 — Personal Emergency Plan (If-Then)
 * File: pages/emergency-plan.js
 */

(function () {
    'use strict';

    var STORAGE_KEY = 'emergency_plans';

    var TEMPLATES = [
        { trigger: 'أشعر بالملل والفراغ', action: 'أقوم فوراً وأمشي 10 دقائق أو أشرب ماءً وأقرأ صفحتين', category: 'عام' },
        { trigger: 'أنا وحدي ليلاً قبل النوم', action: 'أضع الهاتف خارج غرفة النوم وأستمع لأذكار النوم', category: 'ليلي' },
        { trigger: 'أشعر بالتوتر أو الغضب', action: 'أتوضأ أو أمارس تمرين تنفس لمدة دقيقتين قبل أي تصرف', category: 'نفسي' },
        { trigger: 'أفكر بـ "مرة واحدة لن تضر"', action: 'أقرأ سبب بدئي لرحلة التعافي وأتذكر ثمن الانتكاسة', category: 'ذهني' }
    ];

    function esc(t) {
        return String(t == null ? '' : t)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    function loadPlans() {
        var list = StorageManager.get(STORAGE_KEY, []);
        return Array.isArray(list) ? list : [];
    }

    function savePlans(list) {
        StorageManager.set(STORAGE_KEY, list);
    }

    function getEmergencySuggestion() {
        var plans = loadPlans();
        if (plans.length === 0) return null;
        var pinned = plans.filter(function (p) { return p.pinned; });
        var pool = pinned.length > 0 ? pinned : plans;
        return pool[Math.floor(Math.random() * pool.length)];
    }

    function renderEmergencyPlanPage() {
        var main = document.getElementById('main-content');
        if (!main) return;

        var plans = loadPlans();

        main.innerHTML = `
            <div class="animate-fade-in v33-page">
                <h1 class="heading-underline">
                    <i class="fas fa-shield-alt" style="margin-left: 8px; color: #4CAF50;"></i>
                    خطة الطوارئ الشخصية
                </h1>

                <div class="v33-hero">
                    <h2><i class="fas fa-route"></i> قاعدة: إذا... فسأفعل...</h2>
                    <p>جهّز ردة فعلك مسبقاً قبل لحظة الضعف. أي خطة تثبّتها هنا ستظهر لك تلقائياً داخل نافذة الطوارئ السريعة.</p>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-plus-circle"></i> إضافة خطة جديدة</h3>
                    <div class="v33-field" style="margin-bottom:10px;">
                        <label for="ep-trigger">إذا واجهت هذا الموقف المحفّز:</label>
                        <input id="ep-trigger" type="text" class="v33-input" placeholder="مثال: شعرت بالوحدة أو التوتر بعد منتصف الليل">
                    </div>
                    <div class="v33-field" style="margin-bottom:10px;">
                        <label for="ep-action">فسأفعل هذا الإجراء الفوري:</label>
                        <textarea id="ep-action" class="v33-textarea" placeholder="مثال: أترك الهاتف، أشرب كوب ماء بارد، وأخرج للصالة"></textarea>
                    </div>
                    <div class="v33-form-row">
                        <div class="v33-field">
                            <label for="ep-cat">التصنيف</label>
                            <select id="ep-cat" class="v33-select">
                                <option value="عام">عام</option>
                                <option value="نفسي">نفسي / مشاعر</option>
                                <option value="ليلي">ليلي / قبل النوم</option>
                                <option value="اجتماعي">اجتماعي / رفقة</option>
                                <option value="ذهني">أفكار ومبررات</option>
                            </select>
                        </div>
                        <div class="v33-toggle-row" style="align-self:end;margin:0;">
                            <span style="font-size:12px;font-weight:700;">تثبيت أولوية للطوارئ</span>
                            <button type="button" class="v33-toggle-btn on" id="ep-pin-toggle" aria-label="تثبيت أولوية للطوارئ"></button>
                        </div>
                    </div>
                    <button class="btn btn-primary" style="width:100%;" id="ep-save-btn">
                        <i class="fas fa-save"></i> حفظ الخطة
                    </button>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-bolt"></i> قوالب سريعة جاهزة</h3>
                    <div class="v33-chips">
                        ${TEMPLATES.map(function (tpl, i) {
                            return '<button type="button" class="v33-chip" data-ep-tpl="' + i + '"><i class="fas fa-plus"></i> ' + esc(tpl.trigger) + '</button>';
                        }).join('')}
                    </div>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-list-check"></i> خططي المحفوظة (${plans.length})</h3>
                    ${plans.length === 0 ? `
                        <div class="v33-empty">
                            <i class="fas fa-shield-halved"></i>
                            لم تُضف أي خطة طوارئ بعد. ابدأ بكتابة خطة واحدة أو استخدم أحد القوالب بالأعلى.
                        </div>
                    ` : plans.map(function (p, i) {
                        return `
                            <div class="v33-list-item">
                                <div style="flex:1;">
                                    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
                                        <span style="font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;background:var(--primary-light);color:var(--primary);">${esc(p.category || 'عام')}</span>
                                        ${p.pinned ? '<span style="font-size:11px;font-weight:700;color:#FF9800;"><i class="fas fa-thumbtack"></i> مثبتة</span>' : ''}
                                    </div>
                                    <div style="font-size:14px;font-weight:700;color:var(--text-primary);margin-bottom:4px;">إذا: ${esc(p.trigger)}</div>
                                    <div style="font-size:13px;color:var(--text-secondary);line-height:1.7;">← فسأفعل: ${esc(p.action)}</div>
                                </div>
                                <div style="display:flex;flex-direction:column;gap:6px;">
                                    <button type="button" class="v33-icon-btn ${p.pinned ? 'active' : ''}" data-ep-pin="${i}" title="تثبيت">
                                        <i class="fas fa-thumbtack"></i>
                                    </button>
                                    <button type="button" class="v33-icon-btn danger" data-ep-del="${i}" title="حذف">
                                        <i class="fas fa-trash"></i>
                                    </button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;

        var pinNew = true;
        var pinToggle = main.querySelector('#ep-pin-toggle');
        if (pinToggle) {
            pinToggle.addEventListener('click', function () {
                pinNew = !pinNew;
                pinToggle.classList.toggle('on', pinNew);
            });
        }

        main.querySelectorAll('[data-ep-tpl]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var tpl = TEMPLATES[Number(btn.dataset.epTpl)];
                if (!tpl) return;
                main.querySelector('#ep-trigger').value = tpl.trigger;
                main.querySelector('#ep-action').value = tpl.action;
                main.querySelector('#ep-cat').value = tpl.category;
                main.querySelector('#ep-trigger').focus();
            });
        });

        main.querySelector('#ep-save-btn').addEventListener('click', function () {
            var trigger = (main.querySelector('#ep-trigger').value || '').trim();
            var action = (main.querySelector('#ep-action').value || '').trim();
            var category = main.querySelector('#ep-cat').value || 'عام';
            if (!trigger || !action) {
                if (typeof showToast === 'function') showToast('اكتب الموقف المحفّز والإجراء البديل');
                return;
            }
            var wasEmpty = plans.length === 0;
            plans.unshift({
                id: Date.now(),
                trigger: trigger,
                action: action,
                category: category,
                pinned: pinNew,
                createdAt: new Date().toISOString()
            });
            savePlans(plans);
            if (wasEmpty && typeof XPSystem !== 'undefined' && typeof XPSystem.addXP === 'function') {
                XPSystem.addXP('emergency_plan');
            }
            if (typeof showToast === 'function') showToast('تم حفظ خطة الطوارئ الشخصية');
            renderEmergencyPlanPage();
        });

        main.querySelectorAll('[data-ep-pin]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var idx = Number(btn.dataset.epPin);
                if (!plans[idx]) return;
                plans[idx].pinned = !plans[idx].pinned;
                savePlans(plans);
                renderEmergencyPlanPage();
            });
        });

        main.querySelectorAll('[data-ep-del]').forEach(function (btn) {
            btn.addEventListener('click', async function () {
                var idx = Number(btn.dataset.epDel);
                var ok = typeof window.taeafiConfirm === 'function'
                    ? await window.taeafiConfirm({ title: 'حذف الخطة', message: 'هل تريد حذف خطة الطوارئ هذه؟', type: 'danger', confirmText: 'حذف', cancelText: 'إلغاء' })
                    : true;
                if (!ok) return;
                plans.splice(idx, 1);
                savePlans(plans);
                renderEmergencyPlanPage();
            });
        });
    }

    window.renderEmergencyPlanPage = renderEmergencyPlanPage;
    window.TaeafiEmergencyPlan = {
        getAll: loadPlans,
        getSuggestion: getEmergencySuggestion
    };
})();
