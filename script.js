/* ============================================================
   IIIT Allahabad — Placement Call Script
   Interactive branching script engine
   ============================================================ */

(function () {
  "use strict";

  // ── DOM refs ──
  const setupScreen  = document.getElementById("setupScreen");
  const scriptScreen = document.getElementById("scriptScreen");
  const endScreen    = document.getElementById("endScreen");
  const setupForm    = document.getElementById("setupForm");

  const scriptLabel   = document.getElementById("scriptLabel");
  const scriptHeading = document.getElementById("scriptHeading");
  const scriptBody    = document.getElementById("scriptBody");
  const branchOptions = document.getElementById("branchOptions");

  const backBtn       = document.getElementById("backBtn");
  const nextBtn       = document.getElementById("nextBtn");
  const restartBtn    = document.getElementById("restartBtn");
  const reviewBtn     = document.getElementById("reviewBtn");

  const stepIndicator = document.getElementById("stepIndicator");

  // ── State ──
  let callerName  = "";
  let companyName = "";
  let hrName      = "";
  let history     = [];   // stack of visited step IDs (for Back)
  let currentStep = null;

  // ── Helpers ──
  function hl(text) {
    return `<span class="highlight">${text}</span>`;
  }
  function tip(text) {
    return `<span class="tip">${text}</span>`;
  }
  function addr() {
    // How to address the person
    return hrName ? hrName : "Sir/Ma'am";
  }

  // ── Step definitions ──
  // Each step: { id, label, heading, body(fn), branches?, next? }
  // body returns HTML string; branches is array of { text, goto }
  // If branches exist, user picks one; otherwise Next goes to `next`.

  function buildSteps() {
    return {

      // ─── 1. Opening ───
      opening: {
        id: "opening",
        label: "Step 1 — Opening",
        heading: "Greet and Introduce",
        body: () => `
          <p>Hello ${addr()}, I am ${hl(callerName)} from the ${hl("Placement Cell, IIIT Allahabad")}.</p>
          <p>Do you handle campus hiring at ${hl(companyName)}?</p>
          ${tip("Wait for their reply.")}
        `,
        branches: [
          { text: "Yes — they handle recruitment",        goto: "pitch" },
          { text: "No — wrong person",                    goto: "wrongPerson" },
        ],
      },

      // ─── 2. Main pitch ───
      pitch: {
        id: "pitch",
        label: "Step 2 — Invite to Campus",
        heading: "Invite Them to Campus",
        body: () => `
          <p>Thank you, ${addr()}. I will be brief.</p>
          <p>We are inviting top companies to our campus for the ${hl("2027 batch placement drive")}. We would love to have ${hl(companyName)} visit our campus and hire directly from our students.</p>
          <p>IIIT Allahabad is a top institute for ${hl("IT and Electronics")}. Our students are strong in coding, DSA, AI/ML, and core engineering. Many of them already do well in competitive programming and build real projects.</p>
          <p>Would ${hl(companyName)} be open to visiting our campus for recruitment this year?</p>
          ${tip("Wait for their reply.")}
        `,
        branches: [
          { text: "Yes / Maybe — they are open to visiting",             goto: "interested" },
          { text: "Not hiring right now",                                goto: "notHiring" },
          { text: "They are not sure / not the right person",            goto: "dontKnow" },
          { text: "They ask: Why should we come to your campus?",        goto: "whyUs" },
        ],
      },

      // ─── 3a. Interested ───
      interested: {
        id: "interested",
        label: "Step 3 — They Are Interested",
        heading: "Share Details and Confirm",
        body: () => `
          <p>That is wonderful, ${addr()}.</p>
          <p>Could you share the right ${hl("email ID or contact person")} so our Placement Cell can send the official invite, placement brochure, and batch profile?</p>
          <p>Our team will coordinate everything — date, job descriptions, test and interview schedule — so it is smooth for ${hl(companyName)}.</p>
          ${tip("Note down the email / contact. Then go to Closing.")}
        `,
        next: "closing",
      },

      // ─── 3b. Not hiring ───
      notHiring: {
        id: "notHiring",
        label: "Step 3 — Not Hiring Now",
        heading: "Check for Future Visits",
        body: () => `
          <p>I understand, ${addr()}.</p>
          <p>Does ${hl(companyName)} usually visit campuses for hiring or internships?</p>
          ${tip("Wait for their reply.")}
        `,
        branches: [
          { text: "Yes — they do campus visits sometimes",    goto: "futureHiring" },
          { text: "No — they don't visit campuses",           goto: "askReferral" },
        ],
      },

      // ─── 3b-i. Future hiring ───
      futureHiring: {
        id: "futureHiring",
        label: "Step 4 — Future Visit",
        heading: "Get Contact for Future Drive",
        body: () => `
          <p>Great. Could you share the ${hl("HR or recruitment email")} so we can send our batch profile? When your hiring opens, you can plan a campus visit to IIIT Allahabad.</p>
          ${tip("Note down the contact. Then go to Closing.")}
        `,
        next: "closing",
      },

      // ─── 3b-ii. No campus visits ───
      askReferral: {
        id: "askReferral",
        label: "Step 4 — No Campus Visits",
        heading: "Ask for HR Contact Anyway",
        body: () => `
          <p>I understand, ${addr()}.</p>
          <p>Could you still share the ${hl("HR or Talent Acquisition")} contact? We would like to introduce IIIT Allahabad for any future hiring or internship needs.</p>
          ${tip("Note down details. Then go to Closing.")}
        `,
        next: "closing",
      },

      // ─── 3c. Don't know ───
      dontKnow: {
        id: "dontKnow",
        label: "Step 3 — Not Sure",
        heading: "Ask for the Right Contact",
        body: () => `
          <p>No problem, ${addr()}.</p>
          <p>Could you share the contact of your ${hl("HR or Campus Recruitment")} team? Our Placement Cell will reach out to them directly.</p>
          ${tip("Note down details. Then go to Closing.")}
        `,
        next: "closing",
      },

      // ─── Wrong person ───
      wrongPerson: {
        id: "wrongPerson",
        label: "Step 2 — Wrong Person",
        heading: "Ask for the Right Contact",
        body: () => `
          <p>No problem, ${addr()}.</p>
          <p>Could you share the contact of the person who handles ${hl("campus recruitment or HR")} at ${hl(companyName)}? We will reach out to them.</p>
          ${tip("Note down details. Then go to Closing.")}
        `,
        next: "closing",
      },

      // ─── Why us? ───
      whyUs: {
        id: "whyUs",
        label: "Bonus — Why Visit Us",
        heading: "Why Visit IIIT Allahabad?",
        body: () => `
          <p>Good question, ${addr()}.</p>
          <p>Our students are strong in ${hl("coding, AI/ML, software development, and core engineering")}. Many are active in competitive programming and have built real industry-level projects.</p>
          <p>By visiting campus, ${hl(companyName)} gets access to a large pool of skilled candidates in one place. Our Placement Cell handles everything — scheduling, tests, interviews, and joining — so your team just needs to show up.</p>
          ${tip("After explaining, go back to continue the conversation.")}
        `,
        branches: [
          { text: "Go back to the main pitch",     goto: "pitch" },
        ],
      },

      // ─── Closing ───
      closing: {
        id: "closing",
        label: "Final Step — Closing",
        heading: "Wrap Up the Call",
        body: () => `
          <p>${addr()}, please share the best ${hl("HR email or contact person")} and we will send our official placement invite and batch profile right away.</p>
          <p>We would be very glad to have ${hl(companyName)} visit our campus for the ${hl("2027 placement drive")}.</p>
          <p>Thank you for your time, ${addr()}. Have a great day!</p>
        `,
        next: "__end__",
      },
    };
  }

  let STEPS = {};

  // ── Rendering ──
  function showScreen(screen) {
    [setupScreen, scriptScreen, endScreen].forEach(s => s.classList.remove("screen--active"));
    screen.classList.add("screen--active");
    // re-trigger animation
    screen.style.animation = "none";
    void screen.offsetHeight;
    screen.style.animation = "";
  }

  function renderStep(stepId) {
    const step = STEPS[stepId];
    if (!step) return;
    currentStep = step;

    scriptLabel.textContent   = step.label;
    scriptHeading.textContent = step.heading;
    scriptBody.innerHTML      = step.body();

    // Branch buttons
    branchOptions.innerHTML = "";
    if (step.branches && step.branches.length) {
      nextBtn.classList.add("hidden");
      step.branches.forEach((b, i) => {
        const btn = document.createElement("button");
        btn.className = "branch-btn";
        btn.innerHTML = `<span class="branch-key">${String.fromCharCode(65 + i)}</span> ${b.text}`;
        btn.addEventListener("click", () => {
          history.push(stepId);
          goTo(b.goto);
        });
        branchOptions.appendChild(btn);
      });
    } else {
      nextBtn.classList.remove("hidden");
    }

    // Back button visibility
    backBtn.style.visibility = history.length ? "visible" : "hidden";

    updateIndicator();

    // scroll card into view
    document.getElementById("scriptCard").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function goTo(stepId) {
    if (stepId === "__end__") {
      showScreen(endScreen);
      stepIndicator.classList.add("hidden");
      return;
    }
    renderStep(stepId);
  }

  // ── Step indicator dots ──
  const MAIN_PATH = ["opening", "pitch", "interested", "closing"];
  function updateIndicator() {
    stepIndicator.classList.remove("hidden");
    const idx = MAIN_PATH.indexOf(currentStep.id);
    let html = "";
    MAIN_PATH.forEach((sid, i) => {
      let cls = "dot";
      if (sid === currentStep.id) cls += " active";
      else if (history.includes(sid)) cls += " done";
      html += `<span class="${cls}"></span>`;
    });
    stepIndicator.innerHTML = html;
  }

  // ── Events ──

  // Setup form submit
  setupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    callerName  = document.getElementById("callerName").value.trim();
    companyName = document.getElementById("companyName").value.trim();
    hrName      = document.getElementById("hrName").value.trim();
    if (!callerName || !companyName) return;

    STEPS = buildSteps();
    history = [];
    showScreen(scriptScreen);
    renderStep("opening");
  });

  // Next button
  nextBtn.addEventListener("click", () => {
    if (!currentStep || !currentStep.next) return;
    history.push(currentStep.id);
    goTo(currentStep.next);
  });

  // Back button
  backBtn.addEventListener("click", () => {
    if (!history.length) return;
    const prevId = history.pop();
    renderStep(prevId);
  });

  // Restart
  restartBtn.addEventListener("click", () => {
    setupForm.reset();
    showScreen(setupScreen);
    stepIndicator.classList.add("hidden");
  });

  // Review — go back to last step in history
  reviewBtn.addEventListener("click", () => {
    showScreen(scriptScreen);
    renderStep("opening");
    history = [];
  });

  // Keyboard shortcuts (A, B, C, D for branch options)
  document.addEventListener("keydown", (e) => {
    // Only act when script screen is visible
    if (!scriptScreen.classList.contains("screen--active")) return;
    // Ignore if typing in an input
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

    const key = e.key.toUpperCase();
    const idx = key.charCodeAt(0) - 65; // A=0, B=1, ...
    const btns = branchOptions.querySelectorAll(".branch-btn");
    if (idx >= 0 && idx < btns.length) {
      btns[idx].click();
    }
    if (e.key === "ArrowLeft" || e.key === "Backspace") {
      backBtn.click();
    }
    if (e.key === "ArrowRight" || e.key === "Enter") {
      if (!nextBtn.classList.contains("hidden")) {
        nextBtn.click();
      }
    }
  });

})();
