"use strict";
const $ = (id) => document.getElementById(id);
function notice(message = "") {
  $("notice").textContent = message;
  $("notice").hidden = !message;
}
function download(name, data, type = "text/plain;charset=utf-8") {
  const el = document.createElement("a");
  el.href = URL.createObjectURL(new Blob([data], { type }));
  el.download = name;
  document.body.append(el);
  el.click();
  el.remove();
  setTimeout(() => URL.revokeObjectURL(el.href), 30000);
}
function textNode(tag, text, cls = "") {
  const el = document.createElement(tag);
  el.className = cls;
  el.textContent = text;
  return el;
}
$("open").onclick = () => $("file").click();
function busy(active) {
  $("demo").disabled = active;
  $("open").disabled = active;
  document.body.dataset.ready = active ? "no" : "yes";
}
async function task(fn) {
  if ($("open").disabled) return;
  busy(true);
  notice();
  try {
    await fn();
  } catch (e) {
    notice(e.message || "Could not read this file.");
  } finally {
    busy(false);
  }
}
$("file").onchange = () => {
  const files = [...$("file").files];
  $("file").value = "";
  if (files.length) task(() => loadFiles(files));
};
$("demo").onclick = () => task(demo);

async function decode(file) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 20 * 1024 * 1024
  )
    throw Error("Choose a JPEG, PNG or WebP image up to 20 MiB.");
  let image;
  try {
    image = await createImageBitmap(file);
  } catch {
    throw Error("Could not decode the image. Try another PNG, JPEG or WebP.");
  }
  if (image.width * image.height > 20000000 || Math.max(image.width, image.height) > 8192) {
    image.close();
    throw Error("Use an image up to 20 megapixels and 8192 pixels per side.");
  }
  return image;
}
function encode(canvas, type = "image/png", quality) {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) =>
        blob && blob.type === type
          ? resolve(blob)
          : reject(Error("This browser cannot encode the chosen format.")),
      type,
      quality,
    ),
  );
}

const sheet = $("sheet"),
  ctx = sheet.getContext("2d", { alpha: false }),
  edits = historyStore();
let source, drag, exported, previewURL;
function draw(ghost) {
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, sheet.width, sheet.height);
  ctx.drawImage(source, 0, 0);
  for (const box of edits.items) {
    ctx.fillStyle = box.color;
    ctx.fillRect(box.x, box.y, box.width, box.height);
  }
  if (ghost) {
    ctx.fillStyle = $("color").value;
    ctx.fillRect(ghost.x, ghost.y, ghost.width, ghost.height);
  }
}
function update() {
  draw();
  $("count").textContent = edits.items.length + " applied";
  $("undo").disabled = $("review").disabled = !edits.items.length;
  $("redo").disabled = !edits.canRedo;
  $("items").replaceChildren();
  if (!edits.items.length)
    $("items").append(textNode("p", "Draw at least one cover before exporting.", "muted"));
  edits.items.forEach((box, i) => {
    const row = textNode("div", "", "bar"),
      label = textNode("div", "", "row"),
      chip = document.createElement("i");
    chip.style.backgroundColor = box.color;
    label.append(chip, "Cover " + (i + 1));
    row.append(label, textNode("small", box.width + " × " + box.height + " px"));
    $("items").append(row);
  });
}
function load(image, label, boxes = []) {
  setPan(false);
  source?.close?.();
  source = image;
  drag = null;
  edits.reset();
  sheet.style.width = "";
  sheet.width = image.width;
  sheet.height = image.height;
  $("source").textContent = label;
  $("dims").textContent = image.width + " × " + image.height + " px";
  $("stage").classList.remove("zoom");
  $("zoom").textContent = "Zoom in";
  for (const b of boxes) edits.add(b);
  update();
}
async function loadFiles(files) {
  load(await decode(files[0]), "Local image");
}
function demo() {
  const canvas = document.createElement("canvas");
  canvas.width = 1180;
  canvas.height = 744;
  const c = canvas.getContext("2d");
  function fill(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function text(x, y, str, size, color = "#172544", weight = 500) {
    c.fillStyle = color;
    c.font = weight + " " + size + "px Arial,sans-serif";
    c.fillText(str, x, y);
  }
  fill(0, 0, 1180, 744, "#fff");
  fill(0, 0, 1180, 116, "#193c9b");
  text(62, 73, "Northline    /    Rail", 38, "#fff", 700);
  text(853, 70, "SAMPLE TICKET", 27, "#dbe6ff", 700);
  text(62, 185, "DEPARTURE", 23, "#526380", 600);
  text(768, 185, "ARRIVAL", 23, "#526380", 600);
  text(62, 260, "Lahore", 62, "#172544", 700);
  text(768, 260, "Rawalpindi", 62, "#172544", 700);
  fill(372, 235, 314, 4, "#a6baf1");
  for (const x of [372, 686]) {
    c.beginPath();
    c.arc(x, 237, 10, 0, 7);
    c.fillStyle = "#294ebd";
    c.fill();
  }
  text(62, 316, "07:30  ·  Platform 3", 29);
  text(768, 316, "11:55  ·  Platform 1", 29);
  fill(62, 360, 1056, 2, "#e1e6ef");
  text(62, 421, "TRAVELLER", 23, "#526380", 600);
  text(768, 421, "BOOKING ID", 23, "#526380", 600);
  text(62, 477, "Mina Shah", 38);
  text(768, 477, "SAMPLE-26", 38);
  text(62, 565, "COACH", 23, "#526380", 600);
  text(323, 565, "SEAT", 23, "#526380", 600);
  text(62, 619, "B4", 40);
  text(323, 619, "12A", 40);
  fill(768, 528, 340, 91, "#eff3fb");
  text(796, 585, "Economy class", 35, "#2d4982", 600);
  text(62, 701, "Fictional route and booking details for this demo", 23, "#5c6881");
  load(canvas, "Sample ticket", [
    { x: 54, y: 433, width: 275, height: 58, color: "#111827" },
    { x: 760, y: 433, width: 286, height: 58, color: "#111827" },
  ]);
}
const point = (e) =>
  projectPoint(e.clientX, e.clientY, sheet.getBoundingClientRect(), sheet.width, sheet.height);
sheet.onpointerdown = (e) => {
  if (
    $("pan").getAttribute("aria-pressed") === "true" ||
    e.button !== 0 ||
    drag ||
    $("open").disabled
  )
    return;
  sheet.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, start: point(e) };
};
sheet.onpointermove = (e) => {
  if (drag?.id === e.pointerId) draw(rect(drag.start, point(e), sheet.width, sheet.height));
};
sheet.onpointerup = (e) => {
  if (drag?.id !== e.pointerId) return;
  const box = rect(drag.start, point(e), sheet.width, sheet.height);
  drag = null;
  if (box) edits.add({ ...box, color: $("color").value });
  update();
};
sheet.onlostpointercapture = () => {
  if (drag) {
    drag = null;
    draw();
  }
};
$("add").onsubmit = (e) => {
  e.preventDefault();
  const [x, y, w, h] = ["x", "y", "w", "h"].map((k) => $(k).valueAsNumber);
  if (x + w > sheet.width || y + h > sheet.height) {
    notice("Choose coordinates inside the image.");
    return;
  }
  notice();
  edits.add({ x, y, width: w, height: h, color: $("color").value });
  update();
};
$("undo").onclick = () => {
  edits.undo();
  update();
};
$("redo").onclick = () => {
  edits.redo();
  update();
};
function setPan(active) {
  $("pan").setAttribute("aria-pressed", String(active));
  $("pan").textContent = active ? "Draw" : "Pan";
  sheet.style.touchAction = active ? "auto" : "none";
  sheet.style.cursor = active ? "auto" : "crosshair";
  $("hint").textContent = active
    ? "Scroll to move around. Choose Draw to resume."
    : "Drag across any detail to cover it.";
}
$("pan").onclick = () => setPan($("pan").getAttribute("aria-pressed") !== "true");
$("zoom").onclick = () => {
  const enlarged = $("stage").classList.toggle("zoom");
  sheet.style.width = enlarged ? Math.max(sheet.width, sheet.clientWidth * 2) + "px" : "";
  $("zoom").textContent = enlarged ? "Fit image" : "Zoom in";
};
$("review").onclick = () =>
  task(async () => {
    if (drag) throw Error("Finish drawing first.");
    draw();
    exported = await encode(sheet);
    previewURL = URL.createObjectURL(exported);
    $("flat").src = previewURL;
    $("flat").classList.remove("big");
    $("preview").showModal();
  });
$("preview").onclose = () => {
  URL.revokeObjectURL(previewURL);
  exported = null;
  $("flat").removeAttribute("src");
};
$("flat").onclick = () => $("flat").classList.toggle("big");
$("save").onclick = () => download("covered.png", exported, "image/png");
$("close").onclick = () => $("preview").close();
document.addEventListener("paste", (e) => {
  if (!$("preview").open && e.clipboardData.files.length)
    task(() => loadFiles(e.clipboardData.files));
});
$("demo").click();
