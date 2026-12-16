
const MENU_PARENT = "nyx-switch";
const MENU_ARABIC = "nyx-arabic";
const MENU_ENGLISH = "nyx-english";

function createMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_PARENT,
      title: "Nyx switch",
      contexts: ["selection"]
    });

    chrome.contextMenus.create({
      id: MENU_ARABIC,
      parentId: MENU_PARENT,
      title: "Switch to Arabic",
      contexts: ["selection"]
    });

    chrome.contextMenus.create({
      id: MENU_ENGLISH,
      parentId: MENU_PARENT,
      title: "Switch to English",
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

  chrome.scripting.executeScript({
    target: { tabId: tab.id },
    args: [direction],
    func: (direction) => {
      const EN_TO_AR = {
        "`": "ذ",
        q: "ض", w: "ص", e: "ث", r: "ق",
        t: "ف", y: "غ", u: "ع", i: "ه",
        o: "خ", p: "ح", "[": "ج", "]": "د",
        a: "ش", s: "س", d: "ي", f: "ب",
        g: "ل", h: "ا", j: "ت", k: "ن",
        l: "م", ";": "ك", "'": "ط",
        z: "ئ", x: "ء", c: "ؤ", v: "ر",
        b: "لا", n: "ى", m: "ة",
        ",": "و", ".": "ز", "/": "ظ"
      };

      const AR_TO_EN = {
        "ذ": "`",
        "ض": "q", "ص": "w", "ث": "e", "ق": "r",
        "ف": "t", "غ": "y", "ع": "u", "ه": "i",
        "خ": "o", "ح": "p", "ج": "[", "د": "]",
        "ش": "a", "س": "s", "ي": "d", "ب": "f",
        "ل": "g", "ا": "h", "ت": "j", "ن": "k",
        "م": "l", "ك": ";", "ط": "'",
        "ئ": "z", "ء": "x", "ؤ": "c", "ر": "v",
        "ى": "n", "ة": "m",
        "و": ",", "ز": ".", "ظ": "/"
      };

      function convert(text) {
        if (direction === "ar") {
          return [...text].map(char =>
            EN_TO_AR[char.toLowerCase()] ?? char
          ).join("");
        }

        let result = "";

        for (let i = 0; i < text.length; i++) {
          if (text.slice(i, i + 2) === "لا") {
            result += "b";
            i++;
          } else {
            result += AR_TO_EN[text[i]] ?? text[i];
          }
        }

        return result;
      }

      const active = document.activeElement;

      if (
        active &&
        (active instanceof HTMLInputElement ||
         active instanceof HTMLTextAreaElement) &&
        active.selectionStart !== null &&
        active.selectionEnd !== null &&
        active.selectionStart !== active.selectionEnd
      ) {
        const start = active.selectionStart;
        const end = active.selectionEnd;
        const original = active.value.slice(start, end);

        active.setRangeText(
          convert(original),
          start,
          end,
          "select"
        );

        active.dispatchEvent(new Event("input", {
          bubbles: true
        }));

        return;
      }

      const selection = window.getSelection();

      if (!selection || selection.isCollapsed || !selection.rangeCount) {
        return;
      }

      const range = selection.getRangeAt(0);
      const original = selection.toString();

      if (!original) return;

      const converted = convert(original);
      const textNode = document.createTextNode(converted);

      range.deleteContents();
      range.insertNode(textNode);

      selection.removeAllRanges();

      const newRange = document.createRange();
      newRange.selectNodeContents(textNode);
      selection.addRange(newRange);
    }
  }).catch(error => {
    console.error("Nyx switch error:", error);
  });
});
