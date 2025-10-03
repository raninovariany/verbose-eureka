const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

let conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  const userMessageObject = { role: 'user', text: userMessage };
  conversationHistory.push(userMessageObject);

  appendMessage('user', userMessage);
  input.value = '';

  // Show a thinking indicator
  const thinkingMessage = appendMessage('bot', 'Gemini is thinking...');
  const thinkingMessage = appendMessage('bot', '');
  thinkingMessage.classList.add('thinking');
  thinkingMessage.innerHTML = `
    <span></span><span></span><span></span>
  `;

  try {
    const response = await fetch('/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ conversation: conversationHistory }),
    });

    if (!response.ok) {
      throw new Error('Something went wrong on the server.');
    }

    const { success, data, message } = await response.json();

    if (success) {
      const botMessageObject = { role: 'model', text: data };
      conversationHistory.push(botMessageObject);
      thinkingMessage.textContent = data; // Update the "thinking" message with the actual response
      thinkingMessage.classList.remove('thinking');
      thinkingMessage.innerHTML = ''; // Clear the dots
      thinkingMessage.textContent = data; // Update with the actual response
    } else {
      throw new Error(message);
    }
  } catch (error) {
    thinkingMessage.textContent = `Error: ${error.message}`;
    thinkingMessage.classList.remove('thinking');
    thinkingMessage.innerHTML = `Error: ${error.message}`;
    thinkingMessage.classList.add('error');
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg;
}
