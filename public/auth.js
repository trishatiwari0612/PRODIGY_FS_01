const form = document.getElementById('form');
const msg = document.getElementById('msg');
const nameInput = document.getElementById('name'); // only on the register page

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const url = nameInput ? '/register' : '/login';
  const data = {
    email: document.getElementById('email').value,
    password: document.getElementById('password').value
  };
  if (nameInput) data.name = nameInput.value;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await res.json();
    if (!res.ok) {
      msg.textContent = result.message;
      return;
    }
    window.location.href = nameInput ? '/login.html' : '/dashboard';
  } catch {
    msg.textContent = 'Could not reach the server';
  }
});