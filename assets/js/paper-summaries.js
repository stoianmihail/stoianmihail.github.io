var paperSelector = "#preprints + ul > li, #Publications ~ h3 + ul > li, #miscellaneous + ul > li";
var summaryHintTimer;
var summaryHintClickTimer;
var summaryHintCleanupTimer;
var summaryHintShown = false;
var simulatingSummaryClick = false;
var swipeStart = null;
var ignoredSwipe = null;
var lastSwipePaper = null;
var lastSwipeTimer;
var lastScrollX = window.scrollX;
var lastScrollY = window.scrollY;

function supportsTouchSwipe() {
  return window.matchMedia("(hover: none) and (pointer: coarse)").matches;
}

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
  if (event && event.type === "pointerdown" && event.pointerType === "touch" && document.querySelector(".summary-hint")) {
    ignoredSwipe = {
      pointerId: event.pointerId,
      paper: event.target.closest(paperSelector),
      x: event.clientX,
      y: event.clientY
    };
  }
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
      }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 250 : 1900);
    }
  }, 3000);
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

  if (lastSwipePaper && event.target.closest(paperSelector) === lastSwipePaper) {
    lastSwipePaper = null;
    clearTimeout(lastSwipeTimer);
    return;
  }

  hideSummaryHint();
  summaryHintShown = true;
  if (event.target.closest("a, summary, details")) return;

  var paper = event.target.closest(paperSelector);
  var details = paper && paper.querySelector("details");
  if (details) details.open = !details.open;
});

document.addEventListener("pointerdown", function (event) {
  if (ignoredSwipe && event.pointerId === ignoredSwipe.pointerId) {
    swipeStart = null;
    return;
  }

  if (event.pointerType !== "touch" || !supportsTouchSwipe() || event.target.closest("a, summary")) {
    swipeStart = null;
    return;
  }

  var paper = event.target.closest(paperSelector);
  swipeStart = paper && paper.querySelector("details") ? {
    paper: paper,
    x: event.clientX,
    y: event.clientY,
    pointerId: event.pointerId
  } : null;
}, { passive: true });

document.addEventListener("pointerup", function (event) {
  if (ignoredSwipe && event.pointerId === ignoredSwipe.pointerId) {
    var ignored = ignoredSwipe;
    ignoredSwipe = null;
    var ignoredDeltaX = event.clientX - ignored.x;
    var ignoredDeltaY = event.clientY - ignored.y;
    if (ignored.paper && Math.abs(ignoredDeltaX) >= 56 && Math.abs(ignoredDeltaY) <= 72) {
      lastSwipePaper = ignored.paper;
      clearTimeout(lastSwipeTimer);
      lastSwipeTimer = setTimeout(function () {
        lastSwipePaper = null;
      }, 450);
    }
    return;
  }

  if (!swipeStart || event.pointerType !== "touch") return;

  var start = swipeStart;
  swipeStart = null;
  if (event.pointerId !== start.pointerId || !supportsTouchSwipe()) return;
  var deltaX = event.clientX - start.x;
  var deltaY = event.clientY - start.y;
  if (Math.abs(deltaX) < 56 || Math.abs(deltaY) > 72) return;

  var details = start.paper.querySelector("details");
  if (!details) return;

  clearTimeout(summaryHintTimer);
  hideSummaryHint();
  summaryHintShown = true;
  details.open = deltaX > 0;
  start.paper.classList.toggle("swiped-open", details.open);

  lastSwipePaper = start.paper;
  clearTimeout(lastSwipeTimer);
  lastSwipeTimer = setTimeout(function () {
    lastSwipePaper = null;
  }, 450);
}, { passive: true });

document.addEventListener("pointercancel", function () {
  swipeStart = null;
  ignoredSwipe = null;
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
