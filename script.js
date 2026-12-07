// Клас редактора: стан, події та операції форматування.
class TextEditor {
  constructor(root) {
    this.root = root;
    this.editor = root.querySelector('#editor');
    this.toolbar = root.querySelector('.toolbar');
    this.counter = root.querySelector('#count');
    this.savedRange = null;
    this.bindEvents();
    this.update();
  }
  saveSelection() {
    const s = window.getSelection();
    if (s.rangeCount && this.editor.contains(s.getRangeAt(0).commonAncestorContainer)) {
      this.savedRange = s.getRangeAt(0).cloneRange();
    }
  }
  restoreSelection() {
    const range = this.savedRange;
    this.editor.focus();
    const s = window.getSelection();
    if (range && this.editor.contains(range.commonAncestorContainer)) {
      s.removeAllRanges();
      s.addRange(range);
    }
    return s;
  }
  format(command, value = null) {
    this.restoreSelection();
    document.execCommand(command, false, value);
    this.saveSelection();
    this.update();
  }
  changeCase(mode) {
    const s = this.restoreSelection();
    if (!s.rangeCount || s.isCollapsed) return;
    const range = s.getRangeAt(0);
    const walker = document.createTreeWalker(this.editor, NodeFilter.SHOW_TEXT);
    const parts = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!range.intersectsNode(node)) continue;
      const start = node === range.startContainer ? range.startOffset : 0;
      const end = node === range.endContainer ? range.endOffset : node.length;
      const text = node.data.slice(start, end);
      if (text) parts.push({node,start,end,text:mode === 'upper' ? text.toLocaleUpperCase('uk') : text.toLocaleLowerCase('uk')});
    }
    for (const part of parts) part.node.replaceData(part.start, part.end-part.start, part.text);
    if (parts.length) {
      const first = parts[0], last = parts[parts.length-1];
      const next = document.createRange();
      next.setStart(first.node, first.start);
      next.setEnd(last.node, last.start+last.text.length);
      s.removeAllRanges(); s.addRange(next);
    }
    this.saveSelection(); this.update();
  }
  bindEvents() {
    document.addEventListener('selectionchange', () => this.saveSelection());
    this.toolbar.addEventListener('mousedown', e => {
      this.saveSelection();
      if (e.target.closest('button')) e.preventDefault();
    });
    this.toolbar.addEventListener('click', e => {
      const button = e.target.closest('button');
      if (!button) return;
      if (button.dataset.cmd) this.format(button.dataset.cmd);
      else if (button.dataset.case) this.changeCase(button.dataset.case);
    });
    const commands = {font:'fontName',size:'fontSize',color:'foreColor',highlight:'hiliteColor'};
    this.toolbar.addEventListener('change', e => {
      const command = commands[e.target.id];
      if (command) this.format(command,e.target.value);
    });
    this.editor.addEventListener('input', () => {this.saveSelection(); this.update();});
  }
  update() {
    const text = this.editor.innerText.trim();
    this.counter.textContent = `Слів: ${text ? text.split(/\s+/).length : 0} · Символів: ${text.length}`;
  }
}
// Створюємо екземпляр класу після завантаження HTML.
const textEditor = new TextEditor(document.querySelector('main'));
