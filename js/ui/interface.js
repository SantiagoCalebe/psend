"use strict";
function toast(s) {
  $("toast").textContent = s;
  $("toast").classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => $("toast").classList.remove("show"), 4500);
}
function status(s) {
  $("status").textContent = s;
}
function mode(receive) {
  $("sendView").hidden = receive;
  $("receiveView").hidden = !receive;
  $("sendTab").setAttribute("aria-selected", !receive);
  $("receiveTab").setAttribute("aria-selected", receive);
}
$("sendTab").onclick = () => mode(false);
$("receiveTab").onclick = () => mode(true);
