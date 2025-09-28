export function login(id: string, password: string): boolean {
  if (id === "admin" && password === "admin") {
    localStorage.setItem("isLoggedIn", "true")
    return true
  }
  return false
}

export function logout(): void {
  localStorage.removeItem("isLoggedIn")
}

export function isLoggedIn(): boolean {
  return localStorage.getItem("isLoggedIn") === "true"
}
