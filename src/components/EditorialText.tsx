import React from "react";

interface EditorialTextProps {
  text: string;
  className?: string;
  as?: "span" | "div" | "h1" | "h2" | "h3" | "h6" | "p";
  motifLetter?: string;
  motifLetters?: string[];
  normalLetters?: string[];
}

/**
 * Renders text with every occurrence of the motif letter(s) (`O`/`o` by default)
 * swapped to italic Playfair Display (`.playfair-o`) while keeping each word
 * grouped in `whitespace-nowrap` so inline-block spans never break mid-word.
 */
export function EditorialText({
  text,
  className = "",
  as: Tag = "span",
  motifLetter = "o",
  motifLetters,
  normalLetters,
}: EditorialTextProps) {
  const activeMotifs = new Set(
    (motifLetters ?? [motifLetter]).map((ch) => ch.toLowerCase())
  );
  const activeNormals = new Set(
    (normalLetters ?? []).map((ch) => ch.toLowerCase())
  );
  const tokens = text.split(/(\s+)/);

  return (
    <Tag className={className} aria-label={text}>
      <span aria-hidden="true">
        {tokens.map((token, tokenIdx) => {
          if (/^\s+$/.test(token)) {
            return <React.Fragment key={tokenIdx}>{token}</React.Fragment>;
          }

          return (
            <span key={tokenIdx} className="whitespace-nowrap">
              {Array.from(token).map((char, charIdx) => {
                const lower = char.toLowerCase();
                if (activeMotifs.has(lower)) {
                  const customKern: React.CSSProperties | undefined =
                    lower === "a"
                      ? { left: "0em", marginLeft: "-0.065em", marginRight: "-0.08em" }
                      : lower === "u"
                        ? { left: "-0.025em", marginRight: "-0.03em" }
                        : undefined;

                  return (
                    <span
                      key={charIdx}
                      className="playfair-o"
                      style={customKern}
                    >
                      {char}
                    </span>
                  );
                }
                if (activeNormals.has(lower)) {
                  return (
                    <span
                      key={charIdx}
                      style={{
                        fontFamily: "var(--font-body), Arial, sans-serif",
                        fontSize: "0.96em",
                        marginLeft: lower === "d" && charIdx > 0 ? "0.16em" : undefined,
                      }}
                    >
                      {char}
                    </span>
                  );
                }
                return <React.Fragment key={charIdx}>{char}</React.Fragment>;
              })}
            </span>
          );
        })}
      </span>
    </Tag>
  );
}
