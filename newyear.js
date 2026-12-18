/**
 * cafe apart - New Year (正月版)
 * 下の期間（日本時間）だけ、シンプルな正月の要素を追加する。トップの写真にはなにも重ねない。
 *   - トップの写真のすぐ下: 年賀状のような「ごあいさつ」の欄（年末年始の営業案内も NOTICE に書けばここに出る）
 *   - ナビの先頭に、ごあいさつ欄へのリンク
 *   - 見出し・ロゴ・読み込み画面に小さな金の梅、流れる帯とフッターに一言
 * 期間外は何もしないので、読み込まれていても見た目は変わらない。
 *
 *   年末   12/28 〜 12/31 : 「歳末のごあいさつ」
 *   正月    1/1  〜  1/15 : 「新春のごあいさつ」（関西の松の内まで）
 *
 * window.NY_PREVIEW = 'newyear' または 'yearend' にすると期間外でもその表示にする（確認用）。
 * 公開するときは index.html に newyear.css と newyear.js を読み込む2行を足す。
 * 片付けるときはその2行と newyear.js / newyear.css を削除する。
 */
(function () {
    var YEAREND_START = '2026-12-28T00:00:00+09:00';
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

    // ごあいさつ文とフッターの一言は「/」で文節に区切っておく。
    // 改行はこの区切りのところでだけ起きるので、スマホでも言葉の途中で折り返さない
    var TEXT = phase === 'newyear' ? {
        letterLabel: 'New Year Greetings',
        letterTitle: '新春のごあいさつ',
        letter: [
            '旧年中は cafe apart を/ご愛顧いただき、/誠に/ありがとうございました。',
            '本年も、/本通りから/一歩だけ裏の/小さな居場所で、/皆さまの/お越しを/お待ちしております。',
            '皆さまにとって、/穏やかで/実り多き/一年と/なりますように。'
        ],
        news: ['謹賀新年 — 本年もよろしくお願いいたします', 'A Happy New Year ' + YEAR],
        footerMain: '謹賀新年',
        footerSub: '本年も cafe apart を/どうぞ/よろしく/お願いいたします'
    } : {
        letterLabel: 'Year-End Greetings',
        letterTitle: '歳末のごあいさつ',
        letter: [
            '本年も cafe apart に/お越しいただき、/誠に/ありがとうございました。',
            '来る年も、/変わらぬ居心地と/おいしい一杯で/お待ちしております。',
            'どうぞ/良いお年を/お迎えください。'
        ],
        news: ['本年もありがとうございました — 良いお年をお迎えください', 'Wishing you a wonderful ' + YEAR],
        footerMain: '良いお年を',
        footerSub: '本年も cafe apart を/ご利用いただき、/ありがとうございました'
    };

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- 絵のパーツ ---------- */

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

    // 梅の枝: 細い枝に、紅と金の花・つぼみを散らした線画 (ごあいさつカードの角に置く)
    var PLUM_BRANCH_SVG = (function () {
        var flower = function (x, y, r, petal) {
            var s = '';
            for (var k = 0; k < 5; k++) {
                var a = (k * 72 - 90 + x * 7) * Math.PI / 180;   // 花ごとに少し向きを変える
                s += '<circle cx="' + (x + Math.cos(a) * r * 1.1).toFixed(1) + '" cy="' + (y + Math.sin(a) * r * 1.1).toFixed(1) + '" r="' + r + '"/>';
            }
            return '<g fill="' + petal + '">' + s + '</g>' +
                '<circle cx="' + x + '" cy="' + y + '" r="' + (r * 0.55).toFixed(1) + '" fill="#e9d29a"/>';
        };
        var bud = function (x, y, r, c) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'; };
        var RED = '#b8434f', GOLD = '#c9ad73';
        return '<svg viewBox="0 0 140 90" aria-hidden="true">' +
            '<g fill="none" stroke="#7a6658" stroke-linecap="round">' +
                '<path d="M0 88 C30 70 52 58 78 40 S118 14 138 6" stroke-width="2"/>' +
                '<path d="M46 62 C50 48 58 40 70 34" stroke-width="1.3"/>' +
                '<path d="M96 28 C102 34 110 36 120 36" stroke-width="1.1"/>' +
            '</g>' +
            flower(30, 70, 4.6, RED) +
            flower(72, 32, 4.2, GOLD) +
            flower(104, 24, 4.6, RED) +
            flower(56, 52, 3.4, GOLD) +
            bud(120, 36, 2.4, RED) + bud(132, 9, 2, GOLD) + bud(70, 34, 0.1, GOLD) + bud(14, 80, 2.2, GOLD) +
            '</svg>';
    })();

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

    // 「/」で区切った文を、文節ごとの折り返さない <span> にして入れる
    function setPhrases(node, text) {
        text.split('/').forEach(function (part) {
            var span = document.createElement('span');
            span.className = 'ny-phrase';
            span.textContent = part;
            node.appendChild(span);
        });
    }

    function el(tag, className, html) {
        var node = document.createElement(tag);
        node.className = className;
        if (html) node.innerHTML = html;
        node.setAttribute('aria-hidden', 'true');
        return node;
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
                    '<span class="ny-letter-branch ny-branch-tl" aria-hidden="true">' + PLUM_BRANCH_SVG + '</span>' +
                    '<span class="ny-letter-branch ny-branch-br" aria-hidden="true">' + PLUM_BRANCH_SVG + '</span>' +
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
            setPhrases(p, line);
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
            setPhrases(box.querySelector('.ny-footer-sub'), TEXT.footerSub);
            container.insertBefore(box, container.firstChild);
        }

        // 読み込み画面に小さな梅
        var loader = document.querySelector('.loader-content');
        if (loader) loader.appendChild(el('span', 'ny-loader-plum', PLUM_GOLD));
    }

    function init() {
        document.body.classList.add('newyear', 'ny-' + phase);
        addLetter();
        addDetails();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
