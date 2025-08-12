/*
  JavaScript for The Coffee Chronicles

  Handles chat interactions with the Buna Beti recipe bot. To enable
  recipe generation, set your OpenAI API key in the OPENAI_API_KEY
  constant below. The chat sends user messages along with a system
  prompt to the OpenAI Chat Completions API and displays the
  assistant’s reply in the chat window.
*/

// ==== Configuration ==== //

// Replace this with your own OpenAI API key. To keep your key secure,
// use a server-side endpoint or environment variable when deploying.
const OPENAI_API_KEY = '';

// OpenAI API endpoint and model
const API_ENDPOINT = 'https://api.openai.com/v1/chat/completions';
const MODEL_NAME = 'gpt-4o-mini';

// System prompt: defines Buna Beti’s personality and behavior
const SYSTEM_PROMPT =
  'You are Buna Beti, a friendly and knowledgeable barista-bot that generates coffee recipes based on beans, brewing gear, and taste preferences. Provide precise instructions: brew ratio, grind size, water temperature, bloom time, pouring intervals and total brew time. Offer variations for body and clarity when appropriate.';

// Chat state
let conversation = [];

// DOM elements
const chatWindow = document.getElementById('chat-window');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');

/**
 * Append a chat message to the window.
 *
 * @param {('user'|'assistant')} role - Sender of the message
 * @param {string} content - Message content
 */
function addMessage(role, content) {
  const messageEl = document.createElement('div');
  messageEl.classList.add('message', role);
  messageEl.textContent = content;
  chatWindow.appendChild(messageEl);
  // Scroll to bottom
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

/**
 * Remove the last assistant placeholder ("...") if present.
 */
function removeLastAssistantPlaceholder() {
  const messages = chatWindow.querySelectorAll('.message.assistant');
  if (messages.length) {
    const last = messages[messages.length - 1];
    if (last.textContent === '...') {
      chatWindow.removeChild(last);
    }
  }
}

/**
 * Send a message to the OpenAI API and display the response.
 *
 * @param {string} message - User’s question or prompt
 */
async function sendToAI(message) {
  // Show loading placeholder
  addMessage('assistant', '...');
  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL_NAME,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...conversation,
          { role: 'user', content: message },
        ].slice(-20),
        temperature: 0.7,
      }),
    });
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    const data = await response.json();
    const reply =
      data.choices && data.choices[0] && data.choices[0].message
        ? data.choices[0].message.content
        : 'Sorry, I could not generate a recipe right now.';
    // Remove placeholder and append real reply
    removeLastAssistantPlaceholder();
    addMessage('assistant', reply.trim());
    // Update conversation history
    conversation.push({ role: 'user', content: message });
    conversation.push({ role: 'assistant', content: reply });
  } catch (err) {
    // Remove placeholder and show error
    removeLastAssistantPlaceholder();
    addMessage(
      'assistant',
      'Oops! There was an error contacting the recipe engine. Please check your API key and network connection.'
    );
    console.error(err);
  }
}

// Handle chat form submission
chatForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const message = chatInput.value.trim();
  if (!message) return;
  // Append user message
  addMessage('user', message);
  // Clear input
  chatInput.value = '';
  // Send message to AI
  sendToAI(message);
});