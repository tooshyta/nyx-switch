
const MENU_PARENT = "nyx-switch";
const MENU_ARABIC = "nyx-arabic";
const MENU_ENGLISH = "nyx-english";

function createMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_PARENT,
      title: "NYX SWITCH",
      contexts: ["selection"]
    });

    chrome.contextMenus.create({
      id: MENU_ARABIC,
      parentId: MENU_PARENT,
      title: "Arabic Keyboard",
      contexts: ["selection"]
    });

    chrome.contextMenus.create({
      id: MENU_ENGLISH,
      parentId: MENU_PARENT,
      title: "English Keyboard",
      contexts: ["selection"]
    });
  });
}

chrome.runtime.onInstalled.addListener(createMenus);
chrome.runtime.onStartup.addListener(createMenus);

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (!tab?.id) return;

  const direction =
    info.menuItemId === MENU_ARABIC ? "ar" :
    info.menuItemId === MENU_ENGLISH ? "en" :
    null;

  if (!direction) return;

  chrome.tabs.sendMessage(tab.id, {
    type: "NYX_CONVERT",
    direction
  }, () => {
    if (chrome.runtime.lastError) {
      console.warn(chrome.runtime.lastError.message);
    }
  });
});
