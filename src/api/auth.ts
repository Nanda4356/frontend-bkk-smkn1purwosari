
import Api from "./index";

export async function login(email: string, password: string) {
  const response = await Api.post("/login", {
    email,
    password,
  });

  const { token, user } = response.data;

  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));

  window.dispatchEvent(new Event("auth-changed"));

  return response.data;
}

export async function me() {
  const response = await Api.get("/me");
  const user = response.data.user;

  localStorage.setItem("user", JSON.stringify(user));

  window.dispatchEvent(new Event("auth-changed"));

  return user;
}

export async function logout() {
  try {
    await Api.post("/logout");
  } finally {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.dispatchEvent(new Event("auth-changed"));
  }
}
