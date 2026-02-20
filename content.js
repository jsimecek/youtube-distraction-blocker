"use strict";

const isHomePage = () => window.location.pathname === "/";

// At document_start, flag the root element so CSS can hide the page
// immediately — prevents any flash of YouTube's homepage feed.
if (isHomePage()) {
  document.documentElement.classList.add("yt-homepage-blocked");
}

const showBlockPage = () => {
  document.documentElement.classList.remove("yt-homepage-blocked");
  if (document.getElementById("yt-homepage-blocker")) return;

  const overlay = document.createElement("div");
  overlay.id = "yt-homepage-blocker";
  overlay.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 24 24"
         fill="none" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
    </svg>
    <h1>Content Blocked</h1>
    <p>The YouTube homepage has been blocked.</p>
    <a href="/feed/subscriptions">Go to Subscriptions</a>
  `;

  overlay.querySelector("a").addEventListener("click", (e) => {
    e.preventDefault();
    window.location.href = "/feed/subscriptions";
  });

  document.body.appendChild(overlay);
};

const hideBlockPage = () => {
  document.documentElement.classList.remove("yt-homepage-blocked");
  document.getElementById("yt-homepage-blocker")?.remove();
};

const update = () => {
  isHomePage() ? showBlockPage() : hideBlockPage();
};

// Once the DOM is ready, mount or clear the overlay
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", update);
} else {
  update();
}

// Listen for YouTube's internal SPA navigation event and
// the browser's popstate (back/forward) to catch every route change
document.addEventListener("yt-navigate-finish", update);
window.addEventListener("popstate", update);
