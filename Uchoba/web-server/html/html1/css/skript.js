document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.querySelector('.css-button');
    if (!startBtn) return;

    const snowflakes = ['❄️', '❅', '❆', '✻', '✽', '❉', '❋'];

    startBtn.addEventListener('click', (event) => {
        // Если это ссылка — отменяем мгновенный переход,
        // чтобы успеть показать снежинки
        const targetUrl = startBtn.getAttribute('href');
        if (startBtn.tagName === 'A' && targetUrl) {
            event.preventDefault();
        }

        const rect = startBtn.getBoundingClientRect();
        const originX = rect.left + rect.width / 2;
        const originY = rect.top + rect.height / 2;

        for (let i = 0; i < 24; i++) {
            createSnowflake(originX, originY);
        }

        // Уходим на следующую страницу чуть позже,
        // чтобы снежинки успели разлететься
        if (targetUrl) {
            setTimeout(() => {
                window.location.href = targetUrl;
            }, 450);
        }
    });

    function createSnowflake(x, y) {
        const flake = document.createElement('span');
        flake.className = 'snowflake';
        flake.textContent = snowflakes[Math.floor(Math.random() * snowflakes.length)];

        const size = 14 + Math.random() * 26;
        flake.style.fontSize = size + 'px';
        flake.style.left = x + 'px';
        flake.style.top = y + 'px';

        const angle = Math.random() * Math.PI * 2;
        const distance = 80 + Math.random() * 220;
        const dx = Math.cos(angle) * distance;
        const dy = Math.sin(angle) * distance;

        flake.style.setProperty('--dx', dx + 'px');
        flake.style.setProperty('--dy', dy + 'px');
        flake.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
        flake.style.animationDuration = (0.9 + Math.random() * 0.8) + 's';

        document.body.appendChild(flake);
        flake.addEventListener('animationend', () => flake.remove());
        setTimeout(() => flake.remove(), 2500);
    }
});
