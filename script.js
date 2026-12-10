const sections = [...document.querySelectorAll(".section[data-section]")];
const dots = [...document.querySelectorAll(".nav-dot")];
const currentLabel = document.querySelector(".nav-current");

function setActiveSection(id) {
  const index = sections.findIndex((section) => section.id === id);
  if (index < 0) return;
  dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
  if (currentLabel) currentLabel.textContent = String(index + 1).padStart(2, "0");
}

dots.forEach((dot) => dot.addEventListener("click", () => {
  document.getElementById(dot.dataset.target)?.scrollIntoView({ behavior: "smooth", block: "start" });
}));

const sectionObserver = new IntersectionObserver((entries) => {
  const visible = entries.filter((entry) => entry.isIntersecting)
    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (visible) setActiveSection(visible.target.id);
}, { threshold: [0.2, 0.4, 0.6] });
sections.forEach((section) => sectionObserver.observe(section));

// Paste either an 11-character YouTube ID or a full YouTube URL into data-video.
function getYouTubeId(value) {
  if (!value) return "";
  const raw = value.trim();
  if (/^[\w-]{11}$/.test(raw)) return raw;
  try {
    const url = new URL(raw.includes("://") ? raw : `https://${raw}`);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return url.pathname.split("/").filter(Boolean)[0] || "";
    if (host.endsWith("youtube.com")) {
      if (url.pathname === "/watch") return url.searchParams.get("v") || "";
      const parts = url.pathname.split("/").filter(Boolean);
      if (["embed", "shorts", "live"].includes(parts[0])) return parts[1] || "";
    }
  } catch (error) {
    console.warn("YouTube 주소를 확인할 수 없습니다:", value, error);
  }
  return "";
}

document.querySelectorAll("[data-video]").forEach((placeholder) => {
  const videoId = getYouTubeId(placeholder.dataset.video);
  if (!videoId) return;
  const iframe = document.createElement("iframe");
  iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?rel=0&modestbranding=1`;
  iframe.title = placeholder.dataset.title || "Portfolio video";
  iframe.loading = "lazy";
  iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  iframe.allowFullscreen = true;
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  iframe.className = "youtube-frame";
  placeholder.replaceWith(iframe);
});

document.addEventListener("visibilitychange", () => {
  document.body.dataset.pageVisibility = document.hidden ? "hidden" : "visible";
});
