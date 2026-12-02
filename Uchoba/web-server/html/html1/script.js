document.addEventListener('DOMContentLoaded', () => {
    const cssBtn = document.getElementById('cssBtn');
    if (!cssBtn) return;

    // Символы снежинок — можно варьировать
    const snowflakes = ['❄️', '❅', '❆', '✻', '✽', '❉', '❋'];

    cssBtn.addEventListener('click', (event) => {
        const count = 24; // сколько снежинок разлетается

        // Берём позицию кнопки, чтобы снежинки летели из её центра
        const rect = cssBtn.getBoundingClientRect();
        const originX = rect.left + rect.width / 2;
        const originY = rect.top + rect.height / 2;

        for (let i = 0; i < count; i++) {
            createSnowflake(originX, originY);
        }
    });

    function createSnowflake(x, y) {
        const flake = document.createElement('span');
        flake.className = 'snowflake';
        flake.textContent = snowflakes[Math.floor(Math.random() * snowflakes.length)];

        // Случайный размер
        const size = 14 + Math.random() * 26; // от 14 до 40 px
        flake.style.fontSize = size + 'px';

        // Стартовая позиция — центр кнопки
        flake.style.left = x + 'px';
        flake.style.top = y + 'px';

        // Случайный угол разлёта (0–360°) и расстояние
        const angle = Math.random() * Math.PI * 2;
        const distance = 80 + Math.random() * 220; // 80–300 px

        const dx = Math.cos(angle) * distance;
        const dy = Math.sin(angle) * distance;

        // Передаём смещение и вращение в CSS-переменные
        flake.style.setProperty('--dx', dx + 'px');
        flake.style.setProperty('--dy', dy + 'px');
        flake.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');

        // Немного разная скорость
        flake.style.animationDuration = (0.9 + Math.random() * 0.8) + 's';

        document.body.appendChild(flake);

        // Удаляем элемент после окончания анимации
        flake.addEventListener('animationend', () => flake.remove());

        // Страховка на случай, если animationend не сработает
        setTimeout(() => flake.remove(), 2500);
    }
});
