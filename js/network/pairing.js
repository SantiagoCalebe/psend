"use strict";
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("Copied!");
  } catch {
    toast("Could not copy. Select the PIN manually.");
  }
}
const link = () =>
  location.protocol === "file:"
    ? pin
    : location.origin + location.pathname + "#" + pin;
$("copyPin").onclick = () => copy(pin);
$("copyLink").onclick = () => copy(link());
if (location.protocol === "file:") {
  $("copyLink").textContent = "Copy pairing PIN";
  document.querySelector(".qr-caption").textContent =
    "Local file mode: enter this PIN on the other device.";
}
function connect(code) {
  if (!ready) {
    toast("Wait for the connection or try again.");
    return;
  }
  if (!/^\d{8}$/.test(code)) {
    toast("Enter the 8-digit PIN.");
    return;
  }
  if (code === pin) {
    toast("Use the other device’s PIN.");
    return;
  }
  if (conn) {
    toast("A device is already connected or connecting.");
    return;
  }
  status("Pairing");
  bind(peer.connect("psend-v1-" + code, { reliable: true }));
  refresh();
}
$("connect").onclick = () => connect($("remotePin").value.replace(/\s/g, ""));
$("remotePin").addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("connect").click();
});
function init() {
  ready = false;
  if (peer) {
    peer.removeAllListeners();
    peer.destroy();
  }
  conn = null;
  refresh();
  pin = String(
    10000000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 90000000),
  );
  status("Connecting");
  $("retry").hidden = true;
  $("copyPin").disabled = true;
  $("copyLink").disabled = true;
  $("copyPin").textContent = "•••• ••••";
  $("qr").textContent = "Preparing connection…";
  if (!window.Peer) {
    status("Unavailable");
    $("retry").hidden = false;
    toast("Could not load the connection module.");
    return;
  }
  peer = new Peer("psend-v1-" + pin, {
    config: {
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
      ],
    },
  });
  const thisPeer = peer;
  const timer = setTimeout(() => {
    if (!ready && peer === thisPeer) {
      status("No connection");
      $("retry").hidden = false;
      $("qr").textContent = "Check your internet connection.";
    }
  }, 15000);
  peer.on("open", () => {
    clearTimeout(timer);
    ready = true;
    status("Available");
    $("copyPin").textContent = pin.slice(0, 4) + " " + pin.slice(4);
    $("copyPin").disabled = false;
    $("copyLink").disabled = false;
    if (window.qrcode) {
      const qr = qrcode(0, "M");
      qr.addData(link());
      qr.make();
      $("qr").innerHTML = qr.createSvgTag({ scalable: true, margin: 2 });
      $("qr").firstChild.setAttribute(
        "aria-label",
        "QR code to connect this device",
      );
    } else $("qr").textContent = "Use the PIN to connect.";
    const remote = location.hash.slice(1);
    if (/^\d{8}$/.test(remote)) {
      mode(true);
      $("remotePin").value = remote;
      history.replaceState(null, "", location.pathname);
      connect(remote);
    }
  });
  peer.on("connection", (c) => bind(c, true));
  peer.on("error", (e) => {
    clearTimeout(timer);
    if (e.type === "unavailable-id") {
      init();
      return;
    }
    if (e.type === "webrtc") {
      if (conn) conn.close();
      showNetworkWarning();
      return;
    }
    if (e.type === "peer-unavailable") {
      if (conn) conn.close();
      conn = null;
      refresh();
      status("Available");
      toast("PIN not found. Check the other device.");
      return;
    }
    status("No connection");
    $("retry").hidden = false;
    toast("Could not reach the signaling service. Check your network.");
  });
  peer.on("disconnected", () => {
    ready = false;
    if (!conn?.open) status("Offline");
    $("retry").hidden = false;
  });
}
