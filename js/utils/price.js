(() => {
  function calcSurchargesByTime(timeStart) {
    const h = Number(timeStart.slice(0, 2));

    const morning = h >= 9 && h < 12 ? 400 : 0;
    const evening = h >= 18 && h < 20 ? 1000 : 0;

    return { morning, evening };
  }

  function calcOrderPrice(params) {
    const {
      courseFeePerHour,
      durationInHours,
      dateStart,
      timeStart,
      studentsNumber,
      totalWeeks,
      weekLengthHours,
      options
    } = params;

    const isWeekendOrHoliday = window.DateUtils.isWeekend(dateStart) ? 1.5 : 1;

    const { morning, evening } = calcSurchargesByTime(timeStart);

    let base = (courseFeePerHour * durationInHours * isWeekendOrHoliday) + morning + evening;

    const now = new Date();
    const start = new Date(dateStart + "T00:00:00");
    const msInDay = 24 * 60 * 60 * 1000;
    const earlyRegistration = (start - now) >= 30 * msInDay;
    const groupEnrollment = studentsNumber >= 5;
    const intensiveCourse = weekLengthHours >= 5;

    if (earlyRegistration) base *= 0.9;
    if (groupEnrollment) base *= 0.85;
    if (intensiveCourse) base *= 1.2;

    if (options.supplementary) base += 2000 * studentsNumber;
    if (options.personalized) base += 1500 * totalWeeks;
    if (options.excursions) base *= 1.25;
    if (options.assessment) base += 300;
    if (options.interactive) base *= 1.5;

    const total = Math.round(base * studentsNumber);

    return {
      price: total,
      flags: { earlyRegistration, groupEnrollment, intensiveCourse }
    };
  }

  window.PriceUtils = { calcOrderPrice };
})();