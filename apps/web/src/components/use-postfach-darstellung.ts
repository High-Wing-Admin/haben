import type { ERechnungDarstellung } from "@haben/dokumente";
import { useState } from "react";
import { readForeignInvoice } from "../server/functions/fremdrechnung.ts";
import { dateiOf } from "./postfach-ausgang-helfer.ts";

export type Darstellung = { file: File; eRechnung: ERechnungDarstellung | null };

/** „Ansehen“ einer wartenden XML-Rechnung (#4203): die Datei laden und ihre Darstellung lesen lassen, gespeichert wird nichts */
export function useDarstellung(setError: (meldung: string | null) => void) {
  const [darstellung, setDarstellung] = useState<Darstellung | null>(null);

  async function darstellen(id: string) {
    setError(null);
    try {
      const file = await dateiOf(id);
      const formular = new FormData();
      formular.set("file", file);
      formular.set("postfach", id);
      const { eRechnung } = await readForeignInvoice({ data: formular });
      setDarstellung({ file, eRechnung });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Die Datei lässt sich nicht öffnen.");
    }
  }

  return { darstellung, darstellen, setDarstellung };
}
