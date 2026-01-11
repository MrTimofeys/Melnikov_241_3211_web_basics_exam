(() => {
  function showNotification(type, message) {
    const root = document.getElementById("notifications");
    if (!root) return;

    const el = document.createElement("div");
    el.className = `alert alert-${type} alert-dismissible fade show`;
    el.setAttribute("role", "alert");
    el.innerHTML = `
      <div>${message}</div>
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Закрыть"></button>
    `;

    root.appendChild(el);

    window.setTimeout(() => {
      el.classList.remove("show");
      el.classList.add("hide");
      el.remove();
    }, 5000);
  }

  window.Notifications = { show: showNotification };
})();