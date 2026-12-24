// AppForge browser progress: step ticks, lesson progress and clickable quizzes.
// Progress is kept only in this browser (localStorage). Nothing is sent anywhere.
(function () {
  var KEY = "appforge-progress-v1";
  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "{}") || {};
    } catch (e) {
      return {};
    }
  }
  function save(p) {
    try {
      localStorage.setItem(KEY, JSON.stringify(p));
    } catch (e) {
      /* private mode or storage full: ticks just won't be remembered */
    }
  }
  function doneCount(p, lesson) {
    var steps = p[lesson] || {};
    return Object.keys(steps).filter(function (k) {
      return steps[k];
    }).length;
  }
  function refresh() {
    var p = load();
    document.querySelectorAll(".af-progress").forEach(function (el) {
      var total = Number(el.getAttribute("data-steps"));
      var done = Math.min(doneCount(p, el.getAttribute("data-lesson")), total);
      el.textContent =
        done === total ? "✓ You've done every step in this lesson." : "Your progress: " + done + " of " + total + " steps done.";
      el.classList.toggle("af-complete", done === total);
    });
    document.querySelectorAll(".af-lesson-done").forEach(function (el) {
      var total = Number(el.getAttribute("data-steps"));
      var done = doneCount(p, el.getAttribute("data-lesson"));
      el.textContent = done >= total ? " ✓" : done > 0 ? " (" + done + "/" + total + ")" : "";
      el.setAttribute("aria-label", done >= total ? "finished" : done > 0 ? done + " of " + total + " steps done" : "");
    });
  }
  function init() {
    var p = load();
    document.querySelectorAll(".af-done input[type=checkbox]").forEach(function (box) {
      var lesson = box.getAttribute("data-lesson");
      var step = box.getAttribute("data-step");
      box.checked = !!(p[lesson] && p[lesson][step]);
      box.addEventListener("change", function () {
        var q = load();
        q[lesson] = q[lesson] || {};
        q[lesson][step] = box.checked;
        save(q);
        refresh();
      });
    });
    document.querySelectorAll(".af-quiz").forEach(function (quiz) {
      var answer = Number(quiz.getAttribute("data-answer"));
      var feedback = quiz.querySelector(".af-feedback");
      var reveal = quiz.nextElementSibling;
      var explanation = quiz.getAttribute("data-explanation") || "";
      if (reveal && reveal.tagName === "DETAILS") reveal.hidden = true;
      quiz.querySelectorAll(".af-option").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var right = Number(btn.getAttribute("data-index")) === answer;
          quiz.querySelectorAll(".af-option").forEach(function (b) {
            b.classList.remove("af-right", "af-wrong");
            b.removeAttribute("aria-pressed");
          });
          btn.classList.add(right ? "af-right" : "af-wrong");
          btn.setAttribute("aria-pressed", "true");
          feedback.hidden = false;
          feedback.textContent = right ? "Right! " + explanation : "Not quite. Have another go.";
        });
      });
    });
    refresh();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
