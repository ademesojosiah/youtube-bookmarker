chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  // Wait for the page to finish loading, or handle an in-page URL change.
  if (tab.status !== "complete" && changeInfo.status !== "complete") return;

  const pageUrl = changeInfo.url || tab.url;
  if (!pageUrl) return;

  let url;
  try {
    url = new URL(pageUrl);
  } catch {
    return;
  }

  if (url.hostname !== "www.youtube.com" || url.pathname !== "/watch") return;

  const videoId = url.searchParams.get("v");
  if (!videoId) {
    console.log("YouTube watch page has no video ID:", url.href);
    return;
  }

  console.log("Sending video ID to content script:", videoId);

  chrome.tabs.sendMessage(tabId, { type: "NEW", videoId })
    .then(() => console.log("Video ID sent:", videoId))
    .catch((error) => {
      console.warn("Could not reach the content script:", error.message);
    });
});