(() => {
  function paginate(items, page, pageSize) {
    const total = items.length;
    const pages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(Math.max(1, page), pages);

    const start = (safePage - 1) * pageSize;
    const slice = items.slice(start, start + pageSize);

    return { slice, pages, page: safePage, total };
  }

  function renderPagination(ulEl, currentPage, pages, onPage) {
    ulEl.innerHTML = "";

    const makeItem = (label, page, disabled, active) => {
      const li = document.createElement("li");
      li.className = `page-item${disabled ? " disabled" : ""}${active ? " active" : ""}`;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "page-link";
      btn.textContent = label;

      btn.addEventListener("click", () => {
        if (!disabled) onPage(page);
      });

      li.appendChild(btn);
      return li;
    };

    ulEl.appendChild(makeItem("«", currentPage - 1, currentPage === 1, false));

    for (let p = 1; p <= pages; p += 1) {
      ulEl.appendChild(makeItem(String(p), p, false, p === currentPage));
    }

    ulEl.appendChild(makeItem("»", currentPage + 1, currentPage === pages, false));
  }

  window.Pagination = { paginate, renderPagination };
})();