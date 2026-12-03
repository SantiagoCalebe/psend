# PSend

<img width="929" height="1548" src="https://github.com/user-attachments/assets/88d6e193-b325-45dc-bf46-5f06c50f6373" />


PSend is a lightweight, browser-based file sharing application that allows you to transfer files directly between devices using peer-to-peer technology.

No accounts, no installations, just connect and share.

## Features

- Peer-to-peer file transfers using WebRTC.
- Device pairing via PIN or QR code.
- Multiple file transfers.
- Drag-and-drop file selection.
- Real-time transfer progress.
- Potentially sensitive file warnings.
- Light and dark themes.
- Responsive and minimal interface.
- No server-side file storage.

## Getting started

Clone the repository or download the source code.

Open `index.html` in your browser, or start a local server:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

HTTPS is recommended when hosting PSend remotely.

## How it works

1. Open PSend on both devices.
2. Connect using a PIN or QR code.
3. Select the files you want to share.
4. Send and receive files directly.

## Privacy & Security

Files are transferred directly between connected devices through WebRTC. PSend does not require uploading files to a storage server.

Sensitive files, such as environment files, databases and private keys, trigger a confirmation warning before transmission.

An internet connection may be required for peer discovery and connection establishment.

## Built with

- HTML5
- CSS3
- Vanilla JavaScript
- WebRTC
- PeerJS
- QRCode.js
