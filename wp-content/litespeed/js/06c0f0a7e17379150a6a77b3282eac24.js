(function() {
    'use strict';
    var C = window.STL || {};
    var d = document,
        w = window;

    function cookie(name, value, days) {
        if (value === undefined) {
            var m = d.cookie.match('(?:^|; )' + name + '=([^;]*)');
            return m ? decodeURIComponent(m[1]) : null
        }
        var e = new Date();
        e.setTime(e.getTime() + days * 864e5);
        d.cookie = name + '=' + encodeURIComponent(value) + ';expires=' + e.toUTCString() + ';path=/;SameSite=Lax' + (location.protocol === 'https:' ? ';Secure' : '')
    }

    function qp(k) {
        try {
            return new URLSearchParams(location.search).get(k) || ''
        } catch (e) {
            return ''
        }
    }

    function store(k, v) {
        try {
            if (v === undefined) return w.localStorage.getItem(k);
            w.localStorage.setItem(k, v)
        } catch (e) {
            return null
        }
    }

    function clean(s) {
        return String(s || '').replace(/[|]/g, ' ').slice(0, 100)
    }
    var MAP = [
        [/chatgpt|openai/, 'ChatGPT', 'ai'],
        [/perplexity/, 'Perplexity', 'ai'],
        [/gemini|bard/, 'Gemini', 'ai'],
        [/claude|anthropic/, 'Claude', 'ai'],
        [/copilot/, 'Copilot', 'ai'],
        [/deepseek/, 'DeepSeek', 'ai'],
        [/meta\.ai/, 'Meta AI', 'ai'],
        [/google/, 'Google', 'organic'],
        [/bing/, 'Bing', 'organic'],
        [/yahoo/, 'Yahoo', 'organic'],
        [/duckduckgo/, 'DuckDuckGo', 'organic'],
        [/yandex/, 'Yandex', 'organic'],
        [/facebook|(^|\.)fb\.(com|me)$|^fb$/, 'Facebook', 'social'],
        [/instagram|^ig$/, 'Instagram', 'social'],
        [/tiktok/, 'TikTok', 'social'],
        [/youtube|youtu\.be/, 'YouTube', 'social'],
        [/pinterest/, 'Pinterest', 'social'],
        [/whatsapp|(^|\.)wa\.me$|l\.wl\.co/, 'WhatsApp', 'social'],
        [/twitter|(^|\.)t\.co$|(^|\.)x\.com$/, 'X', 'social'],
        [/linkedin|lnkd/, 'LinkedIn', 'social']
    ];

    function match(s) {
        for (var i = 0; i < MAP.length; i++) {
            if (MAP[i][0].test(s)) return MAP[i]
        }
        return null
    }

    function classify() {
        var us = qp('utm_source').toLowerCase(),
            um = qp('utm_medium').toLowerCase(),
            uc = qp('utm_campaign');
        var host = '',
            own = location.hostname.replace(/^www\./, '');
        try {
            if (d.referrer) host = new URL(d.referrer).hostname.replace(/^www\./, '').toLowerCase();
        } catch (e) {}
        if (qp('gclid') || qp('gbraid') || qp('wbraid')) return ['Google Ads', 'paid', uc];
        if (!us && qp('fbclid')) us = (host.indexOf('instagram') > -1) ? 'instagram' : 'facebook';
        if (us) {
            var m = match(us),
                medium = m ? m[2] : 'referral';
            if (/cpc|ppc|paid|ads?$/.test(um)) medium = 'paid';
            return [m ? m[1] : us, medium, uc]
        }
        var internal = host && (host === own || host.slice(-own.length - 1) === '.' + own);
        if (host && !internal) {
            var m2 = match(host);
            return m2 ? [m2[1], m2[2], ''] : [host, 'referral', '']
        }
        if (!host) return ['Direct', 'none', ''];
        return null
    }(function attribute() {
        if (!cookie('stl_vid')) {
            var id = '';
            for (var i = 0; i < 16; i++) id += Math.floor(Math.random() * 16).toString(16);
            cookie('stl_vid', id, 365)
        }
        var src = classify();
        if (!src) return;
        var val = [clean(src[0]), clean(src[1]), clean(src[2]), clean(location.pathname)].join('|');
        var hasLt = cookie('stl_lt');
        if (src[0] === 'Direct') {
            if (!hasLt) {
                cookie('stl_lt', val, 30)
            }
        } else {
            cookie('stl_lt', val, 30)
        }
        if (!cookie('stl_ft')) cookie('stl_ft', val, 180);
    })();

    function send(event, label) {
        if (C.staff) return;
        var body = JSON.stringify({
            e: event,
            p: location.pathname,
            l: label || ''
        });
        var url = C.rest + 'e';
        try {
            if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], {
                    type: 'application/json'
                }))) return
        } catch (e) {}
        try {
            fetch(url, {
                method: 'POST',
                body: body,
                keepalive: !0,
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json'
                }
            })
        } catch (e) {}
    }
    d.addEventListener('click', function(e) {
        var a = e.target.closest ? e.target.closest('a') : null;
        if (!a) return;
        var href = (a.getAttribute('href') || '').toLowerCase();
        var type = a.getAttribute('data-stl');
        if (!type) {
            if (href.indexOf('tel:') === 0) type = 'call_click';
            else if (/wa\.me|whatsapp\.com|whatsapp:\/\//.test(href)) type = 'whatsapp_click'
        }
        if (type === 'whatsapp_click' || type === 'call_click') {
            send(type, a.getAttribute('data-stl-label') || (a.textContent || '').trim().slice(0, 60))
        }
    }, !0);
    var toc = d.querySelector('.stl-toc');
    if (toc && 'IntersectionObserver' in w) {
        var links = toc.querySelectorAll('a');
        var map = {};
        Array.prototype.forEach.call(links, function(l) {
            map[decodeURIComponent(l.getAttribute('href').slice(1))] = l
        });
        var io = new IntersectionObserver(function(entries) {
            entries.forEach(function(en) {
                if (en.isIntersecting && map[en.target.id]) {
                    Array.prototype.forEach.call(links, function(l) {
                        l.classList.remove('is-active')
                    });
                    map[en.target.id].classList.add('is-active')
                }
            })
        }, {
            rootMargin: '-20% 0px -70% 0px'
        });
        Object.keys(map).forEach(function(id) {
            var el = d.getElementById(id);
            if (el) io.observe(el);
        });
        if (w.innerWidth < 1200) {
            var det = toc.querySelector('details');
            if (det) det.open = !1
        }
    }
    var modal = d.getElementById('stl-modal');
    if (!modal) return;
    var form = modal.querySelector('.stl-form');
    var title = modal.querySelector('.stl-modal__title');
    var text = modal.querySelector('.stl-modal__text');
    var msg = modal.querySelector('.stl-form__msg');
    var opened = 0,
        trigger = '',
        lastFocus = null;

    function open(kind) {
        trigger = kind || 'button';
        if (kind === 'exit') {
            title.textContent = C.popupTitle;
            text.textContent = C.popupText
        } else {
            title.textContent = C.formTitle;
            text.textContent = C.formText
        }
        if (C.product && form.message && !form.message.value) form.message.value = 'Product: ' + C.product;
        lastFocus = d.activeElement;
        modal.hidden = !1;
        requestAnimationFrame(function() {
            modal.classList.add('is-open')
        });
        d.documentElement.classList.add('stl-lock');
        opened = Date.now();
        setTimeout(function() {
            var f = form.querySelector('input[name="name"]');
            if (f) f.focus();
        }, 60)
    }

    function close() {
        modal.classList.remove('is-open');
        d.documentElement.classList.remove('stl-lock');
        setTimeout(function() {
            modal.hidden = !0
        }, 200);
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    d.addEventListener('click', function(e) {
        var o = e.target.closest ? e.target.closest('[data-stl-open]') : null;
        if (o) {
            e.preventDefault();
            open(o.getAttribute('data-stl-open'));
            return
        }
        if (e.target.closest && e.target.closest('[data-stl-close]')) close();
    });
    d.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && !modal.hidden) close();
        if (e.key === 'Tab' && !modal.hidden) {
            var f = modal.querySelectorAll('button,input,select,textarea,a[href]');
            var first = f[0],
                last = f[f.length - 1];
            if (e.shiftKey && d.activeElement === first) {
                e.preventDefault();
                last.focus()
            } else if (!e.shiftKey && d.activeElement === last) {
                e.preventDefault();
                first.focus()
            }
        }
    });
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        var btn = form.querySelector('.stl-btn');
        var data = {};
        Array.prototype.forEach.call(form.elements, function(el) {
            if (el.name) data[el.name] = el.value
        });
        if (!data.name.trim() || data.phone.replace(/\D/g, '').length < 10) {
            msg.className = 'stl-form__msg is-err';
            msg.textContent = 'Please enter your name and a valid phone number.';
            return
        }
        data.t = Date.now() - opened;
        data.trigger = trigger;
        data.p = location.pathname;
        btn.disabled = !0;
        btn.textContent = 'Sending…';
        fetch(C.rest + 'quote', {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        }).then(function(r) {
            return r.json().then(function(j) {
                return {
                    ok: r.ok,
                    j: j
                }
            })
        }).then(function(res) {
            if (res.ok && res.j.ok) {
                form.classList.add('is-done');
                msg.className = 'stl-form__msg is-ok';
                msg.textContent = res.j.msg || 'Thank you!';
                store('stl_popup_done', String(Date.now()));
                form.reset()
            } else {
                msg.className = 'stl-form__msg is-err';
                msg.textContent = (res.j && res.j.msg) || 'Something went wrong. Please message us on WhatsApp.'
            }
        }).catch(function() {
            msg.className = 'stl-form__msg is-err';
            msg.textContent = 'Network error. Please message us on WhatsApp.'
        }).then(function() {
            btn.disabled = !1;
            btn.textContent = 'Send Request'
        })
    });
    if (!C.popup) return;
    var wait = (C.popupDays || 3) * 864e5;

    function recently() {
        var t = parseInt(store('stl_popup_seen') || '0', 10);
        var done = parseInt(store('stl_popup_done') || '0', 10);
        return (Date.now() - t < wait) || (Date.now() - done < 30 * 864e5)
    }
    var armed = !1,
        fired = !1,
        start = Date.now();
    setTimeout(function() {
        armed = !0
    }, 8000);

    function fire() {
        if (fired || !armed || recently() || !modal.hidden) return;
        fired = !0;
        store('stl_popup_seen', String(Date.now()));
        open('exit')
    }
    d.addEventListener('mouseout', function(e) {
        if (!e.relatedTarget && e.clientY <= 5 && w.innerWidth > 1024) fire();
    });
    var lastY = w.scrollY,
        lastT = Date.now(),
        maxDepth = 0;
    w.addEventListener('scroll', function() {
        if (w.innerWidth > 1024) return;
        var y = w.scrollY,
            now = Date.now(),
            h = d.documentElement.scrollHeight - w.innerHeight;
        if (h > 0) maxDepth = Math.max(maxDepth, y / h);
        var speed = (lastY - y) / Math.max(1, now - lastT);
        if (maxDepth > 0.5 && speed > 2.5 && y < h * 0.4 && now - start > 20000) fire();
        lastY = y;
        lastT = now
    }, {
        passive: !0
    });
    d.addEventListener('visibilitychange', function() {
        if (d.visibilityState === 'visible' && Date.now() - start > 45000 && maxDepth > 0.3) fire();
    })
})();