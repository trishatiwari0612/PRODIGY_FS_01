fetch('/me')
  .then((res) => res.json())
  .then((user) => {
    document.getElementById('welcome').textContent =
      `Welcome, ${user.name} (${user.role})`;
  });

document.getElementById('logout').addEventListener('click', async () => {
  const res = await fetch('/logout', { method: 'POST' });
  if (res.ok) window.location.href = '/login.html';
});