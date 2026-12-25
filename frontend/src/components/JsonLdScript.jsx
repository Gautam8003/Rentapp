import React from "react";

/**
 * Safely serializes structured JSON-LD data by escaping `<` to `\u003c`.
 */
export default function JsonLdScript({ data, id }) {
  if (!data) return null;
  const safeJson = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}
