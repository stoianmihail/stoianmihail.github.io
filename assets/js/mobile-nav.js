var nav = document.querySelector(".navbar");
var navButton = nav && nav.querySelector(".w-nav-button");
var navMenu = nav && nav.querySelector(".nav-menu");

if (nav && navButton && navMenu) {
  function closeNav() {
    navButton.setAttribute("aria-expanded", "false");
    navButton.setAttribute("aria-label", "Open navigation menu");
    navMenu.classList.remove("is-open");
  }

  navButton.addEventListener("click", function () {
    var isOpen = navButton.getAttribute("aria-expanded") === "true";
    navButton.setAttribute("aria-expanded", String(!isOpen));
    navButton.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    navMenu.classList.toggle("is-open", !isOpen);
  });

  navMenu.addEventListener("click", function (event) {
    if (event.target.closest("a")) closeNav();
  });

  document.addEventListener("click", function (event) {
    if (!nav.contains(event.target)) closeNav();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && navButton.getAttribute("aria-expanded") === "true") {
      closeNav();
      navButton.focus();
    }
  });

  window.addEventListener("resize", function () {
    if (window.matchMedia("(min-width: 768px)").matches) closeNav();
  });
}
