import { Plus } from "lucide-react";

export interface FaqEntry {
  question: string;
  answer: string;
}

export function FaqList({
  items,
  groupName,
  startIndex = 0,
  openFirst = true,
}: {
  items: FaqEntry[];
  groupName: string;
  startIndex?: number;
  openFirst?: boolean;
}) {
  return (
    <div className="faq-list">
      {items.map((item, index) => (
        <details
          key={item.question}
          className="faq-item"
          name={groupName}
          open={openFirst && index === 0 ? true : undefined}
        >
          <summary className="faq-summary">
            <span className="faq-number">{String(startIndex + index + 1).padStart(2, "0")}</span>
            <span className="faq-question">{item.question}</span>
            <span className="faq-toggle" aria-hidden="true">
              <Plus size={17} strokeWidth={2.2} />
            </span>
          </summary>
          <div className="faq-answer">
            <p>{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
