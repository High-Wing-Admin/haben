import { eRechnungDarstellung } from "@haben/dokumente";
import { sniff } from "../../storage.ts";
import { InvoiceError } from "./invoice-error.ts";
import { looksLikePdf } from "./fremdsystem.ts";

/*
 * Das Original einer übernommenen Rechnung ist ihr PDF oder, bei einer reinen E-Rechnung, die XML-Datei selbst (#4203):
 * Aufbewahrt wird die Rechnung in der Form, in der sie ausgestellt wurde (§ 14b UStG, GoBD Rn. 130 ff.).
 */

export function assertOriginal(bytes: Uint8Array): void {
  if (!looksLikePdf(bytes) && sniff(bytes)?.kind !== "xml") throw new InvoiceError("Das Original muss ein PDF oder eine E-Rechnung als XML sein.");
}

/** Der Satz für die Notiz an der Rechnung */
export const originalSatz = (bytes: Uint8Array) => `${looksLikePdf(bytes) ? "das PDF" : "die XML-Datei"} ist das Original.`;

/**
 * Format der XML-Datei, die das Original ist. MINIMUM und BASIC-WL sind keine E-Rechnung (BMF 15.10.2024, Rn. 30) und
 * ohne PDF keine Rechnung, die man aufbewahren könnte.
 */
export async function xmlOriginalFormat(bytes: Uint8Array, xml: string | null): Promise<"xrechnung-cii" | "xrechnung-ubl"> {
  const darstellung = xml ? await eRechnungDarstellung({ bytes, mimeType: "application/xml", filename: "rechnung.xml" }).catch(() => null) : null;
  if (darstellung?.art !== "ansicht" || darstellung.ansicht.keineERechnung) throw new InvoiceError("Die XML-Datei ist keine E-Rechnung, die Haben übernehmen kann.");
  return /<([\w.-]+:)?CrossIndustryInvoice[\s>]/.test(xml!) ? "xrechnung-cii" : "xrechnung-ubl";
}
