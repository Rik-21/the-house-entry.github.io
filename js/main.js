/* ==========================================================================
   The House Entry — Lightweight Vanilla JS Interactions
   Features:
   - Mobile navigation toggle
   - Scroll reveal animations
   - Gallery category filtering
   - Image lightbox modal
   - One-click email copy button
   - Static-friendly Connect form handler (opens mailto with prefilled text)
   - Dynamic footer year
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Dynamic copyright year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Mobile navigation toggle
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 3. Gentle scroll reveal
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length > 0) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("visible"));
  }

  // 4. Gallery category filter
  const filterButtons = document.querySelectorAll("[data-filter]");
  const galleryItems = document.querySelectorAll("[data-category]");
  if (filterButtons.length > 0 && galleryItems.length > 0) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.getAttribute("data-filter");
        filterButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        galleryItems.forEach((item) => {
          const category = item.getAttribute("data-category");
          const shouldShow = selected === "all" || category === selected;
          item.classList.toggle("is-hidden", !shouldShow);
          if (shouldShow) {
            item.classList.add("visible");
          }
        });
      });
    });
  }

  // 5. Image Lightbox Modal
  const lightbox = document.getElementById("lightbox");
  const lightboxTriggers = document.querySelectorAll("[data-lightbox]");
  if (lightbox && lightboxTriggers.length > 0) {
    const lbImg = lightbox.querySelector("#lightbox-img");
    const lbTitle = lightbox.querySelector("#lightbox-title");
    const lbDesc = lightbox.querySelector("#lightbox-desc");
    const lbClose = lightbox.querySelector(".lightbox-close");

    const closeLightbox = () => {
      lightbox.classList.remove("open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    lightboxTriggers.forEach((card) => {
      card.addEventListener("click", () => {
        const img = card.querySelector("img");
        const title = card.querySelector("h3");
        const desc = card.querySelector("p");
        if (img && lbImg) {
          lbImg.src = img.currentSrc || img.src;
          lbImg.alt = img.alt;
        }
        if (lbTitle) lbTitle.textContent = title ? title.textContent : "";
        if (lbDesc) lbDesc.textContent = desc ? desc.textContent : "";
        lightbox.classList.add("open");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
      });
    });

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightbox.classList.contains("open")) {
        closeLightbox();
      }
    });
  }

  // 6. Copy email button
  const copyButtons = document.querySelectorAll("[data-copy]");
  copyButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const textToCopy = btn.getAttribute("data-copy") || "";
      const originalLabel = btn.textContent;
      try {
        await navigator.clipboard.writeText(textToCopy);
        btn.textContent = "Copied!";
        btn.classList.add("copied");
      } catch {
        // Fallback for older browsers or file:// origins
        const temp = document.createElement("textarea");
        temp.value = textToCopy;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        temp.remove();
        btn.textContent = "Copied!";
        btn.classList.add("copied");
      }
      window.setTimeout(() => {
        btn.textContent = originalLabel;
        btn.classList.remove("copied");
      }, 2200);
    });
  });

  // 7. Static Connect Form (prepares a ready-to-send email draft)
  const connectForm = document.getElementById("connect-form");
  const formStatus = document.getElementById("form-status");
  if (connectForm && formStatus) {
    connectForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("sender-name").value.trim();
      const email = document.getElementById("sender-email").value.trim();
      const interest = document.getElementById("sender-interest").value;
      const message = document.getElementById("sender-message").value.trim();

      if (!name || !email || !message) return;

      const targetEmail = connectForm.getAttribute("data-email") || "hello@thehouseentry.example";
      const subject = encodeURIComponent(`The House Entry Inquiry: ${interest} — ${name}`);
      const body = encodeURIComponent(
        `Hi The House Entry team,\n\nName: ${name}\nEmail: ${email}\nInterest: ${interest}\n\nMessage:\n${message}\n`
      );

      formStatus.textContent = `Thank you, ${name}! Opening your email app with a draft to ${targetEmail}. You can also reach out directly on YouTube or Instagram.`;
      formStatus.classList.add("show");

      window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
      connectForm.reset();
    });
  }
});
