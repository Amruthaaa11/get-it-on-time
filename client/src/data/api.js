export async function api(path, method = "GET", body) {
  const user = JSON.parse(localStorage.getItem("user"));
  const isFile = body instanceof FormData;
  const headers = { Authorization: `Bearer ${user?.token}` };
  if (!isFile) headers["Content-Type"] = "application/json";

  const res = await fetch("http://localhost:5000/api" + path, {
    method,
    headers,
    body: isFile ? body : body && JSON.stringify(body),
  });
  if (res.status === 401) {
    localStorage.removeItem("user");
    window.location.href = "/login";
  }
  const result = await res.json().catch(() => ({ error: "Server error (is the file over 10 MB?)" }));
  if (!res.ok) throw new Error(result.error);
  return result;
}