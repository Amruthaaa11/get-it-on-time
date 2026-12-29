// Read saved orders from the browser (empty list if there are none)
export function getOrders() {
  return JSON.parse(localStorage.getItem("orders")) || [];
}

// Save the list of orders in the browser
export function saveOrders(orders) {
  localStorage.setItem("orders", JSON.stringify(orders));
}

// Add one order and return its ID
export function addOrder(details) {
  const orders = getOrders();
  // Make an ID such as SRI-001
  const id = "SRI-" + String(orders.length + 1).padStart(3, "0");
  saveOrders([...orders, { ...details, id, status: "New" }]);
  return id;
}