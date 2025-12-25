const API_URL = "https://my-blog-igeg.onrender.com/api";



export const api = async (endpoint, method = "GET", body, token) => {
  try {
    const res = await fetch(`${API_URL}${endpoint}`, {
      method,
      headers: {
        ...(body && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      ...(body && { body: JSON.stringify(body) }),
    });

    const contentType = res.headers.get("content-type");

    let data;
    if (contentType && contentType.includes("application/json")) {
      data = await res.json();
    } else {
      const text = await res.text();
      console.error("Non-JSON response:", text);
      throw new Error("Server returned non-JSON response");
    }

    if (!res.ok) {
      throw new Error(data?.error || data?.message || "API request failed");
    }

    return data;
  } catch (error) {
    console.error("API Fetch Error:", error.message);
    throw error;
  }
};
