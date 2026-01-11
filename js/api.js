(() => {
  const { BASE_URL, API_KEY } = window.APP_CONFIG;

  function buildUrl(path) {
    const url = new URL(BASE_URL + path);
    url.searchParams.set("api_key", API_KEY);
    return url.toString();
  }

  async function request(path, options = {}) {
    const res = await fetch(buildUrl(path), options);
    const data = await res.json().catch(() => null);

    if (!res.ok) {
      const message = data && (data.error || data.message) ? (data.error || data.message) : "HTTP error";
      throw new Error(message);
    }

    return data;
  }

  window.API = {
    getCourses() {
      return request("/api/courses");
    },
    getTutors() {
      return request("/api/tutors");
    },
    getOrders() {
      return request("/api/orders");
    },
    createOrder(payload) {
      return request("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    },
    updateOrder(orderId, payload) {
      return request(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    },
    deleteOrder(orderId) {
      return request(`/api/orders/${orderId}`, { method: "DELETE" });
    },
    getOrder(orderId) {
      return request(`/api/orders/${orderId}`);
    }
  };
})();