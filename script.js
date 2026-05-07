(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const header = $(".header");
  const nav = $("#nav");
  const navToggle = $(".navToggle");
  const navLinks = $$(".nav__link");

  const setStuck = () => {
    const stuck = window.scrollY > 6;
    header?.setAttribute("data-stuck", String(stuck));
  };

  const setActiveSection = () => {
    const ids = navLinks
      .map((a) => a.getAttribute("href"))
      .filter((h) => h && h.startsWith("#"))
      .map((h) => h.slice(1));

    const points = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean)
      .map((el) => {
        const rect = el.getBoundingClientRect();
        const top = rect.top + window.scrollY;
        return { id: el.id, top };
      })
      .sort((a, b) => a.top - b.top);

    const y = window.scrollY + 120;
    let active = points[0]?.id ?? "";
    for (const p of points) {
      if (y >= p.top) active = p.id;
    }

    for (const a of navLinks) {
      const id = a.getAttribute("href")?.slice(1);
      if (!id) continue;
      if (id === active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
  };

  const closeNav = () => {
    if (!nav || !navToggle) return;
    nav.removeAttribute("data-open");
    navToggle.setAttribute("aria-expanded", "false");
  };

  const openNav = () => {
    if (!nav || !navToggle) return;
    nav.setAttribute("data-open", "true");
    navToggle.setAttribute("aria-expanded", "true");
  };

  navToggle?.addEventListener("click", () => {
    const open = nav?.getAttribute("data-open") === "true";
    if (open) closeNav();
    else openNav();
  });

  nav?.addEventListener("click", (e) => {
    const a = e.target?.closest?.("a");
    if (!a) return;
    closeNav();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeNav();
  });

  document.addEventListener("click", (e) => {
    if (!nav || !navToggle) return;
    const isInside = nav.contains(e.target) || navToggle.contains(e.target);
    if (!isInside) closeNav();
  });

  window.addEventListener("scroll", () => {
    setStuck();
    setActiveSection();
  }, { passive: true });

  window.addEventListener("resize", () => {
    const mobile = window.matchMedia("(max-width: 720px)").matches;
    if (!mobile) closeNav();
  });

  // Footer year
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Contact form (demo)
  const form = $("#contactForm");
  const toast = $("#toast");
  const fillDemo = $("#fillDemo");
  const fields = {
    name: $("#name"),
    email: $("#email"),
    message: $("#message"),
  };

  const setError = (key, msg) => {
    const el = fields[key];
    const hint = document.querySelector(`[data-error-for="${key}"]`);
    if (hint) hint.textContent = msg || "";
    if (el) {
      if (msg) el.setAttribute("aria-invalid", "true");
      else el.removeAttribute("aria-invalid");
    }
  };

  const showToast = (msg, ok = true) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.toggle("toast--ok", ok);
    toast.classList.toggle("toast--bad", !ok);
    toast.setAttribute("data-show", "true");
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => toast.removeAttribute("data-show"), 3200);
  };

  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim());

  const validate = () => {
    let ok = true;
    const name = String(fields.name?.value ?? "").trim();
    const email = String(fields.email?.value ?? "").trim();
    const message = String(fields.message?.value ?? "").trim();

    if (name.length < 2) {
      setError("name", "이름은 2자 이상 입력해 주세요.");
      ok = false;
    } else setError("name", "");

    if (!isEmail(email)) {
      setError("email", "올바른 이메일 형식을 입력해 주세요.");
      ok = false;
    } else setError("email", "");

    if (message.length < 10) {
      setError("message", "메시지는 10자 이상 입력해 주세요.");
      ok = false;
    } else setError("message", "");

    return ok;
  };

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validate()) {
      showToast("입력값을 확인해 주세요.", false);
      const firstBad = form.querySelector('[aria-invalid="true"]');
      firstBad?.focus?.();
      return;
    }
    showToast("전송 완료! (데모) 곧 답장 드릴게요.", true);
    form.reset();
    setError("name", "");
    setError("email", "");
    setError("message", "");
  });

  for (const k of Object.keys(fields)) {
    fields[k]?.addEventListener("input", () => validate(), { passive: true });
  }

  fillDemo?.addEventListener("click", () => {
    if (fields.name) fields.name.value = "홍길동";
    if (fields.email) fields.email.value = "hello@example.com";
    if (fields.message) fields.message.value = "안녕하세요! 포트폴리오를 보고 연락드립니다. 협업 가능할까요?";
    validate();
    showToast("데모 입력을 채웠어요. 전송을 눌러보세요.", true);
    fields.name?.focus?.();
  });

  // Starfield canvas
  const canvas = $("#stars");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canvas instanceof HTMLCanvasElement) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const DPR = () => Math.min(2, window.devicePixelRatio || 1);
    let w = 0, h = 0, dpr = DPR();
    let raf = 0;
    let stars = [];

    const rand = (a, b) => a + Math.random() * (b - a);

    const resize = () => {
      dpr = DPR();
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const density = Math.max(120, Math.floor((w * h) / 9000));
      stars = Array.from({ length: density }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: rand(0.6, 1.8),
        a: rand(0.15, 0.9),
        tw: rand(0.002, 0.010),
        sp: rand(0.02, 0.10),
      }));
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);

      // subtle fog layers
      const g1 = ctx.createRadialGradient(w * 0.2, h * 0.15, 10, w * 0.2, h * 0.15, Math.max(w, h) * 0.9);
      g1.addColorStop(0, "rgba(217,166,255,0.08)");
      g1.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);

      const g2 = ctx.createRadialGradient(w * 0.85, h * 0.18, 10, w * 0.85, h * 0.18, Math.max(w, h) * 0.9);
      g2.addColorStop(0, "rgba(127,241,255,0.06)");
      g2.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, w, h);

      for (const s of stars) {
        const pulse = 0.35 + 0.65 * Math.sin((t * 0.001) * (0.6 + s.tw * 110) + s.x * 0.01);
        const alpha = Math.max(0, Math.min(1, s.a * (0.55 + pulse * 0.45)));

        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (!reduceMotion) {
          s.y += s.sp;
          if (s.y > h + 2) {
            s.y = -2;
            s.x = Math.random() * w;
          }
        }
      }

      if (!reduceMotion) raf = requestAnimationFrame(draw);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      resize();
      raf = requestAnimationFrame(draw);
    };

    window.addEventListener("resize", start);
    start();
  }

  // initial paint
  setStuck();
  setActiveSection();
})();

