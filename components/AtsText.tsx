import { segmentAtsText } from "@/lib/ats";

export default function AtsText({ text }: { text: string }) {
  return (
    <>
      {segmentAtsText(text).map((part, i) =>
        part.highlight ? (
          <span key={`${part.text}-${i}`} className="ats-term">
            {part.text}
          </span>
        ) : (
          <span key={`${part.text}-${i}`}>{part.text}</span>
        )
      )}
    </>
  );
}