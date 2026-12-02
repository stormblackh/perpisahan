const letterIntro = document.querySelector("#letter-intro");
const introEnvelope = letterIntro?.querySelector(".intro-envelope");
const heroScene = document.querySelector(".hero-scene");

if (
    letterIntro instanceof HTMLDialogElement &&
    introEnvelope instanceof HTMLButtonElement &&
    heroScene instanceof HTMLElement
) {
    letterIntro.showModal();
    window.scrollTo({ top: 0, behavior: "instant" });

    letterIntro.addEventListener("close", () => {
        window.scrollTo({ top: 0, behavior: "instant" });
        heroScene.classList.add("is-active");
        if ("IntersectionObserver" in window) {
            const heroObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        heroScene.classList.toggle("is-active", entry.intersectionRatio >= 0.6);
                    });
                },
                { threshold: 0.6 }
            );
            heroObserver.observe(heroScene);
        }
    });

    introEnvelope.addEventListener("click", () => {
        if (introEnvelope.disabled) {
            return;
        }

        introEnvelope.disabled = true;
        letterIntro.classList.add("is-closing");

        /* Tutup setelah animasi flap + fade selesai (timer, bukan
           animation.finished — animasi hati intro infinite). */
        window.setTimeout(() => {
            if (letterIntro.open) {
                letterIntro.close();
            }
        }, 620);
    });
}

const messageEnvelope = document.querySelector(".message-envelope");
const messageStage = document.querySelector(".message-stage");
const friendLetterDialog = document.querySelector("#friend-letter-dialog");
const friendLetterClose = friendLetterDialog?.querySelector(".friend-letter-close");

if (
    messageEnvelope instanceof HTMLButtonElement &&
    friendLetterDialog instanceof HTMLDialogElement &&
    friendLetterClose instanceof HTMLButtonElement
) {
    let letterOpening = false;

    messageEnvelope.addEventListener("click", () => {
        if (letterOpening || friendLetterDialog.open) {
            return;
        }

        letterOpening = true;
        messageEnvelope.setAttribute("aria-expanded", "true");
        messageStage?.classList.add("is-opening");

        window.setTimeout(() => {
            friendLetterDialog.showModal();
        }, 760);
    });

    friendLetterClose.addEventListener("click", () => friendLetterDialog.close());

    friendLetterDialog.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            friendLetterDialog.close();
        }
    });

    friendLetterDialog.addEventListener("click", (event) => {
        if (event.target === friendLetterDialog) {
            friendLetterDialog.close();
        }
    });

    friendLetterDialog.addEventListener("close", () => {
        messageStage?.classList.remove("is-opening");
        messageEnvelope.setAttribute("aria-expanded", "false");
        letterOpening = false;
        messageEnvelope.focus();
    });
}

const galleryMedia = window.galleryMedia;
const photoGrid = document.querySelector(".gallery-grid");
const videoGrid = document.querySelector(".video-grid");

if (
    !galleryMedia ||
    !Array.isArray(galleryMedia.photos) ||
    !Array.isArray(galleryMedia.videos) ||
    !(photoGrid instanceof HTMLElement) ||
    !(videoGrid instanceof HTMLElement)
) {
    throw new Error("Gallery media data or gallery containers are missing.");
}

galleryMedia.photos.forEach((photo) => {
    const button = document.createElement("button");
    button.className = "photo-space has-photo";
    button.type = "button";
    button.dataset.mediaKind = "photo";
    button.dataset.mediaSrc = photo.src;
    button.dataset.aspect = String(photo.width / photo.height);
    button.setAttribute("aria-label", `Perbesar ${photo.alt}`);

    const image = document.createElement("img");
    image.src = photo.src;
    image.alt = "";
    image.width = photo.width;
    image.height = photo.height;
    image.loading = "lazy";
    image.decoding = "async";
    button.append(image);
    photoGrid.append(button);
});

/* Masonry: foto tersusun mengikuti rasio aslinya supaya tidak ter-crop
   dan tampil lebih besar dari grid lama yang memaksakan rasio. */
function layoutGalleryMasonry() {
    const items = Array.from(photoGrid.children);
    if (!items.length || !photoGrid.clientWidth) {
        return;
    }

    const isCompact = window.matchMedia("(max-width: 700px)").matches;
    const gap = isCompact ? 10 : 16;
    const containerWidth = photoGrid.clientWidth;
    const columns = containerWidth >= 1000 ? 3 : 2;
    const columnWidth = (containerWidth - gap * (columns - 1)) / columns;
    const columnHeights = new Array(columns).fill(0);

    photoGrid.classList.add("is-masonry");

    items.forEach((item) => {
        const aspect = Number.parseFloat(item.dataset.aspect) || 1;
        const itemHeight = columnWidth / aspect;
        const target = columnHeights.indexOf(Math.min(...columnHeights));
        const x = target * (columnWidth + gap);
        const y = columnHeights[target];

        item.style.width = `${columnWidth}px`;
        item.style.aspectRatio = `${aspect}`;
        item.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(var(--tilt, 0deg))`;
        columnHeights[target] += itemHeight + gap;
    });

    photoGrid.style.height = `${Math.max(...columnHeights) - gap}px`;
}

let masonryResizeTimer;

window.addEventListener("resize", () => {
    window.clearTimeout(masonryResizeTimer);
    masonryResizeTimer = window.setTimeout(layoutGalleryMasonry, 120);
});

layoutGalleryMasonry();

/* Semua video diputar langsung dari aset lokal di situs. */
galleryMedia.videos.forEach((video) => {
    let card;

    if (video.src) {
        card = document.createElement("button");
        card.type = "button";
        card.dataset.mediaKind = "video";
        card.dataset.mediaSrc = video.src;
        card.dataset.mediaPoster = video.poster;
    } else {
        card = document.createElement("a");
        card.href = video.href;
        card.target = "_blank";
        card.rel = "noopener noreferrer";
    }

    card.className = "video-card";
    card.setAttribute("aria-label", video.label);

    const poster = document.createElement("img");
    poster.src = video.poster;
    poster.alt = "";
    poster.loading = "lazy";
    poster.decoding = "async";

    if (video.src) {
        const playMark = document.createElement("span");
        playMark.className = "video-card-play";
        card.append(poster, playMark);
    } else {
        card.append(poster);
    }

    videoGrid.append(card);
});

const filmVideoCard = document.querySelector("[data-film-video]");
if (filmVideoCard instanceof HTMLAnchorElement) {
    const filmVideo = galleryMedia.videos[0];
    const filmPoster = filmVideoCard.querySelector("img");
    if (!filmVideo || !(filmPoster instanceof HTMLImageElement)) {
        throw new Error("Film section video or poster is missing.");
    }

    filmVideoCard.href = filmVideo.href;
    filmVideoCard.setAttribute("aria-label", filmVideo.label);
    filmPoster.src = filmVideo.poster;
}

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
    document.body.classList.add("has-scroll-reveal");

    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                entry.target.classList.toggle("is-visible", entry.isIntersecting);
            });
        },
        { threshold: 0.15 }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
}

const galleryCards = document.querySelectorAll(".media-card");
const galleryPanels = document.querySelectorAll(".gallery-media-panel");

galleryCards.forEach((card) => {
    card.addEventListener("click", () => {
        const panelId = card.getAttribute("aria-controls");

        galleryCards.forEach((item) => {
            const isActive = item === card;
            item.classList.toggle("is-active", isActive);
            item.setAttribute("aria-pressed", String(isActive));
        });

        galleryPanels.forEach((panel) => {
            panel.hidden = panel.id !== panelId;
        });

        if (panelId === "photo-panel") {
            layoutGalleryMasonry();
        }
    });
});

const mediaViewer = document.querySelector(".media-viewer");
const viewerCover = document.querySelector(".viewer-cover");
const viewerImage = document.querySelector(".viewer-image");
const viewerVideo = document.querySelector(".viewer-video");
const viewerCloseButton = document.querySelector(".viewer-close");

document.querySelectorAll("[data-media-kind]").forEach((mediaCard) => {
    mediaCard.addEventListener("click", () => {
        const mediaKind = mediaCard.dataset.mediaKind;
        const mediaSource = mediaCard.dataset.mediaSrc;

        viewerImage.hidden = true;
        viewerVideo.hidden = true;
        viewerCover.hidden = false;
        viewerCover.classList.toggle("is-photo", mediaKind === "photo");
        viewerCover.classList.toggle("is-video", mediaKind === "video");

        if (mediaSource) {
            viewerCover.hidden = true;

            if (mediaKind === "video") {
                viewerVideo.poster = mediaCard.dataset.mediaPoster || "";
                viewerVideo.src = mediaSource;
                viewerVideo.hidden = false;
                viewerVideo.load();
            } else {
                viewerImage.src = mediaSource;
                viewerImage.alt = mediaCard.getAttribute("aria-label") || "";
                viewerImage.hidden = false;
            }
        }

        mediaViewer.showModal();
    });
});

viewerCloseButton.addEventListener("click", () => mediaViewer.close());

mediaViewer.addEventListener("click", (event) => {
    if (event.target === mediaViewer) {
        mediaViewer.close();
    }
});

mediaViewer.addEventListener("close", () => {
    viewerVideo.pause();
    viewerVideo.removeAttribute("src");
    viewerVideo.removeAttribute("poster");
    viewerVideo.load();
    viewerImage.removeAttribute("src");
    viewerImage.hidden = true;
    viewerVideo.hidden = true;
    viewerCover.hidden = false;
});

/* ===== Debu di berkas cahaya: titik kecil melayang sangat pelan
   di seluruh situs, seperti debu yang terlihat di ruangan sore yang
   disinari matahari. Digambar di canvas dengan sprite lembut,
   kedalaman berlapis, dan kedipan halus — atmosfer, bukan dekorasi.
   Nonaktif bila user memilih reduced motion. ===== */
(function driftDustMotes() {
    const field = document.querySelector(".dust-field");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!(field instanceof HTMLCanvasElement) || reduceMotion) {
        return;
    }

    const context = field.getContext("2d");
    if (!context) {
        return;
    }

    const PALETTE = ["255, 246, 224", "228, 204, 160"];

    /* Sprite titik cahaya lembut (radial gradient), tiga ukuran:
     * kecil dan tajam sampai besar dan sedikit burek seperti bokeh. */
    function makeSprite(radius, rgb) {
        const sprite = document.createElement("canvas");
        const size = Math.ceil(radius * 8);
        sprite.width = size;
        sprite.height = size;

        const spriteContext = sprite.getContext("2d");
        const half = size / 2;
        const gradient = spriteContext.createRadialGradient(half, half, 0, half, half, half);
        gradient.addColorStop(0, `rgba(${rgb}, 1)`);
        gradient.addColorStop(0.45, `rgba(${rgb}, 0.5)`);
        gradient.addColorStop(1, `rgba(${rgb}, 0)`);
        spriteContext.fillStyle = gradient;
        spriteContext.fillRect(0, 0, size, size);

        return { canvas: sprite, size };
    }

    const sprites = [];
    [1.1, 1.9, 3.1].forEach((radius) => {
        PALETTE.forEach((rgb) => sprites.push(makeSprite(radius, rgb)));
    });

    let width = 0;
    let height = 0;
    let motes = [];

    function spawnMote(fromTop) {
        const depth = 0.4 + Math.random() * 0.6;
        return {
            baseX: Math.random() * width,
            baseY: fromTop ? -16 : Math.random() * height,
            sprite: sprites[Math.floor(Math.random() * sprites.length)],
            depth,
            /* jatuh 2–6 px per detik: butuh menit untuk melintasi layar,
               jadi terasa melayang, bukan "turun" */
            fall: (2.2 + Math.random() * 4.2) * depth,
            swayAmp: 8 + Math.random() * 20,
            swayFreq: (0.05 + Math.random() * 0.12) * Math.PI * 2,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.05 + Math.random() * 0.15,
            twinkleSpeed: 0.25 + Math.random() * 0.6,
            twinklePhase: Math.random() * Math.PI * 2,
        };
    }

    function resize() {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        field.width = Math.round(width * ratio);
        field.height = Math.round(height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);

        const target = Math.min(44, Math.max(18, Math.round((width * height) / 44000)));
        while (motes.length < target) {
            motes.push(spawnMote(false));
        }
        motes.length = target;
    }

    window.addEventListener("resize", resize, { passive: true });
    resize();

    let previous = performance.now();

    function frame(now) {
        const delta = Math.min(0.05, (now - previous) / 1000);
        previous = now;
        const elapsed = now / 1000;

        context.clearRect(0, 0, width, height);

        for (const mote of motes) {
            mote.baseY += mote.fall * delta;

            if (mote.baseY > height + 16) {
                Object.assign(mote, spawnMote(true));
                continue;
            }

            const x = mote.baseX + Math.sin(elapsed * mote.swayFreq + mote.phase) * mote.swayAmp;
            const twinkle = 0.7 + 0.3 * Math.sin(elapsed * mote.twinkleSpeed + mote.twinklePhase);

            context.globalAlpha = mote.alpha * twinkle;
            context.drawImage(
                mote.sprite.canvas,
                x - mote.sprite.size / 2,
                mote.baseY - mote.sprite.size / 2,
                mote.sprite.size,
                mote.sprite.size
            );
        }

        context.globalAlpha = 1;
        window.requestAnimationFrame(frame);
    }

    window.requestAnimationFrame(frame);
})();
