
function getTime(t) {
  const date = new Date(t * 1000);
  return date.toISOString().substr(11, 8);
};


(() => {
    let youtubeLeftControls, youtubePlayer;
    let currentVideo = "";
    let currentVideoBookmarks = [];

console.log("Content script loaded!");

chrome.runtime.onMessage.addListener( async (obj) => {
  console.log("Message received:", obj);

  const { type, videoId } = obj;

  if (type === "NEW") {
    console.log("New video loaded:", videoId);
    currentVideo = videoId;
    newVideoLoaded();
  }

  if (type === "PLAY") {
    youtubePlayer.currentTime = obj.timestamp;
    youtubePlayer.play();
  }

  if (type === "DELETE") {
    currentVideoBookmarks = await fetchBookmarks();

    currentVideoBookmarks = currentVideoBookmarks.filter(
      (bookmark) => bookmark.time !== Number(obj.timestamp),
    );

    chrome.storage.sync.set({[currentVideo]: JSON.stringify(currentVideoBookmarks)});

  }
});

  const fetchBookmarks = () => {
    return new Promise((resolve) => {
      chrome.storage.sync.get([currentVideo], (obj) => {
        resolve(obj[currentVideo] ? JSON.parse(obj[currentVideo]) : []);
      });
    });
  };

  const newVideoLoaded = () => {
    const bookmarkBtnExists =
      document.getElementsByClassName("bookmark-btn")[0];

    if (!bookmarkBtnExists) {
      const bookmarkBtn = document.createElement("img");

      bookmarkBtn.src = chrome.runtime.getURL("assets/bookmark.png");
      bookmarkBtn.className = "ytp-button " + "bookmark-btn";
      bookmarkBtn.style.color = "white";
      bookmarkBtn.title = "Click to bookmark current timestamp";

      youtubePlayer = document.getElementsByClassName("video-stream")[0];
      youtubeLeftControls =
        document.getElementsByClassName("ytp-right-controls")[0];
      youtubeLeftControls.prepend(bookmarkBtn);
      bookmarkBtn.addEventListener("click", addNewBookmarkEventHandler);
    }
  };

  const addNewBookmarkEventHandler = async () => {
    const currentTime = youtubePlayer.currentTime;
    const newBookmark = {
      time: currentTime,
      desc: "Bookmark at " + getTime(currentTime),
    };

    currentVideoBookmarks = await fetchBookmarks();

    chrome.storage.sync.set({
      [currentVideo]: JSON.stringify(
        [...currentVideoBookmarks, newBookmark].sort((a, b) => a.time - b.time),
      ),
    });
  };

  newVideoLoaded();
})();




