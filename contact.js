/* Contact block and project enquiry form with inline validation and honest submission feedback. */
window.JA = window.JA || {};
JA.contact = (function () {
  var RULES = {
    fName: function (v) { return v.trim().length >= 2 ? "" : "Enter your full name."; },
    fEmail: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Enter a valid email address, like name@example.com."; },
    fPhone: function (v) { var d = v.replace(/\D/g, ""); return !v.trim() || (/^[+()\d\s.-]+$/.test(v.trim()) && d.length >= 7 && d.length <= 15) ? "" : "Enter a phone number with 7 to 15 digits, or leave it empty."; },
    fCategory: function (v) { return v ? "" : "Choose a project category."; },
    fMessage: function (v) { return v.trim().length >= 20 ? "" : "Describe the project in at least 20 characters."; }
  };
  var form, status;

  function check(id, quiet) {
    var el = JA.$("#" + id), err = JA.$("#" + id + "-err"), msg = RULES[id] ? RULES[id](el.value) : "";
    err.textContent = msg; el.setAttribute("aria-invalid", msg ? "true" : "false");
    el.closest(".field").classList.toggle("has-error", !!msg);
    return !msg;
  }

  function summary() {
    function v(id) { var el = JA.$("#" + id); return el.tagName === "SELECT" ? el.options[el.selectedIndex].text : el.value.trim(); }
    return ["Project enquiry for JArchitecture", "Name: " + v("fName"), "Email: " + v("fEmail"), "Phone: " + (v("fPhone") || "not given"),
      "Category: " + v("fCategory"), "Location: " + (v("fLocation") || "not given"), "Budget range: " + v("fBudget"), "", v("fMessage")].join("\n");
  }

  function show(kind, html) { status.className = "form-status " + kind; status.innerHTML = html; status.hidden = false; }

  function offline(text) {
    show("is-info", "<strong>Your enquiry is ready, but nothing has been sent.</strong> This site is not connected to an email service yet. Copy the summary and send it to the studio once its email address is added.<pre id=\"enqText\"></pre><button type=\"button\" class=\"btn btn-ghost\" id=\"enqCopy\">Copy enquiry</button>");
    JA.$("#enqText").textContent = text;
    JA.$("#enqCopy").addEventListener("click", function () {
      var b = this, pre = JA.$("#enqText");
      function sel() { var r = document.createRange(); r.selectNodeContents(pre); var s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = "Selected, press copy"; }
      try { navigator.clipboard.writeText(text).then(function () { b.textContent = "Copied"; }, sel); } catch (e) { sel(); }
    });
  }

  function submit(e) {
    e.preventDefault();
    var ids = Object.keys(RULES), bad = ids.filter(function (id) { return !check(id); });
    if (bad.length) {
      show("is-error", "Please fix " + bad.length + (bad.length === 1 ? " field" : " fields") + " below and send again.");
      JA.$("#" + bad[0]).focus(); return;
    }
    var text = summary(), url = JA.config.enquiryEndpoint, btn = JA.$("#fSubmit");
    if (!url) { offline(text); return; }
    var data = {}; JA.$$("input, select, textarea", form).forEach(function (el) { if (el.name) data[el.name] = el.value.trim(); });
    btn.disabled = true; btn.setAttribute("aria-busy", "true"); show("is-info", "Sending your enquiry…");
    fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); show("is-ok", "<strong>Thank you.</strong> Your enquiry has been sent. The studio will reply by email."); })
      .catch(function () { show("is-error", "We could not send your enquiry. Try again in a moment, or use the contact details on this page."); })
      .then(function () { btn.disabled = false; btn.removeAttribute("aria-busy"); });
  }

  function init() {
    JA.$("#contactList").innerHTML = JA.content.contact.map(function (c) {
      return "<div><dt>" + c.label + "</dt><dd>" + (c.ph ? '<span class="ph">' + c.value + "</span>" : c.value) + "</dd></div>";
    }).join("");
    form = JA.$("#enquiry"); status = JA.$("#formStatus");
    form.addEventListener("submit", submit);
    Object.keys(RULES).forEach(function (id) {
      var el = JA.$("#" + id);
      el.addEventListener("blur", function () { if (el.value || el.getAttribute("aria-invalid") === "true") check(id); });
      el.addEventListener("input", function () { if (el.getAttribute("aria-invalid") === "true") check(id); });
    });
  }
  return { init: init };
})();
