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

/* ===== Hujan hati kertas: hati kecil berjatuhan pelan di seluruh
   situs — signature website surat viral. Nonaktif bila user memilih
   reduced motion. ===== */
(function dropPetalHearts() {
    const petalField = document.querySelector(".petal-field");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!petalField || reduceMotion) {
        return;
    }

    const HEART_PATH = "M12 21.35l-1.45-1.32C5.4 15.36 2 12.54 2 8.89 2 5.9 4.42 3.5 7.5 3.5c1.74 0 3.41.81 4.5 2.09C13.09 4.31 14.76 3.5 16.5 3.5 19.58 3.5 22 5.9 22 8.89c0 3.73-3.4 6.61-6.55 9.14L12 21.35z";
    const COLORS = ["#a45447", "#c98a7a", "#c2a565", "#7a8ba3"];
    const count = Math.min(18, Math.max(8, Math.floor(window.innerWidth / 85)));

    for (let index = 0; index < count; index += 1) {
        const petal = document.createElement("div");
        petal.className = "petal";

        const color = COLORS[index % COLORS.length];
        const size = 8 + Math.random() * 7;
        const duration = 12 + Math.random() * 10;

        petal.style.setProperty("--x", `${(index / count) * 96 + Math.random() * 4}vw`);
        petal.style.setProperty("--s", `${size}px`);
        petal.style.setProperty("--d", `${duration}s`);
        petal.style.setProperty("--delay", `${-Math.random() * duration}s`);
        petal.style.setProperty("--o", (0.24 + Math.random() * 0.26).toFixed(2));

        petal.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="${color}"/></svg>`;
        petalField.append(petal);
    }
})();

/* ===== Kejutan: kartu catatan terbalik — ketuk untuk membuka ===== */
document.querySelectorAll(".flip-card").forEach((card) => {
    card.addEventListener("click", () => {
        const flipped = card.classList.toggle("is-flipped");
        card.setAttribute("aria-expanded", String(flipped));
    });
});
