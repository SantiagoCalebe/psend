"use strict";
function clearTransfer(message, notify = true) {
  session++;
  if (notify && conn?.open) conn.send({ t: "cancel" });
  if (waiter) {
    clearTimeout(waiter.timer);
    waiter.reject(Error(message));
    waiter = null;
  }
  incoming = null;
  pending = null;
  busy = false;
  $("dialog").close();
  refresh();
  if (message) progress(message, 0, "You can try again.");
  $("cancel").hidden = true;
}
$("cancel").onclick = () => clearTransfer("Transfer canceled");
function waitFor(t, id) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      waiter = null;
      reject(Error("The other device did not respond."));
    }, 60000);
    waiter = { t, id, resolve, reject, timer };
  });
}
function replyWait(d) {
  if (waiter && d.t === waiter.t && d.id === waiter.id) {
    clearTimeout(waiter.timer);
    const w = waiter;
    waiter = null;
    w.resolve(d);
    return true;
  }
  return false;
}
