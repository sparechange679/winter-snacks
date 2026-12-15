/* ————————————————————————— Winter Snacks ————————————————————————— */
(function () {
    'use strict';

    const $ = (s, c) => (c || document).querySelector(s);
    const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rand = (min, max) => Math.random() * (max - min) + min;
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const SVGNS = 'http://www.w3.org/2000/svg';
    const svgEl = (name, attrs) => {
        const el = document.createElementNS(SVGNS, name);
        Object.entries(attrs || {}).forEach(([k, v]) => el.setAttribute(k, v));
        return el;
    };

    /* ————— snowfall ————— */
    const snowfall = $('#snowfall');
    if (snowfall && !reducedMotion) {
        const frag = document.createDocumentFragment();
        for (let i = 0; i < 42; i++) {
            const f = document.createElement('span');
            f.className = 'flake';
            f.textContent = Math.random() > 0.35 ? '❄' : '•';
            f.style.left = rand(0, 100) + 'vw';
            f.style.fontSize = rand(9, 22) + 'px';
            f.style.opacity = rand(0.35, 0.9);
            f.style.animationDuration = rand(9, 22) + 's';
            f.style.animationDelay = (-rand(0, 22)) + 's';
            frag.appendChild(f);
        }
        snowfall.appendChild(frag);
    }

    /* ————— burst helper (steam puffs, snow-globe shakes) ————— */
    function spawnBurst(container, chars, count) {
        if (!container || reducedMotion) return;
        const rect = container.getBoundingClientRect();
        for (let i = 0; i < count; i++) {
            const s = document.createElement('span');
            s.className = 'burst-puff';
            s.textContent = pick(chars);
            s.style.left = rand(15, 85) + '%';
            s.style.top = rand(18, 55) + '%';
            s.style.fontSize = rand(15, 30) + 'px';
            s.style.setProperty('--dx', rand(-90, 90) + 'px');
            s.style.setProperty('--dy', rand(-130, -50) + 'px');
            s.style.setProperty('--rot', rand(-70, 70) + 'deg');
            s.style.color = pick(['#b3272d', '#d97b2f', '#214f3b', '#ffffff']);
            container.appendChild(s);
            setTimeout(() => s.remove(), 950);
            void rect;
        }
    }

    /* ════════════════ HOT DRINK BAR ════════════════ */
    const mugSvg = $('#drinkMug');
    const mugStage = $('#mugStage');
    const drinkLiquid = $('#drinkLiquid');
    const steamGroup = $('#steamGroup');
    const drinkDesc = $('#drinkDesc');
    const yourMugText = $('#yourMugText');
    const captionDrink = $('#mugCaptionDrink');
    const captionNote = $('#mugCaptionNote');
    const sweetRange = $('#sweetRange');
    const spiceRange = $('#spiceRange');
    const sweetOut = $('#sweetOut');
    const spiceOut = $('#spiceOut');
    const servedCount = $('#servedCount');

    const DRINKS = {
        chocolate: {
            name: 'Hot Chocolate', liquid: '#5b2d16',
            desc: 'Dark, glossy and properly chocolatey — the wintertime classic.',
            toppings: ['marshmallow', 'whip', 'cinnamon']
        },
        coffee: {
            name: 'Spiced Coffee', liquid: '#33200f',
            desc: 'A strong, warming coffee with baking-spice depth. Like a fireplace in a cup.',
            toppings: ['whip', 'cinnamon', 'anise']
        },
        tea: {
            name: 'Holiday Tea', liquid: '#c07f24',
            desc: 'Amber tea layered with orange peel and whole spices. Gentle, fragrant, cosy.',
            toppings: ['orange', 'anise']
        },
        wine: {
            name: 'Mulled Wine', liquid: '#701a2a',
            desc: 'Deep red wine simmered with citrus and spice — served glowing-hot to grown-ups.',
            toppings: ['orange', 'anise', 'cinnamon']
        }
    };

    const TOPPING_NAMES = {
        marshmallow: 'marshmallows', whip: 'a whipped swirl', cane: 'a candy-cane stirrer',
        cinnamon: 'cinnamon dust', orange: 'an orange twist', anise: 'star anise'
    };

    const sweetLabel = (v) => (v < 34 ? 'Barely sweet' : v < 67 ? 'Classic cozy' : 'Snowball sweet');
    const spiceLabel = (v) => (v < 34 ? 'No heat at all' : v < 67 ? 'Gently spiced' : 'Fireplace-hot');

    function activeDrink() {
        const checked = $('input[name="drink"]:checked');
        return checked ? checked.value : 'chocolate';
    }

    function activeToppings() {
        return $$('[data-topping]:checked').map((i) => i.dataset.topping);
    }

    function renderDrink(applyPreset) {
        const key = activeDrink();
        const drink = DRINKS[key];
        if (applyPreset) {
            $$('[data-topping]').forEach((input) => {
                input.checked = drink.toppings.includes(input.dataset.topping);
            });
        }
        const toppings = activeToppings();
        mugSvg.className.baseVal = 'mug-svg' + toppings.map((t) => ' has-' + t).join('');
        drinkLiquid.setAttribute('fill', drink.liquid);
        drinkDesc.textContent = drink.desc;
        captionDrink.textContent = drink.name;

        const sweet = +sweetRange.value;
        const spice = +spiceRange.value;
        sweetOut.textContent = sweetLabel(sweet);
        spiceOut.textContent = spiceLabel(spice);
        steamGroup.style.opacity = (0.35 + spice / 140).toFixed(2);
        $$('.steam-path', mugSvg).forEach((p) => {
            p.style.animationDuration = (4.2 - spice / 28).toFixed(2) + 's';
        });

        const list = toppings.length
            ? toppings.map((t) => TOPPING_NAMES[t]).join(', ').replace(/, ([^,]*)$/, ' and $1')
            : 'no extras — pure and simple';
        captionNote.textContent = toppings.length ? 'with ' + list : 'straight up, no fuss';
        yourMugText.textContent =
            drink.name + ' with ' + list + ' — ' +
            sweetLabel(sweet).toLowerCase() + ', ' + spiceLabel(spice).toLowerCase() + '.';
    }

    $$('input[name="drink"]').forEach((r) => r.addEventListener('change', () => renderDrink(true)));
    $$('[data-topping]').forEach((c) => c.addEventListener('change', () => renderDrink(false)));
    [sweetRange, spiceRange].forEach((r) => r.addEventListener('input', () => renderDrink(false)));

    let mugsServed = 0;
    $('#serveBtn').addEventListener('click', () => {
        mugsServed++;
        servedCount.textContent = mugsServed;
        mugStage.classList.remove('served');
        void mugStage.offsetWidth; /* restart animation */
        mugStage.classList.add('served');
        spawnBurst(mugStage, ['♨', '✦', '❄', '♥', '☕'], 12);
        if (mugStage) mugStage.addEventListener('animationend', () => mugStage.classList.remove('served'), {once: true});
    });

    renderDrink(false);

    /* ════════════════ GINGERBREAD HOUSE ════════════════ */
    const houseStage = $('#houseStage');
    const lightString = $('#lightString');
    const gumdropGroup = $('#gumdropGroup');
    const houseNote = $('#houseNote');
    const LIGHT_COLORS = ['#ff5d5d', '#ffd66e', '#7fe0a8', '#6ec6ff', '#ff8fab', '#ffa94d'];

    function lerpPoint(a, b, t) {
        return {x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t};
    }

    function drawLights() {
        lightString.innerHTML = '';
        const apex = {x: 280, y: 98};
        const left = {x: 136, y: 198};
        const right = {x: 424, y: 198};
        const sag = (p1, p2, n) => {
            const pts = [];
            for (let i = 0; i <= n; i++) {
                const p = lerpPoint(p1, p2, i / n);
                pts.push({x: p.x, y: p.y + Math.sin((i / n) * Math.PI) * 7});
            }
            return pts;
        };
        [sag(left, apex, 9), sag(apex, right, 9)].forEach((pts) => {
            const d = pts.map((p, i) => (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ');
            lightString.appendChild(svgEl('path', {d, class: 'light-string-line'}));
            pts.forEach((p, i) => {
                if (i === 0 || i === pts.length - 1) return;
                const bulb = svgEl('circle', {
                    cx: p.x, cy: p.y + 5, r: 6, fill: pick(LIGHT_COLORS), class: 'light-bulb'
                });
                bulb.style.animationDelay = (-rand(0, 1.1)) + 's';
                lightString.appendChild(bulb);
            });
        });
    }

    function drawGumdrops() {
        gumdropGroup.innerHTML = '';
        const spots = [];
        /* along the eaves */
        for (let i = 0; i < 6; i++) {
            const t = rand(0.08, 0.92);
            const leftSide = i < 3;
            const p = leftSide
                ? lerpPoint({x: 140, y: 196}, {x: 280, y: 100}, t)
                : lerpPoint({x: 280, y: 100}, {x: 420, y: 196}, t);
            spots.push({x: p.x, y: p.y + 14});
        }
        /* along the snowy ground */
        for (let i = 0; i < 8; i++) spots.push({x: rand(70, 490), y: rand(338, 360)});

        spots.forEach(({x, y}) => {
            const g = svgEl('g', {transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + rand(0.8, 1.25).toFixed(2) + ')'});
            g.appendChild(svgEl('path', {
                d: 'M0 -13 Q8 1 6 9 Q3 14 0 14 Q-3 14 -6 9 Q-8 1 0 -13 Z',
                fill: pick(['#ff5d5d', '#ffb84d', '#7fe0a8', '#6ec6ff', '#ff8fab', '#c9a0dc']),
                class: 'gumdrop'
            }));
            gumdropGroup.appendChild(g);
        });
    }

    const DECOR_NOTES = [
        'Lights strung, gumdrops scattered, snow settled. Very respectable.',
        'A peppermint palace. The neighbours are jealous.',
        'Industrial-chic, but make it gingerbread.',
        'Somewhere between cosy cottage and full fairground.',
        'Structurally sound. Icing-forward. Magnificent.'
    ];

    drawLights();
    drawGumdrops();

    $$('.icing-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            $$('.icing-btn').forEach((b) => {
                b.classList.remove('is-active');
                b.setAttribute('aria-pressed', 'false');
            });
            btn.classList.add('is-active');
            btn.setAttribute('aria-pressed', 'true');
            houseStage.style.setProperty('--icing', btn.dataset.icing);
        });
    });

    $('#lightsToggle').addEventListener('change', (e) => houseStage.classList.toggle('lights-on', e.target.checked));
    $('#roofSnowToggle').addEventListener('change', (e) => houseStage.classList.toggle('show-roof-snow', e.target.checked));
    $('#wreathToggle').addEventListener('change', (e) => houseStage.classList.toggle('show-wreath', e.target.checked));

    $('#decorateBtn').addEventListener('click', () => {
        drawLights();
        drawGumdrops();
        const btns = $$('.icing-btn');
        const b = pick(btns);
        btns.forEach((x) => {
            x.classList.remove('is-active');
            x.setAttribute('aria-pressed', 'false');
        });
        b.classList.add('is-active');
        b.setAttribute('aria-pressed', 'true');
        houseStage.style.setProperty('--icing', b.dataset.icing);
        houseNote.textContent = pick(DECOR_NOTES);
        houseStage.classList.remove('wiggle');
        void houseStage.offsetWidth;
        houseStage.classList.add('wiggle');
    });

    $('#clearDecorBtn').addEventListener('click', () => {
        gumdropGroup.innerHTML = '';
        drawLights();
        houseNote.textContent = 'Back to bare gingerbread. A blank, delicious canvas.';
    });

    $('#shakeBtn').addEventListener('click', () => {
        spawnBurst($('#houseBurst'), ['❄', '•', '✦'], 34);
        houseStage.classList.remove('wiggle');
        void houseStage.offsetWidth;
        houseStage.classList.add('wiggle');
    });

    /* ════════════════ COOKIES ════════════════ */
    const chipGroup = $('#chipGroup');
    const chipCount = $('#chipCount');
    const cookieStage = $('#cookieStage');
    const MAX_CHIPS = 40;

    function chipNote(n) {
        if (n === 0) return 'A naked cookie. Tragic. Drop a chip!';
        if (n < 6) return n + ' chips — a light scattering. Restraint!';
        if (n < 16) return n + ' chips on the cookie — an excellent ratio.';
        if (n < 28) return n + ' chips. Generous. Chuck it in the oven.';
        return n + ' chips — basically a chocolate cookie now. Perfect.';
    }

    function addChip(animate) {
        if (chipGroup.children.length >= MAX_CHIPS) {
            chipCount.textContent = 'That tray is full! ' + chipNote(MAX_CHIPS);
            return;
        }
        const angle = rand(0, Math.PI * 2);
        const radius = Math.sqrt(Math.random()) * 88;
        const cx = 190 + Math.cos(angle) * radius;
        const cy = 186 + Math.sin(angle) * radius * 0.92;
        /* Position/rotate on a wrapper <g> so the chip's own CSS drop
           animation (transform-box: fill-box) never fights an SVG
           transform attribute on the same element. */
        const holder = svgEl('g', {
            transform: 'translate(' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ') rotate(' + rand(0, 360).toFixed(0) + ')'
        });
        const chip = svgEl('ellipse', {
            cx: 0, cy: 0,
            rx: rand(8, 12).toFixed(1), ry: rand(6, 9).toFixed(1),
            class: 'chip'
        });
        if (!animate) chip.style.animation = 'none';
        holder.appendChild(chip);
        chipGroup.appendChild(holder);
        chipCount.textContent = chipNote(chipGroup.children.length);
    }

    function resetChips() {
        chipGroup.innerHTML = '';
        for (let i = 0; i < 8; i++) addChip(false);
        chipCount.textContent = chipNote(chipGroup.children.length);
    }

    resetChips();

    $('#addChipBtn').addEventListener('click', () => addChip(true));
    $('#resetChipsBtn').addEventListener('click', resetChips);

    $$('.chip-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            $$('.chip-btn').forEach((b) => {
                b.classList.remove('is-active');
                b.setAttribute('aria-pressed', 'false');
            });
            btn.classList.add('is-active');
            btn.setAttribute('aria-pressed', 'true');
            cookieStage.style.setProperty('--chip', btn.dataset.chip);
            $('#chipIngredientName').textContent = btn.dataset.chipname;
        });
    });

    /* ingredient scaling */
    const batchRange = $('#batchRange');
    const batchOut = $('#batchOut');
    const traysNote = $('#traysNote');

    function fmtAmount(value, unit) {
        if (unit === 'eggs') {
            const v = Math.round(value * 2) / 2;
            return (Number.isInteger(v) ? v : v.toFixed(1)) + '';
        }
        if (unit === 'tsp') {
            const v = Math.round(value * 4) / 4;
            return (Number.isInteger(v) ? v : parseFloat(v.toFixed(2))) + ' tsp';
        }
        return Math.round(value) + ' ' + unit;
    }

    function renderBatch() {
        const batch = +batchRange.value;
        const factor = batch / 12;
        $$('.qty').forEach((q) => {
            q.textContent = fmtAmount(parseFloat(q.dataset.base) * factor, q.dataset.unit);
        });
        batchOut.textContent = batch + ' cookies';
        const trays = Math.max(1, Math.ceil(batch / 12));
        traysNote.textContent = trays === 1
            ? 'One baking tray’s worth. Two trays = a party.'
            : trays + ' trays’ worth. Freeze half the dough balls for future-you.';
    }

    batchRange.addEventListener('input', renderBatch);
    renderBatch();

    /* method steps */
    const stepChecks = $$('.step-check');
    const stepProgress = $('#stepProgress');
    const stepStatus = $('#stepStatus');
    const STEP_MSGS = [
        '0 of 6 steps done — oven’s still cold.',
        '1 of 6 — underway! Butter smells amazing already.',
        '2 of 6 — sugar whisked. Keep going.',
        '3 of 6 — dough formed. Resist eating it all.',
        '4 of 6 — chips in. Looking professional.',
        '5 of 6 — chilled and scooped. Nearly there.',
        '6 of 6 — all done! Flaky salt on top, hero.'
    ];

    function renderSteps() {
        const done = stepChecks.filter((c) => c.checked).length;
        stepProgress.style.width = (done / stepChecks.length) * 100 + '%';
        stepStatus.textContent = STEP_MSGS[done];
    }

    stepChecks.forEach((c) => c.addEventListener('change', renderSteps));

    /* demo bake — colour lerp pale → deep */
    const bakeBtn = $('#bakeBtn');
    const freshTrayBtn = $('#freshTrayBtn');
    const bakeStatus = $('#bakeStatus');
    const bakeProgress = $('#bakeProgress');
    const mainCookie = $('#mainCookie');
    const backCookies = $$('.cookie-base:not(.main-cookie)');
    const cookieSteam = $('#cookieSteam');
    let bakeTimer = null;

    const hexToRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    const lerpColor = (a, b, t) => {
        const ca = hexToRgb(a), cb = hexToRgb(b);
        return 'rgb(' + ca.map((v, i) => Math.round(v + (cb[i] - v) * t)).join(',') + ')';
    };

    function setCookieColors(t) {
        /* pale dough → golden → deep toast */
        const stops = ['#ecd3a0', '#dda04f', '#b06a2e'];
        const seg = t < 0.5 ? 0 : 1;
        const local = t < 0.5 ? t * 2 : (t - 0.5) * 2;
        const col = lerpColor(stops[seg], stops[seg + 1], local);
        mainCookie.setAttribute('fill', col);
        const backDefaults = ['#c98436', '#cf8d3e'];
        backCookies.forEach((c, i) => {
            c.setAttribute('fill', lerpColor(backDefaults[i] || '#c98436', '#8a4f24', t * 0.7));
        });
    }

    bakeBtn.addEventListener('click', () => {
        if (bakeTimer) return;
        const DEMO_MS = 60000;
        const started = Date.now();
        bakeBtn.disabled = true;
        bakeBtn.textContent = 'Baking…';
        freshTrayBtn.disabled = true;
        cookieSteam.setAttribute('opacity', '0.85');
        bakeTimer = setInterval(() => {
            const t = Math.min(1, (Date.now() - started) / DEMO_MS);
            setCookieColors(t);
            bakeProgress.style.width = (t * 100) + '%';
            const remain = Math.ceil((1 - t) * 60);
            const mm = Math.floor(remain / 60), ss = String(remain % 60).padStart(2, '0');
            if (t < 0.2) bakeStatus.textContent = 'Baking… ' + mm + ':' + ss + ' left (demo). Pale and doughy.';
            else if (t < 0.5) bakeStatus.textContent = 'Baking… ' + mm + ':' + ss + ' left (demo). Golden edges forming.';
            else if (t < 0.8) bakeStatus.textContent = 'Baking… ' + mm + ':' + ss + ' left (demo). Smells incredible.';
            else if (t < 1) bakeStatus.textContent = 'Baking… ' + mm + ':' + ss + ' left (demo). Deep, toasty, nearly there.';
            else {
                clearInterval(bakeTimer);
                bakeTimer = null;
                bakeBtn.disabled = false;
                bakeBtn.textContent = '▶ Bake again';
                freshTrayBtn.disabled = false;
                cookieSteam.setAttribute('opacity', '0');
                bakeStatus.textContent = 'Ding! Demo bake done — deep golden and ready. Fresh tray?';
            }
        }, 120);
    });

    freshTrayBtn.addEventListener('click', () => {
        setCookieColors(0);
        mainCookie.setAttribute('fill', '#dda04f');
        backCookies[0] && backCookies[0].setAttribute('fill', '#c98436');
        backCookies[1] && backCookies[1].setAttribute('fill', '#cf8d3e');
        bakeProgress.style.width = '0%';
        bakeBtn.textContent = '▶ Run the demo bake';
        bakeBtn.disabled = false;
        freshTrayBtn.disabled = true;
        bakeStatus.textContent = 'Fresh dough balls, ready for the oven.';
        resetChips();
    });

    /* ════════════════ CANDY ════════════════ */
    const foilCandies = $$('.foil-candy');
    const candyCount = $('#candyCount');

    function renderCandyCount() {
        const n = foilCandies.filter((c) => c.classList.contains('unwrapped')).length;
        candyCount.textContent = n + ' of 6 unwrapped' + (n === 6 ? ' — full tasting flight!' : '');
    }

    foilCandies.forEach((candy) => {
        candy.addEventListener('click', () => {
            candy.classList.toggle('unwrapped');
            candy.setAttribute('aria-pressed', String(candy.classList.contains('unwrapped')));
            renderCandyCount();
        });
    });
    $('#rewrapBtn').addEventListener('click', () => {
        foilCandies.forEach((c) => {
            c.classList.remove('unwrapped');
            c.setAttribute('aria-pressed', 'false');
        });
        renderCandyCount();
    });

    /* fruitcake randomiser */
    const fruitBits = $('#fruitBits');
    const cakeName = $('#cakeName');
    const CAKE_BASES = [
        'Cranberry & orange', 'Spiced apple & walnut', 'Cherry, fig & almond',
        'Ginger, apricot & pecan', 'Plum, cinnamon & hazelnut', 'Pear & stem ginger'
    ];
    const CAKE_SUFFIX = ['snowfall loaf', 'fireside slice', 'winter pantry loaf', 'mulled-wine loaf', 'candlelit crumb'];

    function drawFruitBits() {
        fruitBits.innerHTML = '';
        const count = Math.floor(rand(18, 26));
        for (let i = 0; i < count; i++) {
            const kind = pick(['cherry', 'cherry', 'cherry', 'raisin', 'peel', 'peel', 'nut', 'nut']);
            const t = Math.random();
            const x = 78 + t * 164 + rand(-8, 8);
            const y = 100 + Math.random() * 78;
            let el;
            if (kind === 'cherry') {
                el = svgEl('circle', {
                    cx: x.toFixed(1),
                    cy: y.toFixed(1),
                    r: rand(6, 10).toFixed(1),
                    fill: '#b3272d',
                    stroke: '#7a1418',
                    'stroke-width': 1.6
                });
            } else if (kind === 'raisin') {
                el = svgEl('ellipse', {
                    cx: x.toFixed(1),
                    cy: y.toFixed(1),
                    rx: rand(6, 9).toFixed(1),
                    ry: rand(4, 6).toFixed(1),
                    fill: '#4a2410',
                    transform: 'rotate(' + rand(0, 180).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'
                });
            } else if (kind === 'peel') {
                el = svgEl('path', {
                    d: 'M' + (x - 8).toFixed(1) + ' ' + y.toFixed(1) + ' Q ' + x.toFixed(1) + ' ' + (y - rand(6, 11)).toFixed(1) + ' ' + (x + 8).toFixed(1) + ' ' + y.toFixed(1),
                    fill: 'none', stroke: '#f59e32', 'stroke-width': 4.5, 'stroke-linecap': 'round'
                });
            } else {
                el = svgEl('ellipse', {
                    cx: x.toFixed(1), cy: y.toFixed(1), rx: rand(7, 10).toFixed(1), ry: rand(4.5, 6.5).toFixed(1),
                    fill: '#d9a066', stroke: '#a86f36', 'stroke-width': 1.6,
                    transform: 'rotate(' + rand(0, 180).toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'
                });
            }
            fruitBits.appendChild(el);
        }
    }

    drawFruitBits();
    $('#fruitcakeBtn').addEventListener('click', () => {
        drawFruitBits();
        cakeName.textContent = pick(CAKE_BASES) + ' ' + pick(CAKE_SUFFIX);
    });

    /* chocolate orange */
    const wedgesGroup = $('#orangeWedges');
    const chocOrange = $('#chocOrange');
    const chocStatus = $('#chocStatus');
    const SEGMENTS = 10;
    const segments = [];
    (function buildOrange() {
        const cx = 110, cy = 116, r = 84;
        for (let i = 0; i < SEGMENTS; i++) {
            const a0 = (i / SEGMENTS) * Math.PI * 2 - Math.PI / 2;
            const a1 = ((i + 1) / SEGMENTS) * Math.PI * 2 - Math.PI / 2;
            const x0 = cx + Math.cos(a0) * r, y0 = cy + Math.sin(a0) * r;
            const x1 = cx + Math.cos(a1) * r, y1 = cy + Math.sin(a1) * r;
            const seg = svgEl('path', {
                d: 'M' + cx + ' ' + cy + ' L' + x0.toFixed(1) + ' ' + y0.toFixed(1) +
                    ' A' + r + ' ' + r + ' 0 0 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' Z',
                fill: i % 2 ? '#7a3f1e' : '#6b3418', class: 'orange-seg'
            });
            seg.style.transformOrigin = '110px 116px';
            const mid = (a0 + a1) / 2;
            seg.dataset.dx = (Math.cos(mid) * 17).toFixed(1);
            seg.dataset.dy = (Math.sin(mid) * 17).toFixed(1);
            seg.dataset.rot = ((i % 2 ? 1 : -1) * rand(4, 9)).toFixed(1);
            wedgesGroup.appendChild(seg);
            segments.push(seg);
        }
    })();
    chocOrange.addEventListener('click', () => {
        const cracked = chocOrange.classList.toggle('cracked');
        chocOrange.setAttribute('aria-pressed', String(cracked));
        segments.forEach((seg) => {
            seg.style.transform = cracked
                ? 'translate(' + seg.dataset.dx + 'px,' + seg.dataset.dy + 'px) rotate(' + seg.dataset.rot + 'deg)'
                : 'translate(0px,0px) rotate(0deg)';
        });
        chocStatus.textContent = cracked
            ? 'Crack! Ten chocolate segments, ready to share (or not).'
            : 'Tap it. You know you want to hear that crack.';
    });
})();
