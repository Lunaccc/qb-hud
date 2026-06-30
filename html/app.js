/* ============================================
   QB HUD — app.js
   NUI mesaj yöneticisi (Lua kontratı korunur)
   ============================================ */

(() => {
    'use strict';

    // ---- Yardımcılar ----
    const fmtMoney = (v) => new Intl.NumberFormat('tr-TR').format(v || 0);

    function postNUI(endpoint, data = {}) {
        fetch(`https://qb-hud/${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        }).catch(() => {});
    }

    const show = (el) => { if (el) el.style.display = ''; };
    const hide = (el) => { if (el) el.style.display = 'none'; };
    const $ = (id) => document.getElementById(id);

    // ---- DOM ----
    const DOM = {
        settingsOverlay: $('settings-overlay'),

        moneyContainer: $('money-container'),
        moneyCash: $('money-cash'),
        moneyBank: $('money-bank'),
        moneyChange: $('money-change'),
        cashValue: $('cash-value'),
        bankValue: $('bank-value'),
        changeValue: $('change-value'),

        compassContainer: $('compass-container'),
        compassSvg: $('compass-svg'),
        compassPointer: $('compass-pointer'),
        compassDegrees: $('compass-degrees'),
        street1: $('street1'),
        street2: $('street2'),
        streetSep: $('street-separator'),

        statusContainer: $('status-container'),
        barVoice: $('bar-voice'),
        barHealth: $('bar-health'),
        barArmor: $('bar-armor'),
        barHunger: $('bar-hunger'),
        barThirst: $('bar-thirst'),
        barStress: $('bar-stress'),
        barOxygen: $('bar-oxygen'),
        barEngine: $('bar-engine'),
        barNitro: $('bar-nitro'),

        iconArmed: $('icon-armed'),
        iconParachute: $('icon-parachute'),
        iconHarness: $('icon-harness'),
        iconCruise: $('icon-cruise'),
        iconDev: $('icon-dev'),

        vehicleContainer: $('vehicle-container'),
        speedValue: $('speed-value'),
        fuelFill: $('fuel-fill'),
        fuelLabel: $('fuel-label'),
        gaugeFuelIcon: document.querySelector('#gauge-fuel .gauge-icon'),
        gaugeSeatbelt: $('gauge-seatbelt'),
        seatbeltLabel: $('seatbelt-label'),
        gaugeAltitude: $('gauge-altitude'),
        altitudeLabel: $('altitude-label'),

        minimapFrame: $('minimap-frame'),
        circleBorder: $('circle-border'),

        clockValue: $('clock-value'),
        serverName: $('server-name'),
    };

    // Bar yardımcıları (ikon = .bar-icon span, svg stroke currentColor'ı izler)
    const fillOf = (barId) => document.querySelector(`#${barId} .bar-fill`);
    const iconOf = (barId) => document.querySelector(`#${barId} .bar-icon`);
    const useOf  = (barId) => document.querySelector(`#${barId} .bar-icon use`);

    function setBarWidth(barId, value, max = 100) {
        const fill = fillOf(barId);
        if (fill) fill.style.width = Math.max(0, Math.min(100, (value / max) * 100)) + '%';
    }

    function setBarVisibility(barEl, shouldShow) {
        if (!barEl) return;
        if (shouldShow) {
            barEl.style.display = '';
            barEl.classList.remove('hidden');
        } else {
            barEl.classList.add('hidden');
            setTimeout(() => {
                if (barEl.classList.contains('hidden')) barEl.style.display = 'none';
            }, 360);
        }
    }

    const voiceLabel = (d) => (d <= 3 ? 'Yakın' : d <= 8 ? 'Normal' : 'Bağırma');

    // ---- Pusula şeridi (marka çizgileri) ----
    function buildCompass() {
        const svg = DOM.compassSvg;
        if (!svg) return;
        const dirs = { 0: 'K', 45: 'KD', 90: 'D', 135: 'GD', 180: 'G', 225: 'GB', 270: 'B', 315: 'KB' };
        let html = '';
        // -360..720 arası üç kopya: kenarlarda (kuzey civarı) boşluk kalmasın
        for (let i = -360; i <= 720; i += 1) {
            const deg = ((i % 360) + 360) % 360;
            const x = i; // 1 svg birimi = 1 derece; viewBox 180 birim = ~180° yay gösterir
            if (deg % 45 === 0 && dirs[deg] !== undefined) {
                const north = deg === 0;
                html += `<text x="${x}" y="10.5" fill="${north ? '#c8a96a' : '#e6e6e6'}" font-size="8" font-weight="600" font-family="Segoe UI, sans-serif" text-anchor="middle">${dirs[deg]}</text>`;
            } else if (deg % 15 === 0) {
                html += `<rect x="${x - 0.4}" y="3" width="0.8" height="6" fill="rgba(255,255,255,0.35)"/>`;
            } else if (deg % 5 === 0) {
                html += `<rect x="${x - 0.3}" y="5" width="0.6" height="3.5" fill="rgba(255,255,255,0.16)"/>`;
            }
        }
        svg.innerHTML = html;
    }
    buildCompass();

    // ---- Saat ----
    function updateClock() {
        const n = new Date();
        DOM.clockValue.textContent =
            String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
    }
    setInterval(updateClock, 10000);
    updateClock();

    // ---- Ayarlar menüsü bağlantıları ----
    const settingsMap = {
        'chk-openMenuSounds': 'openMenuSounds',
        'chk-resetHudSounds': 'resetHudSounds',
        'chk-checklistSounds': 'checklistSounds',
        'chk-mapNotif': 'showMapNotif',
        'chk-fuelAlert': 'showFuelAlert',
        'chk-cinematicNotif': 'showCinematicNotif',
        'chk-dynamicHealth': 'dynamicHealth',
        'chk-dynamicArmor': 'dynamicArmor',
        'chk-dynamicHunger': 'dynamicHunger',
        'chk-dynamicThirst': 'dynamicThirst',
        'chk-dynamicStress': 'dynamicStress',
        'chk-dynamicOxygen': 'dynamicOxygen',
        'chk-dynamicEngine': 'dynamicEngine',
        'chk-dynamicNitro': 'dynamicNitro',
        'chk-changeFPS': 'changeFPS',
        'chk-hideMap': 'HideMap',
        'chk-mapBorders': 'ToggleMapBorders',
        'chk-showCompass': 'showCompassBase',
        'chk-showStreets': 'showStreetsNames',
        'chk-showPointer': 'showPointerIndex',
        'chk-showDegrees': 'showDegreesNum',
        'chk-compassFPS': 'changeCompassFPS',
        'chk-outMap': 'showOutMap',
        'chk-outCompass': 'showOutCompass',
        'chk-followCompass': 'showFollowCompass',
    };

    Object.entries(settingsMap).forEach(([id, cb]) => {
        const el = $(id);
        if (el) el.addEventListener('change', () => postNUI(cb));
    });

    $('btn-restart')?.addEventListener('click', () => postNUI('restartHud'));
    $('btn-reset')?.addEventListener('click', () => postNUI('resetStorage'));
    $('btn-toggleMapShape')?.addEventListener('click', () => postNUI('ToggleMapShape'));
    $('btn-cinematicMode')?.addEventListener('click', () => postNUI('cinematicMode'));
    $('btn-close-menu')?.addEventListener('click', () => { hide(DOM.settingsOverlay); postNUI('closeMenu'); });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && DOM.settingsOverlay.style.display !== 'none') {
            hide(DOM.settingsOverlay);
            postNUI('closeMenu');
        }
    });

    // Settings event ismi -> checkbox id
    const eventToCheckbox = {
        isOpenMenuSoundsChecked: 'chk-openMenuSounds',
        isResetSoundsChecked: 'chk-resetHudSounds',
        isListSoundsChecked: 'chk-checklistSounds',
        isMapNotifChecked: 'chk-mapNotif',
        isLowFuelChecked: 'chk-fuelAlert',
        isCinematicNotifChecked: 'chk-cinematicNotif',
        isDynamicHealthChecked: 'chk-dynamicHealth',
        isDynamicArmorChecked: 'chk-dynamicArmor',
        isDynamicHungerChecked: 'chk-dynamicHunger',
        isDynamicThirstChecked: 'chk-dynamicThirst',
        isDynamicStressChecked: 'chk-dynamicStress',
        isDynamicOxygenChecked: 'chk-dynamicOxygen',
        isDynamicEngineChecked: 'chk-dynamicEngine',
        isDynamicNitroChecked: 'chk-dynamicNitro',
        isChangeFPSChecked: 'chk-changeFPS',
        isHideMapChecked: 'chk-hideMap',
        isToggleMapBordersChecked: 'chk-mapBorders',
        isCompassShowChecked: 'chk-showCompass',
        isShowStreetsChecked: 'chk-showStreets',
        isPointerShowChecked: 'chk-showPointer',
        isDegreesShowChecked: 'chk-showDegrees',
        isChangeCompassFPSChecked: 'chk-compassFPS',
        isOutMapChecked: 'chk-outMap',
        isOutCompassChecked: 'chk-outCompass',
        isCompassFollowChecked: 'chk-followCompass',
    };

    let moneyShowTimer = null;
    let moneyChangeTimer = null;

    // ---- NUI mesaj dinleyici ----
    window.addEventListener('message', (event) => {
        const data = event.data;

        // Ayar yükleme (KVP -> checkbox eşitleme)
        if (data.test) {
            const id = eventToCheckbox[data.event];
            if (id) {
                const cb = $(id);
                if (cb && typeof data.toggle === 'boolean') cb.checked = data.toggle;
            }
            return;
        }

        const action = data.action;
        if (!action) return;

        switch (action) {

            case 'open':
                show(DOM.settingsOverlay);
                break;

            case 'setServerName': {
                if (!data.name) break;
                let name = data.name.replace(/\[.*?\]\s*/g, '').trim();
                if (name.length > 26) name = name.substring(0, 26) + '…';
                DOM.serverName.textContent = name || 'Sunucu';
                break;
            }

            // ========== OYUNCU HUD ==========
            case 'hudtick': {
                if (!data.show) { hide(DOM.statusContainer); return; }
                show(DOM.statusContainer);

                // Ses
                const vDist = data.voice || 0;
                const lbl = voiceLabel(vDist);
                setBarWidth('bar-voice', vDist <= 3 ? 33 : vDist <= 8 ? 66 : 100);
                DOM.barVoice.querySelector('.bar-label').textContent = lbl;
                const vFill = fillOf('bar-voice');
                if (data.radioActive) {
                    vFill.style.background = 'var(--voice-radio)';
                    iconOf('bar-voice').style.color = 'var(--voice-radio)';
                    useOf('bar-voice').setAttribute('href', '#ic-radio');
                } else if (data.talking) {
                    vFill.style.background = 'var(--voice-talking)';
                    iconOf('bar-voice').style.color = 'var(--voice-talking)';
                    useOf('bar-voice').setAttribute('href', '#ic-voice');
                } else {
                    vFill.style.background = '';
                    iconOf('bar-voice').style.color = 'var(--voice)';
                    useOf('bar-voice').setAttribute('href', '#ic-voice');
                }

                // Can
                const health = data.playerDead ? 0 : Math.max(0, data.health);
                setBarWidth('bar-health', health);
                const hLow = data.playerDead || health <= 20;
                fillOf('bar-health').classList.toggle('low', hLow);
                iconOf('bar-health').style.color = hLow ? 'var(--health-low)' : 'var(--health)';
                DOM.barHealth.classList.toggle('pulse-warn', hLow);
                setBarVisibility(DOM.barHealth, data.dynamicHealth ? health < 100 : true);

                // Zırh
                const armor = data.armor || 0;
                setBarWidth('bar-armor', armor);
                iconOf('bar-armor').style.color = 'var(--armor)';
                setBarVisibility(DOM.barArmor, data.dynamicArmor ? armor > 0 : true);

                // Açlık
                const hunger = data.hunger || 0;
                setBarWidth('bar-hunger', hunger);
                const hgLow = hunger <= 30;
                fillOf('bar-hunger').classList.toggle('low', hgLow);
                iconOf('bar-hunger').style.color = hgLow ? 'var(--hunger-low)' : 'var(--hunger)';
                DOM.barHunger.classList.toggle('pulse-warn', hgLow);
                setBarVisibility(DOM.barHunger, data.dynamicHunger ? hunger < 100 : true);

                // Susuzluk
                const thirst = data.thirst || 0;
                setBarWidth('bar-thirst', thirst);
                const thLow = thirst <= 30;
                fillOf('bar-thirst').classList.toggle('low', thLow);
                iconOf('bar-thirst').style.color = thLow ? 'var(--thirst-low)' : 'var(--thirst)';
                DOM.barThirst.classList.toggle('pulse-warn', thLow);
                setBarVisibility(DOM.barThirst, data.dynamicThirst ? thirst < 100 : true);

                // Stres
                const stress = data.stress || 0;
                setBarWidth('bar-stress', stress);
                iconOf('bar-stress').style.color = 'var(--stress)';
                DOM.barStress.classList.toggle('pulse-warn', stress >= 80);
                setBarVisibility(DOM.barStress, data.dynamicStress ? stress > 0 : true);

                // Oksijen
                const oxygen = (data.oxygen === undefined) ? 100 : data.oxygen;
                setBarWidth('bar-oxygen', oxygen);
                iconOf('bar-oxygen').style.color = 'var(--oxygen)';
                DOM.barOxygen.classList.toggle('pulse-warn', oxygen <= 30);
                setBarVisibility(DOM.barOxygen, data.dynamicOxygen ? oxygen < 100 : true);

                // Motor
                const engine = (data.engine === undefined) ? -1 : data.engine;
                if (engine >= 0) {
                    setBarWidth('bar-engine', Math.min(engine, 100));
                    const ef = fillOf('bar-engine');
                    ef.classList.remove('mid', 'bad');
                    if (engine <= 45) { ef.classList.add('bad'); iconOf('bar-engine').style.color = 'var(--engine-bad)'; }
                    else if (engine <= 75) { ef.classList.add('mid'); iconOf('bar-engine').style.color = 'var(--engine-mid)'; }
                    else { iconOf('bar-engine').style.color = 'var(--engine-good)'; }
                    setBarVisibility(DOM.barEngine, data.dynamicEngine ? engine < 95 : true);
                } else {
                    hide(DOM.barEngine);
                }

                // Nitro
                const nos = (data.nos === undefined) ? -1 : data.nos;
                if (nos >= 0) {
                    setBarWidth('bar-nitro', nos);
                    iconOf('bar-nitro').style.color = 'var(--nitro)';
                    setBarVisibility(DOM.barNitro, data.dynamicNitro ? nos > 0 : true);
                } else {
                    hide(DOM.barNitro);
                }

                // İkon statüler
                data.armed ? show(DOM.iconArmed) : hide(DOM.iconArmed);
                (data.parachute !== undefined && data.parachute >= 0) ? show(DOM.iconParachute) : hide(DOM.iconParachute);
                data.harness ? show(DOM.iconHarness) : hide(DOM.iconHarness);
                data.cruise ? show(DOM.iconCruise) : hide(DOM.iconCruise);
                data.dev ? show(DOM.iconDev) : hide(DOM.iconDev);
                break;
            }

            // ========== ARAÇ ==========
            case 'car': {
                if (!data.show) { hide(DOM.vehicleContainer); hide(DOM.minimapFrame); return; }
                if (data.isPaused) { hide(DOM.vehicleContainer); return; }
                show(DOM.vehicleContainer);
                show(DOM.minimapFrame);

                DOM.speedValue.textContent = data.speed || 0;

                const fuel = data.fuel || 0;
                DOM.fuelFill.style.width = fuel + '%';
                DOM.fuelLabel.textContent = fuel + '%';
                if (fuel <= 20) {
                    DOM.fuelFill.style.background = 'var(--engine-bad)';
                    DOM.gaugeFuelIcon.style.color = 'var(--engine-bad)';
                } else if (fuel <= 30) {
                    DOM.fuelFill.style.background = 'var(--engine-mid)';
                    DOM.gaugeFuelIcon.style.color = 'var(--engine-mid)';
                } else {
                    DOM.fuelFill.style.background = '';
                    DOM.gaugeFuelIcon.style.color = '';
                }

                if (data.showSeatbelt !== false) {
                    show(DOM.gaugeSeatbelt);
                    if (data.seatbelt) {
                        DOM.gaugeSeatbelt.classList.add('seatbelt-on');
                        DOM.seatbeltLabel.textContent = 'Kemer Takılı';
                        DOM.seatbeltLabel.style.color = 'var(--money-green)';
                    } else {
                        DOM.gaugeSeatbelt.classList.remove('seatbelt-on');
                        DOM.seatbeltLabel.textContent = 'Kemer Yok';
                        DOM.seatbeltLabel.style.color = 'var(--danger)';
                    }
                } else {
                    hide(DOM.gaugeSeatbelt);
                }

                if (data.showAltitude) {
                    show(DOM.gaugeAltitude);
                    DOM.altitudeLabel.textContent = (data.altitude || 0) + ' m';
                } else {
                    hide(DOM.gaugeAltitude);
                }

                data.showCircleB ? show(DOM.circleBorder) : hide(DOM.circleBorder);
                break;
            }

            // ========== PUSULA ==========
            case 'baseplate': {
                if (!data.show) { hide(DOM.compassContainer); return; }
                if (!data.showCompass) { hide(DOM.compassContainer); return; }
                show(DOM.compassContainer);

                if (data.showStreets) {
                    if (data.street1) DOM.street1.textContent = data.street1;
                    if (data.street2) {
                        DOM.street2.textContent = data.street2;
                        show(DOM.streetSep);
                    } else {
                        DOM.street2.textContent = '';
                        hide(DOM.streetSep);
                    }
                } else {
                    DOM.street1.textContent = '';
                    DOM.street2.textContent = '';
                    hide(DOM.streetSep);
                }

                DOM.compassPointer.style.display = data.showPointer ? '' : 'none';
                DOM.compassDegrees.style.display = data.showDegrees ? '' : 'none';
                break;
            }

            case 'update': {
                const heading = parseInt(data.value) || 0;
                DOM.compassDegrees.textContent = heading + '°';
                // 180 birimlik pencere, heading ortada (1 birim = 1°)
                DOM.compassSvg.setAttribute('viewBox', `${heading - 90} 0 180 14`);
                break;
            }

            // ========== PARA ==========
            case 'updatemoney': {
                show(DOM.moneyContainer);
                DOM.cashValue.textContent = '$' + fmtMoney(data.cash);
                DOM.bankValue.textContent = '$' + fmtMoney(data.bank);
                show(DOM.moneyCash);
                show(DOM.moneyBank);

                if (data.minus) {
                    DOM.changeValue.textContent = '-$' + fmtMoney(data.amount);
                    DOM.moneyChange.className = 'money-change minus';
                } else {
                    DOM.changeValue.textContent = '+$' + fmtMoney(data.amount);
                    DOM.moneyChange.className = 'money-change plus';
                }
                show(DOM.moneyChange);

                clearTimeout(moneyChangeTimer);
                moneyChangeTimer = setTimeout(() => hide(DOM.moneyChange), 2000);

                clearTimeout(moneyShowTimer);
                moneyShowTimer = setTimeout(() => {
                    hide(DOM.moneyCash); hide(DOM.moneyBank); hide(DOM.moneyContainer);
                }, 3500);
                break;
            }

            case 'show': {
                show(DOM.moneyContainer);
                if (data.type === 'cash') {
                    DOM.cashValue.textContent = '$' + fmtMoney(data.cash);
                    show(DOM.moneyCash);
                } else {
                    DOM.bankValue.textContent = '$' + fmtMoney(data.bank);
                    show(DOM.moneyBank);
                }
                clearTimeout(moneyShowTimer);
                moneyShowTimer = setTimeout(() => {
                    hide(DOM.moneyCash); hide(DOM.moneyBank); hide(DOM.moneyContainer);
                }, 3500);
                break;
            }

            case 'showconstant': {
                show(DOM.moneyContainer);
                DOM.cashValue.textContent = '$' + fmtMoney(data.cash);
                DOM.bankValue.textContent = '$' + fmtMoney(data.bank);
                show(DOM.moneyCash);
                show(DOM.moneyBank);
                break;
            }
        }
    });

})();
