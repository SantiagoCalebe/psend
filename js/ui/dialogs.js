"use strict";
function ask(title, text, yes, no = () => {}) {
  if ($("settingsDialog").open) $("settingsDialog").close();
  if ($("dialog").open) {
    no();
    return;
  }
  $("dialogTitle").textContent = title;
  $("dialogText").textContent = text;
  $("reject").hidden = false;
  $("reject").textContent = "Decline";
  $("accept").textContent = "Accept";
  $("accept").onclick = () => {
    $("dialog").close();
    yes();
  };
  $("reject").onclick = () => {
    $("dialog").close();
    no();
  };
  $("dialog").oncancel = no;
  $("dialog").showModal();
}
function progress(title, n, text) {
  $("progressBox").hidden = false;
  $("progressTitle").textContent = title;
  $("progress").value = n;
  $("progressText").textContent = text;
  $("cancel").hidden = !busy;
}
