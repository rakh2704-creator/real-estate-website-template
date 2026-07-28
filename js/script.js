/* ===== Your Text — shared behaviour =====
   This is the site's JS engine: shared header/footer injection,
   property card rendering, filtering, detail-page rendering, and
   contact form validation. Replace the placeholder text in the
   HTML files and the sample data in data.js with your own content. */

// ===== Shared header & footer =====
// Identical on every page, so it lives here once and gets injected
// into a small placeholder element instead of being repeated in
// every HTML file.
const HEADER_HTML = `
  <nav class="navbar">
    <a href="index.html" class="logo">Your Text</a>
    <div class="nav-right">
      <a href="#" class="btn-register">Register Account</a>
      <button class="nav-toggle" aria-label="Toggle navigation"><span></span><span></span><span></span></button>
    </div>
    <ul class="nav-links">
      <li><a href="index.html">Home</a></li>
      <li><a href="properties.html">Properties</a></li>
      <li><a href="favorites.html">Favorites</a></li>
      <li><a href="about.html">About</a></li>
      <li><a href="contact.html">Contact</a></li>
    </ul>
  </nav>
`;

const FOOTER_HTML = `
  <div class="container">
    <div class="footer-grid">
      <div>
        <h4>Your Text</h4>
        <p>[Short tagline about the business.]</p>
        <div class="social-links">
          <a href="#">[Social]</a>
          <a href="#">[Social]</a>
          <a href="#">[Social]</a>
        </div>
      </div>
      <div>
        <h4>Quick Links</h4>
        <ul>
          <li><a href="index.html">Home</a></li>
          <li><a href="properties.html">Properties</a></li>
          <li><a href="favorites.html">Favorites</a></li>
          <li><a href="about.html">About Us</a></li>
        </ul>
      </div>
      <div>
        <h4>Contact Information</h4>
        <ul>
          <li>[Address]</li>
          <li>[Phone]</li>
          <li>[Email]</li>
        </ul>
      </div>
      <div>
        <h4>Office Hours</h4>
        <ul>
          <li>[Hours]</li>
          <li>[Hours]</li>
          <li>[Hours]</li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">&copy; [Year] Your Text. All rights reserved.</div>
  </div>
`;

// Runs immediately (script.js is loaded at the end of <body>, so the
// placeholder divs already exist in the DOM at this point).
(function insertLayout() {
  const headerEl = document.getElementById("site-header");
  if (headerEl) headerEl.innerHTML = HEADER_HTML;

  const footerEl = document.getElementById("site-footer");
  if (footerEl) footerEl.innerHTML = FOOTER_HTML;
})();

// Mobile nav toggle (runs on every page)
document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      links.classList.toggle("open");
    });
  }

  // Highlight the current page in the nav
  const current = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((a) => {
    const href = a.getAttribute("href");
    if (href === current) a.classList.add("active");
  });
});

// Currency formatter shared by listing + detail pages
function formatPrice(property) {
  const amount = property.price.toLocaleString("en-US");
  return property.rentPeriod ? `$${amount}/mo` : `$${amount}`;
}

// Photos are intentionally left as an empty placeholder box —
// swap this for a real <img src="..."> once you have real photos.
function propertyCardHTML(p) {
  return `
    <div class="property-card" data-type="${p.type}" data-city="${p.city}" data-price="${p.price}">
      <div class="img-wrap">
        <div class="photo-placeholder">[Photo]</div>
        <span class="badge">${p.status}</span>
      </div>
      <div class="property-info">
        <div class="property-price">${formatPrice(p)}</div>
        <div class="property-title">${p.title}</div>
        <div class="property-loc">${p.address}</div>
        <div class="property-meta">
          <span>${p.beds} Beds</span>
          <span>${p.baths} Baths</span>
          <span>${p.sqft.toLocaleString()} sqft</span>
        </div>
      </div>
      <a class="btn btn-primary" href="property.html?id=${p.id}">[Button Text]</a>
    </div>
  `;
}

// ===== Home page: render featured properties =====
function renderFeatured() {
  const el = document.getElementById("featured-grid");
  if (!el || typeof PROPERTIES === "undefined") return;
  const featured = PROPERTIES.slice(0, 3);
  el.innerHTML = featured.map(propertyCardHTML).join("");
}

// ===== Properties page: render + filter =====
function renderPropertiesPage() {
  const grid = document.getElementById("property-grid");
  if (!grid || typeof PROPERTIES === "undefined") return;

  const form = document.getElementById("filter-form");
  const resultsInfo = document.getElementById("results-info");
  const noResults = document.getElementById("no-results");

  function applyFilters() {
    const type = document.getElementById("filter-type").value;
    const city = document.getElementById("filter-city").value;
    const maxPrice = document.getElementById("filter-price").value;
    const keyword = document.getElementById("filter-keyword").value.trim().toLowerCase();

    const filtered = PROPERTIES.filter((p) => {
      if (type && p.type !== type) return false;
      if (city && p.city !== city) return false;
      if (maxPrice && p.price > Number(maxPrice)) return false;
      if (keyword && !(`${p.title} ${p.address}`.toLowerCase().includes(keyword))) return false;
      return true;
    });

    grid.innerHTML = filtered.map(propertyCardHTML).join("");
    resultsInfo.textContent = `Showing ${filtered.length} of ${PROPERTIES.length} properties`;
    noResults.style.display = filtered.length === 0 ? "block" : "none";
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    applyFilters();
  });

  form.addEventListener("reset", () => {
    setTimeout(applyFilters, 0);
  });

  // live filtering on input/select change too
  form.querySelectorAll("input, select").forEach((field) => {
    field.addEventListener("input", applyFilters);
  });

  applyFilters();
}

// ===== Property detail page =====
function renderPropertyDetail() {
  const wrap = document.getElementById("detail-wrap");
  if (!wrap || typeof PROPERTIES === "undefined") return;

  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));
  const property = PROPERTIES.find((p) => p.id === id) || PROPERTIES[0];

  document.title = `${property.title} | Your Text`;

  document.getElementById("detail-title").textContent = property.title;
  document.getElementById("detail-loc").textContent = property.address;
  document.getElementById("detail-price").textContent = formatPrice(property);
  document.getElementById("detail-status").textContent = property.status;
  document.getElementById("detail-description").textContent = property.description;

  document.getElementById("meta-beds").textContent = property.beds;
  document.getElementById("meta-baths").textContent = property.baths;
  document.getElementById("meta-sqft").textContent = property.sqft.toLocaleString();

  document.getElementById("feature-list").innerHTML = property.features
    .map((f) => `<li>${f}</li>`)
    .join("");

  // related properties (same city, different id)
  const related = PROPERTIES.filter((p) => p.city === property.city && p.id !== property.id).slice(0, 3);
  const relatedEl = document.getElementById("related-grid");
  if (relatedEl) {
    relatedEl.innerHTML = related.length
      ? related.map(propertyCardHTML).join("")
      : "<p>[No other listings message.]</p>";
  }
}

// ===== Contact form validation =====
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  const successBox = document.getElementById("form-success");

  function setError(fieldId, message) {
    const errorEl = document.getElementById(`error-${fieldId}`);
    const field = document.getElementById(fieldId);
    if (errorEl) errorEl.textContent = message;
    if (field) field.closest(".field").classList.toggle("invalid", Boolean(message));
  }

  function validate() {
    let valid = true;

    const name = document.getElementById("name").value.trim();
    if (!name) { setError("name", "Please enter your name."); valid = false; }
    else setError("name", "");

    const email = document.getElementById("email").value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) { setError("email", "Please enter your email."); valid = false; }
    else if (!emailPattern.test(email)) { setError("email", "Please enter a valid email address."); valid = false; }
    else setError("email", "");

    const phone = document.getElementById("phone").value.trim();
    if (phone && !/^[0-9()+\-\s]{7,20}$/.test(phone)) {
      setError("phone", "Please enter a valid phone number.");
      valid = false;
    } else setError("phone", "");

    const subject = document.getElementById("subject").value;
    if (!subject) { setError("subject", "Please choose a subject."); valid = false; }
    else setError("subject", "");

    const message = document.getElementById("message").value.trim();
    if (!message) { setError("message", "Please enter a message."); valid = false; }
    else if (message.length < 10) { setError("message", "Message should be at least 10 characters."); valid = false; }
    else setError("message", "");

    return valid;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (validate()) {
      successBox.style.display = "block";
      successBox.textContent = "[Success message goes here.]";
      form.reset();
      setTimeout(() => successBox.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
    } else {
      successBox.style.display = "none";
    }
  });
}

// Init page-specific renderers once DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  renderFeatured();
  renderPropertiesPage();
  renderPropertyDetail();
  initContactForm();
});
