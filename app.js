// Interactive 3D card: drag to rotate, click to flip, hover to tilt.
(function () {
  const scene = document.getElementById("scene");
  const card = document.getElementById("card");
  const hint = document.getElementById("hint");
  const glares = card.querySelectorAll(".glare");

  document.getElementById("year").textContent = new Date().getFullYear();

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // Rotation accumulated from drags (degrees).
  let rotX = 0;
  let rotY = 0;
  // Small extra tilt that follows the cursor on hover.
  let hoverX = 0;
  let hoverY = 0;
  let flipped = false;

  let dragging = false;
  let startX = 0;
  let startY = 0;
  let baseX = 0;
  let baseY = 0;
  let moved = 0; // max pointer travel — distinguishes a click from a drag
  let interacted = false;

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  function render() {
    const rx = rotX + hoverX;
    const ry = rotY + hoverY + (flipped ? 180 : 0);
    card.style.setProperty("--rx", rx.toFixed(2) + "deg");
    card.style.setProperty("--ry", ry.toFixed(2) + "deg");
  }

  function setGlare(px, py) {
    // px, py in 0..1 across the card
    glares.forEach((g) => {
      g.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
      g.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
    });
  }

  function fadeHint() {
    if (interacted || !hint) return;
    interacted = true;
    hint.style.transition = "opacity 0.6s ease";
    hint.style.opacity = "0";
  }

  // ---- drag to rotate ----
  function onDown(e) {
    // Let links behave like links.
    if (e.target.closest("a")) return;
    dragging = true;
    moved = 0;
    startX = e.clientX;
    startY = e.clientY;
    baseX = rotX;
    baseY = rotY;
    hoverX = 0;
    hoverY = 0;
    card.classList.add("dragging");
    try {
      scene.setPointerCapture(e.pointerId);
    } catch (_) {}
    e.preventDefault();
  }

  function onMove(e) {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    moved = Math.max(moved, Math.hypot(dx, dy));
    rotY = baseY + dx * 0.5;
    rotX = clamp(baseX - dy * 0.5, -90, 90);

    const rect = card.getBoundingClientRect();
    setGlare(
      clamp((e.clientX - rect.left) / rect.width, 0, 1),
      clamp((e.clientY - rect.top) / rect.height, 0, 1)
    );
    render();
  }

  function onUp(e) {
    if (!dragging) return;
    dragging = false;
    card.classList.remove("dragging");
    try {
      scene.releasePointerCapture(e.pointerId);
    } catch (_) {}
    // A small total movement counts as a click → flip.
    if (moved < 6) {
      flipped = !flipped;
      fadeHint();
    } else {
      fadeHint();
    }
    render();
  }

  // ---- hover tilt (pointer over card, not dragging) ----
  function onHover(e) {
    if (dragging || reduceMotion) return;
    const rect = card.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    hoverY = (px - 0.5) * 16;
    hoverX = -(py - 0.5) * 16;
    setGlare(px, py);
    render();
  }

  function onLeave() {
    if (dragging) return;
    hoverX = 0;
    hoverY = 0;
    setGlare(0.5, 0.1);
    render();
  }

  scene.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  scene.addEventListener("pointermove", onHover);
  scene.addEventListener("pointerleave", onLeave);

  // Keyboard: flip on Enter/Space when the card is focused.
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", "Flip card");
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      flipped = !flipped;
      fadeHint();
      render();
    }
  });

  setGlare(0.5, 0.1);
  render();
})();
