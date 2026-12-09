import React from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Italic, List } from 'lucide-react';

export default function NoteEditor({ value, onChange }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value || '<p>Write session reflections, somatic observations, or shared takeaways…</p>',
    onUpdate: ({ editor: ed }) => {
      onChange?.(ed.getText());
    },
  });

  if (!editor) return null;

  return (
    <div className="editor-shell">
      <div className="editor-toolbar">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`editor-tool-btn ${editor.isActive('bold') ? 'is-active' : ''}`}
          title="Bold"
        >
          <Bold className="icon-xs" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`editor-tool-btn ${editor.isActive('italic') ? 'is-active' : ''}`}
          title="Italic"
        >
          <Italic className="icon-xs" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`editor-tool-btn ${editor.isActive('bulletList') ? 'is-active' : ''}`}
          title="Bullet list"
        >
          <List className="icon-xs" />
        </button>
        <span className="text-xs muted-text" style={{ marginLeft: 'auto' }}>
          Rich Text Editor
        </span>
      </div>

      <div className="p-4">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
