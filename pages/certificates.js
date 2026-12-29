/**
 * Taeafi v3.3 — Shareable Achievement Cards & Certificates (Canvas PNG)
 * File: pages/certificates.js
 */

(function () {
    'use strict';

    var MILESTONES = [7, 14, 21, 30, 60, 90, 180, 365];
    var PALETTES = {
        green: { name: 'الأخضر', bg1: '#0D6B6E', bg2: '#094C4F', accent: '#64FFDA', text: '#FFFFFF', sub: '#E0F2F1' },
        ocean: { name: 'المحيط', bg1: '#01579B', bg2: '#002F6C', accent: '#80D8FF', text: '#FFFFFF', sub: '#E1F5FE' },
        desert: { name: 'الصحراوي', bg1: '#BF360C', bg2: '#7F0000', accent: '#FFD180', text: '#FFFFFF', sub: '#FBE9E7' },
        ramadan: { name: 'الرمضاني', bg1: '#4A148C', bg2: '#1F004D', accent: '#FFD700', text: '#FFFFFF', sub: '#F3E5F5' },
        pink: { name: 'الوردي', bg1: '#C2185B', bg2: '#880E4F', accent: '#F8BBD0', text: '#FFFFFF', sub: '#FCE4EC' },
        gold: { name: 'الليلي الذهبي', bg1: '#1A1C1E', bg2: '#0B0D0F', accent: '#FFD54F', text: '#FFFFFF', sub: '#D1D5DB' }
    };

    var HABIT_NAMES = {
        smoking: 'التدخين',
        alcohol: 'شرب الكحول',
        drugs: 'المخدرات',
        masturbation: 'العادة السرية',
        pornography: 'الإباحية',
        gaming: 'إدمان الألعاب',
        socialMedia: 'التواصل الاجتماعي',
        smartphone: 'إدمان الهاتف',
        procrastination: 'التسويف',
        lying: 'الكذب',
        anger: 'الغضب',
        bullying: 'التنمر',
        inactivity: 'الخمول',
        gambling: 'المقامرة',
        overspending: 'الإسراف'
    };

    function esc(t) {
        return String(t == null ? '' : t)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    function getCurrentInfo() {
        var user = StorageManager.getUser() || {};
        var name = (user && user.name) ? user.name : 'بطل التعافي';
        var days = 0;
        var habit = '';
        try {
            if (typeof RecoveryCounter !== 'undefined' && typeof RecoveryCounter.getRecoveryStats === 'function') {
                var s = RecoveryCounter.getRecoveryStats();
                if (s && s.isActive) {
                    days = Math.max(0, Math.floor(s.days || 0));
                    habit = s.habitTitle || HABIT_NAMES[s.habitType] || '';
                }
            }
        } catch (e) {}
        if (!habit) {
            var r = StorageManager.getRecoveryData() || {};
            habit = HABIT_NAMES[r.habitType] || '';
        }
        return { name: name, days: days, habit: habit };
    }

    function drawRoundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }

    function drawCertificate(canvas, opts) {
        var ctx = canvas.getContext('2d');
        var W = 1080, H = 1080;
        canvas.width = W;
        canvas.height = H;

        var pal = PALETTES[opts.palette] || PALETTES.green;

        // Background gradient
        var grad = ctx.createLinearGradient(0, 0, W, H);
        grad.addColorStop(0, pal.bg1);
        grad.addColorStop(1, pal.bg2);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Subtle geometric circles
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, 460, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(W / 2, H / 2, 510, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Outer ornamental border
        ctx.save();
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 4;
        ctx.globalAlpha = 0.65;
        drawRoundRect(ctx, 56, 56, W - 112, H - 112, 36);
        ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.globalAlpha = 0.35;
        drawRoundRect(ctx, 76, 76, W - 152, H - 152, 26);
        ctx.stroke();
        ctx.restore();

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.direction = 'rtl';

        // Brand mark
        ctx.fillStyle = pal.accent;
        ctx.font = 'bold 42px Cairo, Tajawal, sans-serif';
        ctx.fillText('🌿  تعافي  🌿', W / 2, 160);

        ctx.fillStyle = pal.sub;
        ctx.font = '500 28px Tajawal, Cairo, sans-serif';
        ctx.fillText('شهادة إنجاز وثبات', W / 2, 225);

        // Center medal circle
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath();
        ctx.arc(W / 2, 445, 165, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(W / 2, 445, 148, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Big day number
        ctx.fillStyle = pal.text;
        ctx.font = '800 132px Cairo, Tajawal, sans-serif';
        ctx.fillText(String(opts.days), W / 2, 428);

        ctx.fillStyle = pal.accent;
        ctx.font = '700 34px Cairo, Tajawal, sans-serif';
        ctx.fillText(opts.days === 1 ? 'يوم تعافي' : 'يوماً من الثبات', W / 2, 520);

        // Name
        ctx.fillStyle = pal.text;
        ctx.font = '700 46px Cairo, Tajawal, sans-serif';
        ctx.fillText(opts.displayName || 'بطل التعافي', W / 2, 690);

        // Subtitle / habit privacy toggle
        ctx.fillStyle = pal.sub;
        ctx.font = '500 30px Tajawal, Cairo, sans-serif';
        var line = opts.hideHabit || !opts.habit
            ? 'أتمّ هذه المحطة بعزيمة وإصرار في رحلة التعافي'
            : 'أتمّ هذه المحطة في التحرر من: ' + opts.habit;
        ctx.fillText(line, W / 2, 760);

        // Divider
        ctx.save();
        ctx.strokeStyle = pal.accent;
        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 180, 825);
        ctx.lineTo(W / 2 + 180, 825);
        ctx.stroke();
        ctx.restore();

        // Quote
        ctx.fillStyle = pal.text;
        ctx.font = '500 28px Amiri, Cairo, serif';
        ctx.fillText('«من صبر على الطريق وصل، وكل يوم نقي هو انتصار جديد»', W / 2, 880);

        // Date footer
        var dateStr = new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
        ctx.fillStyle = pal.accent;
        ctx.font = '600 24px Tajawal, Cairo, sans-serif';
        ctx.fillText('تاريخ الإصدار: ' + dateStr, W / 2, 955);
    }

    function renderCertificatesPage() {
        var main = document.getElementById('main-content');
        if (!main) return;

        var info = getCurrentInfo();
        var state = {
            days: info.days > 0 ? info.days : 7,
            palette: 'green',
            displayName: info.name,
            habit: info.habit,
            hideHabit: true
        };

        main.innerHTML = `
            <div class="animate-fade-in v33-page">
                <h1 class="heading-underline">
                    <i class="fas fa-award" style="margin-left: 8px; color: #FFD700;"></i>
                    شهادات وبطاقات الإنجاز
                </h1>

                <div class="v33-hero">
                    <h2><i class="fas fa-medal"></i> احتفل بكل محطة تصل إليها</h2>
                    <p>صمّم بطاقة إنجاز عالية الجودة واحفظها كصورة أو شاركها مع من تحب مع خيار إخفاء اسم العادة للخصوصية.</p>
                </div>

                <div class="v33-panel">
                    <div class="v33-cert-wrap">
                        <canvas id="v33-cert-canvas" class="v33-cert-canvas" width="1080" height="1080"></canvas>
                    </div>
                    <div style="display:flex;gap:10px;flex-wrap:wrap;">
                        <button class="btn btn-primary" style="flex:1;min-width:140px;" id="cert-download-btn">
                            <i class="fas fa-download"></i> حفظ كصورة PNG
                        </button>
                        <button class="btn btn-outline" style="flex:1;min-width:140px;" id="cert-share-btn">
                            <i class="fas fa-share-alt"></i> مشاركة البطاقة
                        </button>
                    </div>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-sliders-h"></i> تخصيص البطاقة</h3>

                    <div class="v33-field" style="margin-bottom:12px;">
                        <label>المحطة (عدد الأيام)</label>
                        <div class="v33-chips" id="cert-milestones">
                            ${info.days > 0 ? '<button type="button" class="v33-chip active" data-cert-day="' + info.days + '">حالي (' + info.days + ' يوم)</button>' : ''}
                            ${MILESTONES.map(function (m) {
                                var act = info.days <= 0 && m === 7;
                                return '<button type="button" class="v33-chip ' + (act ? 'active' : '') + '" data-cert-day="' + m + '">' + m + ' يوم</button>';
                            }).join('')}
                        </div>
                    </div>

                    <div class="v33-field" style="margin-bottom:12px;">
                        <label>لون البطاقة</label>
                        <div class="v33-chips" id="cert-palettes">
                            ${Object.keys(PALETTES).map(function (k) {
                                return '<button type="button" class="v33-chip ' + (k === 'green' ? 'active' : '') + '" data-cert-pal="' + k + '"><span style="width:12px;height:12px;border-radius:50%;background:' + PALETTES[k].bg1 + ';display:inline-block;"></span> ' + esc(PALETTES[k].name) + '</button>';
                            }).join('')}
                        </div>
                    </div>

                    <div class="v33-form-row">
                        <div class="v33-field">
                            <label for="cert-name">الاسم على الشهادة (أو اسم مستعار)</label>
                            <input id="cert-name" type="text" class="v33-input" value="${esc(state.displayName)}" maxlength="40">
                        </div>
                        <div class="v33-field">
                            <label for="cert-habit">اسم العادة (اختياري)</label>
                            <input id="cert-habit" type="text" class="v33-input" value="${esc(state.habit)}" placeholder="مثال: التدخين" maxlength="30">
                        </div>
                    </div>

                    <div class="v33-toggle-row">
                        <div>
                            <div style="font-size:13px;font-weight:700;color:var(--text-primary);">إخفاء اسم العادة (وضع الخصوصية)</div>
                            <div style="font-size:11px;color:var(--text-secondary);">مُفعّل افتراضياً لحماية خصوصيتك عند المشاركة</div>
                        </div>
                        <button type="button" class="v33-toggle-btn on" id="cert-privacy-toggle" aria-label="إخفاء اسم العادة"></button>
                    </div>
                </div>
            </div>
        `;

        var canvas = main.querySelector('#v33-cert-canvas');
        function redraw() { drawCertificate(canvas, state); }
        redraw();

        main.querySelectorAll('[data-cert-day]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                main.querySelectorAll('[data-cert-day]').forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');
                state.days = Number(btn.dataset.certDay) || 7;
                redraw();
            });
        });

        main.querySelectorAll('[data-cert-pal]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                main.querySelectorAll('[data-cert-pal]').forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');
                state.palette = btn.dataset.certPal;
                redraw();
            });
        });

        main.querySelector('#cert-name').addEventListener('input', function (e) {
            state.displayName = e.target.value;
            redraw();
        });

        main.querySelector('#cert-habit').addEventListener('input', function (e) {
            state.habit = e.target.value;
            redraw();
        });

        var privacyBtn = main.querySelector('#cert-privacy-toggle');
        privacyBtn.addEventListener('click', function () {
            state.hideHabit = !state.hideHabit;
            privacyBtn.classList.toggle('on', state.hideHabit);
            redraw();
        });

        function downloadPng() {
            var link = document.createElement('a');
            link.download = 'taeafi-' + state.days + '-days.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
            if (typeof showToast === 'function') showToast('تم حفظ بطاقة الإنجاز كصورة PNG');
        }

        main.querySelector('#cert-download-btn').addEventListener('click', downloadPng);

        main.querySelector('#cert-share-btn').addEventListener('click', function () {
            if (navigator.canShare && canvas.toBlob) {
                canvas.toBlob(function (blob) {
                    if (!blob) { downloadPng(); return; }
                    var file = new File([blob], 'taeafi-' + state.days + '-days.png', { type: 'image/png' });
                    if (navigator.canShare({ files: [file] })) {
                        navigator.share({
                            title: 'إنجازي في تعافي',
                            text: 'أتممت ' + state.days + ' يوم في رحلة التعافي!',
                            files: [file]
                        }).catch(function () {});
                    } else {
                        downloadPng();
                    }
                }, 'image/png');
            } else {
                downloadPng();
            }
        });
    }

    window.renderCertificatesPage = renderCertificatesPage;
})();
