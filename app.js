
(() => {
  const cfg = window.STORE_CONFIG || {};
  const $ = (id) => document.getElementById(id);

  const digits = (value) => String(value || "").replace(/[^\d+]/g, "");
  const phone = digits(cfg.phone);
  const whatsapp = digits(cfg.whatsapp || cfg.phone).replace(/^\+/, "");

  const cash = String(cfg.vodafoneCash || "").trim();
  const cashLink = String(cfg.vodafoneCashLink || "").trim();
  const instaPayLink = String(cfg.instapay || "").trim();

  const showToast = (message) => {
    const toast = $("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(
      () => toast.classList.remove("show"),
      2600
    );
  };

  window.showStoreToast = showToast;

  const setLink = (id, url) => {
    const el = $(id);
    if (!el) return;

    el.href = url || "#";

    if (!url) {
      el.classList.add("is-unconfigured");
      el.setAttribute("aria-disabled", "true");

      el.addEventListener("click", (event) => {
        event.preventDefault();
        showToast("أضف بيانات التواصل في ملف config.js أولًا.");
      });
    } else {
      el.classList.remove("is-unconfigured");
      el.removeAttribute("aria-disabled");
    }
  };

  // WhatsApp
  const whatsappURL = whatsapp
    ? `https://wa.me/${whatsapp}`
    : "";

  setLink("heroWhatsApp", whatsappURL);
  setLink("whatsappLink", whatsappURL);
  setLink("bannerWhatsApp", whatsappURL);

  // Product discovery links — never imply live stock or fixed prices.
  document.querySelectorAll("[data-product-query]").forEach((link) => {
    const message = link.getAttribute("data-product-query") || "عايز استفسر عن المنتجات";
    if (whatsapp) {
      link.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.classList.remove("is-unconfigured");
    } else {
      link.href = "#";
      link.addEventListener("click", (event) => {
        event.preventDefault();
        showToast("أضف رقم واتساب في ملف config.js أولًا.");
      });
    }
  });
  setLink("floatingWhatsApp", whatsappURL);


  // Phone
  setLink("heroCall", phone ? `tel:${phone}` : "");
  setLink("callLink", phone ? `tel:${phone}` : "");

  // Social media and maps
  setLink("instagramLink", cfg.instagram || "");
  setLink("facebookLink", cfg.facebook || "");
  setLink("tiktokLink", cfg.tiktok || "");
  setLink("mapsLink", cfg.googleMaps || "");

  // InstaPay: open payment link directly
  setLink("instapayLink", instaPayLink);

  if ($("instapayLink") && instaPayLink) {
    $("instapayLink").target = "_blank";
    $("instapayLink").rel = "noopener noreferrer";
  }

  // Vodafone Cash information
  if ($("cashNumber")) {
    $("cashNumber").textContent =
      cash || "أضف رقم المحفظة في config.js";
  }

  if ($("cashHint")) {
    $("cashHint").textContent = cash
      ? "اضغط لعرض خيارات التحويل"
      : "أضف رقم المحفظة في config.js";
  }

  // Vodafone Cash dialog
  $("cashButton")?.addEventListener("click", () => {
    if (!cash && !cashLink) {
      showToast("أضف بيانات Vodafone Cash في config.js أولًا.");
      return;
    }

    $("cashDialog")?.showModal();
  });

  $("cashTransfer")?.addEventListener("click", () => {
    if (!cashLink) {
      showToast("أضف رابط التحويل في config.js أولًا.");
      return;
    }

    window.open(cashLink, "_blank", "noopener,noreferrer");
  });

  $("copyCash")?.addEventListener("click", () => {
    copyText(cash, "رقم المحفظة");
  });

  // Copy helper
  async function copyText(value, label) {
    if (!value) {
      showToast(`أضف ${label} في config.js أولًا.`);
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      showToast(`تم نسخ ${label} بنجاح.`);
    } catch {
      const field = document.createElement("textarea");
      field.value = value;
      field.style.position = "fixed";
      field.style.opacity = "0";

      document.body.appendChild(field);
      field.select();

      const copied = document.execCommand("copy");
      field.remove();

      showToast(
        copied ? `تم نسخ ${label} بنجاح.` : "انسخ البيانات يدويًا."
      );
    }
  }

  // Vodafone Cash dialog close
  $("closeDialog")?.addEventListener("click", () => {
    $("cashDialog")?.close();
  });

  $("cashDialog")?.addEventListener("click", (event) => {
    if (event.target === $("cashDialog")) {
      $("cashDialog").close();
    }
  });

  // Current year
  if ($("year")) {
    $("year").textContent = new Date().getFullYear();
  }

  // Store name
  if (cfg.storeName) {
    document.title = `${cfg.storeName} | Mobile Store`;

    document.querySelectorAll(".brand-mini span:last-child").forEach((el) => {
      if (el.childNodes[0]) {
        el.childNodes[0].textContent = cfg.storeName;
      }
    });
  }
  // ==============================
// PREMIUM IMAGE LIGHTBOX
// ==============================

const lightbox = document.createElement("div");
lightbox.className = "image-lightbox";

lightbox.innerHTML = `
  <button class="lightbox-close" type="button" aria-label="إغلاق">
    &times;
  </button>
  <img src="" alt="صورة مكبرة للمحل">
`;

document.body.appendChild(lightbox);

const lightboxImage = lightbox.querySelector("img");
const closeLightboxButton = lightbox.querySelector(".lightbox-close");

function openLightbox(image) {
  lightboxImage.src = image.src;
  lightboxImage.alt = image.alt || "صورة المحل";

  lightbox.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  lightbox.classList.remove("active");
  document.body.style.overflow = "";

  setTimeout(() => {
    if (!lightbox.classList.contains("active")) {
      lightboxImage.src = "";
    }
  }, 400);
}

// Open image
document.querySelectorAll(".gallery-card img").forEach((image) => {
  image.addEventListener("click", () => openLightbox(image));
});

// Close button
closeLightboxButton.addEventListener("click", closeLightbox);

// Click outside image
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

// ESC key
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox.classList.contains("active")) {
    closeLightbox();
  }
});
})();
