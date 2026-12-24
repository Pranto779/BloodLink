"use client";

import { Fragment, type ReactNode } from "react";
import { BloodLinkAIIcon } from "@/components/ai/BloodLinkAIIcon";
import type { AIMessage } from "@/types/ai";

interface ChatMessageProps {
  message: AIMessage;
}

function formatTime(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-zinc-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={index}
          className="rounded bg-red-100/70 px-1 py-0.5 font-mono text-[12px] text-[#B91C1C] dark:bg-red-950/50 dark:text-red-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={index} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

function MarkdownContent({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    const trimmed = line.trim();

    if (!trimmed) {
      index += 1;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      index += 1;
      while (index < lines.length && !lines[index].trim().startsWith("```")) {
        codeLines.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) index += 1;

      blocks.push(
        <pre
          key={`code-${index}`}
          className="my-2 overflow-x-auto rounded-xl border border-zinc-800 bg-[#18181B] p-3 text-[12px] leading-5 text-zinc-100"
        >
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = renderInline(headingMatch[2].replace(/\*\*/g, "").trim());

      if (level <= 1) {
        blocks.push(
          <h3 key={`h-${index}`} className="mt-3 mb-1 text-base font-bold text-zinc-900 first:mt-0 dark:text-white">
            {headingText}
          </h3>,
        );
      } else if (level === 2) {
        blocks.push(
          <h4 key={`h-${index}`} className="mt-3 mb-1 text-sm font-bold text-zinc-900 first:mt-0 dark:text-white">
            {headingText}
          </h4>,
        );
      } else {
        blocks.push(
          <h5 key={`h-${index}`} className="mt-2 mb-1 text-[13px] font-semibold text-zinc-900 first:mt-0 dark:text-white">
            {headingText}
          </h5>,
        );
      }
      index += 1;
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (index < lines.length && /^[-*]\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^[-*]\s+/, ""));
        index += 1;
      }
      blocks.push(
        <ul key={`ul-${index}`} className="my-1.5 list-disc space-y-1 pl-4 marker:text-[#DC2626]">
          {items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (index < lines.length && /^\d+\.\s+/.test(lines[index].trim())) {
        items.push(lines[index].trim().replace(/^\d+\.\s+/, ""));
        index += 1;
      }
      blocks.push(
        <ol key={`ol-${index}`} className="my-1.5 list-decimal space-y-1 pl-4 marker:font-semibold marker:text-[#B91C1C] dark:marker:text-red-300">
          {items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ol>,
      );
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      index < lines.length &&
      lines[index].trim() &&
      !/^#{1,4}\s+/.test(lines[index].trim()) &&
      !/^[-*]\s+/.test(lines[index].trim()) &&
      !/^\d+\.\s+/.test(lines[index].trim()) &&
      !lines[index].trim().startsWith("```")
    ) {
      paragraphLines.push(lines[index].trim());
      index += 1;
    }

    blocks.push(
      <p key={`p-${index}`} className="my-1.5 first:mt-0 last:mb-0">
        {paragraphLines.map((paragraphLine, i) => (
          <Fragment key={i}>
            {i > 0 && <br />}
            {renderInline(paragraphLine)}
          </Fragment>
        ))}
      </p>,
    );
  }

  return <div>{blocks}</div>;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === "user";
  const time = formatTime(message.createdAt);

  if (isUser) {
    return (
      <div className="flex w-full min-w-0 flex-col items-end">
        <div className="max-w-[88%] rounded-2xl rounded-tr-sm bg-gradient-to-br from-[#DC2626] to-[#B91C1C] px-3 py-2 text-xs leading-5 text-white shadow-md shadow-red-600/20 ring-1 ring-white/10">
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
        {time && (
          <span className="mt-1 mr-1 text-[9px] font-medium text-muted-foreground">
            {time}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="flex w-full min-w-0 items-start gap-2">
      <div className="mt-3.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#DC2626] to-[#B91C1C] text-white shadow-sm shadow-red-600/25 ring-2 ring-[#FEE2E2] dark:ring-red-950/60">
        <BloodLinkAIIcon className="h-[19px] w-[19px] drop-shadow-[0_1px_2px_rgba(127,29,29,0.3)]" />
      </div>

      <div className="min-w-0 max-w-[88%]">
        <div className="mb-0.5 flex items-center gap-1.5 px-1">
          <span className="text-[10px] font-extrabold tracking-tight text-[#B91C1C] dark:text-red-300">
            BloodLink AI
          </span>
          {time && (
            <span className="text-[9px] text-muted-foreground">{time}</span>
          )}
        </div>

        <div className="rounded-2xl rounded-tl-sm border border-red-100/80 bg-white px-3 py-2 text-xs leading-5 text-zinc-700 shadow-[0_1px_2px_rgba(24,24,27,0.03),0_10px_26px_-22px_rgba(127,29,29,0.35)] dark:border-border dark:bg-muted/50 dark:text-zinc-100">
          <MarkdownContent content={message.content} />
        </div>
      </div>
    </div>
  );
}
