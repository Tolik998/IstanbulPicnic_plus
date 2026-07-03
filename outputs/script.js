(() => {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  $("#year").textContent = new Date().getFullYear();

  const header = $("#header");
  const onScroll = () => header.classList.toggle("scrolled", scrollY > 30);
  onScroll();
  addEventListener("scroll", onScroll, { passive: true });

  const burger = $("#burger");
  const nav = $("#nav");
  burger.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    burger.classList.toggle("open", open);
  });
  $$("#nav a").forEach((a) => a.addEventListener("click", () => {
    nav.classList.remove("open");
    burger.classList.remove("open");
  }));

  const status = $("#status");
  const statusText = $("#statusText");
  const hour = new Date().getHours();
  const open = hour >= 8 && hour < 23;
  status.classList.toggle("open", open);
  statusText.textContent = open ? "Открыто" : "Закрыто";

  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      });
    }, { threshold: .12, rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach((el) => io.observe(el));
  } else {
    $$(".reveal").forEach((el) => el.classList.add("in"));
  }

  if (fine && !reduce) {
    const cursor = $("#cursor");
    const dot = $("#cursorDot");
    const label = $("#cursorLabel");
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    addEventListener("mousemove", (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    }, { passive: true });
    const loop = () => {
      cx += (mx - cx) * .16;
      cy += (my - cy) * .16;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    loop();
    $$("a, button, .menu-item, [data-cursor]").forEach((el) => {
      el.addEventListener("mouseenter", () => {
        const text = el.dataset.cursor || "открыть";
        label.textContent = text;
        cursor.classList.add("label");
      });
      el.addEventListener("mouseleave", () => {
        cursor.classList.remove("label");
        label.textContent = "";
      });
    });

    $$(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .28}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`;
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });

    const preview = $("#menuPreview");
    const previewImg = $("#menuPreviewImg");
    let px = 0, py = 0, tx = 0, ty = 0, active = false;
    $$(".menu-item").forEach((item) => {
      item.addEventListener("mouseenter", () => {
        previewImg.src = item.dataset.img;
        preview.classList.add("on");
        active = true;
      });
      item.addEventListener("mouseleave", () => {
        preview.classList.remove("on");
        active = false;
      });
    });
    addEventListener("mousemove", (e) => {
      tx = e.clientX + 44;
      ty = e.clientY;
    }, { passive: true });
    const follow = () => {
      px += (tx - px) * .12;
      py += (ty - py) * .12;
      if (active) preview.style.transform = `translate(${px}px, ${py}px) translate(-50%, -50%) scale(1)`;
      requestAnimationFrame(follow);
    };
    follow();
  }

  let selectedZone = "Завтрак у окна";
  const zoneText = $("#zoneText");
  $$(".zone").forEach((zone) => {
    const activate = () => {
      selectedZone = zone.dataset.zone;
      zoneText.textContent = zone.dataset.text;
      $$(".zone").forEach((z) => z.classList.toggle("active", z === zone));
    };
    zone.addEventListener("mouseenter", activate);
    zone.addEventListener("focus", activate);
    zone.addEventListener("click", () => {
      activate();
      $("#order").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    });
  });

  const form = $("#orderForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#fName").value.trim();
    const phone = $("#fPhone").value.trim();
    const time = $("#fTime").value;
    const guests = $("#fGuests").value;
    const comment = $("#fComment").value.trim();
    if (!name || !phone) {
      (!name ? $("#fName") : $("#fPhone")).focus();
      return;
    }
    const msg = [
      "Здравствуйте! Хочу оформить заказ или бронь в Istanbul Picnic.",
      `Имя: ${name}`,
      `Телефон: ${phone}`,
      `Дата и время: ${time || "уточню"}`,
      `Гостей: ${guests || "2"}`,
      `Зона: ${selectedZone}`,
      `Комментарий: ${comment || "без комментария"}`
    ].join("\n");
    open(`https://wa.me/77716242523?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  });

  if (!reduce) {
    const canvas = $("#steam");
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1, parts = [], running = true, last = 0;
    const count = innerWidth < 700 ? 14 : 28;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(devicePixelRatio || 1, 1.35);
      w = canvas.width = Math.max(1, Math.floor(r.width * dpr));
      h = canvas.height = Math.max(1, Math.floor(r.height * dpr));
      canvas.style.width = `${r.width}px`;
      canvas.style.height = `${r.height}px`;
    };
    const make = () => ({
      x: Math.random() * w,
      y: h * (.55 + Math.random() * .65),
      r: (34 + Math.random() * 90) * dpr,
      vy: (.16 + Math.random() * .42) * dpr,
      vx: (Math.random() - .5) * .2 * dpr,
      a: .018 + Math.random() * .045,
      c: Math.random() > .5 ? "214,161,74" : "28,107,85"
    });
    resize();
    parts = Array.from({ length: count }, make);
    let resizeQueued = false;
    addEventListener("resize", () => {
      if (resizeQueued) return;
      resizeQueued = true;
      requestAnimationFrame(() => {
        resize();
        resizeQueued = false;
      });
    }, { passive: true });
    new IntersectionObserver(([entry]) => { running = entry.isIntersecting; }, { threshold: .05 }).observe($(".hero"));
    document.addEventListener("visibilitychange", () => { running = !document.hidden; });
    const draw = (now) => {
      requestAnimationFrame(draw);
      if (!running || now - last < 33) return;
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.y -= p.vy; p.x += p.vx;
        if (p.y + p.r < 0) Object.assign(p, make(), { y: h + p.r });
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(${p.c},${p.a})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    requestAnimationFrame(draw);
  }
})();
