const BACKEND_URL = "http://127.0.0.1:8000";

export const login = async (username, password, role) => {
  if (role === "brand") {
    const response = await fetch(`${BACKEND_URL}/api/auth/brand/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: username,
        password,
        role,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to login");
    }

    const data = await response.json();

    return data.success;
  }

  if (role === "creator") {
    const response = await fetch(`${BACKEND_URL}/api/auth/creator/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: username,
        password,
        role,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to login");
    }

    const data = await response.json();

    return data.success;
  }
};

export const signup = async (username, password, name, role) => {
  if (role === "brand") {
    const response = await fetch(`${BACKEND_URL}/api/auth/brand/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: username,
        password,
        company_name: name
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to signup");
    }

    const data = await response.json();

    return data.success;
  }

  if (role === "creator") {
    const response = await fetch(`${BACKEND_URL}/api/auth/creator/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: username,
        password,
        name,
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to signup");
    }

    const data = await response.json();

    return data.success;
  }
};
