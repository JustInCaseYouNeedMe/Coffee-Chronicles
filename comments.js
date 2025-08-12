/*
  Comment functionality for post pages.

  Stores comments per page in localStorage using the page path as key.
  Comments persist between sessions in the same browser. When a new
  comment is submitted, the list is updated and saved.
*/

document.addEventListener('DOMContentLoaded', () => {
  const commentForm = document.getElementById('comment-form');
  const commentList = document.getElementById('comment-list');
  const pageKey = window.location.pathname;

  // Load saved comments from localStorage
  let comments = [];
  try {
    comments = JSON.parse(localStorage.getItem(pageKey)) || [];
  } catch (err) {
    comments = [];
  }

  // Render existing comments
  function renderComments() {
    commentList.innerHTML = '';
    comments.forEach((comment) => {
      const wrapper = document.createElement('div');
      wrapper.classList.add('comment');
      const nameEl = document.createElement('strong');
      const date = new Date(comment.date);
      nameEl.textContent = `${comment.name} – ${date.toLocaleDateString()}`;
      const textEl = document.createElement('p');
      textEl.textContent = comment.text;
      wrapper.appendChild(nameEl);
      wrapper.appendChild(textEl);
      commentList.appendChild(wrapper);
    });
  }

  renderComments();

  // Handle new comment submissions
  commentForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('comment-name');
    const textInput = document.getElementById('comment-text');
    const name = nameInput.value.trim();
    const text = textInput.value.trim();
    if (!name || !text) return;
    const newComment = {
      name,
      text,
      date: new Date().toISOString(),
    };
    comments.push(newComment);
    // Save to localStorage
    try {
      localStorage.setItem(pageKey, JSON.stringify(comments));
    } catch (err) {
      // ignore storage errors silently
    }
    // Clear form and re-render
    nameInput.value = '';
    textInput.value = '';
    renderComments();
  });
});