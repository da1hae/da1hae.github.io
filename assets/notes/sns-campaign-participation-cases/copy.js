(() => {
  const examples = document.querySelectorAll('.case-example');
  for (const example of examples) {
    const button = example.querySelector('.case-tools button');
    const status = example.querySelector('[role="status"]');
    const copy = example.querySelector('p');
    if (!button || !status || !copy) continue;
    button.hidden = false;
    button.addEventListener('click', async () => {
      for (const el of examples) el.querySelector('[role="status"]').textContent = '';
      try {
        await navigator.clipboard.writeText(copy.textContent.trim());
        status.textContent = '공지 문구를 복사했어요.';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(copy);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        status.textContent = '자동 복사가 제한되어 있어요. 위 문구를 직접 복사해 주세요.';
      }
    });
  }
})();
