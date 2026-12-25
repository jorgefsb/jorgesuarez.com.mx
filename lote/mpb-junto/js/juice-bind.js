/* Binder MPB para juice 1.0.1. El menu vive en el paquete. Sin Stripe. */
(function (d) {
    'use strict';

    function J() {
        return window.JZ;
    }

    function paintButtons() {
        d.querySelectorAll('.btn-primary, .btn-cta').forEach(function (el) {
            el.classList.add('jz-antic');
            if (!el.hasAttribute('data-jz')) {
                el.setAttribute('data-jz', 'jz-tap');
            }
        });
    }

    /* El paquete le dice «Juice» al nivel de movimiento. Para quien visita es «Animación». */
    function nombrarAnimacion() {
        var jz = J();
        if (!jz || !jz.t) return;
        var base = jz.t;
        jz.t = function () {
            var t = base().slice();
            if (d.documentElement.lang === 'en') {
                t[7] = 'Animation';
            } else {
                t.splice(4, 4, 'Apagada', 'Discreta', 'Completa', 'Animación');
            }
            return t;
        };
        jz.paint();
    }

    /* Cada control sale una sola vez: sonido en la barra, animación en el pie. */
    function acomodarControles() {
        var dock = d.querySelector('.jz-dock');
        var pie = d.getElementById('mpb-controles');
        if (!dock || !pie) return;
        var tools = d.querySelector('.ps-bar .ps-tools');
        var sfx = d.querySelector('.jz-dock > .juice-sfx');
        if (sfx && tools && !tools.querySelector(':scope > .juice-sfx')) {
            tools.appendChild(sfx);
        } else if (sfx && tools) {
            sfx.remove();
        }
        dock.querySelectorAll('.jz-feel, .jz-panel__sfx').forEach(function (el) {
            el.remove();
        });
        pie.appendChild(dock);
        dock.querySelector('.jz-lvl').setAttribute('data-tip', 'Elige cuánto se anima la página');
        dock.querySelector('.jz-lvl').setAttribute('data-tip-en', 'Choose how much the page animates');
    }

    d.addEventListener('DOMContentLoaded', acomodarControles);
    d.addEventListener('DOMContentLoaded', nombrarAnimacion);
    d.addEventListener('DOMContentLoaded', paintButtons);
    d.addEventListener('mpb:paint', paintButtons);

    d.addEventListener('click', function (e) {
        var jz = J();
        if (!jz) return;
        var t = e.target;
        if (t.closest('.juice-sfx, .jz-lvl, .jz-feel, input[name=jz-level], [data-jz]')) return;
        var live = t.closest('[data-jz-moki], .jz-moki');
        if (live) {
            jz.snd('tap');
            jz.press(live);
            jz.hop(live);
            return;
        }
        var btn = t.closest('.btn, .chip, .card-clickable, .nav-toggle');
        if (btn) jz.press(btn);
    });

    d.addEventListener('focusin', function (e) {
        var jz = J();
        if (jz && e.target.matches && e.target.matches('input:not([type=hidden]), textarea, select')) {
            jz.look(e.target);
        }
    });

    d.addEventListener('focusout', function () {
        setTimeout(function () {
            var jz = J();
            var a = d.activeElement;
            if (jz && (!a || !a.matches || !a.matches('input,textarea,select'))) jz.look();
        }, 0);
    });

    d.addEventListener('mpb:copy', function (e) {
        var jz = J();
        if (!jz) return;
        var el = (e.detail && e.detail.el) || d.body;
        jz.play('jz-success', el, { x: e.clientX, y: e.clientY });
    });

    d.addEventListener('mpb:error', function (e) {
        var jz = J();
        if (!jz) return;
        jz.play('jz-error', (e.detail && e.detail.el) || d.body);
    });

    d.addEventListener('mpb:lang', function () {
        var jz = J();
        if (jz) jz.paint();
    });
})(document);
