(function () {
  "use strict";

  const form = document.querySelector("[data-contact-form]");
  if (!form) {
    return;
  }

  const nameInput = form.elements.namedItem("name");
  const emailInput = form.elements.namedItem("email");
  const messageInput = form.querySelector("[data-contact-message]");
  const emailError = form.querySelector("[data-contact-email-error]");
  const characterCount = form.querySelector("[data-contact-count]");
  const notice = form.querySelector("[data-contact-notice]");
  const submitButton = form.querySelector('button[type="submit"]');
  const submitLabel = submitButton.querySelector("span");
  const configElement = document.querySelector("[data-contact-config]");
  let config = {};
  try {
    config = JSON.parse(configElement?.textContent || "{}");
  } catch (_error) {
    config = {};
  }

  function setNotice(message, state = "") {
    notice.textContent = message;
    notice.hidden = !message;
    notice.dataset.state = state;
  }

  function updateCharacterCount() {
    characterCount.textContent = String(messageInput.value.length);
    messageInput.dataset.limitState = messageInput.value.length >= 900 ? "near" : "normal";
  }

  function validateName() {
    const valid = Boolean(nameInput.value.trim());
    nameInput.setCustomValidity(valid ? "" : "Enter your full name.");
    return valid;
  }

  function validateEmail() {
    emailInput.setCustomValidity("");
    let message = "";
    if (!emailInput.value.trim()) {
      message = "Enter your email address.";
    } else if (emailInput.validity.typeMismatch) {
      message = "Enter a valid email address, such as name@example.com.";
    }
    emailInput.setCustomValidity(message);
    emailError.textContent = message;
    return !message;
  }

  function validateMessage() {
    const valid = Boolean(messageInput.value.trim());
    messageInput.setCustomValidity(valid ? "" : "Write a message before sending.");
    return valid;
  }

  emailInput.addEventListener("input", function () {
    validateEmail();
    setNotice("");
  });
  emailInput.addEventListener("blur", validateEmail);
  nameInput.addEventListener("input", function () {
    validateName();
    setNotice("");
  });
  messageInput.addEventListener("input", function () {
    updateCharacterCount();
    validateMessage();
    setNotice("");
  });

  form.addEventListener("reset", function () {
    window.requestAnimationFrame(function () {
      nameInput.setCustomValidity("");
      emailInput.setCustomValidity("");
      messageInput.setCustomValidity("");
      emailError.textContent = "";
      setNotice("");
      updateCharacterCount();
    });
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const nameIsValid = validateName();
    const emailIsValid = validateEmail();
    const messageIsValid = validateMessage();
    if (!nameIsValid || !emailIsValid || !messageIsValid) {
      form.reportValidity();
      return;
    }
    if (!config.access_key_url || !config.csrf_token) {
      setNotice("Contact delivery is not configured.", "error");
      return;
    }

    const originalLabel = submitLabel.textContent;
    submitLabel.textContent = "Sending…";
    submitButton.disabled = true;
    setNotice("");
    try {
      const credentialResponse = await fetch(config.access_key_url, {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Accept": "application/json",
          "Content-Type": "application/json",
          "X-CSRF-Token": config.csrf_token,
        },
        body: "{}",
      });
      const credential = await credentialResponse.json().catch(() => ({}));
      if (!credentialResponse.ok || !credential.access_key) {
        throw new Error(credential.error || "Contact delivery is unavailable.");
      }

      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Accept": "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          access_key: credential.access_key,
          subject: "Message from CairnMark",
          name: nameInput.value.trim(),
          email: emailInput.value.trim(),
          message: messageInput.value.trim(),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success !== true) {
        throw new Error(result.message || "The message could not be sent.");
      }
      form.reset();
      await new Promise((resolve) => window.requestAnimationFrame(resolve));
      setNotice("Your message has been sent successfully.", "success");
    } catch (error) {
      setNotice(error.message || "Something went wrong. Please try again.", "error");
    } finally {
      submitLabel.textContent = originalLabel;
      submitButton.disabled = false;
    }
  });

  updateCharacterCount();
}());
