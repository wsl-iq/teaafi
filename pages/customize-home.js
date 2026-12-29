/**
 * Taeafi v3.3 — Home Layout & Bottom Nav Customization
 * File: pages/customize-home.js
 */

(function () {
    'use strict';

    var STORAGE_KEY = 'ui_customization';

    var DEFAULT_SECTIONS = [
        { id: 'recovery_card', label: 'بطاقة عدّاد التعافي الرئيسية', visible: true },
        { id: 'primary', label: 'الأقسام الأساسية (العادات، التحصين، المتابعة)', visible: true },
        { id: 'v33', label: 'أدوات تعافي المتقدمة (الميزات الجديدة)', visible: true },
        { id: 'tools', label: 'أدوات مساعدة (الإحصائيات، التقييم، النسخ)', visible: true },
        { id: 'more', label: 'المزيد (صندوق الدعاء، الروزنامة، تحدي 21 يوم)', visible: true },
        { id: 'health', label: 'الصحة والرياضة', visible: true },
        { id: 'duas', label: 'الأدعية والزيارات', visible: true },
        { id: 'interactive', label: 'أدوات تفاعلية', visible: true }
    ];

    var NAV_CATALOG = [
        { page: 'home', label: 'الرئيسية', icon: 'fa-home' },
        { page: 'habits', label: 'العادات', icon: 'fa-hands' },
        { page: 'recovery', label: 'التعافي', icon: 'fa-chart-line' },
        { page: 'tasbih', label: 'التسبيح', icon: 'fa-fingerprint' },
        { page: 'spiritual', label: 'إيماني', icon: 'fa-mosque' },
        { page: 'urge-tracker', label: 'الرغبات', icon: 'fa-wave-square' },
        { page: 'evening-review', label: 'المساء', icon: 'fa-moon' },
        { page: 'alternative-habits', label: 'البديلة', icon: 'fa-seedling' },
        { page: 'savings', label: 'التوفير', icon: 'fa-piggy-bank' },
        { page: 'report', label: 'التقرير', icon: 'fa-file-alt' },
        { page: 'settings', label: 'الإعدادات', icon: 'fa-cog' }
    ];

    var DEFAULT_NAV = ['home', 'habits', 'recovery', 'tasbih', 'spiritual', 'settings'];

    function esc(t) {
        return String(t == null ? '' : t)
            .replace(/&/g, '&amp;').replace(/</g, '&lt;')
            .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
    }

    function loadConfig() {
        var saved = StorageManager.get(STORAGE_KEY, null);
        var sections = DEFAULT_SECTIONS.map(function (s) { return { id: s.id, label: s.label, visible: s.visible }; });
        var navPages = DEFAULT_NAV.slice();

        if (saved && typeof saved === 'object') {
            if (Array.isArray(saved.sections) && saved.sections.length > 0) {
                var byId = {};
                DEFAULT_SECTIONS.forEach(function (d) { byId[d.id] = d; });
                var merged = [];
                saved.sections.forEach(function (s) {
                    if (s && byId[s.id]) {
                        merged.push({ id: s.id, label: byId[s.id].label, visible: s.visible !== false });
                        delete byId[s.id];
                    }
                });
                Object.keys(byId).forEach(function (k) {
                    merged.push({ id: byId[k].id, label: byId[k].label, visible: true });
                });
                sections = merged;
            }
            if (Array.isArray(saved.navPages) && saved.navPages.length >= 3) {
                var filteredNav = saved.navPages.filter(function (p) {
                    return NAV_CATALOG.some(function (c) { return c.page === p; });
                });
                if (filteredNav.length >= 3) {
                    navPages = filteredNav;
                }
            }
        }
        return { sections: sections, navPages: navPages };
    }

    function saveConfig(cfg) {
        if (typeof StorageManager !== 'undefined' && typeof StorageManager.set === 'function') {
            StorageManager.set(STORAGE_KEY, cfg);
        }
    }

    function applyHomeLayout() {
        var cfg = loadConfig();
        var host = document.getElementById('home-sections-host');
        if (!host) return;
        cfg.sections.forEach(function (sec) {
            var el = host.querySelector('[data-home-section="' + sec.id + '"]');
            if (el) {
                el.style.display = sec.visible ? '' : 'none';
                host.appendChild(el);
            }
        });
    }

    function applyBottomNav() {
        var nav = document.getElementById('bottom-nav');
        if (!nav) return;
        var cfg;
        try {
            cfg = loadConfig();
        } catch (e) {
            cfg = { sections: DEFAULT_SECTIONS, navPages: DEFAULT_NAV.slice() };
        }
        var pages = (cfg && Array.isArray(cfg.navPages) && cfg.navPages.length >= 3)
            ? cfg.navPages
            : DEFAULT_NAV.slice();
        var currentPage = (typeof Router !== 'undefined' && Router.getCurrentPage) ? Router.getCurrentPage() : 'home';

        var html = pages.map(function (pageId) {
            var meta = NAV_CATALOG.find(function (c) { return c.page === pageId; });
            if (!meta) return '';
            var active = currentPage === meta.page ? ' active' : '';
            return '<button class="nav-item' + active + '" data-page="' + meta.page + '" onclick="navigateTo(\'' + meta.page + '\')">' +
                '<i class="fas ' + meta.icon + '"></i>' +
                '<span>' + esc(meta.label) + '</span>' +
                '</button>';
        }).join('');

        if (html.trim()) {
            nav.innerHTML = html;
        }
        if (typeof checkResponsive === 'function') {
            checkResponsive();
        }
    }

    function renderCustomizeHomePage() {
        var main = document.getElementById('main-content');
        if (!main) return;

        var cfg = loadConfig();

        main.innerHTML = `
            <div class="animate-fade-in v33-page">
                <h1 class="heading-underline">
                    <i class="fas fa-sliders-h" style="margin-left: 8px; color: var(--primary);"></i>
                    تخصيص الرئيسية وشريط التنقل
                </h1>

                <div class="v33-hero">
                    <h2><i class="fas fa-paint-roller"></i> اجعل تعافي يناسبك تماماً</h2>
                    <p>رتّب أقسام الصفحة الرئيسية أو أخفِ ما لا تحتاجه، واختر اختصاراتك المفضلة في شريط التنقل السفلي.</p>
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-layer-group"></i> ترتيب وإظهار أقسام الرئيسية</h3>
                    ${cfg.sections.map(function (sec, idx) {
                        return `
                            <div class="v33-toggle-row">
                                <div style="display:flex;align-items:center;gap:6px;">
                                    <button type="button" class="v33-icon-btn" data-sec-up="${idx}" ${idx === 0 ? 'disabled style="opacity:0.4;"' : ''} title="أعلى">
                                        <i class="fas fa-arrow-up"></i>
                                    </button>
                                    <button type="button" class="v33-icon-btn" data-sec-down="${idx}" ${idx === cfg.sections.length - 1 ? 'disabled style="opacity:0.4;"' : ''} title="أسفل">
                                        <i class="fas fa-arrow-down"></i>
                                    </button>
                                </div>
                                <div style="flex:1;font-size:13px;font-weight:600;color:var(--text-primary);padding:0 8px;">
                                    ${esc(sec.label)}
                                </div>
                                <button type="button" class="v33-toggle-btn ${sec.visible ? 'on' : ''}" data-sec-toggle="${idx}" aria-label="إظهار أو إخفاء القسم"></button>
                            </div>
                        `;
                    }).join('')}
                </div>

                <div class="v33-panel">
                    <h3 class="v33-panel-title"><i class="fas fa-mobile-alt"></i> اختصارات شريط التنقل السفلي (${cfg.navPages.length} / 6)</h3>
                    <p style="font-size:12px;color:var(--text-secondary);margin:-6px 0 12px;">اختر من 3 إلى 6 عناصر لتظهر في الشريط السفلي على الهاتف.</p>
                    <div class="v33-chips">
                        ${NAV_CATALOG.map(function (item) {
                            var selected = cfg.navPages.indexOf(item.page) !== -1;
                            return '<button type="button" class="v33-chip ' + (selected ? 'active' : '') + '" data-nav-pick="' + item.page + '">' +
                                '<i class="fas ' + item.icon + '"></i> ' + esc(item.label) +
                                '</button>';
                        }).join('')}
                    </div>
                </div>

                <div style="display:flex;gap:10px;flex-wrap:wrap;">
                    <button class="btn btn-primary" style="flex:1;min-width:140px;" id="cust-preview-home">
                        <i class="fas fa-home"></i> معاينة الرئيسية
                    </button>
                    <button class="btn btn-outline" style="flex:1;min-width:140px;" id="cust-reset-btn">
                        <i class="fas fa-undo"></i> استعادة الافتراضي
                    </button>
                </div>
            </div>
        `;

        main.querySelectorAll('[data-sec-toggle]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var idx = Number(btn.dataset.secToggle);
                cfg.sections[idx].visible = !cfg.sections[idx].visible;
                saveConfig(cfg);
                renderCustomizeHomePage();
            });
        });

        main.querySelectorAll('[data-sec-up]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var idx = Number(btn.dataset.secUp);
                if (idx <= 0) return;
                var tmp = cfg.sections[idx - 1];
                cfg.sections[idx - 1] = cfg.sections[idx];
                cfg.sections[idx] = tmp;
                saveConfig(cfg);
                renderCustomizeHomePage();
            });
        });

        main.querySelectorAll('[data-sec-down]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var idx = Number(btn.dataset.secDown);
                if (idx >= cfg.sections.length - 1) return;
                var tmp = cfg.sections[idx + 1];
                cfg.sections[idx + 1] = cfg.sections[idx];
                cfg.sections[idx] = tmp;
                saveConfig(cfg);
                renderCustomizeHomePage();
            });
        });

        main.querySelectorAll('[data-nav-pick]').forEach(function (chip) {
            chip.addEventListener('click', function () {
                var page = chip.dataset.navPick;
                var pos = cfg.navPages.indexOf(page);
                if (pos !== -1) {
                    if (cfg.navPages.length <= 3) {
                        if (typeof showToast === 'function') showToast('يجب إبقاء 3 اختصارات على الأقل');
                        return;
                    }
                    cfg.navPages.splice(pos, 1);
                } else {
                    if (cfg.navPages.length >= 6) {
                        if (typeof showToast === 'function') showToast('الحد الأقصى 6 اختصارات في الشريط السفلي');
                        return;
                    }
                    cfg.navPages.push(page);
                }
                saveConfig(cfg);
                applyBottomNav();
                renderCustomizeHomePage();
            });
        });

        main.querySelector('#cust-preview-home').addEventListener('click', function () {
            if (typeof navigateTo === 'function') navigateTo('home');
        });

        main.querySelector('#cust-reset-btn').addEventListener('click', async function () {
            var ok = typeof window.taeafiConfirm === 'function'
                ? await window.taeafiConfirm({ title: 'استعادة الافتراضي', message: 'هل تريد إعادة ترتيب الرئيسية وشريط التنقل إلى الوضع الافتراضي؟', type: 'warning', confirmText: 'استعادة', cancelText: 'إلغاء' })
                : true;
            if (!ok) return;
            StorageManager.remove(STORAGE_KEY);
            applyBottomNav();
            if (typeof showToast === 'function') showToast('تمت استعادة الإعدادات الافتراضية');
            renderCustomizeHomePage();
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        setTimeout(applyBottomNav, 250);
    });

    window.renderCustomizeHomePage = renderCustomizeHomePage;
    window.HomeCustomization = {
        applyHomeLayout: applyHomeLayout,
        applyBottomNav: applyBottomNav
    };
})();
