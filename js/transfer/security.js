"use strict";
function isSensitiveFile(file) {
  const name = file.name.toLowerCase().split(/[\\/]/).pop();
  return (
    /^\.env(?:\.|$)/.test(name) ||
    /\.(?:db|db3|sqlite|sqlite3|sql|pem|key|p12|pfx|kdbx|jks|keystore|ovpn)(?:-(?:wal|shm|journal))?$/.test(
      name,
    ) ||
    /^(?:id_rsa|id_ed25519|id_ecdsa|id_dsa|\.npmrc|\.netrc|\.pgpass|credentials(?:\.json)?|secrets(?:\.[^.]+)?)$/.test(
      name,
    )
  );
}
function sensitiveFiles(batch) {
  return batch.filter(isSensitiveFile);
}
function confirmSensitive(batch, proceed) {
  const flagged = sensitiveFiles(batch);
  if (!flagged.length) {
    proceed();
    return;
  }
  ask(
    "Potentially sensitive files",
    "These files may contain passwords, API keys, private keys or personal data. Only send them to a trusted device.\n\n" +
      flagged.map((f) => f.name).join("\n") +
      "\n\nDo you want to continue?",
    proceed,
  );
  if ($("dialog").open) {
    $("accept").textContent = "Send anyway";
    $("reject").textContent = "Cancel";
  }
}
