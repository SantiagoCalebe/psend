"use strict";
function sendBlockReason() {
  if (busy) return "A transfer is already in progress.";
  if (!conn?.open)
    return conn
      ? "Connecting to the other device…"
      : "No device connected. Pair with another device using its PIN or QR code.";
  if (!conn.approved)
    return "Waiting for the other device to accept the connection.";
  if (!files.length) return "Select at least one file to send.";
  return "";
}
function refresh() {
  const list = $("fileList");
  list.replaceChildren();
  files.forEach((f, i) => {
    const row = document.createElement("div");
    row.className = "file-row";
    const name = document.createElement("span");
    name.textContent = f.name;
    const info = document.createElement("small");
    info.textContent = size(f.size);
    const b = document.createElement("button");
    b.textContent = "×";
    b.setAttribute("aria-label", "Remove " + f.name);
    b.disabled = busy;
    b.onclick = () => {
      files.splice(i, 1);
      refresh();
    };
    if (isSensitiveFile(f)) {
      const warning = document.createElement("small");
      warning.className = "sensitive-tag";
      warning.textContent = "Sensitive";
      warning.title = "Potentially sensitive file";
      row.append(name, warning, info, b);
    } else row.append(name, info, b);
    list.append(row);
  });
  $("selection").textContent = files.length
    ? files.length + " file(s) • " + size(files.reduce((s, f) => s + f.size, 0))
    : "No files selected";
  const reason = sendBlockReason();
  $("send").disabled = busy;
  $("sendReason").textContent = reason;
  $("sendReason").hidden = !reason;
  $("send").classList.toggle("send-unavailable", !!reason && !busy);
  const flagged = sensitiveFiles(files);
  $("sensitiveWarning").hidden = !flagged.length;
  $("sensitiveWarning").textContent = flagged.length
    ? flagged.length + " potentially sensitive file(s). Review before sending."
    : "";
  $("drop").disabled = busy;
}
function add(selected) {
  if (busy) return;
  for (const f of selected) {
    if (f.size > LIMIT) {
      toast("This version supports up to 256 MB per file.");
      continue;
    }
    files.push(f);
  }
  refresh();
}
$("drop").onclick = () => $("files").click();
$("files").onchange = (e) => {
  add(e.target.files);
  e.target.value = "";
};
["dragover", "dragleave", "drop"].forEach((type) =>
  $("drop").addEventListener(type, (e) => {
    e.preventDefault();
    $("drop").classList.toggle("drag", type === "dragover");
    if (type === "drop") add(e.dataTransfer.files);
  }),
);
