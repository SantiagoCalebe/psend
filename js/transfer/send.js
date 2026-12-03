"use strict";
$("send").onclick = () => {
  const reason = sendBlockReason();
  if (reason) {
    toast(reason);
    return;
  }
  if ($("dialog").open) return;
  const batch = files.slice(),
    target = conn;
  confirmSensitive(batch, () => {
    const reason = sendBlockReason();
    if (reason || conn !== target) {
      toast(reason || "The connected device changed. Try again.");
      return;
    }
    startSend(batch);
  });
};
async function startSend(batch) {
  if (files.length > 100) {
    toast("Select up to 100 files per transfer.");
    return;
  }
  busy = true;
  refresh();
  const id = crypto.randomUUID
      ? crypto.randomUUID()
      : Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-"),
    current = ++session;
  try {
    progress(
      "Waiting for confirmation",
      0,
      "Accept the transfer on the other device.",
    );
    const decision = waitFor("decision", id);
    conn.send({
      t: "offer",
      id,
      files: batch.map((f) => ({ name: f.name, size: f.size })),
    });
    if (!(await decision).ok) throw Error("The transfer was declined.");
    for (let i = 0; i < batch.length; i++) {
      const f = batch[i];
      for (let offset = 0; offset < f.size; offset += 32768) {
        if (current !== session) throw Error("Transfer canceled");
        const data = await f.slice(offset, offset + 32768).arrayBuffer();
        if (current !== session) throw Error("Transfer canceled");
        const seq = id + ":" + i + ":" + offset;
        const ack = waitFor("ack", seq);
        conn.send({ t: "chunk", id, index: i, seq, data });
        await ack;
        progress(
          f.name,
          Math.min(100, ((offset + data.byteLength) / f.size) * 100),
          size(Math.min(f.size, offset + data.byteLength)) +
            " of " +
            size(f.size),
        );
      }
      const saved = waitFor("saved", i);
      conn.send({ t: "end", id, index: i });
      await saved;
    }
    busy = false;
    files = [];
    refresh();
    progress(
      "Transfer complete",
      100,
      "All files have reached the other device.",
    );
    toast("All files delivered!");
  } catch (e) {
    if (current === session) clearTransfer(e.message);
  }
}
