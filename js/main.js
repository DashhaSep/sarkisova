const booking = document.querySelector("#booking");
const thanks = document.querySelector("#thanks");
const form = document.querySelector("#booking-form");
const status = document.querySelector("#status");
const submit = form.querySelector("button[type=submit]");
document
  .querySelectorAll("[data-book]")
  .forEach((button) =>
    button.addEventListener("click", () => booking.showModal()),
  );
document
  .querySelectorAll("[data-close]")
  .forEach((button) =>
    button.addEventListener("click", () => button.closest("dialog").close()),
  );
[booking, thanks].forEach((dialog) =>
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    )
      dialog.close();
  }),
);
const menu = document.querySelector(".menu-toggle");
menu.addEventListener("click", () => {
  const open = document.querySelector("#nav").classList.toggle("open");
  menu.setAttribute("aria-expanded", String(open));
});
document
  .querySelectorAll("nav a[aria-disabled=true]")
  .forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  status.textContent = "";
  submit.disabled = true;
  submit.textContent = "Отправляем…";
  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    const result = await response.json();
    if (
      !response.ok ||
      !(result.success === true || result.success === "true") ||
      /activat|confirm/i.test(result.message || "")
    )
      throw new Error("Submission failed");
    form.reset();
    booking.close();
    thanks.showModal();
  } catch (error) {
    status.textContent = "Не удалось подтвердить отправку. Попробуйте позже.";
  } finally {
    submit.disabled = false;
    submit.textContent = "Отправить";
  }
});

// Native scrolling: no wheel interception, reversible transition.
const education = document.querySelector("#education");
const educationScreen = education.querySelector(".education-screen");
const desktopEducation = matchMedia(
  "(min-width: 761px) and (prefers-reduced-motion: no-preference)",
);
function updateEducation() {
  const enabled = desktopEducation.matches;
  education.classList.toggle("is-enhanced", enabled);
  if (!enabled) {
    education.style.height = "";
    return;
  }
  const travel = window.innerHeight * 0.85;
  education.style.height = `${educationScreen.offsetHeight + travel}px`;
  education.classList.toggle(
    "show-second",
    -education.getBoundingClientRect().top >= travel * 0.48,
  );
}
let educationFrame = false;
function scheduleEducation() {
  if (educationFrame) return;
  educationFrame = true;
  requestAnimationFrame(() => {
    educationFrame = false;
    updateEducation();
  });
}
window.addEventListener("scroll", scheduleEducation, { passive: true });
window.addEventListener("resize", scheduleEducation);
desktopEducation.addEventListener("change", scheduleEducation);
if (document.fonts) document.fonts.ready.then(scheduleEducation);
updateEducation();

// Smooth mouse-wheel scrolling without changing touch or trackpad behavior.
const smoothMotion = matchMedia("(prefers-reduced-motion: no-preference)");
let wheelFrame = 0,
  wheelTarget = 0,
  wheelLast = 0;
function stopWheel() {
  cancelAnimationFrame(wheelFrame);
  wheelFrame = 0;
}
function animateWheel(now) {
  const dt = Math.min(now - wheelLast, 50);
  wheelLast = now;
  const distance = wheelTarget - window.scrollY;
  if (Math.abs(distance) < 1) {
    window.scrollTo({ top: wheelTarget, behavior: "instant" });
    wheelFrame = 0;
    return;
  }
  window.scrollTo({
    top: window.scrollY + distance * (1 - Math.exp(-dt / 250)),
    behavior: "instant",
  });
  wheelFrame = requestAnimationFrame(animateWheel);
}
window.addEventListener(
  "wheel",
  (event) => {
    if (
      !smoothMotion.matches ||
      event.defaultPrevented ||
      !event.cancelable ||
      event.ctrlKey ||
      event.shiftKey ||
      Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
      !event.deltaY ||
      document.querySelector("dialog[open]")
    )
      return;
    // Preserve native scrolling inside independently scrollable elements.
    for (
      let el = event.target;
      el instanceof Element && el !== document.body;
      el = el.parentElement
    ) {
      if (
        el.scrollHeight > el.clientHeight + 1 &&
        /auto|scroll/.test(getComputedStyle(el).overflowY)
      )
        return;
    }
    // Small pixel deltas typically come from a precision trackpad.
    if (event.deltaMode === 0 && Math.abs(event.deltaY) < 40) {
      stopWheel();
      return;
    }
    event.preventDefault();
    const delta =
      event.deltaY *
      (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1) *
      0.4;
    const max = Math.max(
      0,
      document.documentElement.scrollHeight - innerHeight,
    );
    wheelTarget = Math.max(
      0,
      Math.min(max, (wheelFrame ? wheelTarget : window.scrollY) + delta),
    );
    if (!wheelFrame) {
      wheelLast = performance.now();
      wheelFrame = requestAnimationFrame(animateWheel);
    }
  },
  { passive: false },
);
["pointerdown", "touchstart", "keydown", "resize"].forEach((type) =>
  window.addEventListener(type, stopWheel, { passive: true }),
);
smoothMotion.addEventListener("change", stopWheel);
