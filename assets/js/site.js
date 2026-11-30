// Fills the footer year automatically. Nothing else needs JavaScript:
// the project collage is laid out with CSS columns.
document.querySelectorAll(".year").forEach(function (el) {
  el.textContent = new Date().getFullYear();
});
