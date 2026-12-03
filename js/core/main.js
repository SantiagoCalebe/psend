"use strict";
$("retry").onclick = () => {
  if (busy) {
    toast("Cancel the transfer before reconnecting.");
    return;
  }
  init();
};
$("device").textContent = /Android|iPhone|iPad/i.test(navigator.userAgent)
  ? "Phone / tablet"
  : "Computer";
window.addEventListener("beforeunload", (e) => {
  if (busy) {
    e.preventDefault();
    e.returnValue = "";
  }
});
init();
