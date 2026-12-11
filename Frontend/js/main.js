// Smooth scroll to the contact form from the CTA buttons
const contactSection = document.getElementById("contact");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

document.querySelectorAll(".scroll-to-contact").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (!contactSection) return;
    event.preventDefault();
    contactSection.scrollIntoView({
      behavior: prefersReducedMotion.matches ? "auto" : "smooth",
      block: "start"
    });
  });
});

// Fallback for browsers that dont support native exclusive <details name="...">
if (!Object.hasOwn(HTMLDetailsElement.prototype, "name")) {
  document.addEventListener("toggle", (event) => {
    const item = event.target;
    if (!(item instanceof HTMLDetailsElement) || !item.open || !item.hasAttribute("name")) {
      return;
    }
    const groupName = CSS.escape(item.getAttribute("name"));
    document.querySelectorAll(`details[name="${groupName}"]`).forEach((other) => {
      if (other !== item) {
        other.open = false;
      }
    });
  }, { capture: true });
}

// Testimonial video preview dialog
const videoDialog = document.getElementById("video-dialog");
const videoTrigger = document.querySelector("[data-video-trigger]");
const dialogCloseBtn = videoDialog ? videoDialog.querySelector(".dialog-close-btn") : null;

if (videoDialog && videoTrigger) {
  videoTrigger.addEventListener("click", () => {
    if (typeof videoDialog.showModal === "function") {
      videoDialog.showModal();
    }
  });

  if (dialogCloseBtn) {
    dialogCloseBtn.addEventListener("click", () => {
      videoDialog.close();
    });
  }

  // Close dialog when clicking on the dimmed backdrop
  videoDialog.addEventListener("click", (event) => {
    if (event.target === videoDialog) {
      videoDialog.close();
    }
  });
}

// Testimonial arrow controls
const testimonialCard = document.querySelector(".testimonial-card");
const prevBtn = document.querySelector("[data-slide-prev]");
const nextBtn = document.querySelector("[data-slide-next]");

function nudgeTestimonial(direction) {
  if (!testimonialCard || prefersReducedMotion.matches) return;
  const offset = direction === "next" ? "-8px" : "8px";
  testimonialCard.animate(
    [
      { transform: "translateX(0)" },
      { transform: `translateX(${offset})` },
      { transform: "translateX(0)" }
    ],
    { duration: 220, easing: "ease-out" }
  );
}

if (prevBtn) {
  prevBtn.addEventListener("click", () => nudgeTestimonial("prev"));
}

if (nextBtn) {
  nextBtn.addEventListener("click", () => nudgeTestimonial("next"));
}

// Contact form validation and submit feedback
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

if (contactForm) {
  const fields = [
    {
      input: document.getElementById("contact-name"),
      errorEl: document.getElementById("error-name"),
      message: "Please enter your name."
    },
    {
      input: document.getElementById("contact-phone"),
      errorEl: document.getElementById("error-phone"),
      message: "Please enter a valid phone number."
    },
    {
      input: document.getElementById("contact-email"),
      errorEl: document.getElementById("error-email"),
      message: "Please enter a valid email address."
    },
    {
      input: document.getElementById("contact-message"),
      errorEl: document.getElementById("error-message"),
      message: "Please enter your message."
    }
  ];

  function validateField(field) {
    const { input, errorEl, message } = field;
    if (!input || !errorEl) return true;

    const value = input.value.trim();
    let isValid = value.length > 0;

    if (isValid && input.type === "email") {
      isValid = input.checkValidity();
    }

    if (isValid && input.type === "tel") {
      isValid = value.replace(/\D/g, "").length >= 7;
    }

    if (!isValid) {
      input.setAttribute("aria-invalid", "true");
      errorEl.textContent = message;
    } else {
      input.removeAttribute("aria-invalid");
      errorEl.textContent = "";
    }

    return isValid;
  }

  fields.forEach((field) => {
    if (!field.input) return;
    field.input.addEventListener("blur", () => validateField(field));
    field.input.addEventListener("input", () => {
      if (field.input.getAttribute("aria-invalid") === "true") {
        validateField(field);
      }
    });
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (formStatus) {
      formStatus.textContent = "";
    }

    let firstInvalid = null;
    fields.forEach((field) => {
      const ok = validateField(field);
      if (!ok && !firstInvalid) {
        firstInvalid = field.input;
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    contactForm.reset();
    if (formStatus) {
      formStatus.textContent = "Thank you! Our team will connect with you shortly.";
    }
  });
}
