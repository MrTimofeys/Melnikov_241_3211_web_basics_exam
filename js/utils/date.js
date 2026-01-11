(() => {
  function toDateInputValue(isoDateTime) {
    return isoDateTime.slice(0, 10);
  }

  function toTimeValue(isoDateTime) {
    return isoDateTime.slice(11, 16);
  }

  function addWeeksToDate(dateStr, weeks) {
    const d = new Date(dateStr + "T00:00:00");
    d.setDate(d.getDate() + weeks * 7);
    return d.toISOString().slice(0, 10);
  }

  function isWeekend(dateStr) {
    const d = new Date(dateStr + "T00:00:00");
    const day = d.getDay();
    return day === 0 || day === 6;
  }

  window.DateUtils = {
    toDateInputValue,
    toTimeValue,
    addWeeksToDate,
    isWeekend
  };
})();