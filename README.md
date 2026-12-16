
# Nyx switch

A free Chrome extension that converts selected text between Arabic and English keyboard layouts.

## Features

- Switch selected text to Arabic.
- Switch selected text to English.
- Right-click context menu integration.
- Works with regular webpage text, textareas, and many input fields.
- Offline keyboard conversion.
- No API key or account required.

## Supported keyboard layout

English QWERTY + Arabic layout.

## Installation

1. Download or clone this repository.
2. Extract the ZIP file if necessary.
3. Open Chrome.
4. Visit `chrome://extensions`.
5. Enable Developer mode.
6. Click Load unpacked.
7. Select the `nyx-switch` project folder containing `manifest.json`.

## How to use

1. Select the text you want to convert.
2. Right-click the selected text.
3. Open the Nyx switch menu.
4. Choose:
   - Switch to Arabic
   - Switch to English

## Project structure

```text
nyx-switch/
├── popup/
│   ├── popup.html
│   ├── popup.js
│   └── style.css
├── README.md
├── background.js
├── content.js
└── manifest.json
```

## Privacy

Nyx switch performs keyboard-layout conversion locally in your browser.

It does not require an external API or send selected text to a server.

## Version

1.2.0
