/**
 * cafe apart - New Year (正月版)
 * 下の期間（日本時間）だけ、サイトを年賀状のような構成にする。
 *   - トップの写真の上: いつもの英語のキャッチコピーの代わりに、初日の出の輪と縦書きの「謹賀新年」
 *   - トップのすぐ下: 「新春のごあいさつ」の欄（年末年始の営業案内も NOTICE に書けばここに出る）
 *   - そのほか: 金箔・水引・梅・扇の控えめな飾り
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

    // 年末年始の営業案内。空のままなら「ごあいさつ」欄に案内は出ない。
    // 例: [['12/31 (木)', '17:00 まで'], ['1/1 (金) 〜 1/3 (日)', 'お休み'], ['1/4 (月)', '通常営業']]
    var NOTICE = [];

    var now = Date.now();
    var phase = null;
    if (now >= new Date(YEAREND_START).getTime() && now < new Date(NEWYEAR_START).getTime()) phase = 'yearend';
    if (now >= new Date(NEWYEAR_START).getTime() && now <= new Date(NY_END).getTime()) phase = 'newyear';
    if (window.NY_PREVIEW) phase = window.NY_PREVIEW === 'yearend' ? 'yearend' : 'newyear';
    if (!phase) return;

    var TEXT = phase === 'newyear' ? {
        heroMain: '謹賀新年',
        heroDate: '二〇二七年 元旦',
        heroEn: 'Happy New Year ' + YEAR,
        letterLabel: 'New Year Greetings',
        letterTitle: '新春のごあいさつ',
        letter: [
            '旧年中は cafe apart をご愛顧いただき、誠にありがとうございました。',
            '本年も、本通りから一歩だけ裏の小さな居場所で、皆さまのお越しをお待ちしております。',
            '皆さまにとって、穏やかで実り多き一年となりますように。'
        ],
        news: ['謹賀新年 — 本年もよろしくお願いいたします', 'A Happy New Year ' + YEAR],
        footerMain: '謹賀新年',
        footerSub: '本年も cafe apart をどうぞよろしくお願いいたします'
    } : {
        heroMain: '良いお年を',
        heroDate: '二〇二六年 歳末',
        heroEn: 'See you in ' + YEAR,
        letterLabel: 'Year-End Greetings',
        letterTitle: '歳末のごあいさつ',
        letter: [
            '本年も cafe apart にお越しいただき、誠にありがとうございました。',
            '来る年も、変わらぬ居心地とおいしい一杯でお待ちしております。',
            'どうぞ良いお年をお迎えください。'
        ],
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

    // 霞 (かすみ): 日本画の雲のような、角の丸い横長の帯を重ねた線
    var KASUMI_SVG =
        '<svg viewBox="0 0 220 26" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" aria-hidden="true">' +
        '<path d="M30 8 H118 a5 5 0 0 1 0 10 H70"/>' +
        '<path d="M96 13 H188 a5 5 0 0 1 0 10 H140" opacity=".75"/>' +
        '<path d="M8 18 H60" opacity=".55"/>' +
        '<path d="M150 5 H206" opacity=".5"/>' +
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

    /* ---------- ヒーロー: 年賀状のような構成 ----------
       初日の出の輪の中に縦書きの「謹賀新年」、横に日付と落款 (はんこ)。
       いつものキャッチコピーは画面からは隠すが、読み上げ・検索用に残しておく */

    function addHeroCard() {
        var content = document.querySelector('.hero-content');
        if (!content) return;
        var card = el('div', 'ny-hero',
            '<div class="ny-hero-sun">' +
                '<span class="ny-hero-ring"></span>' +
                '<p class="ny-hero-main"></p>' +
                '<div class="ny-hero-side"><p class="ny-hero-date"></p><span class="ny-hero-seal">cafe<br>apart</span></div>' +
            '</div>' +
            '<span class="ny-hero-kasumi">' + KASUMI_SVG + '</span>' +
            '<p class="ny-hero-en"><span class="ny-line"></span><span class="ny-hero-en-text"></span><span class="ny-line"></span></p>' +
            '<p class="ny-hero-sub">Coffee &amp; Tea in Ibaraki</p>');
        card.removeAttribute('aria-hidden');
        ['.ny-hero-ring', '.ny-hero-seal', '.ny-hero-kasumi', '.ny-hero-sub'].forEach(function (sel) {
            card.querySelector(sel).setAttribute('aria-hidden', 'true');
        });
        card.querySelector('.ny-hero-main').textContent = TEXT.heroMain;
        card.querySelector('.ny-hero-date').textContent = TEXT.heroDate;
        card.querySelector('.ny-hero-en-text').textContent = TEXT.heroEn;
        content.appendChild(card);
    }

    /* ---------- トップのすぐ下: ごあいさつの欄 ---------- */

    function addLetter() {
        var hero = document.querySelector('.hero');
        if (!hero) return;
        var section = document.createElement('section');
        section.className = 'ny-letter section';
        section.id = 'greetings';
        section.innerHTML =
            '<div class="container">' +
                '<div class="ny-letter-card">' +
                    '<span class="ny-letter-plum" aria-hidden="true">' + PLUM_GOLD + '</span>' +
                    '<p class="ny-letter-label"></p>' +
                    '<h2 class="ny-letter-title"></h2>' +
                    '<div class="ny-letter-body"></div>' +
                    '<p class="ny-letter-sign">cafe apart　スタッフ一同</p>' +
                '</div>' +
            '</div>';
        section.querySelector('.ny-letter-label').textContent = TEXT.letterLabel;
        section.querySelector('.ny-letter-title').textContent = TEXT.letterTitle;
        var body = section.querySelector('.ny-letter-body');
        TEXT.letter.forEach(function (line) {
            var p = document.createElement('p');
            p.textContent = line;
            body.appendChild(p);
        });

        if (NOTICE.length) {
            var box = document.createElement('div');
            box.className = 'ny-notice';
            box.innerHTML = '<p class="ny-notice-title">年末年始の営業について</p><dl></dl>';
            var dl = box.querySelector('dl');
            NOTICE.forEach(function (row) {
                var dt = document.createElement('dt'); dt.textContent = row[0];
                var dd = document.createElement('dd'); dd.textContent = row[1];
                dl.appendChild(dt); dl.appendChild(dd);
            });
            section.querySelector('.ny-letter-card').insertBefore(box, section.querySelector('.ny-letter-sign'));
        }

        // お見舞いメッセージなどがあればその後ろ、なければヒーローの直後
        var after = hero;
        var sympathy = document.getElementById('sympathy');
        if (sympathy && sympathy.parentNode === hero.parentNode) after = sympathy;
        after.after(section);

        // 画面に入ったらふわっと出す (script.js の .content-fade は先に登録済みなので自前で)
        var card = section.querySelector('.ny-letter-card');
        if ('IntersectionObserver' in window && !reduceMotion) {
            card.classList.add('ny-fade');
            var io = new IntersectionObserver(function (entries) {
                if (entries[0].isIntersecting) { card.classList.add('ny-visible'); io.disconnect(); }
            }, { threshold: 0.15 });
            io.observe(card);
        }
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

        // ナビの先頭に、ごあいさつ欄へのリンクを足す
        var nav = document.querySelector('.nav-menu ul');
        if (nav) {
            var li = document.createElement('li');
            li.className = 'ny-nav';
            li.innerHTML = '<a></a>';
            // 確認用ページ (<base href="../">) でもこのページの中に飛ぶよう、パスごと指定する
            li.firstChild.setAttribute('href', location.pathname + location.search + '#greetings');
            li.firstChild.textContent = phase === 'newyear' ? 'New Year' : 'Greetings';
            li.firstChild.addEventListener('click', function () {
                var btn = document.getElementById('mobile-menu-btn');
                var menu = document.querySelector('.nav-menu');
                if (btn) btn.classList.remove('active');
                if (menu) menu.classList.remove('active');
            });
            nav.insertBefore(li, nav.firstChild);
        }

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
        addHeroCard();
        addLetter();
        addDetails();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
