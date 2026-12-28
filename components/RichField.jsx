import { useEffect, useRef } from 'react'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { ListItem } from '@tiptap/extension-list'
import { Bold, Italic, Underline, List, ListOrdered, Undo2, Redo2, RemoveFormatting } from 'lucide-react'
import styles from '../styles/admin.module.css'

const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    link: false,
    code: false,
    codeBlock: false,
    blockquote: false,
    horizontalRule: false,
    strike: false,
    listItem: false,
    trailingNode: false,
  }),
  ListItem.extend({ content: 'paragraph' }),
]
const tools = [
  ['Gras', Bold, 'bold', 'toggleBold'],
  ['Italique', Italic, 'italic', 'toggleItalic'],
  ['Souligner', Underline, 'underline', 'toggleUnderline'],
  ['Liste à puces', List, 'bulletList', 'toggleBulletList'],
  ['Liste numérotée', ListOrdered, 'orderedList', 'toggleOrderedList'],
  ['Effacer la mise en forme', RemoveFormatting, null, 'unsetAllMarks'],
  ['Annuler', Undo2, null, 'undo'],
  ['Rétablir', Redo2, null, 'redo'],
]

function Toolbar({ editor, name }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      style: e.isActive('heading', { level: 2 }) ? '2' : e.isActive('heading', { level: 3 }) ? '3' : 'p',
      ...Object.fromEntries(tools.filter((t) => t[2]).map(([, , key]) => [key, e.isActive(key)])),
      undo: e.can().undo(),
      redo: e.can().redo(),
    }),
  })
  function format(style) {
    const chain = editor.chain().focus()
    if (editor.isActive('listItem')) chain.liftListItem('listItem')
    if (style === 'p') chain.setParagraph()
    else chain.setHeading({ level: Number(style) })
    chain.run()
  }
  return (
    <div role="group" aria-label={'Mise en forme de ' + name} className={styles.tools}>
      <select
        value={state.style}
        aria-label="Style du paragraphe"
        onChange={(event) => format(event.target.value)}
      >
        <option value="p">Paragraphe</option>
        <option value="2">Titre</option>
        <option value="3">Sous-titre</option>
      </select>
      {tools.map(([title, Icon, key, command]) => (
        <button
          type="button"
          key={title}
          aria-label={title}
          title={title}
          aria-pressed={key ? state[key] : undefined}
          disabled={!key && state[command] === false}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => editor.chain().focus()[command]().run()}
        >
          <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
        </button>
      ))}
    </div>
  )
}
export default function RichField({ value, name, change, busy }) {
  const latest = useRef(value)
  const editor = useEditor({
    immediatelyRender: false,
    extensions,
    content: value,
    editable: !busy,
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': name,
        lang: 'fr',
        class: styles.writing,
      },
    },
    onUpdate: ({ editor }) => {
      latest.current = editor.getJSON()
      change(latest.current)
    },
  })
  useEffect(() => {
    if (!editor || latest.current === value) return
    latest.current = value
    if (JSON.stringify(editor.getJSON()) !== JSON.stringify(value))
      editor.commands.setContent(value, { emitUpdate: false })
  }, [editor, value])
  useEffect(() => {
    editor?.setEditable(!busy, false)
  }, [editor, busy])
  return (
    <div className={styles.rich}>
      <b>{name}</b>
      <div className={styles.paper}>
        {editor && <Toolbar editor={editor} name={name} />}
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
