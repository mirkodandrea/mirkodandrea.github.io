const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

document.querySelectorAll('[data-scroll]').forEach(link => {
  link.addEventListener('click', event => {
    const href = link.getAttribute('href');
    if (!href || !href.startsWith('#')) return;
    const target = document.querySelector(href);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth' });
  });
});

document.querySelectorAll('[data-md]').forEach(block => {
  const src = block.getAttribute('data-md');
  if (!src) return;
  fetch(src)
    .then(response => {
      if (!response.ok) throw new Error(`Failed to load ${src}`);
      return response.text();
    })
    .then(text => {
      block.innerHTML = markdownToHtml(text);
      enhanceBlock(block);
    })
    .catch(error => {
      console.error(error);
      block.innerHTML = '<p>Content unavailable.</p>';
    });
});

function markdownToHtml(markdown) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  let html = '';
  let inList = false;
  let inParagraph = false;

  const closeList = () => {
    if (inList) {
      html += '</ul>';
      inList = false;
    }
  };

  const closeParagraph = () => {
    if (inParagraph) {
      html += '</p>';
      inParagraph = false;
    }
  };

  lines.forEach(rawLine => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      closeParagraph();
      closeList();
      return;
    }

    if (trimmed.startsWith('<')) {
      closeParagraph();
      closeList();
      html += rawLine;
      return;
    }

    const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      closeParagraph();
      closeList();
      const level = headingMatch[1].length;
      html += `<h${level}>${applyInlineFormatting(headingMatch[2])}</h${level}>`;
      return;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      if (!inList) {
        html += '<ul>';
        inList = true;
      }
      const item = trimmed.replace(/^[-*]\s+/, '');
      html += `<li>${applyInlineFormatting(item)}</li>`;
      return;
    }

    if (!inParagraph) {
      html += '<p>';
      inParagraph = true;
    } else {
      html += ' ';
    }
    html += applyInlineFormatting(trimmed);
  });

  closeParagraph();
  closeList();
  return html;
}

function applyInlineFormatting(text) {
  return text
    .replace(/!\[(.+?)\]\((.+?)\)/g, '<img src="$2" alt="$1">')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function enhanceBlock(block) {
  const mode = block.dataset.enhance;
  if (!mode) return;
  if (mode === 'skills') {
    wrapSections(block, 'skills-group');
    block.classList.add('skills-grid');
  } else if (mode === 'impact') {
    wrapSections(block, 'project-card');
    block.classList.add('project-list');
    block.querySelectorAll('.project-card').forEach(card => {
      const meta = card.querySelector('p');
      if (meta) meta.classList.add('project-meta');
      const list = card.querySelector('ul');
      if (list) list.classList.add('project-focus');
    });
  }
  Array.from(block.childNodes).forEach(node => {
    if (node.nodeType === Node.TEXT_NODE && !node.textContent.trim()) {
      block.removeChild(node);
    }
  });
}

function wrapSections(container, className) {
  const nodes = Array.from(container.childNodes);
  let wrapper = null;
  nodes.forEach(node => {
    if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'H3') {
      wrapper = document.createElement('article');
      wrapper.className = className;
      container.insertBefore(wrapper, node);
      wrapper.appendChild(node);
      return;
    }

    if (!wrapper) return;

    if (node.nodeType === Node.TEXT_NODE && !node.textContent.trim()) {
      container.removeChild(node);
      return;
    }

    wrapper.appendChild(node);
  });
}
