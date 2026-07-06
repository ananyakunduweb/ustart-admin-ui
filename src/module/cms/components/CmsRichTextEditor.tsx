'use client';

import Link from '@tiptap/extension-link';
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
import Underline from '@tiptap/extension-underline';
import { Editor, EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface CmsRichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

type ToolbarState = {
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  isParagraph: boolean;
  isHeading1: boolean;
  isHeading2: boolean;
  isHeading3: boolean;
  isHeading4: boolean;
  isHeading5: boolean;
  isBulletList: boolean;
  isOrderedList: boolean;
  isLink: boolean;
  isTable: boolean;
  canAddTableRow: boolean;
  canAddTableColumn: boolean;
  canDeleteTableRow: boolean;
  canDeleteTableColumn: boolean;
  canDeleteTable: boolean;
  canUndo: boolean;
  canRedo: boolean;
};

const editorContentClassName =
  'min-h-[320px] w-full rounded-b-md px-4 py-3 outline-none prose prose-sm max-w-none [&_.tableWrapper]:my-4 [&_.tableWrapper]:overflow-x-auto [&_a]:text-green-600 [&_a]:underline [&_a]:underline-offset-4 [&_h1]:mb-4 [&_h1]:text-3xl [&_h1]:font-semibold [&_h2]:mb-4 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:mb-3 [&_h3]:text-xl [&_h3]:font-semibold [&_h4]:mb-3 [&_h4]:text-lg [&_h4]:font-semibold [&_h5]:mb-2 [&_h5]:text-base [&_h5]:font-semibold [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-4 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-border [&_td]:px-3 [&_td]:py-2 [&_th]:border [&_th]:border-border [&_th]:bg-muted/60 [&_th]:px-3 [&_th]:py-2 [&_ul]:list-disc [&_ul]:pl-6';

const clampTableSize = (value: string, fallback: number) => {
  const parsedValue = Number.parseInt(value, 10);

  if (Number.isNaN(parsedValue)) {
    return fallback;
  }

  return Math.min(Math.max(parsedValue, 1), 10);
};

const normalizeLinkUrl = (value: string) => {
  const trimmedValue = value.trim();

  if (!trimmedValue) {
    return '';
  }

  if (
    trimmedValue.startsWith('#')
    || trimmedValue.startsWith('/')
    || trimmedValue.startsWith('http://')
    || trimmedValue.startsWith('https://')
    || trimmedValue.startsWith('mailto:')
    || trimmedValue.startsWith('tel:')
  ) {
    return trimmedValue;
  }

  return `https://${trimmedValue}`;
};

const getLinkAttributes = (href: string) => {
  const opensInNewTab = href.startsWith('http://') || href.startsWith('https://');

  return {
    href,
    target: opensInNewTab ? '_blank' : null,
    rel: opensInNewTab ? 'noopener noreferrer' : null,
  };
};

const getToolbarState = (editor: Editor | null): ToolbarState => {
  if (!editor) {
    return {
      isBold: false,
      isItalic: false,
      isUnderline: false,
      isParagraph: false,
      isHeading1: false,
      isHeading2: false,
      isHeading3: false,
      isHeading4: false,
      isHeading5: false,
      isBulletList: false,
      isOrderedList: false,
      isLink: false,
      isTable: false,
      canAddTableRow: false,
      canAddTableColumn: false,
      canDeleteTableRow: false,
      canDeleteTableColumn: false,
      canDeleteTable: false,
      canUndo: false,
      canRedo: false,
    };
  }

  return {
    isBold: editor.isActive('bold'),
    isItalic: editor.isActive('italic'),
    isUnderline: editor.isActive('underline'),
    isParagraph: editor.isActive('paragraph'),
    isHeading1: editor.isActive('heading', { level: 1 }),
    isHeading2: editor.isActive('heading', { level: 2 }),
    isHeading3: editor.isActive('heading', { level: 3 }),
    isHeading4: editor.isActive('heading', { level: 4 }),
    isHeading5: editor.isActive('heading', { level: 5 }),
    isBulletList: editor.isActive('bulletList'),
    isOrderedList: editor.isActive('orderedList'),
    isLink: editor.isActive('link'),
    isTable: editor.isActive('table'),
    canAddTableRow: editor.can().chain().focus().addRowAfter().run(),
    canAddTableColumn: editor.can().chain().focus().addColumnAfter().run(),
    canDeleteTableRow: editor.can().chain().focus().deleteRow().run(),
    canDeleteTableColumn: editor.can().chain().focus().deleteColumn().run(),
    canDeleteTable: editor.can().chain().focus().deleteTable().run(),
    canUndo: editor.can().chain().focus().undo().run(),
    canRedo: editor.can().chain().focus().redo().run(),
  };
};

const MenuButton = ({
  label,
  isActive = false,
  onClick,
  disabled = false,
}: {
  label: string;
  isActive?: boolean;
  onClick: () => void;
  disabled?: boolean;
}) => (
  <Button
    type="button"
    variant="outline"
    size="sm"
    onMouseDown={(event) => event.preventDefault()}
    onClick={onClick}
    disabled={disabled}
    className={cn(
      'hover:border-green-600 hover:bg-green-600 hover:text-white active:border-green-600 active:bg-green-600 active:text-white',
      isActive && '!border-green-600 !bg-green-600 !text-white hover:!bg-green-700',
    )}
  >
    {label}
  </Button>
);

const EditorToolbar = ({
  editor,
  toolbarState,
  onFormatAction,
  onParagraphClick,
  onHeadingClick,
  onBulletListClick,
  onOrderedListClick,
  onOpenLinkDialog,
  onUnsetLink,
  onOpenTableDialog,
  disabled = false,
}: {
  editor: Editor | null;
  toolbarState: ToolbarState;
  onFormatAction: (action: () => void) => void;
  onParagraphClick: () => void;
  onHeadingClick: (level: 1 | 2 | 3 | 4 | 5) => void;
  onBulletListClick: () => void;
  onOrderedListClick: () => void;
  onOpenLinkDialog: () => void;
  onUnsetLink: () => void;
  onOpenTableDialog: () => void;
  disabled?: boolean;
}) => {
  if (!editor) return null;

  return (
    <div className="flex flex-wrap gap-2 border-b p-3">
      <MenuButton
        label="Bold"
        isActive={toolbarState.isBold}
        onClick={() => onFormatAction(() => editor.chain().focus().toggleBold().run())}
        disabled={disabled}
      />
      <MenuButton
        label="Italic"
        isActive={toolbarState.isItalic}
        onClick={() => onFormatAction(() => editor.chain().focus().toggleItalic().run())}
        disabled={disabled}
      />
      <MenuButton
        label="Underline"
        isActive={toolbarState.isUnderline}
        onClick={() => onFormatAction(() => editor.chain().focus().toggleUnderline().run())}
        disabled={disabled}
      />
      <MenuButton
        label="P"
        isActive={toolbarState.isParagraph}
        onClick={onParagraphClick}
        disabled={disabled}
      />
      <MenuButton
        label="H1"
        isActive={toolbarState.isHeading1}
        onClick={() => onHeadingClick(1)}
        disabled={disabled}
      />
      <MenuButton
        label="H2"
        isActive={toolbarState.isHeading2}
        onClick={() => onHeadingClick(2)}
        disabled={disabled}
      />
      <MenuButton
        label="H3"
        isActive={toolbarState.isHeading3}
        onClick={() => onHeadingClick(3)}
        disabled={disabled}
      />
      <MenuButton
        label="H4"
        isActive={toolbarState.isHeading4}
        onClick={() => onHeadingClick(4)}
        disabled={disabled}
      />
      <MenuButton
        label="H5"
        isActive={toolbarState.isHeading5}
        onClick={() => onHeadingClick(5)}
        disabled={disabled}
      />
      <MenuButton
        label="Bullet List"
        isActive={toolbarState.isBulletList}
        onClick={onBulletListClick}
        disabled={disabled}
      />
      <MenuButton
        label="Number List"
        isActive={toolbarState.isOrderedList}
        onClick={onOrderedListClick}
        disabled={disabled}
      />
      <MenuButton
        label="Link"
        isActive={toolbarState.isLink}
        onClick={onOpenLinkDialog}
        disabled={disabled}
      />
      <MenuButton
        label="Unlink"
        onClick={onUnsetLink}
        disabled={disabled || !toolbarState.isLink}
      />
      <MenuButton
        label="Table"
        isActive={toolbarState.isTable}
        onClick={onOpenTableDialog}
        disabled={disabled}
      />
      <MenuButton
        label="Row+"
        onClick={() => onFormatAction(() => editor.chain().focus().addRowAfter().run())}
        disabled={disabled || !toolbarState.canAddTableRow}
      />
      <MenuButton
        label="Col+"
        onClick={() => onFormatAction(() => editor.chain().focus().addColumnAfter().run())}
        disabled={disabled || !toolbarState.canAddTableColumn}
      />
      <MenuButton
        label="Del Row"
        onClick={() => onFormatAction(() => editor.chain().focus().deleteRow().run())}
        disabled={disabled || !toolbarState.canDeleteTableRow}
      />
      <MenuButton
        label="Del Col"
        onClick={() => onFormatAction(() => editor.chain().focus().deleteColumn().run())}
        disabled={disabled || !toolbarState.canDeleteTableColumn}
      />
      <MenuButton
        label="Delete Table"
        onClick={() => onFormatAction(() => editor.chain().focus().deleteTable().run())}
        disabled={disabled || !toolbarState.canDeleteTable}
      />
      <MenuButton
        label="Undo"
        onClick={() => onFormatAction(() => editor.chain().focus().undo().run())}
        disabled={disabled || !toolbarState.canUndo}
      />
      <MenuButton
        label="Redo"
        onClick={() => onFormatAction(() => editor.chain().focus().redo().run())}
        disabled={disabled || !toolbarState.canRedo}
      />
    </div>
  );
};

const CmsRichTextEditor = ({ value, onChange, disabled = false }: CmsRichTextEditorProps) => {
  const [toolbarState, setToolbarState] = useState<ToolbarState>(getToolbarState(null));
  const [isLinkDialogOpen, setIsLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [linkText, setLinkText] = useState('');
  const [isTableDialogOpen, setIsTableDialogOpen] = useState(false);
  const [tableRows, setTableRows] = useState('3');
  const [tableColumns, setTableColumns] = useState('3');
  const editor = useEditor({
    immediatelyRender: false,
    editable: !disabled,
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3, 4, 5],
        },
      }),
      Underline,
      Link.configure({
        autolink: true,
        openOnClick: false,
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: value,
    editorProps: {
      attributes: {
        class: editorContentClassName,
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      onChange(currentEditor.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;

    const currentValue = editor.getHTML();
    if (value !== currentValue) {
      editor.commands.setContent(value, { emitUpdate: false });
      setToolbarState(getToolbarState(editor));
    }
  }, [disabled, editor, value]);

  useEffect(() => {
    if (!editor) return;

    editor.setEditable(!disabled);
  }, [disabled, editor]);

  useEffect(() => {
    if (!editor) return;

    const syncToolbarState = () => {
      setToolbarState(getToolbarState(editor));
    };

    syncToolbarState();
    editor.on('selectionUpdate', syncToolbarState);
    editor.on('transaction', syncToolbarState);
    editor.on('focus', syncToolbarState);
    editor.on('blur', syncToolbarState);
    editor.on('update', syncToolbarState);

    return () => {
      editor.off('selectionUpdate', syncToolbarState);
      editor.off('transaction', syncToolbarState);
      editor.off('focus', syncToolbarState);
      editor.off('blur', syncToolbarState);
      editor.off('update', syncToolbarState);
    };
  }, [editor]);

  const handleFormatAction = (action: () => void) => {
    action();

    requestAnimationFrame(() => {
      setToolbarState(getToolbarState(editor));
    });
  };

  const handleHeadingClick = (level: 1 | 2 | 3 | 4 | 5) => {
    if (!editor) return;

    handleFormatAction(() => {
      const chain = editor.chain().focus();

      if (editor.isActive('bulletList') || editor.isActive('orderedList')) {
        chain.liftListItem('listItem');
      }

      chain.toggleHeading({ level }).run();
    });
  };

  const handleParagraphClick = () => {
    if (!editor) return;

    handleFormatAction(() => {
      const chain = editor.chain().focus();

      if (editor.isActive('bulletList') || editor.isActive('orderedList')) {
        chain.liftListItem('listItem');
      }

      chain.setParagraph().run();
    });
  };

  const handleBulletListClick = () => {
    if (!editor) return;

    handleFormatAction(() => {
      editor.chain().focus().toggleBulletList().run();
    });
  };

  const handleOrderedListClick = () => {
    if (!editor) return;

    handleFormatAction(() => {
      editor.chain().focus().toggleOrderedList().run();
    });
  };

  const handleOpenLinkDialog = () => {
    if (!editor) return;

    const { from, to, empty } = editor.state.selection;
    const selectedText = empty ? '' : editor.state.doc.textBetween(from, to, ' ');
    const currentHref = editor.getAttributes('link').href;

    setLinkUrl(typeof currentHref === 'string' ? currentHref : '');
    setLinkText(selectedText);
    setIsLinkDialogOpen(true);
  };

  const handleSetLink = () => {
    if (!editor) return;

    const normalizedHref = normalizeLinkUrl(linkUrl);

    handleFormatAction(() => {
      if (!normalizedHref) {
        editor.chain().focus().extendMarkRange('link').unsetLink().run();
        return;
      }

      const linkAttributes = getLinkAttributes(normalizedHref);
      const { empty } = editor.state.selection;

      if (!empty || editor.isActive('link')) {
        editor.chain().focus().extendMarkRange('link').setLink(linkAttributes).run();
        return;
      }

      editor
        .chain()
        .focus()
        .insertContent({
          type: 'text',
          text: linkText.trim() || normalizedHref,
          marks: [
            {
              type: 'link',
              attrs: linkAttributes,
            },
          ],
        })
        .run();
    });

    setIsLinkDialogOpen(false);
    setLinkUrl('');
    setLinkText('');
  };

  const handleUnsetLink = () => {
    if (!editor) return;

    handleFormatAction(() => {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
    });
  };

  const handleInsertTable = () => {
    if (!editor) return;

    handleFormatAction(() => {
      editor.chain().focus().insertTable({
        rows: clampTableSize(tableRows, 3),
        cols: clampTableSize(tableColumns, 3),
        withHeaderRow: true,
      }).run();
    });

    setIsTableDialogOpen(false);
    setTableRows('3');
    setTableColumns('3');
  };

  return (
    <>
      <div className="overflow-hidden rounded-md border bg-background">
        <EditorToolbar
          editor={editor}
          toolbarState={toolbarState}
          onFormatAction={handleFormatAction}
          onParagraphClick={handleParagraphClick}
          onHeadingClick={handleHeadingClick}
          onBulletListClick={handleBulletListClick}
          onOrderedListClick={handleOrderedListClick}
          onOpenLinkDialog={handleOpenLinkDialog}
          onUnsetLink={handleUnsetLink}
          onOpenTableDialog={() => setIsTableDialogOpen(true)}
          disabled={disabled}
        />
        <EditorContent
          editor={editor}
          className={cn('overflow-x-auto', disabled && 'pointer-events-none opacity-80')}
        />
      </div>

      <Dialog open={isLinkDialogOpen} onOpenChange={setIsLinkDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Insert Link</DialogTitle>
            <DialogDescription>
              Add an external URL, internal path like <code>/about</code>, or section anchor like{' '}
              <code>#privacy-policy</code>.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cms-link-url">URL</Label>
              <Input
                id="cms-link-url"
                placeholder="https://example.com"
                value={linkUrl}
                onChange={(event) => setLinkUrl(event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cms-link-text">Link text</Label>
              <Input
                id="cms-link-text"
                placeholder="Used when no text is selected"
                value={linkText}
                onChange={(event) => setLinkText(event.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsLinkDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSetLink}>
              Apply Link
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isTableDialogOpen} onOpenChange={setIsTableDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Insert Table</DialogTitle>
            <DialogDescription>
              Create a table with a header row. You can add or remove rows and columns from the
              toolbar afterward.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="cms-table-rows">Rows</Label>
              <Input
                id="cms-table-rows"
                type="number"
                min="1"
                max="10"
                value={tableRows}
                onChange={(event) => setTableRows(event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cms-table-columns">Columns</Label>
              <Input
                id="cms-table-columns"
                type="number"
                min="1"
                max="10"
                value={tableColumns}
                onChange={(event) => setTableColumns(event.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsTableDialogOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleInsertTable}>
              Insert Table
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CmsRichTextEditor;


