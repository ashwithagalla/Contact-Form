(function () {
  const API_URL = "https://tl9rhhq5ml.execute-api.ap-southeast-2.amazonaws.com/contact";
  const form = document.getElementById("contactForm");
  const submitBtn = document.getElementById("submitBtn");
  const statusEl = document.getElementById("formStatus");

  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending...";
    statusEl.textContent = "";
    statusEl.style.color = "#334155";

    const data = new FormData(form);
    const payload = {
      name: (data.get("name") || "").toString().trim(),
      email: (data.get("email") || "").toString().trim(),
      message: (data.get("message") || "").toString().trim(),
      website: (data.get("website") || "").toString()
    };

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const result = await res.json().catch(() => ({}));

      if (res.ok && (result.ok === true || result.ok === undefined)) {
        statusEl.style.color = "#16a34a";
        statusEl.textContent = result.message || "Thanks, message sent!";
        form.reset();
      } else {
        statusEl.style.color = "#dc2626";
        statusEl.textContent = result.message || "Could not send message. Please try again.";
      }
    } catch (err) {
      statusEl.style.color = "#dc2626";
      statusEl.textContent = "Network error. Please try again.";
      console.error("Form submission error:", err);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send Message";
    }
  });
})();