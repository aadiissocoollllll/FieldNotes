import { OfficeParser, type SupportedFileType } from "officeparser";

const extractionFileTypes: Record<string, SupportedFileType> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "application/vnd.oasis.opendocument.text": "odt",
  "application/vnd.oasis.opendocument.presentation": "odp",
  "application/vnd.oasis.opendocument.spreadsheet": "ods",
  "application/rtf": "rtf",
  "text/rtf": "rtf",
  "text/csv": "csv",
  "text/markdown": "md",
  "text/html": "html",
  "application/epub+zip": "epub"
};

export const MAX_EXTRACTED_TEXT_CHARACTERS = 100_000;

export async function extractDocumentText(buffer: Buffer, mimeType: string): Promise<{ text: string; partial: boolean }> {
  if (mimeType === "text/plain") {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(buffer).trim();
    return {
      text: text.slice(0, MAX_EXTRACTED_TEXT_CHARACTERS),
      partial: text.length > MAX_EXTRACTED_TEXT_CHARACTERS
    };
  }
  const fileType = extractionFileTypes[mimeType];
  if (!fileType) throw new Error(`Unsupported document MIME type: ${mimeType}`);

  const ast = await OfficeParser.parseOffice(buffer, {
    fileType,
    extractAttachments: false,
    includeRawContent: false,
    ocr: false,
    ignoreComments: true,
    ignoreNotes: true,
    abortSignal: AbortSignal.timeout(60_000)
  });
  const text = (await ast.to("text")).value.replace(/\u0000/g, "").trim();
  return {
    text: text.slice(0, MAX_EXTRACTED_TEXT_CHARACTERS),
    partial: text.length > MAX_EXTRACTED_TEXT_CHARACTERS
  };
}
