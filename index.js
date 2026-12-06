document.addEventListener("DOMContentLoaded", () => {
  const htmlEl = document.documentElement;
  const bodyEl = document.body;

  const themeToggleBtn = document.getElementById("theme-toggle-button");
  const savedTheme = localStorage.getItem("portfolio_dark_mode");

  const syncDarkMode = (isDark) => {
    htmlEl.classList.toggle("dark", isDark);
    themeToggleBtn?.setAttribute("aria-pressed", String(isDark));
    localStorage.setItem("portfolio_dark_mode", isDark ? "dark" : "light");
  };

  if (savedTheme === "light") {
    syncDarkMode(false);
  } else if (savedTheme === "dark") {
    syncDarkMode(true);
  } else {
    syncDarkMode(htmlEl.classList.contains("dark"));
  }

  themeToggleBtn?.addEventListener("click", () => {
    syncDarkMode(!htmlEl.classList.contains("dark"));
  });

  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = Array.from(document.querySelectorAll("main section[id]"));

  const updateActiveNav = () => {
    const scrollPos = window.scrollY + 140;
    let currentId = sections[0]?.id || "";

    sections.forEach((sec) => {
      if (sec.offsetTop <= scrollPos) {
        currentId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute("href") || "";
      link.classList.toggle("active", href === `#${currentId}`);
    });
  };

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  updateActiveNav();

  const filterBtns = Array.from(document.querySelectorAll(".portfolio-filter"));
  const portfolioItems = Array.from(
    document.querySelectorAll("#portfolio-grid .portfolio-item"),
  );

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filterValue = btn.dataset.filter || "all";

      filterBtns.forEach((b) => {
        b.classList.remove("active", "bg-indigo-500", "text-white");
      });
      btn.classList.add("active");

      portfolioItems.forEach((item) => {
        const categories = (item.dataset.category || "").split(/\s+/);
        const shouldShow =
          filterValue === "all" || categories.includes(filterValue);
        item.classList.toggle("hidden", !shouldShow);
      });
    });
  });

  const track = document.getElementById("testimonials-track");
  const prevBtn = document.getElementById("prev-testimonial");
  const nextBtn = document.getElementById("next-testimonial");
  const dots = Array.from(
    document.querySelectorAll("#testimonial-dots .testimonial-dot"),
  );

  if (track && prevBtn && nextBtn) {
    let viewport = document.getElementById("testimonials-viewport");
    if (!viewport && track.parentElement) {
      viewport = document.createElement("div");
      viewport.id = "testimonials-viewport";
      viewport.className = "flex-1 overflow-hidden";
      track.parentElement.insertBefore(viewport, track);
      viewport.appendChild(track);
    }

    const cards = Array.from(track.querySelectorAll(".testimonial-card"));
    const totalCards = cards.length;
    let activeIndex = 0;
    let isMoving = false;

    cards.forEach((card) => {
      card.style.display = "";
      const img = card.querySelector("img");
      const nameEl = card.querySelector("h3");
      const fallbackText = (nameEl?.textContent || "").trim().slice(0, 6);
      if (img && img.parentElement) {
        img.addEventListener("error", () => {
          img.remove();
          img.parentElement.textContent = fallbackText;
        });
      }
    });

    const getStepWidth = () => {
      const firstCard = track.querySelector(".testimonial-card");
      if (!firstCard) return 0;
      const gap = parseFloat(getComputedStyle(track).gap) || 24;
      return firstCard.getBoundingClientRect().width + gap;
    };

    const syncDots = () => {
      dots.forEach((dot, idx) => {
        dot.classList.toggle("active", idx === activeIndex);
      });
    };

    const slideByOne = (dir, onComplete) => {
      if (isMoving || totalCards < 2) {
        if (onComplete) onComplete();
        return;
      }
      isMoving = true;

      const step = getStepWidth();
      const sign = dir === "prev" ? 1 : -1;

      if (dir === "prev") {
        const lastCard = track.lastElementChild;
        if (lastCard) {
          track.insertBefore(lastCard, track.firstElementChild);
          track.style.transition = "none";
          track.style.transform = `translateX(${-step}px)`;
          track.getBoundingClientRect();
        }
        track.style.transition =
          "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)";
        track.style.transform = "translateX(0px)";
        activeIndex = (activeIndex - 1 + totalCards) % totalCards;
        syncDots();
      } else {
        track.style.transition =
          "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)";
        track.style.transform = `translateX(${sign * step}px)`;
        activeIndex = (activeIndex + 1) % totalCards;
        syncDots();
      }

      const onDone = () => {
        track.removeEventListener("transitionend", onDone);
        if (dir === "next") {
          const firstCard = track.firstElementChild;
          if (firstCard) {
            track.style.transition = "none";
            track.appendChild(firstCard);
            track.style.transform = "translateX(0px)";
            track.getBoundingClientRect();
          }
        }
        track.style.transition =
          "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)";
        isMoving = false;
        if (onComplete) onComplete();
      };

      track.addEventListener("transitionend", onDone);
    };

    prevBtn.addEventListener("click", () => slideByOne("prev"));
    nextBtn.addEventListener("click", () => slideByOne("next"));

    dots.forEach((dot, idx) => {
      dot.addEventListener("click", () => {
        let diff = (idx - activeIndex + totalCards) % totalCards;
        const stepRun = () => {
          if (diff <= 0) return;
          diff -= 1;
          slideByOne("next", stepRun);
        };
        stepRun();
      });
    });

    syncDots();
  }

  const contactForm = document.getElementById("contact-form");
  const formStatus = document.getElementById("form-status");

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!formStatus) return;

    const nameInput = document.getElementById("full-name");
    const emailInput = document.getElementById("email");

    if (!nameInput?.value.trim() || !emailInput?.value.trim()) {
      formStatus.textContent = "من فضلك أدخل الاسم الكامل والبريد الإلكتروني.";
      formStatus.classList.remove("hidden", "text-emerald-400");
      formStatus.classList.add("text-rose-400");
      return;
    }

    formStatus.textContent = "تم استلام رسالتك بنجاح، سأتواصل معك قريباً.";
    formStatus.classList.remove("hidden", "text-rose-400");
    formStatus.classList.add("text-emerald-400");
    contactForm.reset();
  });

  const toggleBtn = document.getElementById("appearance-toggle-btn");
  const closeBtn = document.getElementById("appearance-close-btn");
  const drawer = document.getElementById("appearance-drawer");
  const backdrop = document.getElementById("appearance-backdrop");
  const fontBtns = Array.from(document.querySelectorAll(".font-option-btn"));
  const swatchBtns = Array.from(document.querySelectorAll(".theme-swatch-btn"));

  const openDrawer = () => {
    if (!drawer || !backdrop) return;
    backdrop.classList.remove("hidden");
    requestAnimationFrame(() => {
      backdrop.classList.remove("opacity-0");
      drawer.classList.remove("translate-x-full");
    });
  };

  const closeDrawer = () => {
    if (!drawer || !backdrop) return;
    drawer.classList.add("translate-x-full");
    backdrop.classList.add("opacity-0");
    setTimeout(() => {
      backdrop.classList.add("hidden");
    }, 250);
  };

  toggleBtn?.addEventListener("click", openDrawer);
  closeBtn?.addEventListener("click", closeDrawer);
  backdrop?.addEventListener("click", closeDrawer);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeDrawer();
  });

  const applyFont = (fontClass) => {
    bodyEl.classList.remove("font-alexandria", "font-tajawal", "font-cairo");
    bodyEl.classList.add(fontClass || "font-tajawal");
    localStorage.setItem("portfolio_font", fontClass || "font-tajawal");

    fontBtns.forEach((btn) => {
      const isSelected =
        btn.dataset.fontOption === (fontClass || "font-tajawal");
      btn.classList.toggle("active", isSelected);
      const check = btn.querySelector(".font-check-icon");
      if (check) {
        check.classList.toggle("hidden", !isSelected);
        check.classList.toggle("flex", isSelected);
      }
    });
  };

  const applyThemeColor = (colorHex) => {
    const color = colorHex || "#8b5cf6";
    htmlEl.style.setProperty("--color-primary", color);
    htmlEl.style.setProperty("--color-secondary", color);
    localStorage.setItem("portfolio_theme_color", color);

    swatchBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.themeColor === color);
    });
  };

  fontBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyFont(btn.dataset.fontOption));
  });

  swatchBtns.forEach((btn) => {
    btn.addEventListener("click", () =>
      applyThemeColor(btn.dataset.themeColor),
    );
  });

  applyFont(localStorage.getItem("portfolio_font") || "font-tajawal");
  applyThemeColor(localStorage.getItem("portfolio_theme_color") || "#8b5cf6");

  const scrollTopBtn = document.getElementById("scroll-top-btn");

  const toggleScrollBtn = () => {
    if (!scrollTopBtn) return;
    if (window.scrollY > 300) {
      scrollTopBtn.classList.add("visible");
    } else {
      scrollTopBtn.classList.remove("visible");
    }
  };

  window.addEventListener("scroll", toggleScrollBtn, { passive: true });
  toggleScrollBtn();

  scrollTopBtn?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});
