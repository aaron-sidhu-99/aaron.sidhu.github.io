// Fills the footer year automatically.
if (typeof document !== "undefined") {
  document.querySelectorAll(".year").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
}

// ---- Project highlights: justified rows ---------------------------------
// Each row is filled edge to edge with equal gaps, so there is no lost space
// at the sides or between rows. Images keep their own proportions.

var ROW_HEIGHT = 240;            // target row height in px on wide screens
var GAP = 16;                    // space between images in px
var SINGLE_COLUMN_BELOW = 600;   // below this width (phones), one image per row

// Works out the rows from the image aspect ratios (width / height).
// Returns [{ items: [indexes], height: px }]. Every row except the last is
// stretched so it fills the width exactly; the last row keeps the target height.
function computeRows(ratios, width, target, gap) {
  var rows = [];
  var group = [];
  var sum = 0;
  for (var i = 0; i < ratios.length; i++) {
    var ar = ratios[i];
    var widthAtTarget = (sum + ar) * target + gap * group.length;
    if (group.length && widthAtTarget > width) {
      rows.push({ items: group, height: (width - gap * (group.length - 1)) / sum });
      group = [];
      sum = 0;
    }
    group.push(i);
    sum += ar;
  }
  if (group.length) rows.push({ items: group, height: target });
  return rows;
}

if (typeof document !== "undefined") {
  var grid = document.querySelector(".highlight-grid");
  if (grid) {
    var figures = Array.prototype.slice.call(grid.querySelectorAll(".highlight"));
    var pending = null;

    function ratioOf(fig) {
      var img = fig.querySelector("img");
      return img && img.naturalWidth && img.naturalHeight
        ? img.naturalWidth / img.naturalHeight
        : 4 / 3;
    }

    function layout() {
      // Put every image back in the grid, then remove the old rows.
      figures.forEach(function (fig) { grid.appendChild(fig); });
      Array.prototype.slice.call(grid.querySelectorAll(".highlight-row"))
        .forEach(function (row) { row.remove(); });

      var width = grid.clientWidth;
      var ratios = figures.map(ratioOf);
      var rows = width < SINGLE_COLUMN_BELOW
        ? figures.map(function (f, i) { return { items: [i], height: width / ratios[i] }; })
        : computeRows(ratios, width, ROW_HEIGHT, GAP);

      rows.forEach(function (r) {
        var row = document.createElement("div");
        row.className = "highlight-row";
        r.items.forEach(function (i) {
          var fig = figures[i];
          fig.style.width = ratios[i] * r.height + "px";
          fig.style.height = r.height + "px";
          row.appendChild(fig);
        });
        grid.appendChild(row);
      });
    }

    function scheduleLayout() {
      clearTimeout(pending);
      pending = setTimeout(layout, 120);
    }

    // Re-run once each image knows its real shape, and when the window resizes.
    figures.forEach(function (fig) {
      var img = fig.querySelector("img");
      if (img) img.addEventListener("load", scheduleLayout);
    });
    window.addEventListener("resize", scheduleLayout);
    layout();
  }
}

if (typeof module !== "undefined") module.exports = { computeRows: computeRows };
