import React from 'react';
import Image from 'next/image';
import type { Json } from '@/types/database';
import type { BlockInlineContent, BlockNoteBlock } from '@/lib/blocks/types';
import { getSafeVideoEmbedUrl, sanitizeHref } from '@/lib/blocks/sanitize';

function isBlockArray(content: Json | unknown): content is BlockNoteBlock[] {
  return Array.isArray(content) && content.length > 0;
}

function renderInlineContent(content: BlockInlineContent[] | string | undefined): React.ReactNode {
  if (!content) return null;
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return null;

  return content.map((node, index) => {
    if (node.type === 'link') {
      const safeUrl = sanitizeHref(node.href);
      const children = Array.isArray(node.content)
        ? renderInlineContent(node.content)
        : null;
      if (!safeUrl) {
        return <span key={index}>{children}</span>;
      }
      const isExternal = safeUrl.startsWith('http://') || safeUrl.startsWith('https://');
      return (
        <a
          key={index}
          href={safeUrl}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="text-light-secondary underline decoration-electric-blue/40 underline-offset-2 hover:text-deep-ocean-blue transition-colors duration-state-change"
        >
          {children}
        </a>
      );
    }

    if (node.type === 'text') {
      let el: React.ReactNode = node.text;
      const styles = node.styles;
      if (styles?.code) {
        el = (
          <code className="px-1.5 py-0.5 rounded-sm bg-cloud-white border border-border-gray text-body-sm font-mono">
            {el}
          </code>
        );
      }
      if (styles?.bold) el = <strong className="font-semibold text-ink-black">{el}</strong>;
      if (styles?.italic) el = <em>{el}</em>;
      if (styles?.underline) el = <u>{el}</u>;
      if (styles?.strike) el = <s>{el}</s>;
      return <React.Fragment key={index}>{el}</React.Fragment>;
    }

    return null;
  });
}

function renderSingleBlock(block: BlockNoteBlock, key: string): React.ReactNode {
  const props = block.props ?? {};

  switch (block.type) {
    case 'heading': {
      const level = Number(props.level);
      if (level === 3) {
        return (
          <h3 key={key} className="font-headline text-headline-sm text-ink-black mt-6 mb-1">
            {renderInlineContent(block.content)}
          </h3>
        );
      }
      return (
        <h2 key={key} className="font-headline text-headline-md text-ink-black mt-8 mb-2">
          {renderInlineContent(block.content)}
        </h2>
      );
    }

    case 'paragraph': {
      const inner = renderInlineContent(block.content);
      if (!inner || (Array.isArray(inner) && inner.length === 0)) {
        return <div key={key} className="h-2" aria-hidden="true" />;
      }
      return (
        <p key={key} className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
          {inner}
        </p>
      );
    }

    case 'quote':
    case 'blockquote': {
      return (
        <blockquote
          key={key}
          className="border-l-4 border-electric-blue bg-cloud-white px-6 py-4 rounded-r text-body-lg text-ink-black italic my-4"
        >
          {renderInlineContent(block.content)}
        </blockquote>
      );
    }

    case 'image': {
      const safeSrc = sanitizeHref(props.url);
      if (!safeSrc) return null;
      const alt =
        typeof props.caption === 'string' && props.caption.trim()
          ? props.caption.trim()
          : typeof props.name === 'string' && props.name.trim()
            ? props.name.trim()
            : 'Hình ảnh nội dung';
      const caption = typeof props.caption === 'string' ? props.caption.trim() : '';

      return (
        <figure key={key} className="my-6 flex flex-col gap-1">
          <div className="relative w-full aspect-[16/9] rounded-md overflow-hidden border border-border-gray bg-cloud-white">
            <Image
              src={safeSrc}
              alt={alt}
              fill
              sizes="(max-width: 768px) 100vw, 800px"
              className="object-cover"
            />
          </div>
          {caption ? (
            <figcaption className="font-body text-body-sm text-muted-gray text-center">
              {caption}
            </figcaption>
          ) : null}
        </figure>
      );
    }

    case 'video': {
      const embedUrl = getSafeVideoEmbedUrl(props.url);
      if (!embedUrl) return null;
      const title =
        typeof props.caption === 'string' && props.caption.trim()
          ? props.caption.trim()
          : 'Video nhúng';

      return (
        <figure key={key} className="my-6 flex flex-col gap-1">
          <div className="relative w-full aspect-video rounded-md overflow-hidden border border-border-gray bg-deep-ocean-blue">
            <iframe
              src={embedUrl}
              title={title}
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              loading="lazy"
            />
          </div>
          {typeof props.caption === 'string' && props.caption.trim() ? (
            <figcaption className="font-body text-body-sm text-muted-gray text-center">
              {props.caption.trim()}
            </figcaption>
          ) : null}
        </figure>
      );
    }

    case 'button':
    case 'linkButton': {
      const safeUrl = sanitizeHref(props.url ?? props.href);
      if (!safeUrl) return null;
      const label =
        typeof props.label === 'string' && props.label.trim()
          ? props.label.trim()
          : typeof block.content === 'string' && block.content.trim()
            ? block.content.trim()
            : 'Tìm hiểu thêm';
      const isExternal = safeUrl.startsWith('http://') || safeUrl.startsWith('https://');
      return (
        <div key={key} className="my-2">
          <a
            href={safeUrl}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="inline-flex items-center gap-2 px-6 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-electric-blue font-label text-label-lg transition-colors duration-state-change"
          >
            {label}
          </a>
        </div>
      );
    }

    default:
      return null;
  }
}

function renderBlockList(blocks: BlockNoteBlock[], prefix = 'b'): React.ReactNode[] {
  const output: React.ReactNode[] = [];
  let i = 0;

  while (i < blocks.length) {
    const block = blocks[i];
    if (!block) {
      i += 1;
      continue;
    }

    if (block.type === 'bulletListItem' || block.type === 'numberedListItem') {
      const listType = block.type;
      const items: BlockNoteBlock[] = [];
      while (i < blocks.length && blocks[i]?.type === listType) {
        const item = blocks[i];
        if (item) items.push(item);
        i += 1;
      }

      const ListTag = listType === 'numberedListItem' ? 'ol' : 'ul';
      const listClass =
        listType === 'numberedListItem'
          ? 'list-decimal pl-6 flex flex-col gap-1 font-body text-body-md text-light-on-surface-variant my-2'
          : 'list-disc pl-6 flex flex-col gap-1 font-body text-body-md text-light-on-surface-variant my-2';

      output.push(
        <ListTag key={`${prefix}-list-${i}`} className={listClass}>
          {items.map((item, idx) => (
            <li key={`${prefix}-li-${i}-${idx}`}>
              {renderInlineContent(item.content)}
              {item.children && item.children.length > 0
                ? renderBlockList(item.children, `${prefix}-sub-${idx}`)
                : null}
            </li>
          ))}
        </ListTag>,
      );
      continue;
    }

    const rendered = renderSingleBlock(block, `${prefix}-${block.id ?? i}`);
    if (rendered) {
      output.push(rendered);
    }
    if (block.children && block.children.length > 0) {
      output.push(...renderBlockList(block.children, `${prefix}-c-${i}`));
    }
    i += 1;
  }

  return output;
}

export function BlockRenderer({ content }: { content: Json | unknown }) {
  if (!isBlockArray(content)) {
    return null;
  }

  const nodes = renderBlockList(content);
  if (nodes.length === 0) return null;

  return <div className="flex flex-col gap-4">{nodes}</div>;
}
