/* ==========================================================================
   main.js — 交互逻辑
   模块：主题切换 / 导航 / 滚动效果 / 数字动画 / 复制 / 回到顶部
   ========================================================================== */

(function () {
  'use strict';

  var STORAGE_KEY = 'vgs-theme';

  /* ------------------------------------------------------------------
   * 工具
   * ------------------------------------------------------------------ */
  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function $$(selector, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(selector));
  }

  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ------------------------------------------------------------------
   * 主题
   * 优先级：localStorage > 系统偏好 > 默认深色
   * ------------------------------------------------------------------ */
  var Theme = {
    init: function () {
      var saved = null;
      try {
        saved = localStorage.getItem(STORAGE_KEY);
      } catch (e) {
        saved = null;
      }

      var initial = saved || 'dark';

      this.apply(initial);

      var toggle = $('#themeToggle');
      if (!toggle) return;

      var self = this;
      toggle.addEventListener('click', function () {
        var next = self.current() === 'dark' ? 'light' : 'dark';
        self.apply(next);
        try {
          localStorage.setItem(STORAGE_KEY, next);
        } catch (e) {
          /* 隐私模式下忽略存储失败 */
        }
      });
    },

    current: function () {
      return document.documentElement.getAttribute('data-theme') === 'light'
        ? 'light'
        : 'dark';
    },

    apply: function (theme) {
      document.documentElement.setAttribute('data-theme', theme);
    }
  };

  /* ------------------------------------------------------------------
   * 移动端导航
   * ------------------------------------------------------------------ */
  var Nav = {
    init: function () {
      var toggle = $('#navToggle');
      var nav = $('#siteNav');
      if (!toggle || !nav) return;

      var self = this;

      toggle.addEventListener('click', function () {
        var open = toggle.getAttribute('aria-expanded') === 'true';
        self.setOpen(!open);
      });

      // 点击导航项后关闭
      $$('a', nav).forEach(function (link) {
        link.addEventListener('click', function () {
          self.setOpen(false);
        });
      });

      // 回到桌面宽度时自动收起
      window.addEventListener('resize', function () {
        if (window.innerWidth > 820) self.setOpen(false);
      });

      // Esc 关闭
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') self.setOpen(false);
      });
    },

    setOpen: function (open) {
      var toggle = $('#navToggle');
      var nav = $('#siteNav');
      if (!toggle || !nav) return;

      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '关闭导航菜单' : '打开导航菜单');
      nav.classList.toggle('is-open', open);
    }
  };

  /* ------------------------------------------------------------------
   * 头部滚动状态 + 当前章节高亮 + 回到顶部
   * ------------------------------------------------------------------ */
  var ScrollEffects = {
    init: function () {
      var header = $('#siteHeader');
      var backToTop = $('#backToTop');
      var sections = $$('main section[id]');
      var navLinks = $$('.site-nav a');

      var ticking = false;

      function update() {
        var y = window.scrollY || window.pageYOffset;

        if (header) {
          header.classList.toggle('is-scrolled', y > 8);
        }

        if (backToTop) {
          backToTop.hidden = y < 400;
        }

        // 章节高亮：取最后一个已经滚过顶部的章节
        var currentId = '';
        for (var i = 0; i < sections.length; i++) {
          var sec = sections[i];
          if (sec.id === 'top') continue; // hero 不作为高亮目标
          if (sec.offsetTop - 140 <= y) currentId = sec.id;
        }

        navLinks.forEach(function (link) {
          var href = link.getAttribute('href') || '';
          link.classList.toggle('is-active', href === '#' + currentId);
        });

        ticking = false;
      }

      window.addEventListener('scroll', function () {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      }, { passive: true });

      update();

      if (backToTop) {
        backToTop.addEventListener('click', function () {
          window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion() ? 'auto' : 'smooth'
          });
        });
      }
    }
  };

  /* ------------------------------------------------------------------
   * 滚动出现动画
   * ------------------------------------------------------------------ */
  var Reveal = {
    init: function () {
      var items = $$('.reveal');
      if (!items.length) return;

      // 不支持 IntersectionObserver 时直接显示
      if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
        items.forEach(function (el) {
          el.classList.add('is-visible');
        });
        return;
      }

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          // 同屏内依次延迟，避免同时弹出
          var delay = parseInt(el.getAttribute('data-delay') || '0', 10);
          setTimeout(function () {
            el.classList.add('is-visible');
          }, delay);
          observer.unobserve(el);
        });
      }, {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px'
      });

      // 给同组元素分配递进延迟
      var groups = {};
      items.forEach(function (el) {
        var parent = el.parentElement;
        var key = parent ? (parent.className || 'root') : 'root';
        groups[key] = (groups[key] || 0) + 1;
        el.setAttribute('data-delay', String(Math.min(groups[key] - 1, 5) * 70));
        observer.observe(el);
      });
    }
  };

  /* ------------------------------------------------------------------
   * 数字滚动
   * ------------------------------------------------------------------ */
  var Counters = {
    init: function () {
      var els = $$('[data-count-to]');
      if (!els.length) return;

      if (!('IntersectionObserver' in window) || prefersReducedMotion()) {
        els.forEach(function (el) {
          el.textContent = (el.getAttribute('data-count-to') || '0') +
            (el.getAttribute('data-suffix') || '');
        });
        return;
      }

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          Counters.run(entry.target);
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.5 });

      els.forEach(function (el) {
        observer.observe(el);
      });
    },

    run: function (el) {
      var target = parseInt(el.getAttribute('data-count-to') || '0', 10);
      var suffix = el.getAttribute('data-suffix') || '';
      var duration = 1100;
      var start = null;

      function step(timestamp) {
        if (start === null) start = timestamp;
        var progress = Math.min((timestamp - start) / duration, 1);
        // easeOutCubic
        var eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (progress < 1) {
          window.requestAnimationFrame(step);
        } else {
          el.textContent = target + suffix;
        }
      }

      window.requestAnimationFrame(step);
    }
  };

  /* ------------------------------------------------------------------
   * Toast 提示
   * ------------------------------------------------------------------ */
  var Toast = {
    timer: null,

    show: function (message, duration) {
      var el = $('#toast');
      if (!el) return;

      el.textContent = message;
      el.classList.add('is-visible');

      if (this.timer) clearTimeout(this.timer);
      var self = this;
      this.timer = setTimeout(function () {
        el.classList.remove('is-visible');
        self.timer = null;
      }, duration || 2200);
    }
  };

  /* ------------------------------------------------------------------
   * 复制邮箱
   * ------------------------------------------------------------------ */
  var Copy = {
    init: function () {
      var btn = $('#copyEmail');
      if (!btn) return;

      btn.addEventListener('click', function () {
        var email = btn.getAttribute('data-email') || '';
        if (!email) return;

        Copy.text(email).then(function () {
          Toast.show('邮箱已复制：' + email);
        }).catch(function () {
          Toast.show('复制失败，邮箱：' + email, 3200);
        });
      });
    },

    text: function (value) {
      // 优先使用现代剪贴板 API
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(value);
      }

      // 回退方案：临时 textarea
      return new Promise(function (resolve, reject) {
        try {
          var ta = document.createElement('textarea');
          ta.value = value;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.top = '-9999px';
          document.body.appendChild(ta);
          ta.select();
          ta.setSelectionRange(0, ta.value.length);
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          ok ? resolve() : reject(new Error('copy failed'));
        } catch (err) {
          reject(err);
        }
      });
    }
  };

  /* ------------------------------------------------------------------
   * 年份
   * ------------------------------------------------------------------ */
  var Footer = {
    init: function () {
      var yearEl = $('#year');
      if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
      }
    }
  };

  /* ------------------------------------------------------------------
   * 启动
   * ------------------------------------------------------------------ */
  function boot() {
    document.documentElement.classList.remove('no-js');
    Theme.init();
    Nav.init();
    ScrollEffects.init();
    Reveal.init();
    Counters.init();
    Copy.init();
    Footer.init();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
