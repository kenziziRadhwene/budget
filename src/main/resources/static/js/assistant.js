
const chatForm = document.getElementById('chatForm');
const messageInput = document.getElementById('messageInput');
const chatContainer = document.getElementById('chatContainer');
const sendButton = document.getElementById('sendButton');
const errorMessage = document.getElementById('errorMessage');

function ajouterMessage(message, type) {
    const div = document.createElement('div');
    div.className = 'message ' + type;
    div.textContent = message;

    chatContainer.appendChild(div);
    chatContainer.scrollTop = chatContainer.scrollHeight;

    return div;
}

function lireCookie(nom) {
    const cookies = document.cookie.split(';');

    for (const cookie of cookies) {
        const partie = cookie.trim();

        if (partie.startsWith(nom + '=')) {
            return decodeURIComponent(partie.substring(nom.length + 1));
        }
    }

    return null;
}

chatForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const message = messageInput.value.trim();

    if (!message) return;

    errorMessage.textContent = '';

    ajouterMessage(message, 'message-user');

    messageInput.value = '';
    messageInput.disabled = true;
    sendButton.disabled = true;

    const chargement = ajouterMessage(
        'Réflexion en cours...',
        'message-assistant'
    );

    try {
        const csrfToken = lireCookie('XSRF-TOKEN');

        if (!csrfToken) {
            throw new Error('Jeton de sécurité introuvable. Recharge la page.');
        }

        const response = await fetch('/api/assistant', {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
                'X-XSRF-TOKEN': csrfToken
            },
            body: JSON.stringify({
                message: message
            })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                data.message || 'Erreur lors de la communication avec l’assistant.'
            );
        }

        chargement.textContent = data.reponse || 'Aucune réponse reçue.';

    } catch (error) {
        chargement.textContent = 'Une erreur est survenue.';
        errorMessage.textContent = error.message;
    } finally {
        messageInput.disabled = false;
        sendButton.disabled = false;
        messageInput.focus();

        chatContainer.scrollTop = chatContainer.scrollHeight;
    }
});

messageInput.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        chatForm.requestSubmit();
    }
});
