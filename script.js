/* =========================================================
   JB TECH SERVICES · site script
   - mobile menu and services sub-menu
   - card slider
   - background videos (hero and closing banner)
   - enquiry forms sent through EmailJS
   - current year in footer
   ========================================================= */
(function () {
    'use strict';

    /* ---------- Mobile menu ---------- */
    var toggle = document.querySelector('.menu-toggle');
    var menu = document.getElementById('site-menu');

    if (toggle && menu) {
        var setOpen = function (open) {
            menu.classList.toggle('open', open);
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        };
        toggle.addEventListener('click', function () {
            setOpen(!menu.classList.contains('open'));
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && menu.classList.contains('open')) {
                setOpen(false);
                toggle.focus();
            }
        });
        menu.addEventListener('click', function (e) {
            if (e.target.closest('a')) { setOpen(false); }
        });
    }

    /* ---------- Services sub-menu ---------- */
    var subToggle = document.querySelector('.sub-toggle');

    if (subToggle) {
        var subItem = subToggle.parentNode;
        var setSub = function (open) {
            subItem.classList.toggle('open', open);
            subToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        };
        subToggle.addEventListener('click', function () {
            setSub(!subItem.classList.contains('open'));
        });
        subItem.addEventListener('focusout', function (e) {
            if (e.relatedTarget && !subItem.contains(e.relatedTarget)) { setSub(false); }
        });
        document.addEventListener('click', function (e) {
            if (!subItem.contains(e.target)) { setSub(false); }
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') { setSub(false); }
        });
    }

    /* ---------- Card slider ---------- */
    Array.prototype.forEach.call(document.querySelectorAll('.slider'), function (slider) {
        var buttons = slider.parentNode.querySelectorAll('.slide-nav button');
        var refresh = function () {
            var end = slider.scrollWidth - slider.clientWidth;
            buttons[0].disabled = slider.scrollLeft <= 4;
            buttons[1].disabled = slider.scrollLeft >= end - 4;
        };
        Array.prototype.forEach.call(buttons, function (button) {
            button.addEventListener('click', function () {
                var step = slider.children[1].offsetLeft - slider.children[0].offsetLeft;
                slider.scrollBy({ left: step * Number(button.getAttribute('data-dir')), behavior: 'smooth' });
            });
        });
        slider.addEventListener('scroll', refresh);
        window.addEventListener('resize', refresh);
        refresh();
    });

    /* ---------- Background videos ----------
       Loaded only when they come into view. Visitors who ask for less
       motion or less data see the still picture instead. */
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var saver = navigator.connection && navigator.connection.saveData;

    if (!calm && !saver && 'IntersectionObserver' in window) {
        var icon = function (path) {
            return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' + path + '"/></svg>';
        };
        var watcher = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                var video = entry.target;
                if (!entry.isIntersecting) { video.pause(); return; }
                if (!video.src) { video.src = video.getAttribute('data-src'); }
                if (!video.stopped) {
                    var started = video.play();
                    if (started) { started.catch(function () { /* still picture stays */ }); }
                }
            });
        }, { rootMargin: '200px' });

        Array.prototype.forEach.call(document.querySelectorAll('.bg-video'), function (video) {
            var button = document.createElement('button');
            var label = function () {
                button.setAttribute('aria-label', video.stopped ? 'Play background video' : 'Pause background video');
                button.innerHTML = icon(video.stopped ? 'M8 5v14l11-7z' : 'M7 5h4v14H7zM13 5h4v14h-4z');
            };
            video.muted = true;
            button.type = 'button';
            button.className = 'video-toggle';
            button.addEventListener('click', function () {
                video.stopped = !video.stopped;
                if (video.stopped) { video.pause(); } else { video.play(); }
                label();
            });
            label();
            video.parentNode.appendChild(button);
            watcher.observe(video);
        });
    }

    /* ---------- Footer year ---------- */
    var year = document.querySelectorAll('[data-year]');
    for (var i = 0; i < year.length; i++) {
        year[i].textContent = String(new Date().getFullYear());
    }

    /* ---------- Preselect service from ?service= ---------- */
    try {
        var wanted = new URLSearchParams(window.location.search).get('service');
        var select = document.getElementById('service');
        if (wanted && select) {
            for (var j = 0; j < select.options.length; j++) {
                if (select.options[j].value === wanted) { select.selectedIndex = j; }
            }
        }
    } catch (err) { /* old browser: ignore */ }

    /* ---------- Enquiry forms (EmailJS) ----------
       Existing JB TECH SERVICES EmailJS account.
       Do not change these values. */
    var EMAILJS_PUBLIC_KEY = 'nT6VAsPKFWv9SyMRl';
    var EMAILJS_SERVICE_ID = 'service_c5qzx6m';
    var EMAILJS_TEMPLATE_ID = 'template_npaqjwo';

    var forms = document.querySelectorAll('form.js-enquiry');
    if (!forms.length) { return; }

    if (typeof emailjs !== 'undefined') {
        emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
    }

    var showStatus = function (box, message, ok) {
        if (!box) { return; }
        box.style.display = 'block';
        box.style.background = ok ? '#e8f7ee' : '#fff0f0';
        box.style.color = ok ? '#176b3a' : '#a52828';
        box.style.border = ok ? '1px solid #b7e4c7' : '1px solid #f0b8b8';
        box.textContent = message;
    };

    Array.prototype.forEach.call(forms, function (form) {
        var button = form.querySelector('button[type="submit"]');
        var status = form.querySelector('.form-status');
        var label = button ? button.textContent : '';

        form.addEventListener('submit', function (event) {
            event.preventDefault();
            if (button && button.disabled) { return; }

            if (typeof emailjs === 'undefined') {
                showStatus(status, 'The enquiry service could not load. Please message us on WhatsApp at +91 90171 25139.', false);
                return;
            }

            if (button) {
                button.disabled = true;
                button.setAttribute('aria-busy', 'true');
                button.textContent = 'Sending...';
            }
            if (status) { status.style.display = 'none'; }

            emailjs.sendForm(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, form)
                .then(function () {
                    showStatus(status, 'Thank you! Your enquiry has been sent. We will contact you within one working day.', true);
                    form.reset();
                })
                .catch(function (error) {
                    console.error('EmailJS error:', error);
                    showStatus(status, 'Sorry, your enquiry could not be sent. Please try again or message us on WhatsApp at +91 90171 25139.', false);
                })
                .then(function () {
                    if (button) {
                        button.disabled = false;
                        button.removeAttribute('aria-busy');
                        button.textContent = label;
                    }
                });
        });
    });
}());
