/**
 * cafe apart - New Year (正月版)
 * 下の期間（日本時間）だけ、サイトに大人しめの和の飾り（金箔・水引・梅・初日の出）を追加する。
 * 期間外は何もしないので、読み込まれていても見た目は変わらない。
 *
 *   年末   12/26 〜 12/31 : あいさつは「良いお年をお迎えください」
 *   正月    1/1  〜  1/15 : あいさつは「謹賀新年」（関西の松の内まで）
 *
 * window.NY_PREVIEW = 'newyear' または 'yearend' にすると期間外でもその表示にする（確認用）。
 * 公開するときは index.html に newyear.css と newyear.js を読み込む2行を足す。
 * 片付けるときはその2行と newyear.js / newyear.css を削除する。
 */
(function () {
    var YEAREND_START = '2026-12-26T00:00:00+09:00';
    var NEWYEAR_START = '2027-01-01T00:00:00+09:00';
    var NY_END = '2027-01-15T23:59:59+09:00';
    var YEAR = 2027;

    var now = Date.now();
    var phase = null;
    if (now >= new Date(YEAREND_START).getTime() && now < new Date(NEWYEAR_START).getTime()) phase = 'yearend';
    if (now >= new Date(NEWYEAR_START).getTime() && now <= new Date(NY_END).getTime()) phase = 'newyear';
    if (window.NY_PREVIEW) phase = window.NY_PREVIEW === 'yearend' ? 'yearend' : 'newyear';
    if (!phase) return;

    var TEXT = phase === 'newyear' ? {
        greetingJa: '謹賀新年',
        greetingEn: 'Happy New Year ' + YEAR,
        news: ['謹賀新年 — 本年もよろしくお願いいたします', 'A Happy New Year ' + YEAR],
        footerMain: '謹賀新年',
        footerSub: '本年も cafe apart をどうぞよろしくお願いいたします'
    } : {
        greetingJa: '良いお年をお迎えください',
        greetingEn: 'See you in ' + YEAR,
        news: ['本年もありがとうございました — 良いお年をお迎えください', 'Wishing you a wonderful ' + YEAR],
        footerMain: '良いお年を',
        footerSub: '本年も cafe apart をご利用いただき、ありがとうございました'
    };

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- 絵のパーツ (細い線だけのミニマルな絵) ---------- */

    // 梅の花: 丸い花びら5枚と、まん中の小さな花芯
    function plumSVG(petal, core) {
        var s = '';
        for (var k = 0; k < 5; k++) {
            var a = (k * 72 - 90) * Math.PI / 180;
            s += '<circle cx="' + (12 + Math.cos(a) * 5.2).toFixed(2) + '" cy="' + (12 + Math.sin(a) * 5.2).toFixed(2) + '" r="4.6"/>';
        }
        return '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="' + petal + '">' + s + '</g>' +
            '<circle cx="12" cy="12" r="2.6" fill="' + core + '"/></svg>';
    }
    var PLUM_GOLD = plumSVG('currentColor', 'rgba(255,255,255,.55)');

    // 初日の出: 水平線から昇るお日さまと光、下に霞 (かすみ) の線
    var SUNRISE_SVG =
        '<svg viewBox="0 0 64 34" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true">' +
        '<path d="M20 24 A12 12 0 0 1 44 24"/>' +
        (function () {
            var r = '';
            for (var k = 0; k <= 6; k++) {
                var a = Math.PI + k * Math.PI / 6;
                r += '<path d="M' + (32 + Math.cos(a) * 15.5).toFixed(1) + ' ' + (24 + Math.sin(a) * 15.5).toFixed(1) +
                    'L' + (32 + Math.cos(a) * 20).toFixed(1) + ' ' + (24 + Math.sin(a) * 20).toFixed(1) + '"/>';
            }
            return r;
        })() +
        '<path d="M6 24 H58"/>' +
        '<path d="M14 29 H30 M36 29 H50" opacity=".7"/>' +
        '<path d="M22 33 H42" opacity=".45"/>' +
        '</svg>';

    // 扇 (末広がりで縁起が良い)
    var FAN_SVG = (function () {
        var cx = 24, cy = 30, R = 24, r = 8, a0 = 200, a1 = 340, ribs = '';
        var p = function (rad, deg) {
            var a = deg * Math.PI / 180;
            return (cx + Math.cos(a) * rad).toFixed(1) + ' ' + (cy + Math.sin(a) * rad).toFixed(1);
        };
        for (var d = a0; d <= a1 + 0.1; d += 20) ribs += '<path d="M' + p(r, d) + 'L' + p(R, d) + '"/>';
        return '<svg viewBox="0 0 48 32" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round" aria-hidden="true">' +
            '<path d="M' + p(R, a0) + 'A' + R + ' ' + R + ' 0 0 1 ' + p(R, a1) + '"/>' +
            '<path d="M' + p(r, a0) + 'A' + r + ' ' + r + ' 0 0 1 ' + p(r, a1) + '"/>' + ribs +
            '<path d="M' + p(r, a0) + 'L' + cx + ' ' + cy + 'L' + p(r, a1) + '"/>' +
            '<circle cx="' + cx + '" cy="' + cy + '" r="1.3" fill="currentColor"/></svg>';
    })();

    // ヒーロー上端の水引。紅・金・白の3本の細い紐がゆるく波打ち、ところどころに梅の花
    function mizuhikiSVG() {
        var W = 1200, H = 30, MID = 13, WAVE = 300;
        var cords = [['#a33a45', -3.2, 0], ['#c2a878', 0, 0.35], ['#efe9dc', 3.2, 0.7]];
        var paths = '';
        cords.forEach(function (c) {
            var d = '';
            for (var x = -10; x <= W + 10; x += 6) {
                var y = MID + c[1] + 2.6 * Math.sin((x / WAVE) * Math.PI * 2 + c[2]);
                d += (d ? 'L' : 'M') + x + ' ' + y.toFixed(2);
            }
            paths += '<path d="' + d + '" stroke="' + c[0] + '"/>';
        });
        var flowers = '';
        for (var n = 0; n * WAVE < W + WAVE; n++) {
            var fx = n * WAVE + WAVE / 2, fy = MID + 2.6 * Math.sin(Math.PI + 0.35);
            var white = n % 2 === 0;
            flowers += '<g transform="translate(' + (fx - 10.2) + ' ' + (fy - 10.2).toFixed(1) + ') scale(.85)">' +
                plumSVG(white ? '#f3eee4' : '#b8434f', '#c2a878').replace('<svg viewBox="0 0 24 24" aria-hidden="true">', '').replace('</svg>', '') +
                '</g>';
        }
        return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMin slice" aria-hidden="true">' +
            '<g stroke-width="1.6" stroke-linecap="round" fill="none">' + paths + '</g>' + flowers + '</svg>';
    }

    function el(tag, className, html) {
        var node = document.createElement(tag);
        node.className = className;
        if (html) node.innerHTML = html;
        node.setAttribute('aria-hidden', 'true');
        return node;
    }

    /* ---------- ヒーロー: ゆっくり舞う金箔 ---------- */

    function addGoldLeaf(hero) {
        if (reduceMotion) return;
        var canvas = el('canvas', 'ny-gold');
        hero.appendChild(canvas);
        var ctx = canvas.getContext('2d');
        var leaves = [];
        var golds = ['#e3cc96', '#c9ad73', '#f0e0b4', '#b89a5e'];
        var w = 0, h = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);

        function resize() {
            w = hero.clientWidth; h = hero.clientHeight;
            canvas.width = w * dpr; canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            var count = Math.round(Math.min(60, w / 20));
            while (leaves.length < count) leaves.push(newLeaf(true));
            leaves.length = count;
        }
        function newLeaf(anywhere) {
            var s = 1.6 + Math.random() * 3.6;
            // 金箔らしく、少しいびつな四角形
            var pts = [];
            for (var k = 0; k < 4; k++) {
                var a = k * Math.PI / 2 + Math.PI / 4 + (Math.random() - 0.5) * 0.7;
                var r = s * (0.7 + Math.random() * 0.5);
                pts.push([Math.cos(a) * r, Math.sin(a) * r]);
            }
            return {
                x: Math.random() * w,
                y: anywhere ? Math.random() * h : -8,
                pts: pts,
                rot: Math.random() * Math.PI * 2,
                vr: (Math.random() - 0.5) * 0.03,
                flip: Math.random() * Math.PI * 2,
                vy: 0.18 + Math.random() * 0.35,
                drift: Math.random() * Math.PI * 2,
                a: 0.45 + Math.random() * 0.45,
                color: golds[Math.floor(Math.random() * golds.length)]
            };
        }
        var visible = true;
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; }).observe(hero);
        }
        function tick() {
            if (visible && !document.hidden) {
                ctx.clearRect(0, 0, w, h);
                for (var i = 0; i < leaves.length; i++) {
                    var f = leaves[i];
                    f.drift += 0.008;
                    f.flip += 0.03;
                    f.rot += f.vr;
                    f.y += f.vy;
                    f.x += Math.sin(f.drift) * 0.3;
                    if (f.y > h + 8) leaves[i] = newLeaf(false);
                    // ひらひら裏返るように、縦につぶしながら明るさも変える
                    var squash = Math.cos(f.flip);
                    ctx.save();
                    ctx.translate(f.x, f.y);
                    ctx.rotate(f.rot);
                    ctx.scale(1, 0.25 + 0.75 * Math.abs(squash));
                    ctx.globalAlpha = f.a * (0.55 + 0.45 * Math.abs(squash));
                    ctx.beginPath();
                    ctx.moveTo(f.pts[0][0], f.pts[0][1]);
                    for (var k = 1; k < 4; k++) ctx.lineTo(f.pts[k][0], f.pts[k][1]);
                    ctx.closePath();
                    ctx.fillStyle = f.color;
                    ctx.fill();
                    ctx.restore();
                }
            }
            requestAnimationFrame(tick);
        }
        resize();
        window.addEventListener('resize', resize);
        requestAnimationFrame(tick);
    }

    /* ---------- ヒーロー: あいさつ ---------- */

    function addGreeting() {
        var inner = document.querySelector('.hero-inner');
        if (!inner) return;
        var box = el('div', 'ny-greeting',
            '<span class="ny-greeting-sun">' + SUNRISE_SVG + '</span>' +
            '<p class="ny-greeting-ja"></p>' +
            '<p class="ny-greeting-en"><span class="ny-line"></span><span class="ny-greeting-en-text"></span><span class="ny-line"></span></p>');
        box.removeAttribute('aria-hidden');
        box.querySelector('.ny-greeting-sun').setAttribute('aria-hidden', 'true');
        box.querySelector('.ny-greeting-ja').textContent = TEXT.greetingJa;
        box.querySelector('.ny-greeting-en-text').textContent = TEXT.greetingEn;
        inner.appendChild(box);
    }

    /* ---------- そのほかの小さな飾り ---------- */

    function addDetails() {
        // ロゴの右肩に小さな梅
        var logo = document.querySelector('.header .logo');
        if (logo) logo.appendChild(el('span', 'ny-logo-plum', PLUM_GOLD));

        // セクション見出しの上に小さな梅
        document.querySelectorAll('.section-title').forEach(function (title) {
            title.insertBefore(el('span', 'ny-title-plum', PLUM_GOLD), title.firstChild);
        });

        // ニュースの流れる帯に一言
        document.querySelectorAll('.news-content').forEach(function (content) {
            var items = content.querySelectorAll('.news-item');
            for (var i = 3, n = 0; i < items.length; i += 4, n++) {
                var a = el('span', 'news-item ny-news');
                a.removeAttribute('aria-hidden');
                a.textContent = '✦ ' + TEXT.news[n % TEXT.news.length] + ' ✦';
                items[i].after(a);
            }
        });

        // フッターに扇とメッセージ
        var container = document.querySelector('.footer .container');
        if (container) {
            var box = el('div', 'ny-footer', '<span class="ny-footer-fan">' + FAN_SVG + '</span>' +
                '<p class="ny-footer-main"></p><p class="ny-footer-sub"></p>');
            box.removeAttribute('aria-hidden');
            box.querySelector('.ny-footer-fan').setAttribute('aria-hidden', 'true');
            box.querySelector('.ny-footer-main').textContent = TEXT.footerMain;
            box.querySelector('.ny-footer-sub').textContent = TEXT.footerSub;
            container.insertBefore(box, container.firstChild);
        }

        // 読み込み画面に小さな梅
        var loader = document.querySelector('.loader-content');
        if (loader) loader.appendChild(el('span', 'ny-loader-plum', PLUM_GOLD));
    }

    function init() {
        document.body.classList.add('newyear', 'ny-' + phase);
        var hero = document.querySelector('.hero');
        if (hero) {
            hero.appendChild(el('div', 'ny-tint'));
            hero.appendChild(el('div', 'ny-mizuhiki', mizuhikiSVG()));
            addGoldLeaf(hero);
        }
        addGreeting();
        addDetails();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
