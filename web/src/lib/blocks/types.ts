export interface BlockInlineStyles {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  code?: boolean;
}

export interface BlockTextNode {
  type: 'text';
  text: string;
  styles?: BlockInlineStyles;
}

export interface BlockLinkNode {
  type: 'link';
  href: string;
  content: BlockTextNode[];
}

export type BlockInlineContent = BlockTextNode | BlockLinkNode;

export interface BlockNoteBlock {
  id?: string;
  type: string;
  props?: Record<string, unknown>;
  content?: BlockInlineContent[] | string;
  children?: BlockNoteBlock[];
}
