"use strict";
function settingsSummary() {
  $("connectionSummary").textContent = conn?.approved
    ? "A device is connected."
    : conn
      ? "Connection awaiting approval."
      : "No device connected.";
  $("disconnect").disabled = !conn;
  $("newPin").disabled = busy;
  $("clearDownloads").disabled = !urls.length;
  $("downloadSummary").textContent = urls.length
    ? urls.length + " file(s) available in this session."
    : "No received files.";
}
$("settings").onclick = () => {
  $("appearance").value = document.body.classList.contains("dark")
    ? "dark"
    : "light";
  $("reduceMotion").checked = document.body.classList.contains("reduce-motion");
  settingsSummary();
  $("settingsDialog").showModal();
};
$("closeSettings").onclick = () => $("settingsDialog").close();
$("settingsDialog").addEventListener("click", (e) => {
  if (e.target === $("settingsDialog")) {
    const r = e.target.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      e.target.close();
  }
});
document.querySelectorAll("[data-section]").forEach(
  (button) =>
    (button.onclick = () => {
      document.querySelectorAll("[data-section]").forEach((b) => {
        const active = b === button;
        b.setAttribute("aria-pressed", active);
        $("panel-" + b.dataset.section).hidden = !active;
      });
    }),
);
$("appearance").onchange = (e) => {
  applyTheme(e.target.value);
};
$("reduceMotion").onchange = (e) => {
  document.body.classList.toggle("reduce-motion", e.target.checked);
  try {
    localStorage.setItem("psend-motion", e.target.checked ? "reduced" : "full");
  } catch {}
};
try {
  document.body.classList.toggle(
    "reduce-motion",
    localStorage.getItem("psend-motion") === "reduced",
  );
} catch {}
function settingsConfirm(title, message, action) {
  $("settingsDialog").close();
  ask(title, message, action);
}
$("disconnect").onclick = () =>
  settingsConfirm(
    "Disconnect device?",
    "This ends the connection and cancels any active transfer.",
    () => {
      if (conn) conn.close();
      toast("Device disconnected.");
    },
  );
$("newPin").onclick = () => {
  if (busy) return;
  settingsConfirm(
    "Generate a new PIN?",
    "The current PIN and QR code will stop working. Any connected device will be disconnected.",
    () => {
      if (conn) conn.close();
      init();
    },
  );
};
$("clearDownloads").onclick = () =>
  settingsConfirm(
    "Clear received files?",
    "Download links will be removed. Files already saved on your device will not be deleted.",
    () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls = [];
      $("downloads").replaceChildren();
      toast("Received files cleared.");
    },
  );
