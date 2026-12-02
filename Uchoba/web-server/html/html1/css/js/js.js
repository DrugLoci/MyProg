document.addEventListener('DOMContentLoaded', () => {
    const snowflakeChars = ['❄️', '❅', '❆', '✻', '✽', '❉', '❋'];

    /* ---------- СНЕЖИНКИ ПРИ КЛИКЕ НА КНОПКУ-ССЫЛКУ ---------- */
    document.querySelectorAll('.css-button[href]').forEach((btn) => {
        btn.addEventListener('click', (event) => {
            const targetUrl = btn.getAttribute('href');
            if (targetUrl) event.preventDefault();

            const rect = btn.getBoundingClientRect();
            const originX = rect.left + rect.width / 2;
            const originY = rect.top + rect.height / 2;
            for (let i = 0; i < 24; i++) createSnowflake(originX, originY);

            if (targetUrl) {
                setTimeout(() => { window.location.href = targetUrl; }, 450);
            }
        });
    });

    /* ---------- ФОРМА КОММЕНТАРИЕВ ---------- */
    const commentForm   = document.getElementById('commentForm');
    const commentBtn    = document.getElementById('sendCommentBtn');
    const commentName   = document.getElementById('commentName');
    const commentText   = document.getElementById('commentText');
    const commentStatus = document.getElementById('commentStatus');
    const commentsList  = document.getElementById('commentsList');
    const commentsCount = document.getElementById('commentsCount');

    // Снежинки на кнопке отправки
    if (commentBtn) {
        commentBtn.addEventListener('click', () => {
            const rect = commentBtn.getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const y = rect.top + rect.height / 2;
            for (let i = 0; i < 18; i++) createSnowflake(x, y);
        });
    }

    // Загрузка существующих комментариев
    if (commentsList) {
        loadComments();
    }

    // Отправка
    if (commentForm) {
        commentForm.addEventListener('submit', async (event) => {
            event.preventDefault();

            const name = commentName.value.trim();
            const text = commentText.value.trim();

            commentStatus.classList.remove('ok', 'error');
            commentStatus.textContent = '';

            if (!name) {
                commentStatus.textContent = 'Пожалуйста, укажите имя.';
                commentStatus.classList.add('error');
                return;
            }
            if (text.length < 5) {
                commentStatus.textContent = 'Комментарий должен быть не короче 5 символов.';
                commentStatus.classList.add('error');
                return;
            }

            commentBtn.disabled = true;
            commentStatus.textContent = 'Отправка…';

            try {
                const response = await fetch('api/comments.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, comment: text }),
                });

                const data = await response.json().catch(() => ({}));

                if (!response.ok || !data.ok) {
                    throw new Error(data.error || 'Не удалось отправить комментарий.');
                }

                renderComments(data.comments, data.count);

                commentText.value = '';
                commentStatus.textContent = 'Спасибо! Ваш комментарий опубликован.';
                commentStatus.classList.add('ok');

                setTimeout(() => {
                    commentStatus.textContent = '';
                    commentStatus.classList.remove('ok', 'error');
                }, 4000);
            } catch (err) {
                commentStatus.textContent = err.message || 'Ошибка отправки. Попробуйте позже.';
                commentStatus.classList.add('error');
            } finally {
                commentBtn.disabled = false;
            }
        });
    }

    async function loadComments() {
        try {
            const response = await fetch('api/comments.php', { method: 'GET' });
            const data = await response.json();
            if (data.ok) {
                renderComments(data.comments || [], data.count || 0);
            }
        } catch (err) {
            // Тихо: если бэкенда нет, показываем заглушку
            commentsList.innerHTML = '<p class="comments-empty">Не удалось загрузить комментарии.</p>';
        }
    }

    function renderComments(comments, count) {
        if (commentsCount) commentsCount.textContent = count;

        if (!comments || comments.length === 0) {
            commentsList.innerHTML = '<p class="comments-empty">Пока комментариев нет. Будьте первым!</p>';
            return;
        }

        commentsList.innerHTML = comments.map((c) => `
            <article class="comment-card">
                <header class="comment-head">
                    <span class="comment-author">${escapeHtml(c.name)}</span>
                    <time class="comment-date">${escapeHtml(c.date || '')}</time>
                </header>
                <p class="comment-body">${escapeHtml(c.text)}</p>
            </article>
        `).join('');
    }

    function escapeHtml(s) {
        return String(s ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    /* ---------- СОЗДАНИЕ СНЕЖИНКИ ---------- */
    function createSnowflake(x, y) {
        const flake = document.createElement('span');
        flake.className = 'snowflake';
        flake.textContent = snowflakeChars[Math.floor(Math.random() * snowflakeChars.length)];

        const size = 14 + Math.random() * 26;
        flake.style.fontSize = size + 'px';
        flake.style.left = x + 'px';
        flake.style.top = y + 'px';

        const angle = Math.random() * Math.PI * 2;
        const distance = 80 + Math.random() * 220;
        flake.style.setProperty('--dx', Math.cos(angle) * distance + 'px');
        flake.style.setProperty('--dy', Math.sin(angle) * distance + 'px');
        flake.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
        flake.style.animationDuration = (0.9 + Math.random() * 0.8) + 's';

        document.body.appendChild(flake);
        flake.addEventListener('animationend', () => flake.remove());
        setTimeout(() => flake.remove(), 2500);
    }
});
