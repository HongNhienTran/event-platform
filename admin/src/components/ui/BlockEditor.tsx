import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';

export interface SimpleBlock {
  id: string;
  type: 'heading' | 'paragraph' | 'bulletListItem' | 'quote' | 'image' | 'video';
  props?: Record<string, unknown>;
  content?: string;
}

interface BlockEditorProps {
  blocks: SimpleBlock[];
  onChange: (next: SimpleBlock[]) => void;
}

const BLOCK_TYPE_LABELS: Record<SimpleBlock['type'], string> = {
  heading: 'Tiêu đề H2',
  paragraph: 'Đoạn văn',
  bulletListItem: 'Mục danh sách',
  quote: 'Trích dẫn',
  image: 'Hình ảnh (URL)',
  video: 'Video (YouTube / Vimeo)',
};

export function BlockEditor({ blocks, onChange }: BlockEditorProps) {
  function addBlock(type: SimpleBlock['type']) {
    const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const next: SimpleBlock =
      type === 'heading'
        ? { id, type, props: { level: 2 }, content: '' }
        : type === 'image' || type === 'video'
          ? { id, type, props: { url: '', caption: '' } }
          : { id, type, content: '' };
    onChange([...blocks, next]);
  }

  function updateBlock(index: number, patch: Partial<SimpleBlock>) {
    onChange(blocks.map((b, i) => (i === index ? { ...b, ...patch } : b)));
  }

  function moveBlock(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= blocks.length) return;
    const copy = [...blocks];
    const [item] = copy.splice(index, 1);
    if (!item) return;
    copy.splice(target, 0, item);
    onChange(copy);
  }

  function removeBlock(index: number) {
    onChange(blocks.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(BLOCK_TYPE_LABELS) as SimpleBlock['type'][]).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => addBlock(type)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-border-gray bg-cloud-white hover:border-electric-blue font-label text-label-sm text-ink-black transition-colors duration-state-change"
          >
            <Plus className="w-3.5 h-3.5 text-light-secondary" aria-hidden="true" />
            <span>{BLOCK_TYPE_LABELS[type]}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3 border border-border-gray rounded-md p-4 bg-cloud-white min-h-36">
        {blocks.length === 0 ? (
          <p className="font-body text-body-sm text-muted-gray text-center py-6">
            Chưa có khối nội dung nào. Nhấn các nút phía trên để thêm khối.
          </p>
        ) : (
          blocks.map((block, index) => (
            <div
              key={block.id}
              className="p-4 bg-pure-white border border-border-gray rounded flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm uppercase text-light-secondary">
                  {BLOCK_TYPE_LABELS[block.type]}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Lên"
                    onClick={() => moveBlock(index, -1)}
                    disabled={index === 0}
                    className="p-1 rounded hover:bg-cloud-white disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Xuống"
                    onClick={() => moveBlock(index, 1)}
                    disabled={index === blocks.length - 1}
                    className="p-1 rounded hover:bg-cloud-white disabled:opacity-30"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Xóa khối"
                    onClick={() => removeBlock(index)}
                    className="p-1 rounded text-flame-red hover:bg-red-tint"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {block.type === 'image' || block.type === 'video' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="url"
                    value={String(block.props?.url ?? '')}
                    onChange={(e) =>
                      updateBlock(index, {
                        props: { ...block.props, url: e.target.value },
                      })
                    }
                    placeholder={
                      block.type === 'video'
                        ? 'https://youtube.com/watch?v=...'
                        : 'URL hình ảnh từ Media'
                    }
                    className="w-full px-3 py-1.5 rounded border border-border-gray text-body-sm"
                  />
                  <input
                    type="text"
                    value={String(block.props?.caption ?? '')}
                    onChange={(e) =>
                      updateBlock(index, {
                        props: { ...block.props, caption: e.target.value },
                      })
                    }
                    placeholder="Chú thích / Alt ảnh"
                    className="w-full px-3 py-1.5 rounded border border-border-gray text-body-sm"
                  />
                </div>
              ) : (
                <textarea
                  rows={block.type === 'paragraph' ? 3 : 2}
                  value={block.content ?? ''}
                  onChange={(e) => updateBlock(index, { content: e.target.value })}
                  placeholder={`Nhập nội dung ${BLOCK_TYPE_LABELS[block.type].toLowerCase()}...`}
                  className="w-full px-3 py-1.5 rounded border border-border-gray text-body-sm"
                />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
