document.addEventListener("DOMContentLoaded", function () {
  /* ------------------------------------------------------------------------
     Helper: Resize Facebook video embeds to match container width cleanly
     ------------------------------------------------------------------------ */
  function syncFacebookIframeWidth(iframe, container) {
    if (!iframe || !container) return;
    const rawSrc = iframe.getAttribute("data-src") || iframe.getAttribute("src") || "";
    if (!rawSrc.includes("facebook.com/plugins/video.php")) return;
    iframe.setAttribute("data-src", rawSrc);

    const width = Math.max(280, Math.round(container.clientWidth || 560));
    try {
      const url = new URL(rawSrc);
      url.searchParams.set("width", String(width));
      url.searchParams.delete("height");
      if (iframe.src !== url.toString()) {
        iframe.src = url.toString();
      }
    } catch (_) {
      // keep original src if URL parsing fails
    }
  }

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Toggle
     ------------------------------------------------------------------------ */
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (menuToggle && navLinks) {
    const setMenuOpen = (isOpen) => {
      navLinks.classList.toggle("active", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      document.body.style.overflow = isOpen ? "hidden" : "";
    };

    menuToggle.addEventListener("click", () => {
      setMenuOpen(!navLinks.classList.contains("active"));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navLinks.classList.contains("active")) {
        setMenuOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 920 && navLinks.classList.contains("active")) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. About Us Facebook Video Responsive Width Sync
     ------------------------------------------------------------------------ */
  const aboutVideoWrap = document.querySelector(".about-hero");
  const aboutIframe = aboutVideoWrap ? aboutVideoWrap.querySelector("iframe") : null;
  if (aboutVideoWrap && aboutIframe) {
    syncFacebookIframeWidth(aboutIframe, aboutVideoWrap);
  }

  /* ------------------------------------------------------------------------
     3. Large-Scale Facilities Stage, Filmstrip & Lightbox
     ------------------------------------------------------------------------ */
  const stageImg = document.getElementById("facilityStageImg");
  const stageBg = document.getElementById("facilityStageBg");
  const stageWrap = document.getElementById("facilityStage");
  const facilityThumbs = Array.from(document.querySelectorAll(".facility-thumb"));
  const facilityPrev = document.getElementById("facilityPrev");
  const facilityNext = document.getElementById("facilityNext");
  const facilityCounter = document.getElementById("facilityCounter");

  let activeFacilityIndex = 0;

  function renderFacility(index) {
    if (!stageImg || facilityThumbs.length === 0) return;
    activeFacilityIndex = (index + facilityThumbs.length) % facilityThumbs.length;
    const activeThumb = facilityThumbs[activeFacilityIndex];
    const thumbImg = activeThumb.querySelector("img");

    if (thumbImg) {
      stageImg.style.opacity = "0.25";
      setTimeout(() => {
        stageImg.src = thumbImg.src;
        stageImg.alt = thumbImg.alt;
        if (stageBg) stageBg.src = thumbImg.src;
        stageImg.style.opacity = "1";
      }, 110);
    }

    facilityThumbs.forEach((btn, i) => btn.classList.toggle("active", i === activeFacilityIndex));
    if (facilityCounter) {
      const num = String(activeFacilityIndex + 1).padStart(2, "0");
      const total = String(facilityThumbs.length).padStart(2, "0");
      facilityCounter.textContent = `${num} / ${total}`;
    }
  }

  if (facilityThumbs.length > 0) {
    facilityThumbs.forEach((btn, idx) => {
      btn.addEventListener("click", () => renderFacility(idx));
    });

    if (facilityPrev) {
      facilityPrev.addEventListener("click", () => renderFacility(activeFacilityIndex - 1));
    }

    if (facilityNext) {
      facilityNext.addEventListener("click", () => renderFacility(activeFacilityIndex + 1));
    }
  }

  const lightbox = document.getElementById("facilityLightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxClose = document.getElementById("lightboxClose");

  if (lightbox && lightboxImg && stageWrap && stageImg) {
    stageWrap.addEventListener("click", () => {
      lightboxImg.src = stageImg.src;
      lightboxImg.alt = stageImg.alt;
      lightbox.classList.add("open");
    });

    const closeLightbox = () => lightbox.classList.remove("open");
    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLightbox();
    });
  }

  /* ------------------------------------------------------------------------
     4. Vets at Work — Broadcast Media Studio Playlist
     ------------------------------------------------------------------------ */
  const dataStore = document.querySelector(".video-nav-track");
  const cards = dataStore ? Array.from(dataStore.querySelectorAll(".featured-card")) : [];
  const displayContainer = document.querySelector(".active-video-container");
  const descriptionTitle = document.querySelector(".description-title");
  const captionDisplay = document.querySelector(".video-caption-display");
  const controlsContainer = document.querySelector(".slider-controls");
  const playlistContainer = document.querySelector(".media-playlist");

  let activeVideoIndex = 0;

  if (cards.length > 0 && displayContainer && descriptionTitle && captionDisplay) {
    if (controlsContainer) {
      controlsContainer.innerHTML = `
        <button id="prevBtn" type="button" aria-label="Previous Video">&#8592;</button>
        <span id="slideCounter">1 / ${cards.length}</span>
        <button id="nextBtn" type="button" aria-label="Next Video">&#8594;</button>
      `;
    }

    const playlistButtons = [];
    if (playlistContainer) {
      cards.forEach((card, idx) => {
        const title = card.querySelector(".collapse h3").textContent.trim();
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "playlist-item";
        const num = String(idx + 1).padStart(2, "0");
        btn.innerHTML = `
          <span class="playlist-num">${num}</span>
          <span class="playlist-item-title">${title}</span>
        `;
        btn.addEventListener("click", () => renderVideo(idx));
        playlistContainer.appendChild(btn);
        playlistButtons.push(btn);
      });
    }

    function renderVideo(index) {
      activeVideoIndex = index;
      const activeCard = cards[activeVideoIndex];
      const title = activeCard.querySelector(".collapse h3").textContent.trim();
      const caption = activeCard.querySelector(".video-caption").textContent.trim();
      const iframeClone = activeCard.querySelector(".video-iframe").cloneNode(true);

      descriptionTitle.textContent = title;
      captionDisplay.textContent = caption;
      displayContainer.innerHTML = "";
      displayContainer.appendChild(iframeClone);
      syncFacebookIframeWidth(iframeClone, displayContainer);

      const counter = document.getElementById("slideCounter");
      if (counter) counter.textContent = `${activeVideoIndex + 1} / ${cards.length}`;

      playlistButtons.forEach((btn, i) => btn.classList.toggle("active", i === activeVideoIndex));
    }

    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        renderVideo(activeVideoIndex > 0 ? activeVideoIndex - 1 : cards.length - 1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        renderVideo(activeVideoIndex < cards.length - 1 ? activeVideoIndex + 1 : 0);
      });
    }

    renderVideo(0);
  }

  /* Resync Facebook embeds on viewport resize (debounced) */
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (aboutVideoWrap && aboutIframe) {
        syncFacebookIframeWidth(aboutIframe, aboutVideoWrap);
      }
      if (displayContainer) {
        const currentIframe = displayContainer.querySelector("iframe");
        if (currentIframe) syncFacebookIframeWidth(currentIframe, displayContainer);
      }
    }, 250);
  });
});
