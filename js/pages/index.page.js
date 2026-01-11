(() => {
  "use strict";

  const { PAGE_SIZE } = window.APP_CONFIG;

  // Данные, которые приходят с API
  let allCourses = [];
  let filteredCourses = [];
  let coursesPage = 1;

  let allTutors = [];
  let filteredTutors = [];

  // Текущее состояние выбора на странице
  let selectedCourse = null;
  let selectedTutorId = null;

  // Собираем все нужные элементы один раз
  const els = {
    year: document.getElementById("year"),

    coursesTbody: document.getElementById("coursesTbody"),
    coursesPagination: document.getElementById("coursesPagination"),
    courseQuery: document.getElementById("courseQuery"),
    courseLevel: document.getElementById("courseLevel"),
    resetCourseBtn: document.getElementById("resetCourseBtn"),

    tutorsTbody: document.getElementById("tutorsTbody"),
    tutorLanguage: document.getElementById("tutorLanguage"),
    tutorLevel: document.getElementById("tutorLevel"),
    tutorExperience: document.getElementById("tutorExperience"),
    resetTutorBtn: document.getElementById("resetTutorBtn"),

    selectedCourseLabel: document.getElementById("selectedCourseLabel"),
    selectedTutorLabel: document.getElementById("selectedTutorLabel"),

    openOrderBtn: document.getElementById("openOrderBtn"),
    orderForm: document.getElementById("orderForm"),

    orderDate: document.getElementById("orderDate"),
    orderTime: document.getElementById("orderTime"),
    orderDuration: document.getElementById("orderDuration"),
    orderEndDateText: document.getElementById("orderEndDateText"),
    orderPersons: document.getElementById("orderPersons"),
    orderPrice: document.getElementById("orderPrice"),

    badgeEarly: document.getElementById("badgeEarly"),
    badgeGroup: document.getElementById("badgeGroup"),
    badgeIntensive: document.getElementById("badgeIntensive"),

    optSupplementary: document.getElementById("optSupplementary"),
    optPersonalized: document.getElementById("optPersonalized"),
    optExcursions: document.getElementById("optExcursions"),
    optAssessment: document.getElementById("optAssessment"),
    optInteractive: document.getElementById("optInteractive"),

    selectedCourseId: document.getElementById("selectedCourseId"),
    selectedTutorId: document.getElementById("selectedTutorId")
  };

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function shortText(str, max = 90) {
    const s = String(str || "");
    return s.length > max ? `${s.slice(0, max)}…` : s;
  }

  function getSelectedOptions() {
    return {
      supplementary: Boolean(els.optSupplementary && els.optSupplementary.checked),
      personalized: Boolean(els.optPersonalized && els.optPersonalized.checked),
      excursions: Boolean(els.optExcursions && els.optExcursions.checked),
      assessment: Boolean(els.optAssessment && els.optAssessment.checked),
      interactive: Boolean(els.optInteractive && els.optInteractive.checked)
    };
  }

  function getTutorById(id) {
    return allTutors.find((t) => t.id === id) || null;
  }

  // Сброс выбранного репетитора (не трогаем курс)
  function resetTutorSelection() {
    selectedTutorId = null;
    if (els.selectedTutorId) els.selectedTutorId.value = "";
    if (els.selectedTutorLabel) els.selectedTutorLabel.textContent = "";
  }

  // Полный сброс выбора курса + всё, что от него зависит
  function resetCourseSelection() {
    selectedCourse = null;
    if (els.selectedCourseId) els.selectedCourseId.value = "";
    if (els.selectedCourseLabel) els.selectedCourseLabel.textContent = "";

    resetTutorSelection();

    filteredTutors = allTutors.slice();
    renderTutors();

    if (els.openOrderBtn) els.openOrderBtn.disabled = true;

    if (els.orderForm) els.orderForm.reset();
    if (els.orderTime) {
      els.orderTime.disabled = true;
      els.orderTime.innerHTML = `<option value="">Сначала выберите дату</option>`;
    }
    updateComputed();

    applySelectedCourseHighlight();
  }

  function applySelectedCourseHighlight() {
    if (!els.coursesTbody) return;

    [...els.coursesTbody.querySelectorAll("tr")].forEach((tr) => {
      tr.classList.remove("course-row-selected");
      const badge = tr.querySelector(".course-selected-badge");
      if (badge) badge.remove();
    });

    if (!selectedCourse) return;

    const tr = els.coursesTbody.querySelector(`tr[data-course-row="${selectedCourse.id}"]`);
    if (!tr) return;

    tr.classList.add("course-row-selected");

    const titleEl = tr.querySelector(".fw-semibold");
    if (titleEl) {
      const b = document.createElement("span");
      b.className = "badge text-bg-success ms-2 course-selected-badge";
      b.textContent = "Выбран";
      titleEl.appendChild(b);
    }
  }

  function renderCourses() {
    if (!els.coursesTbody || !els.coursesPagination) return;

    const { slice, pages, page } = window.Pagination.paginate(filteredCourses, coursesPage, PAGE_SIZE);
    coursesPage = page;

    els.coursesTbody.innerHTML = slice
      .map((c) => {
        const fullDesc = escapeHtml(c.description || "");
        const preview = escapeHtml(shortText(c.description || "", 90));

        return `
          <tr data-course-row="${c.id}">
            <td>
              <div class="fw-semibold">${escapeHtml(c.name)}</div>
              <div class="text-secondary small" title="${fullDesc}">
                ${preview}
              </div>
            </td>
            <td class="d-none d-lg-table-cell">${escapeHtml(c.level)}</td>
            <td>${c.total_length} нед.</td>
            <td class="text-end">
              <button
                type="button"
                class="btn btn-sm btn-outline-primary"
                data-action="select-course"
                data-id="${c.id}"
              >
                Выбрать
              </button>
            </td>
          </tr>
        `;
      })
      .join("");

    window.Pagination.renderPagination(els.coursesPagination, coursesPage, pages, (p) => {
      coursesPage = p;
      renderCourses();
      applySelectedCourseHighlight();
    });

    applySelectedCourseHighlight();
  }

  function applyCourseFilters() {
    const q = (els.courseQuery ? els.courseQuery.value : "").trim().toLowerCase();
    const lvl = els.courseLevel ? els.courseLevel.value : "";

    filteredCourses = allCourses.filter((c) => {
      const okQ = !q || String(c.name).toLowerCase().includes(q);
      const okL = !lvl || c.level === lvl;
      return okQ && okL;
    });

    coursesPage = 1;
    renderCourses();
  }

  function fillTutorLanguageOptions() {
    if (!els.tutorLanguage) return;

    const set = new Set();
    allTutors.forEach((t) => (t.languages_offered || []).forEach((l) => set.add(l)));

    const options = [...set]
      .sort((a, b) => a.localeCompare(b))
      .map((l) => `<option value="${escapeHtml(l)}">${escapeHtml(l)}</option>`)
      .join("");

    els.tutorLanguage.innerHTML = `<option value="">Предлагаемые языки (любой)</option>${options}`;
  }

  // По выбранному курсу оставляем репетиторов только с тем же уровнем
  function tutorMatchesSelectedCourseLevel(tutor, course) {
    if (!course) return true;
    return tutor.language_level === course.level;
  }

  function renderTutors() {
    if (!els.tutorsTbody) return;

    els.tutorsTbody.innerHTML = filteredTutors
      .map((t) => {
        const langs = (t.languages_offered || []).join(", ");
        const selected = selectedTutorId === t.id;

        const badge = selected ? '<span class="badge text-bg-primary ms-2">Выбран</span>' : "";
        const rowClass = selected ? "tutor-row-selected" : "";

        return `
          <tr data-tutor-row="${t.id}" class="${rowClass}">
            <td style="width:72px">
              <img
                src="./assets/img/tutor-placeholder.jpg"
                alt="Фото"
                class="rounded"
                width="56"
                height="56"
              />
            </td>
            <td class="fw-semibold">${escapeHtml(t.name)} ${badge}</td>
            <td class="d-none d-lg-table-cell">${escapeHtml(t.language_level)}</td>
            <td class="d-none d-lg-table-cell">${escapeHtml(langs)}</td>
            <td>${t.work_experience}</td>
            <td>${t.price_per_hour} ₽/ч</td>
            <td class="text-end">
              <button
                type="button"
                class="btn btn-sm btn-outline-success"
                data-action="select-tutor"
                data-id="${t.id}"
              >
                Выбрать
              </button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  // Фильтры репетиторов + дополнительное ограничение по уровню выбранного курса
  function applyTutorFilters() {
    const lang = els.tutorLanguage ? els.tutorLanguage.value : "";
    const lvl = els.tutorLevel ? els.tutorLevel.value : "";
    const exp = els.tutorExperience && els.tutorExperience.value !== ""
      ? Number(els.tutorExperience.value)
      : null;

    filteredTutors = allTutors.filter((t) => {
      const okLang = !lang || (t.languages_offered || []).includes(lang);
      const okLvl = !lvl || t.language_level === lvl;
      const okExp = exp === null || t.work_experience >= exp;

      const okByCourse = tutorMatchesSelectedCourseLevel(t, selectedCourse);

      return okLang && okLvl && okExp && okByCourse;
    });

    if (selectedTutorId && !filteredTutors.some((t) => t.id === selectedTutorId)) {
      resetTutorSelection();
    }

    renderTutors();
  }

  function setSelectedTutor(tutorId) {
    selectedTutorId = tutorId;
    if (els.selectedTutorId) els.selectedTutorId.value = tutorId ? String(tutorId) : "";

    renderTutors();

    const tutor = getTutorById(tutorId);
    if (els.selectedTutorLabel) {
      els.selectedTutorLabel.textContent = tutor
        ? `Выбран репетитор: ${tutor.name} (${tutor.language_level})`
        : "";
    }
  }

  function setSelectedCourse(course) {
    selectedCourse = course;
    if (els.selectedCourseId) els.selectedCourseId.value = String(course.id);

    applySelectedCourseHighlight();

    if (els.selectedCourseLabel) {
      els.selectedCourseLabel.textContent = `Выбран курс: ${course.name} (${course.level})`;
    }

    resetTutorSelection();

    filteredTutors = allTutors.filter((t) => tutorMatchesSelectedCourseLevel(t, course));
    renderTutors();

    if (els.openOrderBtn) els.openOrderBtn.disabled = false;

    if (els.orderDuration) {
      els.orderDuration.value = `${course.total_length} недель (по ${course.week_length} ч/нед.)`;
    }

    if (els.orderDate) {
      const uniqueDates = new Set((course.start_dates || []).map(window.DateUtils.toDateInputValue));
      els.orderDate.innerHTML =
        `<option value="">Выберите дату</option>` +
        [...uniqueDates]
          .sort((a, b) => a.localeCompare(b))
          .map((d) => `<option value="${d}">${d}</option>`)
          .join("");
    }

    if (els.orderTime) {
      els.orderTime.disabled = true;
      els.orderTime.innerHTML = `<option value="">Сначала выберите дату</option>`;
    }

    updateComputed();
  }

  // Когда дата выбрана — показываем времена именно для этой даты
  function updateTimeOptionsForSelectedDate() {
    if (!selectedCourse || !els.orderDate || !els.orderTime) return;

    const dateStart = els.orderDate.value;
    if (!dateStart) {
      els.orderTime.disabled = true;
      els.orderTime.innerHTML = `<option value="">Сначала выберите дату</option>`;
      return;
    }

    const times = (selectedCourse.start_dates || [])
      .filter((dt) => window.DateUtils.toDateInputValue(dt) === dateStart)
      .map((dt) => window.DateUtils.toTimeValue(dt));

    const durationHours = selectedCourse.week_length;

    els.orderTime.innerHTML =
      `<option value="">Выберите время</option>` +
      times
        .map((t) => {
          const endHour = Number(t.slice(0, 2)) + durationHours;
          const end = `${String(endHour).padStart(2, "0")}:${t.slice(3, 5)}`;
          return `<option value="${t}">${t}–${end}</option>`;
        })
        .join("");

    els.orderTime.disabled = false;
  }

  // Пересчёт: стоимость + дата окончания + показ автоскидок/надбавок
  function updateComputed() {
    if (!selectedCourse) {
      if (els.orderPrice) els.orderPrice.textContent = "0";
      if (els.orderEndDateText) els.orderEndDateText.textContent = "";
      return;
    }

    const dateStart = els.orderDate ? els.orderDate.value : "";
    const timeStart = els.orderTime ? els.orderTime.value : "";
    const persons = els.orderPersons ? Number(els.orderPersons.value || 1) : 1;

    if (dateStart && els.orderEndDateText) {
      const endDate = window.DateUtils.addWeeksToDate(dateStart, selectedCourse.total_length);
      els.orderEndDateText.textContent = `Окончание: ${endDate}`;
    } else if (els.orderEndDateText) {
      els.orderEndDateText.textContent = "";
    }

    if (!dateStart || !timeStart) {
      if (els.orderPrice) els.orderPrice.textContent = "0";
      return;
    }

    const durationInHours = selectedCourse.total_length * selectedCourse.week_length;

    const result = window.PriceUtils.calcOrderPrice({
      courseFeePerHour: selectedCourse.course_fee_per_hour,
      durationInHours,
      dateStart,
      timeStart,
      studentsNumber: persons,
      totalWeeks: selectedCourse.total_length,
      weekLengthHours: selectedCourse.week_length,
      options: getSelectedOptions()
    });

    if (els.orderPrice) els.orderPrice.textContent = String(result.price);

    if (els.badgeEarly) els.badgeEarly.classList.toggle("d-none", !result.flags.earlyRegistration);
    if (els.badgeGroup) els.badgeGroup.classList.toggle("d-none", !result.flags.groupEnrollment);
    if (els.badgeIntensive) els.badgeIntensive.classList.toggle("d-none", !result.flags.intensiveCourse);
  }

  // Отправка заявки в API
  async function submitOrder() {
    if (!selectedCourse) {
      window.Notifications.show("warning", "Сначала выберите курс.");
      return;
    }

    const dateStart = els.orderDate ? els.orderDate.value : "";
    const timeStart = els.orderTime ? els.orderTime.value : "";

    if (!dateStart || !timeStart) {
      window.Notifications.show("warning", "Выберите дату и время начала.");
      return;
    }

    const persons = els.orderPersons ? Number(els.orderPersons.value) : 1;
    const price = els.orderPrice ? Number(els.orderPrice.textContent) : 0;

    const payload = {
      tutor_id: selectedTutorId ? selectedTutorId : 0,
      course_id: selectedCourse.id,
      date_start: dateStart,
      time_start: timeStart,

      duration: selectedCourse.total_length * selectedCourse.week_length,

      persons,
      price,

      early_registration: Boolean(els.badgeEarly && !els.badgeEarly.classList.contains("d-none")),
      group_enrollment: Boolean(els.badgeGroup && !els.badgeGroup.classList.contains("d-none")),
      intensive_course: Boolean(els.badgeIntensive && !els.badgeIntensive.classList.contains("d-none")),

      supplementary: Boolean(els.optSupplementary && els.optSupplementary.checked),
      personalized: Boolean(els.optPersonalized && els.optPersonalized.checked),
      excursions: Boolean(els.optExcursions && els.optExcursions.checked),
      assessment: Boolean(els.optAssessment && els.optAssessment.checked),
      interactive: Boolean(els.optInteractive && els.optInteractive.checked)
    };

    await window.API.createOrder(payload);
  }

  // Первичная загрузка данных
  async function init() {
    if (els.year) els.year.textContent = String(new Date().getFullYear());

    if (els.openOrderBtn) els.openOrderBtn.disabled = true;
    if (els.selectedCourseLabel) els.selectedCourseLabel.textContent = "";
    if (els.selectedTutorLabel) els.selectedTutorLabel.textContent = "";

    try {
      const [courses, tutors] = await Promise.all([window.API.getCourses(), window.API.getTutors()]);

      allCourses = Array.isArray(courses) ? courses : [];
      filteredCourses = allCourses.slice();

      allTutors = Array.isArray(tutors) ? tutors : [];
      filteredTutors = allTutors.slice();

      renderCourses();
      fillTutorLanguageOptions();
      renderTutors();
    } catch (e) {
      window.Notifications.show("danger", `Ошибка загрузки данных: ${e.message}`);
    }
  }

  document.addEventListener("click", (evt) => {
    const btn = evt.target.closest("button[data-action]");
    if (!btn) return;

    const action = btn.dataset.action;
    const id = Number(btn.dataset.id);

    if (action === "select-course") {
      const course = allCourses.find((c) => c.id === id);
      if (course) setSelectedCourse(course);
      return;
    }

    if (action === "select-tutor") {
      setSelectedTutor(id);
    }
  });

  if (els.courseQuery) els.courseQuery.addEventListener("input", applyCourseFilters);
  if (els.courseLevel) els.courseLevel.addEventListener("change", applyCourseFilters);

  if (els.tutorLanguage) els.tutorLanguage.addEventListener("change", applyTutorFilters);
  if (els.tutorLevel) els.tutorLevel.addEventListener("change", applyTutorFilters);
  if (els.tutorExperience) els.tutorExperience.addEventListener("input", applyTutorFilters);

  if (els.resetTutorBtn) {
    els.resetTutorBtn.addEventListener("click", () => {
      resetTutorSelection();
      renderTutors();
      window.Notifications.show("info", "Выбор репетитора сброшен.");
    });
  }

  if (els.resetCourseBtn) {
    els.resetCourseBtn.addEventListener("click", () => {
      resetCourseSelection();
      window.Notifications.show("info", "Выбор курса сброшен.");
    });
  }

  if (els.orderDate) {
    els.orderDate.addEventListener("change", () => {
      updateTimeOptionsForSelectedDate();
      updateComputed();
    });
  }

  if (els.orderTime) els.orderTime.addEventListener("change", updateComputed);
  if (els.orderPersons) els.orderPersons.addEventListener("input", updateComputed);

  [
    els.optSupplementary,
    els.optPersonalized,
    els.optExcursions,
    els.optAssessment,
    els.optInteractive
  ].forEach((cb) => {
    if (cb) cb.addEventListener("change", updateComputed);
  });

  if (els.orderForm) {
    els.orderForm.addEventListener("submit", async (evt) => {
      evt.preventDefault();

      try {
        await submitOrder();
        window.Notifications.show("success", "Заявка отправлена.");

        const modalEl = document.getElementById("orderModal");
        const instance = modalEl ? bootstrap.Modal.getInstance(modalEl) : null;
        if (instance) instance.hide();

        els.orderForm.reset();

        if (els.orderTime) {
          els.orderTime.disabled = true;
          els.orderTime.innerHTML = `<option value="">Сначала выберите дату</option>`;
        }

        updateComputed();
      } catch (e) {
        window.Notifications.show("danger", `Ошибка отправки заявки: ${e.message}`);
      }
    });
  }

  init();
})();