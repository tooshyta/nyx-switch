
const EN_TO_AR = {
  q: "ض", w: "ص", e: "ث", r: "ق", t: "ف",
  y: "غ", u: "ع", i: "ه", o: "خ", p: "ح",
  "[": "ج", "]": "د",

  a: "ش", s: "س", d: "ي", f: "ب", g: "ل",
  h: "ا", j: "ت", k: "ن", l: "م",
  ";": "ك", "'": "ط",

  z: "ئ", x: "ء", c: "ؤ", v: "ر",
  b: "لا", n: "ى", m: "ة",
  ",": "و", ".": "ز", "/": "ظ",

  "`": "ذ"
};

const AR_TO_EN = {
  "ض": "q", "ص": "w", "ث": "e", "ق": "r", "ف": "t",
  "غ": "y", "ع": "u", "ه": "i", "خ": "o", "ح": "p",
  "ج": "[", "د": "]",

  "ش": "a", "س": "s", "ي": "d", "ب": "f", "ل": "g",
  "ا": "h", "ت": "j", "ن": "k", "م": "l",
  "ك": ";", "ط": "'",

  "ئ": "z", "ء": "x", "ؤ": "c", "ر": "v",
  "لا": "b", "ى": "n", "ة": "m",
  "و": ",", "ز": ".", "ظ": "/",

  "ذ": "`"
};

function convertText(text, direction) {
  if (direction === "ar") {
    return [...text].map(char => {
      const lower = char.toLowerCase();
      const converted = EN_TO_AR[lower];

      if (!converted) return char;

      return char !== lower ? converted : converted;
    }).join("");
  }

  let result = "";

  for (let i = 0; i < text.length; i++) {
    if (text.slice(i, i + 2) === "لا") {
      result += "b";
      i++;
      continue;
    }

    result += AR_TO_EN[text[i]] ?? text[i];
  }

  return result;
}

function replaceSelectedText(direction) {
  const active = document.activeElement;

  if (
    active &&
    (active.tagName === "INPUT" ||
     active.tagName === "TEXTAREA") &&
    typeof active.selectionStart === "number"
  ) {
    const start = active.selectionStart;
    const end = active.selectionEnd;

    if (start === end) return;

    const original = active.value.slice(start, end);
    const converted = convertText(original, direction);

    active.setRangeText(converted, start, end, "end");

    active.dispatchEvent(new Event("input", {
      bubbles: true
    }));

    return;
  }

  const selection = window.getSelection();

  if (!selection || selection.isCollapsed || !selection.rangeCount) {
    return;
  }

  const original = selection.toString();
  const converted = convertText(original, direction);
  const range = selection.getRangeAt(0);

  range.deleteContents();
  range.insertNode(document.createTextNode(converted));

  selection.removeAllRanges();
}

chrome.runtime.onMessage.addListener(message => {
  if (message?.type === "NYX_CONVERT") {
    replaceSelectedText(message.direction);
  }
});
