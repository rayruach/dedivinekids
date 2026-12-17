const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.getElementById("mobile-menu");
const searchToggle = document.querySelector(".header-search");
const searchPanel = document.getElementById("site-search-panel");
const searchInput = document.getElementById("site-search-input");

function setMobileMenu(open) {
  if (!menuToggle || !mobileMenu) return;
  mobileMenu.classList.toggle("is-open", open);
  mobileMenu.setAttribute("aria-hidden", String(!open));
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  document.body.classList.toggle("menu-open", open);
}

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener("click", function () {
    setMobileMenu(!mobileMenu.classList.contains("is-open"));
  });
  mobileMenu.querySelectorAll("[data-close-menu]").forEach(function (button) {
    button.addEventListener("click", function () { setMobileMenu(false); });
  });
  mobileMenu.querySelectorAll("[data-menu-link]").forEach(function (link) {
    link.addEventListener("click", function () { setMobileMenu(false); });
  });
}

function closeSearch() {
  if (!searchPanel || !searchToggle) return;
  searchPanel.hidden = true;
  searchToggle.setAttribute("aria-expanded", "false");
}

if (searchToggle && searchPanel && searchInput) {
  searchToggle.addEventListener("click", function () {
    const open = searchPanel.hidden;
    searchPanel.hidden = !open;
    searchToggle.setAttribute("aria-expanded", String(open));
    if (open) searchInput.focus();
  });
  searchInput.addEventListener("input", function () {
    searchInput.setCustomValidity("");
  });
  searchPanel.addEventListener("submit", function (event) {
    event.preventDefault();
    const query = searchInput.value.trim().toLocaleLowerCase();
    const sections = Array.from(document.querySelectorAll("main section"));
    const match = sections.find(function (section) {
      return Array.from(section.querySelectorAll("h1, h2, h3")).some(function (heading) {
        return heading.textContent.toLocaleLowerCase().includes(query);
      });
    }) || sections.find(function (section) {
      return section.textContent.toLocaleLowerCase().includes(query);
    });
    if (!match) {
      searchInput.setCustomValidity("No matching school information was found.");
      searchInput.reportValidity();
      return;
    }
    closeSearch();
    match.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

document.querySelectorAll(".nav-trigger").forEach(function (trigger) {
  trigger.addEventListener("click", function () {
    const dropdown = trigger.closest(".dropdown");
    const isOpen = trigger.getAttribute("aria-expanded") === "true";
    document.querySelectorAll(".nav-trigger").forEach(function (otherTrigger) {
      otherTrigger.setAttribute("aria-expanded", "false");
      otherTrigger.closest(".dropdown").classList.remove("is-open");
    });
    if (!isOpen) {
      trigger.setAttribute("aria-expanded", "true");
      dropdown.classList.add("is-open");
    }
  });
});

document.querySelectorAll(".dropdown-menu a").forEach(function (link) {
  link.addEventListener("click", function () {
    const dropdown = link.closest(".dropdown");
    dropdown.classList.remove("is-open");
    dropdown.querySelector(".nav-trigger").setAttribute("aria-expanded", "false");
  });
});

document.addEventListener("click", function (event) {
  if (!event.target.closest(".dropdown")) {
    document.querySelectorAll(".dropdown.is-open").forEach(function (dropdown) {
      dropdown.classList.remove("is-open");
      dropdown.querySelector(".nav-trigger").setAttribute("aria-expanded", "false");
    });
  }
  if (searchPanel && !searchPanel.hidden && !event.target.closest(".header-inner")) closeSearch();
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    setMobileMenu(false);
    if (searchPanel && !searchPanel.hidden) {
      closeSearch();
      searchToggle.focus();
    }
    document.querySelectorAll(".dropdown.is-open").forEach(function (dropdown) {
      dropdown.classList.remove("is-open");
      dropdown.querySelector(".nav-trigger").setAttribute("aria-expanded", "false");
    });
  }
});

const parallaxSection = document.querySelector(".academics-parallax");
if (parallaxSection && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let parallaxFramePending = false;

  function updateParallax() {
    const sectionBounds = parallaxSection.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, (window.innerHeight - sectionBounds.top) / (window.innerHeight + sectionBounds.height)));
    parallaxSection.style.setProperty("--parallax-offset", ((progress - 0.5) * 80).toFixed(1) + "px");
    parallaxFramePending = false;
  }

  function queueParallaxUpdate() {
    if (parallaxFramePending) return;
    parallaxFramePending = true;
    window.requestAnimationFrame(updateParallax);
  }

  updateParallax();
  window.addEventListener("scroll", queueParallaxUpdate, { passive: true });
  window.addEventListener("resize", queueParallaxUpdate);
}

const schoolTabList = document.querySelector('[role="tablist"][aria-label="School levels"]');
if (schoolTabList) {
  const schoolTabs = Array.from(schoolTabList.querySelectorAll('[role="tab"]'));

  function activateSchoolTab(tab, moveFocus) {
    schoolTabs.forEach(function (item) {
      const selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.setAttribute("tabindex", selected ? "0" : "-1");
      document.getElementById(item.getAttribute("aria-controls")).hidden = !selected;
    });
    if (moveFocus) tab.focus();
  }

  function activateSchoolTabFromHash(shouldScroll) {
    const panelId = window.location.hash.slice(1);
    const panel = document.getElementById(panelId);
    if (!panel || panel.getAttribute("role") !== "tabpanel") return;
    const tab = schoolTabs.find(function (item) {
      return item.getAttribute("aria-controls") === panelId;
    });
    if (!tab) return;
    activateSchoolTab(tab, false);
    if (shouldScroll) panel.scrollIntoView({ block: "start" });
  }

  schoolTabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      activateSchoolTab(tab, false);
    });
    tab.addEventListener("keydown", function (event) {
      let nextIndex;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % schoolTabs.length;
      else if (event.key === "ArrowLeft") nextIndex = (index - 1 + schoolTabs.length) % schoolTabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = schoolTabs.length - 1;
      else return;
      event.preventDefault();
      activateSchoolTab(schoolTabs[nextIndex], true);
    });
  });

  activateSchoolTabFromHash(false);
  window.addEventListener("hashchange", function () {
    activateSchoolTabFromHash(true);
  });
}

const galleryGrid = document.querySelector(".gallery-grid");
const galleryLightbox = document.querySelector(".gallery-lightbox");
if (galleryGrid && galleryLightbox) {
  const galleryItems = Array.from(galleryGrid.querySelectorAll(".gallery-item"));
  const galleryFilters = Array.from(document.querySelectorAll("[data-gallery-filter]"));
  const lightboxImage = galleryLightbox.querySelector(".gallery-lightbox-image img");
  const lightboxCaption = document.getElementById("gallery-lightbox-caption");
  let activeGalleryItems = [];
  let activeGalleryIndex = 0;

  function updateGalleryFilter(category) {
    galleryItems.forEach(function (item) {
      item.hidden = category !== "all" && item.dataset.galleryCategory !== category;
    });
    galleryFilters.forEach(function (filter) {
      const selected = filter.dataset.galleryFilter === category;
      filter.classList.toggle("is-active", selected);
      filter.setAttribute("aria-pressed", String(selected));
    });
  }

  function showGalleryPhoto(index) {
    activeGalleryIndex = (index + activeGalleryItems.length) % activeGalleryItems.length;
    const item = activeGalleryItems[activeGalleryIndex];
    const image = item.querySelector(".gallery-open img");
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    lightboxCaption.textContent = item.querySelector("figcaption").textContent.trim();
  }

  galleryFilters.forEach(function (filter) {
    filter.addEventListener("click", function () {
      updateGalleryFilter(filter.dataset.galleryFilter);
    });
  });

  document.querySelectorAll("[data-gallery-count]").forEach(function (count) {
    const category = count.dataset.galleryCount;
    const total = category === "all" ? galleryItems.length : galleryItems.filter(function (item) {
      return item.dataset.galleryCategory === category;
    }).length;
    count.textContent = String(total);
  });

  galleryGrid.querySelectorAll(".gallery-open").forEach(function (button) {
    button.addEventListener("click", function () {
      activeGalleryItems = galleryItems.filter(function (item) { return !item.hidden; });
      const item = button.closest(".gallery-item");
      showGalleryPhoto(activeGalleryItems.indexOf(item));
      galleryLightbox.showModal();
    });
  });

  galleryLightbox.querySelector(".gallery-lightbox-close").addEventListener("click", function () {
    galleryLightbox.close();
  });
  galleryLightbox.querySelector("[data-gallery-previous]").addEventListener("click", function () {
    showGalleryPhoto(activeGalleryIndex - 1);
  });
  galleryLightbox.querySelector("[data-gallery-next]").addEventListener("click", function () {
    showGalleryPhoto(activeGalleryIndex + 1);
  });
  galleryLightbox.addEventListener("click", function (event) {
    if (event.target === galleryLightbox) galleryLightbox.close();
  });
}

const year = document.getElementById("current-year");
if (year) year.textContent = String(new Date().getFullYear());

document.querySelectorAll("[data-whatsapp-form]").forEach(function (form) {
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const formData = new FormData(form);
    const introduction = form.dataset.whatsappIntro;
    const fields = [
      ["Name", formData.get("name")],
      ["Phone", formData.get("phone")],
      ["School level / enquiry topic", formData.get("programme")],
      ["Class applying for", formData.get("entryClass")],
      ["Permission to contact", formData.get("contactConsent") ? "Yes" : ""],
      ["Message", formData.get("message")]
    ].filter(function (field) {
      return typeof field[1] === "string" && field[1].trim();
    });
    const message = [introduction, fields.map(function (field) {
      return field[0] + ": " + field[1].trim();
    }).join("\n")].filter(Boolean).join("\n");
    const whatsappUrl = "https://wa.me/2347031088415?text=" + encodeURIComponent(message);
    const whatsappWindow = window.open(whatsappUrl, "_blank");
    if (whatsappWindow) whatsappWindow.opener = null;
    if (!whatsappWindow) window.location.assign(whatsappUrl);
  });
});
