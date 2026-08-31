(() => {
  const form = document.getElementById("shorten-form");
  const input = document.getElementById("url-input");
  const button = document.getElementById("shorten-btn");
  const errorEl = document.getElementById("error-message");
  const resultEl = document.getElementById("result");
  const resultShortUrl = document.getElementById("result-short-url");
  const resultStatus = document.getElementById("result-status");
  const resultOriginalUrl = document.getElementById("result-original-url");
  const copyBtn = document.getElementById("copy-btn");

  function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
    resultEl.hidden = true;
  }

  function clearError() {
    errorEl.hidden = true;
    errorEl.textContent = "";
  }

  function truncate(str, max = 60) {
    if (str.length <= max) return str;
    return str.slice(0, max - 1) + "…";
  }

  function showResult(data) {
    resultShortUrl.textContent = data.short_url;
    resultShortUrl.href = data.short_url;
    resultOriginalUrl.textContent = truncate(data.original_url);
    resultOriginalUrl.title = data.original_url;
    resultStatus.textContent = data.reused ? "Already shortened —" : "Created —";
    resultEl.hidden = false;
    copyBtn.textContent = "Copy";
  }

  async function handleSubmit(event) {
    event.preventDefault();
    clearError();

    const url = input.value.trim();
    if (!url) {
      showError("Please paste a URL first.");
      return;
    }

    button.disabled = true;
    button.textContent = "Shortening…";

    try {
      const response = await fetch("/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      let data;
      try {
        data = await response.json();
      } catch {
        throw new Error("The server sent back something unexpected.");
      }

      if (!response.ok) {
        showError(data.error || "Something went wrong. Please try again.");
        return;
      }

      showResult(data);
    } catch (err) {
      showError(
        "Couldn't reach the server. Check your connection and try again."
      );
    } finally {
      button.disabled = false;
      button.textContent = "Shorten";
    }
  }

  async function handleCopy() {
    const text = resultShortUrl.textContent;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      copyBtn.textContent = "Copied";
    } catch {
      // Fallback for browsers without Clipboard API access.
      const range = document.createRange();
      range.selectNode(resultShortUrl);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      copyBtn.textContent = "Select + Ctrl/Cmd+C";
    }
    setTimeout(() => {
      copyBtn.textContent = "Copy";
    }, 1600);
  }

  form.addEventListener("submit", handleSubmit);
  copyBtn.addEventListener("click", handleCopy);
})();
