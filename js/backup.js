/**
 * Developer: Mohammed Al-Baqer
 * Website: https://wsl-iq.github.io/teaafi/
 * Copyright (c) 2026 Mohammed Al-Baqer
 * Folder : js
 * File   : backup.js
 * Type   : JavaScript
 *
 * v3.3.0 — WebView/APK compatibility:
 *   - Copy-to-clipboard backup (works everywhere)
 *   - Paste-from-clipboard restore
 *   - Auto-detect WebView and hide file-export if unsupported
 */

var BackupManager = {

    /*
     * ENVIRONMENT DETECTION
     **/

    isWebView: function () {
        var ua = (navigator.userAgent || '').toLowerCase();
        return (
            ua.indexOf('wv') !== -1 ||
            ua.indexOf('webview') !== -1 ||
            (window.Android && typeof window.Android !== 'undefined') ||
            (typeof window.webkit !== 'undefined' && ua.indexOf('mobile') !== -1)
        );
    },

    /*
     * EXPORT
     **/
    
    // Get app version from version.txt
    // This is used to include the version in the backup file.
    // It is also used to check if the backup file is compatible with the current app version.
    // If version.txt is not found or cannot be read, an error is thrown.

    getVersion: function () {
        var request = new XMLHttpRequest();
        request.open('GET', './version.txt', false);
        request.send();

        if ((request.status >= 200 && request.status < 300) || request.status === 0) {
            var version = request.responseText.trim();
            if (version) return version;
        }

        throw new Error('Unable to read version.txt');
    },

    buildBackupObject: function () {
        return {
            version: this.getVersion(),
            exportDate: new Date().toISOString(),
            user: StorageManager.getUser(),
            recovery: StorageManager.getRecoveryData(),
            settings: StorageManager.getSettings(),
            tasbih: StorageManager.get('tasbih_data'),
            rating: StorageManager.get('app_rating_value'),
            ratingMessage: StorageManager.get('app_rating_message'),
            achievements: StorageManager.get('achievements'),
            habitsHistory: StorageManager.get('habits_history'),
            tasbihHistory: StorageManager.get('tasbih_history')

        };
    },

    exportData: function () {
        try {
            var data = this.buildBackupObject();
            var json = JSON.stringify(data, null, 2);

            // WebView: skip file download and copy to clipboard instead
            if (this.isWebView()) {
                this.copyToClipboard(json);
                return true;
            }

            var blob = new Blob([json], { type: 'application/json' });
            var url = URL.createObjectURL(blob);
            var a = document.createElement('a');
            a.href = url;
            a.download = 'taeafi-backup-' + new Date().toISOString().split('T')[0] + '.json';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            if (typeof showToast === 'function') showToast('تم تصدير البيانات بنجاح');
            return true;
        } catch (e) {
            console.error('[Backup] Export failed:', e);
            if (typeof showToast === 'function') showToast('فشل تصدير البيانات');
            return false;
        }
    },

    /*
     * COPY TO CLIPBOARD (WebView-safe)
     **/

    copyToClipboard: function (text) {
        if (!text) {
            if (typeof showToast === 'function') showToast('لا يوجد نص للنسخ');
            return false;
        }

        var self = this;

        // Try modern API first
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(function () {
                if (typeof showToast === 'function') {
                    showToast('تم نسخ النسخة الاحتياطية — احفظها في مكان آمن');
                }
            }).catch(function (err) {
                console.warn('[Backup] clipboard.writeText failed:', err);
                self._fallbackCopy(text);
            });
            return true;
        }

        return this._fallbackCopy(text);
    },

    _fallbackCopy: function (text) {
        var ta;
        try {
            ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.top = '0';
            ta.style.left = '0';
            ta.style.width = '1px';
            ta.style.height = '1px';
            ta.style.opacity = '0';
            ta.style.zIndex = '-1';
            document.body.appendChild(ta);
            ta.focus();
            ta.select();
            ta.setSelectionRange(0, text.length);

            var ok = document.execCommand('copy');
            if (ok) {
                if (typeof showToast === 'function') {
                    showToast('تم نسخ النسخة الاحتياطية — احفظها في مكان آمن');
                }
                return true;
            }
            if (typeof showToast === 'function') {
                showToast('تعذر النسخ — حدد النص يدوياً من الحافظة');
            }
            return false;
        } catch (e) {
            console.error('[Backup] _fallbackCopy failed:', e);
            if (typeof showToast === 'function') {
                showToast('تعذر النسخ');
            }
            return false;
        } finally {
            if (ta && ta.parentNode) ta.parentNode.removeChild(ta);
        }
    },

    /*
     * IMPORT
     **/

    importData: function (jsonString) {
        try {
            var data = JSON.parse(jsonString);

            if (!data.version) {
                throw new Error('ملف غير صالح');
            }

            if (data.user) StorageManager.saveUser(data.user);
            if (data.recovery) StorageManager.saveRecoveryData(data.recovery);
            if (data.settings) StorageManager.saveSettings(data.settings);
            if (data.tasbih) StorageManager.set('tasbih_data', data.tasbih);
            if (data.rating) StorageManager.set('app_rating_value', data.rating);
            if (data.ratingMessage) StorageManager.set('app_rating_message', data.ratingMessage);
            if (data.achievements) StorageManager.set('achievements', data.achievements);
            if (data.habitsHistory) StorageManager.set('habits_history', data.habitsHistory);

            if (typeof showToast === 'function') {
                showToast('تم استيراد البيانات بنجاح');
            }

            setTimeout(function () { location.reload(); }, 1500);
            return true;
        } catch (e) {
            console.error('[Backup] Import failed:', e);
            if (typeof showToast === 'function') {
                showToast('فشل استيراد البيانات — تأكد من الملف');
            }
            return false;
        }
    },

    /*
     * EXPORT DIALOG
     **/

    showExportDialog: function () {
        var isWV = this.isWebView();

        taeafiConfirm({
            type: 'info',
            icon: 'fa-cloud-arrow-up',
            title: 'تصدير البيانات',
            message: isWV
                ? 'سيتم نسخ جميع بياناتك إلى الحافظة.\n\nافتح تطبيق ملاحظات أو واتساب والصقها لحفظها.'
                : 'هل تريد تصدير جميع بياناتك؟\n\nسيتم حفظ: الإعدادات، تقدم التعافي، التسبيح، الإنجازات.',
            confirmText: isWV ? 'نسخ الآن' : 'تصدير',
            cancelText: 'إلغاء'
        }).then(function (ok) {
            if (!ok) return;
            if (isWV) {
                var json = JSON.stringify(BackupManager.buildBackupObject(), null, 2);
                BackupManager.copyToClipboard(json);
            } else {
                BackupManager.exportData();
            }
        });
    },

    /*
     * IMPORT DIALOG (file + paste)
     **/

    showImportDialog: function () {
        var modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.style.zIndex = '99999';
        modal.innerHTML =
            '<div class="modal-container" style="max-width: 480px; text-align: right;">' +
                '<div style="text-align: center; margin-bottom: 16px;">' +
                    '<div style="width: 64px; height: 64px; margin: 0 auto 10px; border-radius: 50%; background: var(--primary-light); display: flex; align-items: center; justify-content: center; color: var(--primary); font-size: 26px;">' +
                        '<i class="fas fa-cloud-arrow-down"></i>' +
                    '</div>' +
                    '<h3 style="margin: 0 0 4px;">استيراد نسخة احتياطية</h3>' +
                    '<p style="font-size: 12px; color: var(--text-secondary);">اختر ملفاً أو الصق النص</p>' +
                '</div>' +

                '<button class="btn btn-outline w-full" id="bk-file-btn" style="margin-bottom: 12px; width:100%;">' +
                    '<i class="fas fa-file-import"></i> اختيار ملف (.json)' +
                '</button>' +

                '<div style="text-align: center; font-size: 11px; color: var(--text-tertiary); margin: 8px 0;">— أو —</div>' +

                '<label style="font-size: 13px; font-weight: 600; display: block; margin-bottom: 6px;">الصق النص هنا:</label>' +
                '<textarea id="bk-paste-area" placeholder=\'{"version":"3.3.0",...}\' ' +
                          'style="width:100%; min-height:100px; padding:10px; border-radius:10px; border:2px solid var(--border); background:var(--input-bg); color:var(--text-primary); font-family: monospace; font-size: 11px; resize: vertical; direction: ltr; text-align: left;"></textarea>' +

                '<div style="display: flex; gap: 10px; margin-top: 16px;">' +
                    '<button class="btn btn-outline" id="bk-cancel" style="flex: 1;">إلغاء</button>' +
                    '<button class="btn btn-primary" id="bk-paste-confirm" style="flex: 1;">' +
                        '<i class="fas fa-paste"></i> استيراد' +
                    '</button>' +
                '</div>' +

                '<input type="file" id="bk-file" accept=".json" style="display: none;">' +
            '</div>';

        document.body.appendChild(modal);
        modal.querySelector('#bk-cancel').addEventListener('click', function () { modal.remove(); });
        modal.querySelector('#bk-file-btn').addEventListener('click', function () {
            modal.querySelector('#bk-file').click();
        });

        modal.querySelector('#bk-file').addEventListener('change', function (e) {
            var file = e.target.files[0];
            if (!file) return;
            var reader = new FileReader();
            reader.onload = function (event) {
                modal.remove();
                taeafiConfirm({
                    type: 'danger',
                    icon: 'fa-cloud-arrow-down',
                    title: 'استيراد نسخة احتياطية',
                    message: 'سيتم استبدال جميع بياناتك الحالية. هل أنت متأكد؟',
                    confirmText: 'استبدال',
                    cancelText: 'إلغاء'
                }).then(function (ok) {
                    if (ok) BackupManager.importData(event.target.result);
                });
            };
            reader.readAsText(file);
        });

        modal.querySelector('#bk-paste-confirm').addEventListener('click', function () {
            var txt = modal.querySelector('#bk-paste-area').value.trim();
            if (!txt) {
                if (typeof showToast === 'function') showToast('الصق نص النسخة الاحتياطية أولاً');
                return;
            }
            modal.remove();
            taeafiConfirm({
                type: 'danger',
                icon: 'fa-cloud-arrow-down',
                title: 'استيراد نسخة احتياطية',
                message: 'سيتم استبدال جميع بياناتك الحالية. هل أنت متأكد؟',
                confirmText: 'استبدال',
                cancelText: 'إلغاء'
            }).then(function (ok) {
                if (ok) BackupManager.importData(txt);
            });
        });

        modal.addEventListener('click', function (e) {
            if (e.target === modal) modal.remove();
        });
    },

    /*
     * COPY BACKUP TO CLIPBOARD (v3.3.0 — WebView-safe)
     **/

    copyBackupToClipboard: function () {
        try {
            var data = this.buildBackupObject();
            var json = JSON.stringify(data, null, 2);
            var self = this;

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(json).then(function () {
                    if (typeof showToast === 'function') showToast('تم نسخ النسخة الاحتياطية');
                }).catch(function () {
                    if (!self._fallbackCopy(json)) self._showManualCopyDialog(json);
                });
            } else {
                if (!this._fallbackCopy(json)) this._showManualCopyDialog(json);
            }
        } catch (e) {
            console.error('[Backup] copyBackupToClipboard failed:', e);
            if (typeof showToast === 'function') {
                showToast('فشل بناء النسخة الاحتياطية');
            }
        }
    },

    _showManualCopyDialog: function (json) {
        var modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.style.zIndex = '99999';
        modal.innerHTML =
            '<div class="modal-container" style="max-width: 500px; text-align: right;">' +
                '<h3 style="margin-bottom: 10px; text-align: center;">نسخ النسخة الاحتياطية</h3>' +
                '<p style="font-size: 13px; color: var(--text-secondary); margin-bottom: 10px;">' +
                    'تعذر النسخ التلقائي. حدد النص بالكامل وانسخه يدوياً:' +
                '</p>' +
                '<textarea readonly style="width:100%; min-height:180px; padding:10px; border-radius:10px; border:2px solid var(--border); background:var(--input-bg); color:var(--text-primary); font-family:monospace; font-size:11px; direction:ltr; text-align:left;"></textarea>' +
                '<div style="display:flex; gap:10px; margin-top:12px;">' +
                    '<button type="button" class="btn btn-primary" data-close style="flex:1;">تم</button>' +
                '</div>' +
            '</div>';
        document.body.appendChild(modal);

        var textarea = modal.querySelector('textarea');
        textarea.value = json;
        modal.querySelector('[data-close]').addEventListener('click', function () {
            modal.remove();
        });

        setTimeout(function () {
            textarea.focus();
            textarea.select();
            try { document.execCommand('copy'); } catch (e) {}
        }, 100);
    }
};