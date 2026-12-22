var paperSelector = "#preprints + ul > li, #Publications ~ h3 + ul > li, #miscellaneous + ul > li";
var summaryHintTimer;
var summaryHintClickTimer;
var summaryHintCleanupTimer;
var summaryHintShown = false;
var simulatingSummaryClick = false;
var lastScrollX = window.scrollX;
var lastScrollY = window.scrollY;

function hideSummaryHint() {
  clearTimeout(summaryHintTimer);
  clearTimeout(summaryHintClickTimer);
  clearTimeout(summaryHintCleanupTimer);
  document.querySelectorAll(".summary-hint").forEach(function (paper) {
    paper.classList.remove("summary-hint");
  });
}

function rearmSummaryHint() {
  summaryHintShown = false;
  scheduleSummaryHint();
}

function scheduleSummaryHint(event) {
  if (event && event.type === "scroll") {
    if (window.scrollX !== lastScrollX || window.scrollY !== lastScrollY) {
      summaryHintShown = false;
    }
    lastScrollX = window.scrollX;
    lastScrollY = window.scrollY;
  }

  clearTimeout(summaryHintTimer);
  hideSummaryHint();
  if (summaryHintShown) return;

  summaryHintTimer = setTimeout(function () {
    if (summaryHintShown) return;

    var centerY = window.innerHeight / 2;
    var closestPaper = null;
    var closestDistance = Infinity;

    document.querySelectorAll(paperSelector).forEach(function (paper) {
      var details = paper.querySelector("details");
      var bounds = paper.getBoundingClientRect();
      if (!details || details.open || bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;

      var distance = Math.abs((bounds.top + bounds.bottom) / 2 - centerY);
      if (distance < closestDistance) {
        closestPaper = paper;
        closestDistance = distance;
      }
    });

    if (closestPaper) {
      closestPaper.classList.add("summary-hint");
      summaryHintShown = true;
      summaryHintClickTimer = setTimeout(function () {
        if (closestPaper.classList.contains("summary-hint")) {
          simulatingSummaryClick = true;
          closestPaper.click();
        }
      }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500);
    }
  }, 2000);
}

document.addEventListener("click", function (event) {
  if (simulatingSummaryClick) {
    simulatingSummaryClick = false;
    var hintedPaper = event.target.closest(paperSelector);
    var hintedDetails = hintedPaper && hintedPaper.querySelector("details");
    if (hintedDetails) {
      hintedDetails.open = true;
      summaryHintCleanupTimer = setTimeout(hideSummaryHint, 1200);
    }
    return;
  }

  hideSummaryHint();
  summaryHintShown = true;
  if (event.target.closest("a, summary, details")) return;

  var paper = event.target.closest(paperSelector);
  var details = paper && paper.querySelector("details");
  if (details) details.open = !details.open;
});

window.addEventListener("scroll", scheduleSummaryHint, { passive: true });
document.addEventListener("scroll", scheduleSummaryHint, { passive: true });
window.addEventListener("wheel", rearmSummaryHint, { passive: true });
document.addEventListener("touchmove", rearmSummaryHint, { passive: true });
window.addEventListener("resize", scheduleSummaryHint);
document.addEventListener("pointerdown", scheduleSummaryHint, true);
document.addEventListener("keydown", function (event) {
  if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) {
    rearmSummaryHint();
  } else {
    scheduleSummaryHint(event);
  }
}, true);
scheduleSummaryHint();
