(() => {
  // Константы и состояние приложения
  const { PAGE_SIZE } = window.APP_CONFIG;

  let allOrders = [];
  let allCourses = [];

  let page = 1;
  let orderToDelete = null;

  const els = {
    ordersTbody: document.getElementById("ordersTbody"),
    ordersPagination: document.getElementById("ordersPagination"),

    detailsModal: document.getElementById("detailsModal"),
    detailsBody: document.getElementById("detailsBody"),

    editModal: document.getElementById("editModal"),
    editOrderForm: document.getElementById("editOrderForm"),
    editOrderId: document.getElementById("editOrderId"),
    editDateStart: document.getElementById("editDateStart"),
    editTimeStart: document.getElementById("editTimeStart"),
    editPersons: document.getElementById("editPersons"),

    deleteModal: document.getElementById("deleteModal"),
    confirmDeleteBtn: document.getElementById("confirmDeleteBtn")
  };

  function getCourseNameById(courseId) {
    const c = allCourses.find((x) => x.id === courseId);
    return c ? c.name : `course_id=${courseId}`;
  }

  function renderOrders() {
    const { slice, pages, page: safePage } = window.Pagination.paginate(allOrders, page, PAGE_SIZE);
    page = safePage;

    els.ordersTbody.innerHTML = slice
      .map((o, idx) => {
        const courseName = getCourseNameById(o.course_id);
        return `
          <tr>
            <td>${(page - 1) * PAGE_SIZE + idx + 1}</td>
            <td class="fw-semibold">${courseName}</td>
            <td>${o.date_start} ${o.time_start}</td>
            <td class="text-end">${o.price} ₽</td>
            <td class="text-end">
              <div class="btn-group" role="group" aria-label="Действия">
                <button class="btn btn-sm btn-outline-secondary" data-action="details" data-id="${o.id}">Подробнее</button>
                <button class="btn btn-sm btn-outline-primary" data-action="edit" data-id="${o.id}">Изменить</button>
                <button class="btn btn-sm btn-outline-danger" data-action="delete" data-id="${o.id}">Удалить</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");

    window.Pagination.renderPagination(els.ordersPagination, page, pages, (p) => {
      page = p;
      renderOrders();
    });
  }

  async function reload() {
    try {
      const [orders, courses] = await Promise.all([window.API.getOrders(), window.API.getCourses()]);
      allOrders = orders;
      allCourses = courses;
      renderOrders();
    } catch (e) {
      window.Notifications.show("danger", `Ошибка загрузки заявок: ${e.message}`);
    }
  }

  async function openDetails(orderId) {
    try {
      const order = await window.API.getOrder(orderId);
      const courseName = getCourseNameById(order.course_id);
      els.detailsBody.innerHTML = `
        <div class="mb-2"><span class="text-secondary">Курс:</span> <span class="fw-semibold">${courseName}</span></div>
        <div class="mb-2"><span class="text-secondary">Дата/время:</span> ${order.date_start} ${order.time_start}</div>
        <div class="mb-2"><span class="text-secondary">Студентов:</span> ${order.persons}</div>
        <div class="mb-2"><span class="text-secondary">Стоимость:</span> <span class="fw-semibold">${order.price} ₽</span></div>
        <hr />
      `;

      bootstrap.Modal.getOrCreateInstance(els.detailsModal).show();
    } catch (e) {
      window.Notifications.show("danger", `Не удалось загрузить детали: ${e.message}`);
    }
  }

  // Заполняет форму редактирования данными заявки
  async function openEdit(orderId) {
    try {
      const order = await window.API.getOrder(orderId);

      els.editOrderId.value = String(order.id);
      els.editDateStart.value = order.date_start;
      els.editTimeStart.value = order.time_start;
      els.editPersons.value = String(order.persons);

      bootstrap.Modal.getOrCreateInstance(els.editModal).show();
    } catch (e) {
      window.Notifications.show("danger", `Не удалось открыть редактирование: ${e.message}`);
    }
  }

  function openDelete(orderId) {
    orderToDelete = orderId;
    bootstrap.Modal.getOrCreateInstance(els.deleteModal).show();
  }

  document.addEventListener("click", (evt) => {
    const btn = evt.target.closest("button[data-action]");
    if (!btn) return;

    const action = btn.dataset.action;
    const id = Number(btn.dataset.id);

    if (action === "details") openDetails(id);
    if (action === "edit") openEdit(id);
    if (action === "delete") openDelete(id);
  });

  els.editOrderForm.addEventListener("submit", async (evt) => {
    evt.preventDefault();

    const orderId = Number(els.editOrderId.value);

    const payload = {
      date_start: els.editDateStart.value,
      time_start: els.editTimeStart.value,
      persons: Number(els.editPersons.value)
    };

    try {
      await window.API.updateOrder(orderId, payload);
      window.Notifications.show("success", "Заявка обновлена.");

      bootstrap.Modal.getInstance(els.editModal).hide();
      await reload();
    } catch (e) {
      window.Notifications.show("danger", `Ошибка обновления: ${e.message}`);
    }
  });

  els.confirmDeleteBtn.addEventListener("click", async () => {
    if (!orderToDelete) return;

    try {
      await window.API.deleteOrder(orderToDelete);
      window.Notifications.show("success", "Заявка удалена.");

      bootstrap.Modal.getInstance(els.deleteModal).hide();
      orderToDelete = null;

      await reload();
    } catch (e) {
      window.Notifications.show("danger", `Ошибка удаления: ${e.message}`);
    }
  });

  reload();
})();
