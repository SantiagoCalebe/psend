"use strict";
const $ = (id) => document.getElementById(id),
  LIMIT = 256 * 1024 * 1024;
let peer,
  conn,
  pin,
  files = [],
  busy = false,
  incoming = null,
  pending = null,
  waiter = null,
  session = 0,
  urls = [],
  ready = false;
const size = (n) =>
  n < 1024
    ? n + " B"
    : n < 1048576
      ? (n / 1024).toFixed(1) + " KB"
      : (n / 1048576).toFixed(1) + " MB";
