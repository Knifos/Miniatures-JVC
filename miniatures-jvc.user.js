// ==UserScript==
// @name         Miniatures JVC
// @namespace    http://tampermonkey.net/
// @version      1
// @description  Miniatures Twitter/X, Streamable, TikTok, Webmshare, YouTube dans jeuxvideo.com
// @author       Knifos
// @updateURL    https://raw.githubusercontent.com/Knifos/Miniatures-JVC/main/miniatures-jvc.user.js
// @downloadURL  https://raw.githubusercontent.com/Knifos/Miniatures-JVC/main/miniatures-jvc.user.js
// @match        https://www.jeuxvideo.com/forums/*
// @icon         https://i.ibb.co/6cDfvGKD/play-button-icon-png-18910-Windows.jpg
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    const SELECTORS = {
        twitter:    'a[href*="twitter.com/"][href*="/status/"], a[href*="x.com/"][href*="/status/"]',
        streamable: 'a[href*="streamable.com/"]',
        tiktok:     'a[href*="tiktok.com/"][href*="/video/"]',
        webmshare:  'a[href*="webmshare.com/"]',
        youtube:    'a[href*="youtube.com/watch"], a[href*="youtu.be/"], a[href*="youtube.com/shorts/"]',
    };

    const MSG_SELECTOR = '.messageUser__msg, .conteneur-message, .jvchat-bloc-message';

    const iframe = (src, style = 'width:100%;max-width:550px;height:310px;display:block;margin:12px 0;border-radius:6px') =>
        `<iframe src="${src}" frameborder="0" allowfullscreen allowtransparency style="${style}"></iframe>`;

    const twitterSrc = id =>
        `https://platform.twitter.com/embed/Tweet.html?id=${id}&lang=fr&theme=dark&dnt=false`;

    const builders = {
        twitter(link) {
            const parts = link.href.split('/');
            const idx   = parts.indexOf('status');
            if (idx === -1) return null;
            const id = parts[idx + 1]?.split('?')[0];
            return id ? iframe(twitterSrc(id), 'width:100%;max-width:380px;height:300px;display:block;margin:12px 0;border-radius:6px') : null;
        },
        streamable(link) {
            return iframe(link.href.replace('streamable.com/', 'streamable.com/e/'));
        },
        tiktok(link) {
            const parts = link.href.split('/');
            const idx   = parts.indexOf('video');
            if (idx === -1) return null;
            const id = parts[idx + 1]?.split('?')[0];
            return id ? iframe(`https://www.tiktok.com/embed/v2/${id}?lang=fr`) : null;
        },
        webmshare(link) {
            const parts = link.href.split('/').filter(Boolean);
            const playIdx = parts.indexOf('play');
            const cleanId = (playIdx !== -1 ? parts[playIdx + 1] : parts[parts.length - 1])?.split('?')[0];
            if (!cleanId || cleanId === 'play') return null;
            return `<video controls preload="metadata"
                style="width:100%;max-width:550px;max-height:460px;display:block;margin:12px 0;border-radius:6px">
                <source src="https://s1.webmshare.com/${cleanId}.webm" type="video/webm">
            </video>`;
        },
        youtube(link) {
            const url = new URL(link.href);
            let id =
                // youtu.be/ID
                url.hostname === 'youtu.be' ? url.pathname.slice(1) :
                // youtube.com/shorts/ID
                url.pathname.includes('/shorts/') ? url.pathname.split('/shorts/')[1] :
                // youtube.com/watch?v=ID
                url.searchParams.get('v');
            id = id?.split('?')[0].split('&')[0];
            if (!id) return null;
            // t= ou start= pour le timestamp
            const t = url.searchParams.get('t') || url.searchParams.get('start');
            const src = `https://www.youtube.com/embed/${id}${t ? `?start=${t}` : ''}`;
            return iframe(src);
        },
    };

    function processContainer(container) {
        if (container.dataset.mt) return;
        container.dataset.mt = '1';
        for (const [type, selector] of Object.entries(SELECTORS)) {
            container.querySelectorAll(selector).forEach(link => {
                const html = builders[type](link);
                if (html) link.insertAdjacentHTML('afterend', html);
            });
        }
    }

    function scanAll() {
        document.querySelectorAll(MSG_SELECTOR).forEach(processContainer);
    }

    document.head.insertAdjacentHTML('beforeend', `<style>
        [data-mt] video, [data-mt] iframe { border-radius:6px; }
    </style>`);

    scanAll();
    new MutationObserver(scanAll).observe(document.body, { childList: true, subtree: true });

})();

// Un problème ? Une suggestion ?
// N'hésitez pas à contacter Knifos !
