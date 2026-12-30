/* Bramble & Birch Veterinary Clinic — Cross-Page Theme, Care Estimator, Symptom Triage & Booking */
(function () {
  "use strict";

  var THEME_KEY = "bv_theme_v1";
  var DRAFT_KEY = "bv_booking_draft_v1";
  var VALID_THEMES = ["clinic-birch", "oat-meadow", "night-triage"];

  function applyTheme(theme) {
    if (VALID_THEMES.indexOf(theme) === -1) theme = "clinic-birch";
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (e) {}
    document.querySelectorAll("[data-theme-option]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-theme-option") === theme ? "true" : "false");
    });
  }

  function initThemes() {
    var saved = "clinic-birch";
    try {
      saved = localStorage.getItem(THEME_KEY) || "clinic-birch";
    } catch (e) {}
    applyTheme(saved);
    document.querySelectorAll("[data-theme-option]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyTheme(btn.getAttribute("data-theme-option"));
      });
    });
  }

  function initMobileMenu() {
    var toggle = document.getElementById("mobile-menu-toggle");
    var drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;
    toggle.addEventListener("click", function () {
      var open = drawer.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    drawer.querySelectorAll("a, button.view-tab-btn").forEach(function (el) {
      el.addEventListener("click", function () {
        drawer.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Standalone multi-view switcher (active only in demo_standalone.html) */
  function switchStandaloneView(viewId) {
    var views = document.querySelectorAll(".standalone-page-view");
    if (!views.length) return false;
    views.forEach(function (v) {
      v.classList.toggle("is-active", v.getAttribute("data-view") === viewId);
    });
    document.querySelectorAll("[data-switch-view]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-switch-view") === viewId);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (viewId === "appointments") {
      hydrateBookingDraft();
    }
    return true;
  }

  function initStandaloneSwitcher() {
    document.querySelectorAll("[data-switch-view]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        var targetView = btn.getAttribute("data-switch-view");
        if (switchStandaloneView(targetView)) {
          e.preventDefault();
        }
      });
    });
  }

  function saveBookingDraft(draftObj) {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draftObj));
    } catch (e) {}
  }

  function navigateToAppointments(draftObj) {
    saveBookingDraft(draftObj);
    if (!switchStandaloneView("appointments")) {
      window.location.href = "appointments.html";
    }
  }

  /* Care Page: Wellness Plan & Visit Cost Estimator */
  function initWellnessEstimator() {
    var root = document.getElementById("wellness-estimator");
    if (!root) return;

    var state = {
      species: "Dog",
      stage: "Adult (1-7 yrs)",
      weight: "Medium (15-45 lb)"
    };

    var totalEl = document.getElementById("est-total");
    var cadenceEl = document.getElementById("est-cadence");
    var summaryEl = document.getElementById("est-summary");
    var listEl = document.getElementById("est-checklist");
    var carryBtn = document.getElementById("est-carry-btn");

    var lastPlanText = "";

    function updateEstimator() {
      var weightAdd = state.weight === "Large (45+ lb)" ? 35 : (state.weight === "Medium (15-45 lb)" ? 15 : 0);
      var total = 0;
      var selectedModules = [];

      root.querySelectorAll("[data-care-cost]").forEach(function (box) {
        if (box.checked) {
          var base = Number(box.getAttribute("data-care-cost")) || 0;
          var scales = box.getAttribute("data-scales-weight") === "true";
          var cost = base + (scales ? weightAdd : 0);
          total += cost;
          selectedModules.push(box.getAttribute("data-care-label") + " ($" + cost + ")");
        }
      });

      var cadence = state.stage === "Senior (7+ yrs)" ? "Every 6 Months" : (state.stage === "Puppy / Kitten (<1 yr)" ? "Every 3-4 Weeks (Series)" : "Every 12 Months");

      var tips = [];
      if (state.species === "Cat") {
        tips.push("Feline-Only Quiet Wing room with pheromone diffuser & elevated perch");
      } else {
        tips.push("Canine Wing exam with warm fleece mat & fear-free treat station");
      }
      if (state.stage === "Senior (7+ yrs)") {
        tips.push("Bi-annual kidney, thyroid, and joint mobility baseline screening");
      } else if (state.stage === "Puppy / Kitten (<1 yr)") {
        tips.push("Core vaccine booster schedule + intestinal parasite check & nutrition review");
      } else {
        tips.push("Annual heartworm/parasite prevention review & dental grade check");
      }
      tips.push("20-minute in-house lab turnaround for blood chemistry panels");

      if (totalEl) totalEl.textContent = "$" + total;
      if (cadenceEl) cadenceEl.textContent = cadence;
      if (summaryEl) {
        summaryEl.textContent = state.species + " · " + state.stage + " · " + state.weight +
          (selectedModules.length ? " — Includes " + selectedModules.length + " selected care items." : " — Select at least one service.");
      }
      if (listEl) {
        listEl.innerHTML = "";
        tips.forEach(function (t) {
          var li = document.createElement("li");
          li.textContent = t;
          listEl.appendChild(li);
        });
      }

      lastPlanText = state.species + " Wellness Plan (" + state.stage + ", " + state.weight + ") — Est. $" + total +
        (selectedModules.length ? " [" + selectedModules.join(", ") + "]" : "");
    }

    root.querySelectorAll("[data-species-opt]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.species = btn.getAttribute("data-species-opt");
        root.querySelectorAll("[data-species-opt]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        updateEstimator();
      });
    });

    root.querySelectorAll("[data-stage-opt]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.stage = btn.getAttribute("data-stage-opt");
        root.querySelectorAll("[data-stage-opt]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        updateEstimator();
      });
    });

    root.querySelectorAll("[data-weight-opt]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.weight = btn.getAttribute("data-weight-opt");
        root.querySelectorAll("[data-weight-opt]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        updateEstimator();
      });
    });

    root.querySelectorAll("[data-care-cost]").forEach(function (box) {
      box.addEventListener("change", updateEstimator);
    });

    if (carryBtn) {
      carryBtn.addEventListener("click", function () {
        navigateToAppointments({
          species: state.species,
          wing: state.species === "Cat" ? "Feline-Only Quiet Wing" : "Canine Wing",
          reason: lastPlanText
        });
      });
    }

    updateEstimator();
  }

  /* Care Page: Symptom Triage Checker */
  function initSymptomTriage() {
    var root = document.getElementById("symptom-triage");
    if (!root) return;

    var tState = {
      species: "Dog",
      symptom: "appetite",
      duration: "recent"
    };

    var badgeEl = document.getElementById("triage-badge");
    var titleEl = document.getElementById("triage-title");
    var descEl = document.getElementById("triage-desc");
    var prepEl = document.getElementById("triage-prep");
    var bookBtn = document.getElementById("triage-book-btn");
    var currentSummary = "";

    function updateTriage() {
      var level = "routine";
      var badgeText = "Routine Wellness Visit";
      var titleText = "Schedule a standard exam within 3–5 days";
      var descText = "Symptoms appear mild and stable. Monitor appetite, hydration, and energy while preparing for a calm clinic visit.";
      var prep = [
        "Note any recent diet, treat, or environment changes",
        "Take a quick photo or short video of the symptom at home",
        "Bring current medications or supplement labels"
      ];

      if (tState.symptom === "breathing") {
        level = "emergency";
        badgeText = "Immediate Emergency Care";
        titleText = "Seek urgent veterinary evaluation right away";
        descText = "Labored breathing, collapse, or severe lethargy requires immediate hands-on assessment. Call (503) 555-0194 while en route.";
        prep = [
          "Keep your pet calm, cool, and resting in a secure carrier or flat blanket",
          "Do not offer food, water, or human over-the-counter medication",
          "Call our triage desk ahead so an oxygen-ready room is waiting"
        ];
      } else if (tState.duration === "days" || tState.symptom === "mobility" || (tState.symptom === "appetite" && tState.duration === "day")) {
        level = "same-day";
        badgeText = "Same-Day Urgent Exam";
        titleText = "Reserve a same-day urgent slot today";
        descText = "Persistent GI changes, limping, or multi-day discomfort benefit from prompt physical exam and 20-minute in-house diagnostics.";
        prep = [
          "Withhold rich treats; offer small sips of fresh water unless vomiting",
          "Bring a fresh stool sample if GI symptoms are present",
          "Use our separate quiet entrance if your pet is anxious or sore"
        ];
      }

      if (badgeEl) {
        badgeEl.textContent = badgeText;
        badgeEl.className = "urgency-badge urgency-" + level;
      }
      if (titleEl) titleEl.textContent = titleText;
      if (descEl) descEl.textContent = descText;
      if (prepEl) {
        prepEl.innerHTML = "";
        prep.forEach(function (item) {
          var li = document.createElement("li");
          li.textContent = item;
          prepEl.appendChild(li);
        });
      }

      currentSummary = "Triage [" + badgeText + "] · " + tState.species + " · Symptom: " + tState.symptom + " (" + tState.duration + ")";
    }

    root.querySelectorAll("[data-triage-species]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        tState.species = btn.getAttribute("data-triage-species");
        root.querySelectorAll("[data-triage-species]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        updateTriage();
      });
    });

    root.querySelectorAll("[data-triage-symptom]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        tState.symptom = btn.getAttribute("data-triage-symptom");
        root.querySelectorAll("[data-triage-symptom]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        updateTriage();
      });
    });

    root.querySelectorAll("[data-triage-duration]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        tState.duration = btn.getAttribute("data-triage-duration");
        root.querySelectorAll("[data-triage-duration]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        updateTriage();
      });
    });

    if (bookBtn) {
      bookBtn.addEventListener("click", function () {
        navigateToAppointments({
          species: tState.species,
          wing: tState.species === "Cat" ? "Feline-Only Quiet Wing" : "Canine Wing",
          reason: currentSummary
        });
      });
    }

    updateTriage();
  }

  /* Appointments Page: Hydrate Draft + Slot Picker + Validated Intake */
  function hydrateBookingDraft() {
    var banner = document.getElementById("handoff-banner");
    var bannerText = document.getElementById("handoff-banner-text");
    var reasonInput = document.getElementById("bk-reason");
    var speciesSelect = document.getElementById("bk-species");
    var wingSelect = document.getElementById("bk-wing");
    if (!reasonInput) return;

    try {
      var raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      var draft = JSON.parse(raw);
      if (draft && draft.reason) {
        reasonInput.value = draft.reason;
        if (speciesSelect && draft.species) speciesSelect.value = draft.species;
        if (wingSelect && draft.wing) wingSelect.value = draft.wing;
        if (banner && bannerText) {
          bannerText.textContent = "Loaded from Care & Triage: " + draft.reason;
          banner.classList.add("is-visible");
        }
      }
    } catch (e) {}
  }

  function initAppointmentsForm() {
    var form = document.getElementById("booking-form");
    if (!form) return;

    hydrateBookingDraft();

    var selectedSlot = "10:15";
    document.querySelectorAll("[data-time-slot]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectedSlot = btn.getAttribute("data-time-slot");
        document.querySelectorAll("[data-time-slot]").forEach(function (b) {
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        var slotHidden = document.getElementById("bk-slot");
        if (slotHidden) slotHidden.value = selectedSlot;
      });
    });

    var clearBtn = document.getElementById("clear-draft-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
        var banner = document.getElementById("handoff-banner");
        if (banner) banner.classList.remove("is-visible");
        var reasonInput = document.getElementById("bk-reason");
        if (reasonInput) reasonInput.value = "Annual Wellness Exam";
      });
    }

    var errorBox = document.getElementById("bk-error");
    var confirmBox = document.getElementById("bk-confirm");
    var confirmCodeEl = document.getElementById("bk-confirm-code");
    var confirmDetailEl = document.getElementById("bk-confirm-detail");
    var resetBtn = document.getElementById("bk-reset-btn");

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var guardian = (document.getElementById("bk-guardian").value || "").trim();
      var email = (document.getElementById("bk-email").value || "").trim();
      var petName = (document.getElementById("bk-pet").value || "").trim();
      var species = document.getElementById("bk-species").value;
      var wing = document.getElementById("bk-wing").value;
      var vet = document.getElementById("bk-vet").value;
      var date = (document.getElementById("bk-date").value || "").trim();
      var reason = (document.getElementById("bk-reason").value || "").trim();

      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (guardian.length < 2 || !emailOk || petName.length < 1 || !date) {
        if (errorBox) {
          errorBox.textContent = "Please complete guardian name, a valid email address, pet name, and preferred appointment date.";
          errorBox.classList.add("is-visible");
        }
        return;
      }

      if (errorBox) errorBox.classList.remove("is-visible");
      var code = "BV-" + (1000 + Math.floor(Math.random() * 9000));
      if (confirmCodeEl) confirmCodeEl.textContent = "Appointment Reference: " + code;
      if (confirmDetailEl) {
        confirmDetailEl.textContent =
          "Booked for " + petName + " (" + species + ") with " + vet + " in the " + wing +
          " on " + date + " at " + selectedSlot + ". Guardian: " + guardian + " (" + email + "). Notes: " + reason + ".";
      }
      form.style.display = "none";
      if (confirmBox) confirmBox.classList.add("is-visible");
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        form.reset();
        form.style.display = "block";
        if (confirmBox) confirmBox.classList.remove("is-visible");
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initThemes();
    initMobileMenu();
    initStandaloneSwitcher();
    initWellnessEstimator();
    initSymptomTriage();
    initAppointmentsForm();
  });
})();
