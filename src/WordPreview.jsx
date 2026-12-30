import { useEffect, useRef, useState } from "react";

export const DOCX_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export default function WordPreview({ resource, url, onClose }) {
  const dialog = useRef(null);
  const [html, setHtml] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    setHtml("");
    setError("");
    (async () => {
      try {
        const response = await fetch(url, { credentials: "include", signal: controller.signal });
        if (!response.ok) throw new Error("Could not retrieve this document.");
        const buffer = await response.arrayBuffer();
        const [{ default: mammoth }, { default: DOMPurify }] = await Promise.all([
          import("mammoth/mammoth.browser.js"), import("dompurify")
        ]);
        const result = await mammoth.convertToHtml({ arrayBuffer: buffer });
        if (!controller.signal.aborted) setHtml(DOMPurify.sanitize(result.value, { FORBID_TAGS: ["style", "iframe", "form"] }) || "<p>This document has no previewable text.</p>");
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure.message || "Could not preview this document.");
      }
    })();
    return () => controller.abort();
  }, [url]);
  return <dialog ref={dialog} className="word-dialog" onCancel={event => { event.preventDefault(); onClose(); }}>
    <header><div><p className="eyebrow">WORD DOCUMENT</p><h2>{resource.name}</h2></div>
      <button className="button button-outline" onClick={onClose}>Close</button></header>
    {error ? <p role="alert">{error} <a href={url} download={resource.name}>Download document</a></p> :
      html ? <article className="word-content" dangerouslySetInnerHTML={{ __html: html }} /> : <p role="status">Preparing document preview…</p>}
    <footer><a href={url} download={resource.name}>Download original</a></footer>
  </dialog>;
}
