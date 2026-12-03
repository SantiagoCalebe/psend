"use strict";
function showNetworkWarning() {
  if (!$("networkDialog").open) $("networkDialog").showModal();
}
$("closeNetwork").onclick = () => $("networkDialog").close();
function bind(c, inbound = false) {
  if (conn && conn !== c) {
    c.close();
    return;
  }
  conn = c;
  c.approved = false;
  refresh();
  let approvalTimer;
  const approve = () => {
    clearTimeout(approvalTimer);
    c.approved = true;
    status("Connected");
    toast("Connection accepted. Ready to send.");
    refresh();
  };
  const handshakeTimer = setTimeout(() => {
    if (conn === c && !c.open) {
      c.close();
      if (conn === c) conn = null;
      status(ready ? "Available" : "Offline");
      refresh();
      showNetworkWarning();
    }
  }, 20000);
  c.on("open", () => {
    clearTimeout(handshakeTimer);
    status("Awaiting approval");
    refresh();
    approvalTimer = setTimeout(() => {
      if (conn === c && !c.approved) {
        c.close();
        toast("Connection request expired. Please try again.");
      }
    }, 60000);
    if (inbound) {
      ask(
        "Accept connection?",
        "A device is requesting to connect to PSend. Only accept if you recognize this request. You will confirm file transfers separately.",
        () => {
          if (conn !== c || !c.open) return;
          approve();
          c.send({ t: "pair-accepted" });
        },
        () => {
          if (conn === c) c.close();
        },
      );
    } else toast("Waiting for the other device to accept the connection.");
  });
  c.on("data", async (d) => {
    if (conn !== c || !d || typeof d !== "object") return;
    if (!c.approved) {
      if (!inbound && d.t === "pair-accepted") approve();
      return;
    }
    if (replyWait(d)) return;
    if (d.t === "offer") {
      if (busy) {
        c.send({ t: "decision", id: d.id, ok: false });
        return;
      }
      if (
        !Array.isArray(d.files) ||
        !d.files.length ||
        d.files.length > 100 ||
        d.files.some(
          (f) =>
            typeof f.name !== "string" ||
            !Number.isSafeInteger(f.size) ||
            f.size < 0 ||
            f.size > LIMIT,
        )
      ) {
        c.send({ t: "decision", id: d.id, ok: false });
        return;
      }
      pending = d;
      busy = true;
      refresh();
      ask(
        "Receive files?",
        d.files.length +
          " file(s) • " +
          size(d.files.reduce((s, f) => s + f.size, 0)) +
          "\n" +
          d.files
            .slice(0, 5)
            .map((f) => f.name)
            .join("\n"),
        () => {
          incoming = { offer: d, index: 0, chunks: [], bytes: 0 };
          pending = null;
          c.send({ t: "decision", id: d.id, ok: true });
          progress("Receiving files", 0, "Waiting for data…");
        },
        () => {
          pending = null;
          busy = false;
          c.send({ t: "decision", id: d.id, ok: false });
          refresh();
        },
      );
    }
    if (
      d.t === "chunk" &&
      incoming &&
      d.id === incoming.offer.id &&
      d.index === incoming.index
    ) {
      const f = incoming.offer.files[incoming.index];
      if (
        !(d.data instanceof ArrayBuffer) ||
        d.data.byteLength > 32768 ||
        incoming.bytes + d.data.byteLength > f.size
      ) {
        clearTransfer("Invalid data");
        return;
      }
      incoming.chunks.push(d.data);
      incoming.bytes += d.data.byteLength;
      progress(
        f.name,
        f.size ? (incoming.bytes / f.size) * 100 : 100,
        size(incoming.bytes) + " of " + size(f.size),
      );
      c.send({ t: "ack", id: d.seq });
    }
    if (
      d.t === "end" &&
      incoming &&
      d.id === incoming.offer.id &&
      d.index === incoming.index
    ) {
      const f = incoming.offer.files[incoming.index];
      if (incoming.bytes !== f.size) {
        clearTransfer("Incomplete file");
        return;
      }
      const url = URL.createObjectURL(
        new Blob(incoming.chunks, { type: "application/octet-stream" }),
      );
      urls.push(url);
      const a = document.createElement("a");
      a.className = "download";
      a.href = url;
      a.download = f.name;
      a.textContent = "Download " + f.name + " · " + size(f.size);
      $("downloads").append(a);
      incoming.index++;
      incoming.chunks = [];
      incoming.bytes = 0;
      c.send({ t: "saved", id: d.index });
      if (incoming.index === incoming.offer.files.length) {
        busy = false;
        incoming = null;
        progress(
          "Download complete",
          100,
          "Click the files above to save them.",
        );
        refresh();
      }
    }
    if (d.t === "cancel") clearTransfer("Transfer canceled", false);
  });
  c.on("close", () => {
    clearTimeout(handshakeTimer);
    clearTimeout(approvalTimer);
    if (conn === c) {
      const accepted = c.approved;
      conn = null;
      clearTransfer(accepted ? "Device disconnected" : null, false);
      if (!accepted) toast("Connection declined or closed. You can try again.");
      status(ready ? "Available" : "Offline");
      refresh();
    }
  });
  c.on("error", () => {
    clearTimeout(approvalTimer);
    clearTimeout(handshakeTimer);
    c.close();
    showNetworkWarning();
  });
}
