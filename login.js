const STRAPI_URL = "http://34.234.251.226:1337";

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const msg = document.getElementById("msg");

  msg.textContent = "Logging in...";

  try {
    const res = await fetch(`${STRAPI_URL}/api/auth/local`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ identifier: email, password })
    });

    const data = await res.json();

    if (res.ok && data.jwt) {
      // Save token and user info
      localStorage.setItem("jwt", data.jwt);
      localStorage.setItem("user", JSON.stringify(data.user));

      msg.textContent = "✅ Login successful";

      // --- SAVE LOGIN HISTORY IN STRAPI ---
      try {
        const historyRes = await fetch(`${STRAPI_URL}/api/historials`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${data.jwt}`
          },
          body: JSON.stringify({
            data: {
              user: data.user.username || data.user.email,
              search: "User logged in",
              date: new Date().toISOString()
            }
          })
        });

        if (historyRes.ok) {
          console.log("Login history saved successfully");
        } else {
          console.warn("Failed to save login history:", await historyRes.text());
        }
      } catch (err) {
        console.error("Error saving login history:", err);
      }

      // Redirect to app
      setTimeout(() => {
        window.location.href = "app.html";
      }, 1000);
    } else {
      msg.textContent = "❌ Error: " + (data.error?.message || "Invalid credentials.");
    }
  } catch (err) {
    console.error(err);
    msg.textContent = "⚠️ Connection error. Please try again.";
  }
});
