
const EN_TO_AR = {
  "`": "ذ",
  "q": "ض", "w": "ص", "e": "ث", "r": "ق",
  "t": "ف", "y": "غ", "u": "ع", "i": "ه",
  "o": "خ", "p": "ح", "[": "ج", "]": "د",

  "a": "ش", "s": "س", "d": "ي", "f": "ب",
  "g": "ل", "h": "ا", "j": "ت", "k": "ن",
  "l": "م", ";": "ك", "'": "ط",

  "z": "ئ", "x": "ء", "c": "ؤ", "v": "ر",
  "b": "لا", "n": "ى", "m": "ة",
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

let savedSelection = null;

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

function getEditableElement(target) {
  if (!(target instanceof Element)) return null;

  return target.closest(
    'input:not([type="button"]):not([type="submit"]), textarea, [contenteditable="true"], [contenteditable=""]'
  );
}

document.addEventListener("contextmenu", event => {
  const target = event.target;

  if (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement
  ) {
    const start = target.selectionStart;
    const end = target.selectionEnd;

    if (start !== null && end !== null && start !== end) {
      savedSelection = {
        type: "input",
        element: target,
        start,
        end
      };
      return;
    }
  }

  const selection = window.getSelection();

  if (selection && !selection.isCollapsed && selection.rangeCount) {
    savedSelection = {
      type: "range",
      range: selection.getRangeAt(0).cloneRange(),
      editable: getEditableElement(target)
    };
  } else {
    savedSelection = null;
  }
}, true);

function replaceSelectedText(direction) {
  if (!savedSelection) return;

  const saved = savedSelection;
  savedSelection = null;

  if (saved.type === "input") {
    const element = saved.element;

    if (!element.isConnected) return;

    const original = element.value.slice(saved.start, saved.end);
    if (!original) return;

    const converted = convertText(original, direction);

    element.focus();
    element.setRangeText(
      converted,
      saved.start,
      saved.end,
      "select"
    );

    element.dispatchEvent(new Event("input", {
      bubbles: true
    }));

    return;
  }

  if (saved.type === "range") {
    const range = saved.range;

    if (!range.startContainer.isConnected) return;

    const original = range.toString();
    if (!original) return;

    const converted = convertText(original, direction);

    if (saved.editable?.isConnected) {
      const selection = window.getSelection();

      selection.removeAllRanges();
      selection.addRange(range);

      if (document.execCommand("insertText", false, converted)) {
        return;
      }
    }

    const textNode = document.createTextNode(converted);

    range.deleteContents();
    range.insertNode(textNode);

    const selection = window.getSelection();

    if (selection) {
      const newRange = document.createRange();
      newRange.setStartAfter(textNode);
      newRange.collapse(true);

      selection.removeAllRanges();
      selection.addRange(newRange);
    }

    if (saved.editable?.isConnected) {
      saved.editable.dispatchEvent(new InputEvent("input", {
        bubbles: true,
        inputType: "insertText",
        data: converted
      }));
    }
  }
}

chrome.runtime.onMessage.addListener(message => {
  if (message?.type === "NYX_CONVERT") {
    replaceSelectedText(message.direction);
  }
});
