const apiBase = 'http://localhost:3000/api';
const messageForm = document.getElementById('messageForm');
const messageList = document.getElementById('messageList');

function createMessageItem({ user_id, content, created_at }) {
    const message = document.createElement('div');
    message.classList.add('messageItem');

    const messageInfo = document.createElement('p');
    messageInfo.classList.add('messageInfo');

    const timeText = created_at ? new Date(created_at).toLocaleString() : new Date().toLocaleString();
    messageInfo.innerHTML = `
        <strong>用户 ${user_id}</strong>
        <span class="messageTime">${timeText}</span>
    `;

    const messageText = document.createElement('p');
    messageText.classList.add('messageText');
    messageText.textContent = content;

    message.appendChild(messageInfo);
    message.appendChild(messageText);
    return message;
}

async function loadComments() {
    try {
        const response = await fetch(`${apiBase}/comments`);
        if (!response.ok) {
            throw new Error('获取留言失败');
        }
        const comments = await response.json();
        messageList.innerHTML = '';
        comments.forEach(comment => {
            const item = createMessageItem(comment);
            messageList.appendChild(item);
        });
    } catch (err) {
        console.error(err);
    }
}

messageForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const messageContent = messageInput.value.trim();

    if (!name || !email || !messageContent) {
        alert('请填写姓名、邮箱和留言内容');
        return;
    }

    const requestBody = {
        user_id: 1,
        content: `${name} (${email}): ${messageContent}`
    };

    try {
        const response = await fetch(`${apiBase}/comments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || '提交留言失败');
        }

        const result = await response.json();
        const newComment = {
            user_id: requestBody.user_id,
            content: requestBody.content,
            created_at: new Date().toISOString()
        };

        const newItem = createMessageItem(newComment);
        messageList.insertBefore(newItem, messageList.firstChild);

        nameInput.value = '';
        emailInput.value = '';
        messageInput.value = '';
    } catch (err) {
        console.error(err);
        alert('留言提交失败，请稍后重试');
    }
});

window.addEventListener('load', loadComments);