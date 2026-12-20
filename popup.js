import getActiveTab from "./utils.js";

// adding a new bookmark row to the popup
const addNewBookmark = (currentVideoBookmarks,bookmarkElements) => {
  currentVideoBookmarks.forEach((bookmark) => {
      const bookmarkElementDiv = document.createElement("div");
      const bookmarkElement = document.createElement("div");
      setBookmarkAttributes(bookmarkElementDiv,bookmarkElement,bookmark);

      setBookmarkBtnElements(bookmarkElementDiv,bookmark);

      bookmarkElements.appendChild(bookmarkElementDiv);

  
  });
};

const viewBookmarks = (videoId) => {
  chrome.storage.sync.get([videoId], (obj) => {
    const currentVideoBookmarks = obj[videoId]
      ? JSON.parse(obj[videoId])
      : [];


    if (currentVideoBookmarks.length === 0) {
      document.getElementsByClassName("container")[0].innerHTML =
        "<div class='title'>No bookmarks to show.</div>";
      return;
    }

    const bookmarkElements = document.getElementsByClassName("bookmarks")[0];

    addNewBookmark(currentVideoBookmarks,bookmarkElements);

  });
};

const onPlay = async e => {
    const bookmarkElementDiv = e.target.parentNode.parentNode;
    const timestamp = bookmarkElementDiv.getAttribute("timestamp");

    const tab = await getActiveTab();

    chrome.tabs.sendMessage(tab.id, { type: "PLAY", timestamp })
    .then(() => console.log("Playback request sent:", timestamp))
    .catch((error) => {
      console.warn("Could not reach the content script:", error.message);
    });

};

const onDelete = async e => {

    const bookmarkElementDiv = e.target.parentNode.parentNode;
    const timestamp = bookmarkElementDiv.getAttribute("timestamp");

    const tab = await getActiveTab();

    bookmarkElementDiv.remove();
    chrome.tabs.sendMessage(tab.id, { type: "DELETE", timestamp })
    .then(() => console.log("Delete request sent:", bookmarkElementDiv.id))
    .catch((error) => {
      console.warn("Could not reach the content script:", error.message);
    });

};

const setBookmarkAttributes =  (bookmarkElementDiv, bookmarkElement, bookmark) => {
  bookmarkElementDiv.id = "bookmark-" + bookmark.time;
  bookmarkElementDiv.className = "bookmark";
  bookmarkElementDiv.setAttribute("timestamp", bookmark.time);
  bookmarkElement.className = "bookmark-title";
  bookmarkElement.textContent = bookmark.desc;

  bookmarkElementDiv.appendChild(bookmarkElement);
  
};


const setBookmarkBtnElements =  (bookmarkElementDiv, bookmark) => {

  const playBtn = createBtnElement("assets/play.png", onPlay);
  const deleteBtn = createBtnElement("assets/delete.png", onDelete);

  const bookmarkControlElements = document.createElement("div");
  bookmarkControlElements.className = "bookmark-controls";

  bookmarkControlElements.appendChild(playBtn);
  bookmarkControlElements.appendChild(deleteBtn);

  bookmarkElementDiv.appendChild(bookmarkControlElements);  
};

const createBtnElement = (imgPath,onClickEvent) => {

  const btnElement = document.createElement("img");
  btnElement.src = imgPath;
  btnElement.addEventListener("click", onClickEvent);

  return btnElement;
}

document.addEventListener("DOMContentLoaded", async () => {
  const tab = await getActiveTab();

  const url = new URL(tab.url);


  if (url.hostname !== "www.youtube.com" || url.pathname !== "/watch") {
    document.getElementsByClassName("container")[0].innerHTML =
      "<div class='title'>This is not a YouTube video page.</div>";
    return;
  }

  const videoId = url.searchParams.get("v");

  if (!videoId) {
    document.getElementsByClassName("container")[0].innerHTML =
      "<div class='title'>This YouTube video has no ID.</div>";
    return;
  }

  viewBookmarks(videoId);

});

