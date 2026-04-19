


/* ==============================================
   TASK 7 
   ============================================== */

function buildHeader() {
  const header = document.querySelector("header");
  if (!header) return;
  header.innerHTML = "<h1>My Personal Website</h1>";
}

function buildNav() {
  const nav = document.querySelector("nav");
  if (!nav) return;

  // Detect current page
  const page = window.location.pathname.split("/").pop() || "index.html";

  const links = [
    { href: "index.html",    label: "Home"     },
    { href: "cv.html",       label: "CV"       },
    { href: "horario.html",  label: "Schedule" },
    { href: "contacto.html", label: "Contact"  },
  ];

  nav.innerHTML = links.map(link => {
    if (link.href === page) {
      return `<span class="nav-current">${link.label}</span>`;
    }
    return `<a href="${link.href}">${link.label}</a>`;
  }).join(" | ");
}

function buildFooter() {
  const footer = document.querySelector("footer");
  if (!footer) return;
  footer.innerHTML = `
    <p>Last updated: 13/04/2026. &nbsp; Author: Soufiane Achouch</p>
    <p>The HTML code of this page is validated by <a href="https://validator.w3.org/">HTML W3C Validator</a>.</p>
    <p>The CSS code is validated by <a href="https://jigsaw.w3.org/css-validator/">CSS W3C Validator</a>.</p>
  `;
}


/* ==============================================
    CV: Show / Hide sections
   ============================================== */

function setupCVToggle() {
  // Only run on CV page
  const cvTable = document.querySelector(".cv-table");
  if (!cvTable) return;

  const sections = document.querySelectorAll(".cv-section-cell");
  sections.forEach(cell => {
    const h3 = cell.querySelector("h3");
    if (!h3) return;

    // Create toggle icon button
    const btn = document.createElement("span");
    btn.className = "cv-toggle-btn";
    btn.title = "Show / Hide";
    btn.textContent = "▼";
    btn.style.cursor = "pointer";
    btn.style.marginLeft = "10px";
    btn.style.fontSize = "0.85em";
    btn.style.userSelect = "none";
    btn.style.color = "#555";

    h3.appendChild(btn);

    // Collect all content inside cell EXCEPT the h3 itself
    const contentNodes = Array.from(cell.childNodes).filter(n => n !== h3);

    // Wrap content in a div for easy visibility toggling
    const wrapper = document.createElement("div");
    wrapper.className = "cv-section-content";
    contentNodes.forEach(n => wrapper.appendChild(n));
    cell.appendChild(wrapper);

    let visible = true;

    btn.addEventListener("click", function () {
      visible = !visible;
      wrapper.style.visibility = visible ? "visible" : "hidden";
      // Collapse space when hidden to avoid blank gaps
      wrapper.style.height = visible ? "auto" : "0";
      wrapper.style.overflow = visible ? "visible" : "hidden";
      btn.textContent = visible ? "▼" : "▶";
      btn.title = visible ? "Hide" : "Show";
    });
  });
}


/* ==============================================
   Schedule:
   Parameters:
     - days        : array of day name strings
     - timeSlots   : array of time strings e.g. ["09:00","10:00",...]
     - courses     : array of course objects:
         { name, type, room, days:[col indices], startRow, rowSpan, colorClass }
   ============================================== */

function buildScheduleTable(containerId, days, timeSlots, courses) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const table = document.createElement("table");
  table.className = "schedule-table";

  // Caption
  const caption = document.createElement("caption");
  caption.textContent = "Weekly Schedule";
  table.appendChild(caption);

  // Header row
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");

  const thTime = document.createElement("th");
  thTime.textContent = "Time";
  headerRow.appendChild(thTime);

  days.forEach(day => {
    const th = document.createElement("th");
    th.textContent = day;
    headerRow.appendChild(th);
  });

  thead.appendChild(headerRow);
  table.appendChild(thead);

  // Build grid: rows = timeSlots, cols = days
  // Track which cells are occupied by rowspan
  // occupied[rowIndex][colIndex] = true means skip (already covered by a rowspan)
  const occupied = [];
  for (let r = 0; r < timeSlots.length; r++) {
    occupied[r] = new Array(days.length).fill(false);
  }

  // Pre-mark cells occupied by courses
  courses.forEach(course => {
    course.days.forEach(colIdx => {
      for (let r = course.startRow; r < course.startRow + course.rowSpan; r++) {
        occupied[r][colIdx] = true;
      }
    });
  });

  // Build tbody
  const tbody = document.createElement("tbody");

  timeSlots.forEach((time, rowIdx) => {
    const tr = document.createElement("tr");

    // Time cell
    const tdTime = document.createElement("td");
    tdTime.textContent = time;
    tr.appendChild(tdTime);

    // Day cells
    for (let colIdx = 0; colIdx < days.length; colIdx++) {
      // Check if a course starts here
      const course = courses.find(c =>
        c.startRow === rowIdx && c.days.includes(colIdx)
      );

      if (course) {
        const td = document.createElement("td");
        td.className = course.colorClass || "";
        td.rowSpan = course.rowSpan || 1;
        td.innerHTML = `<strong>${course.name}</strong><br>${course.type}<br>${course.room}`;
        tr.appendChild(td);
      } else if (!occupied[rowIdx][colIdx]) {
        // Empty cell
        const td = document.createElement("td");
        tr.appendChild(td);
      }
      // If occupied[rowIdx][colIdx] && no course starts here → skip (covered by rowspan)
    }

    tbody.appendChild(tr);
  });

  table.appendChild(tbody);
  container.appendChild(table);
}


/* ==============================================
    Contact: Name field validation
   Validates first + last name, each word > 1 letter
   No "required" attribute used
   ============================================== */

function setupContactValidation() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const nameInput = document.getElementById("nome");
  const nameError = document.getElementById("nome-error");

  if (!nameInput || !nameError) return;

  function validateName() {
    const value = nameInput.value.trim();
    const words = value.split(/\s+/).filter(w => w.length > 0);

    if (words.length < 2) {
      nameError.textContent = "⚠ Please enter your first and last name.";
      nameError.style.display = "inline";
      nameInput.style.borderColor = "#c0392b";
      return false;
    }

    const allValid = words.every(w => /^[a-zA-ZÀ-ÿ]{2,}$/.test(w));
    if (!allValid) {
      nameError.textContent = "⚠ Each name must have at least 2 letters (no numbers or symbols).";
      nameError.style.display = "inline";
      nameInput.style.borderColor = "#c0392b";
      return false;
    }

    nameError.textContent = "";
    nameError.style.display = "none";
    nameInput.style.borderColor = "#27ae60";
    return true;
  }

  // Live validation on blur
  nameInput.addEventListener("blur", validateName);
  nameInput.addEventListener("input", function () {
    if (nameInput.style.borderColor === "rgb(192, 57, 43)") {
      validateName(); // re-validate while typing if already errored
    }
  });

  // Intercept form submission
  form.addEventListener("submit", function (e) {
    const valid = validateName();
    if (!valid) {
      e.preventDefault();
      nameInput.focus();
    }
  });
}


/* ==============================================
   INIT - Run everything on DOM ready
   ============================================== */

document.addEventListener("DOMContentLoaded", function () {
  buildHeader();
  buildNav();
  buildFooter();
  setupCVToggle();
  setupContactValidation();
});
