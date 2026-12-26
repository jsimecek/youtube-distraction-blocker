"use strict";

const STORAGE_KEY = "blockedChannels";
let blockedChannels = [];
let subscriptionObserver = null;

const isHomePage = () => window.location.pathname === "/";
const isSubscriptionsPage = () =>
  window.location.pathname === "/feed/subscriptions";

// Applied at document_start before DOM renders to prevent homepage flash
if (isHomePage()) {
  document.documentElement.classList.add("yt-homepage-blocked");
}
document.documentElement.classList.toggle(
  "yt-subscriptions-page",
  isSubscriptionsPage(),
);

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

const shouldHideVideo = (item) => {
  if (blockedChannels.length === 0) return false;
  const meta = item.querySelector("yt-content-metadata-view-model");
  if (!meta) return false;
  return blockedChannels.some((ch) =>
    meta.textContent.toLowerCase().includes(ch),
  );
};

const filterSubscriptionVideos = () => {
  document.querySelectorAll("ytd-rich-item-renderer").forEach((item) => {
    item.style.display = shouldHideVideo(item) ? "none" : "";
  });
};

const startSubscriptionObserver = () => {
  if (subscriptionObserver) return;
  const target =
    document.querySelector("ytd-rich-grid-renderer") || document.body;
  subscriptionObserver = new MutationObserver(filterSubscriptionVideos);
  subscriptionObserver.observe(target, { childList: true, subtree: true });
  filterSubscriptionVideos();
};

const stopSubscriptionObserver = () => {
  if (!subscriptionObserver) return;
  subscriptionObserver.disconnect();
  subscriptionObserver = null;
};

const loadBlockedChannels = () => {
  chrome.storage.sync.get(STORAGE_KEY, (result) => {
    blockedChannels = (result[STORAGE_KEY] || []).map((c) => c.toLowerCase());
    if (isSubscriptionsPage()) filterSubscriptionVideos();
  });
};

chrome.storage.onChanged.addListener((changes) => {
  if (!changes[STORAGE_KEY]) return;
  blockedChannels = (changes[STORAGE_KEY].newValue || []).map((c) =>
    c.toLowerCase(),
  );
  if (isSubscriptionsPage()) filterSubscriptionVideos();
});

const update = () => {
  const onSubscriptionsPage = isSubscriptionsPage();
  document.documentElement.classList.toggle(
    "yt-subscriptions-page",
    onSubscriptionsPage,
  );

  if (isHomePage()) {
    showBlockPage();
  } else {
    hideBlockPage();
  }

  if (onSubscriptionsPage) {
    startSubscriptionObserver();
  } else {
    stopSubscriptionObserver();
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", update);
} else {
  update();
}

loadBlockedChannels();

document.addEventListener("yt-navigate-finish", update);
window.addEventListener("popstate", update);
