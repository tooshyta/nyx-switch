
const EN_TO_AR = {
  q: "ض", w: "ص", e: "ث", r: "ق", t: "ف",
  y: "غ", u: "ع", i: "ه", o: "خ", p: "ح",
  a: "ش", s: "س", d: "ي", f: "ب", g: "ل",
  h: "ا", j: "ت", k: "ن", l: "م",
  z: "ئ", x: "ء", c: "ؤ", v: "ر",
  b: "لا", n: "ى", m: "ة"
};

const AR_TO_EN = Object.fromEntries(
  Object.entries(EN_TO_AR).map(([en, ar]) => [ar, en])
);

function convertText(text, direction) {
  if (direction === "ar") {
    return [...text].map(char => {
      return EN_TO_AR[char.toLowerCase()] ?? char;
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
  if (message.type === "NYX_CONVERT") {
    replaceSelectedText(message.direction);
  }
});
