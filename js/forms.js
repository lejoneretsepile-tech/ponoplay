// A proper check belongs on a server, this just catches typos.
function looksLikeEmail(value) {
  var at = value.indexOf("@");
  var dot = value.lastIndexOf(".");
  return at > 0 && dot > at + 1 && dot < value.length - 1;
}

function markError(input, message) {
  input.classList.add("bad");
  input.setAttribute("aria-invalid", "true");
  var note = input.closest(".k-field").querySelector(".k-field__note");
  if (note) {
    note.textContent = message;
    note.classList.add("err");
  }
}

function markOk(input) {
  input.classList.remove("bad");
  input.removeAttribute("aria-invalid");
  var note = input.closest(".k-field").querySelector(".k-field__note");
  if (note) {
    note.textContent = note.getAttribute("data-hint") || "";
    note.classList.remove("err");
  }
}

function flash(box, text, kind) {
  if (!box) return;
  box.className = "alert k-alert " + (kind === "bad" ? "k-alert--bad" : "k-alert--good");
  box.innerHTML = '<i class="fa-solid ' + (kind === "bad" ? "fa-circle-exclamation" : "fa-circle-check") + '"></i> ' + text;
  box.hidden = false;

  box.classList.remove("pop");
  void box.offsetWidth;
  box.classList.add("pop");
}




function scorePassword(pw) {
  var score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;   // 0 - 5
}

function paintStrength(pw) {
  var bar = $("#strengthBar");
  var label = $("#strengthText");
  if (!bar) return;

  var s = scorePassword(pw);
  var pct = Math.min(100, (s / 5) * 100);

  bar.style.width = pct + "%";
  bar.className = "k-strength__bar";

  var words = ["start typing", "very weak", "weak", "okay", "strong", "very strong"];
  label.textContent = "Strength: " + words[s];

  if (s <= 2) bar.classList.add("lvl-1");
  else if (s <= 3) bar.classList.add("lvl-2");
  else bar.classList.add("lvl-3");
}


//sign in form

function initSignIn() {
  var form = $("#signinForm");
  if (!form) return;

  var email = $("#signinEmail");
  var pass = $("#signinPass");
  var box = $("#signinMsg");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = 0;

    if (!looksLikeEmail(email.value.trim())) {
      markError(email, "Please enter an email address with an @ and a domain.");
      bad++;
    } else {
      markOk(email);
    }

    if (pass.value.length < 6) {
      markError(pass, "Your password needs at least 6 characters.");
      bad++;
    } else {
      markOk(pass);
    }

    if (bad > 0) {
      flash(box, "Please fix the " + bad + " highlighted field" + (bad > 1 ? "s" : "") + " and try again.", "bad");
      return;
    }

    // everything checked out - send them on to the home page
    flash(box, "Welcome back! Taking you to your home page...", "good");
    popToast("Signed in as " + email.value.trim(), "good");

    window.setTimeout(function () {
      window.location.href = "index.html";
    }, 700);
  });

  // clears the red ring as soon as the user starts fixing it
  [email, pass].forEach(function (input) {
    input.addEventListener("input", function () {
      if (input.classList.contains("bad")) markOk(input);
    });
  });
}




function initSignUp() {
  var form = $("#signupForm");
  if (!form) return;

  var name = $("#suName");
  var email = $("#suEmail");
  var pass = $("#suPass");
  var pass2 = $("#suPass2");
  var terms = $("#suTerms");
  var box = $("#signupMsg");

  if (pass) {
    pass.addEventListener("input", function () { paintStrength(pass.value); });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var problems = [];

    if (name.value.trim().length < 2) {
      markError(name, "We need at least 2 characters for a display name.");
      problems.push("name");
    } else {
      markOk(name);
    }

    if (!looksLikeEmail(email.value.trim())) {
      markError(email, "That email address looks incomplete.");
      problems.push("email");
    } else {
      markOk(email);
    }

    if (pass.value.length < 8) {
      markError(pass, "Use at least 8 characters.");
      problems.push("password");
    } else if (!/[0-9]/.test(pass.value)) {
      markError(pass, "Add at least one number to make it stronger.");
      problems.push("password");
    } else {
      markOk(pass);
    }

    if (pass2.value !== pass.value || pass2.value === "") {
      markError(pass2, "The two passwords do not match.");
      problems.push("confirmation");
    } else {
      markOk(pass2);
    }

    if (!terms.checked) {
      problems.push("terms");
    }

    if (problems.length > 0) {
      var extra = terms.checked ? "" : " You also need to tick the box to accept the terms.";
      flash(box, "Almost there &mdash; please check: " + problems.join(", ") + "." + extra, "bad");
      return;
    }

    flash(box, "Account created. Taking you to your home page...", "good");
    popToast("Welcome to Pono Play, " + name.value.trim() + "!", "good");
    form.reset();
    paintStrength("");

    window.setTimeout(function () {
      window.location.href = "index.html";
    }, 800);
  });

  [name, email, pass, pass2].forEach(function (input) {
    input.addEventListener("input", function () {
      if (input.classList.contains("bad")) markOk(input);
    });
  });
}




function initAuthTabs() {
  var tabs = $$(".auth-tab");
  if (!tabs.length) return;

  var panels = $$(".auth-panel");

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var target = tab.getAttribute("data-panel");
      tabs.forEach(function (t) { t.classList.toggle("on", t === tab); });
      panels.forEach(function (p) {
        p.hidden = p.getAttribute("data-panel") !== target;
      });
    });
  });
}




function initContact() {
  var form = $("#contactForm");
  if (!form) return;

  var name = $("#cName");
  var email = $("#cEmail");
  var topic = $("#cTopic");
  var message = $("#cMessage");
  var box = $("#contactMsg");

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    if (name.value.trim().length < 2) {
      markError(name, "Please tell us what to call you.");
      flash(box, "Check the highlighted field above.", "bad");
      return;
    }
    markOk(name);

    if (!looksLikeEmail(email.value.trim())) {
      markError(email, "We need a valid email so we can reply.");
      flash(box, "Check the highlighted field above.", "bad");
      return;
    }
    markOk(email);

    if (topic.value === "") {
      topic.classList.add("bad");
      flash(box, "Pick a topic from the list so we send it to the right person.", "bad");
      return;
    }
    topic.classList.remove("bad");

    if (message.value.trim().length < 15) {
      markError(message, "A little more detail please - at least 15 characters.");
      flash(box, "Check the highlighted field above.", "bad");
      return;
    }
    markOk(message);

    flash(box, "Thanks " + name.value.trim() + "! Your message is on its way and we will get back to you shortly.", "good");
    popToast("Message sent", "good");
    form.reset();
  });

  [name, email, message].forEach(function (input) {
    input.addEventListener("input", function () {
      if (input.classList.contains("bad")) markOk(input);
    });
  });
}


document.addEventListener("DOMContentLoaded", function () {
  initAuthTabs();
  initSignIn();
  initSignUp();
  initContact();
});
