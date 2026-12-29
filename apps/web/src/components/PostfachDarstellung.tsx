import { PreviewDialog } from "./PreviewDialog.tsx";
import { nummerOf } from "./postfach-ausgang-helfer.ts";
import { UebernahmeAnsicht } from "./UebernahmeVorschau.tsx";

import type { Darstellung } from "./use-postfach-darstellung.ts";

/** Eine wartende XML-Rechnung aus „Zu übernehmen“, als Darstellung aus dem XML (#4203) */
export function PostfachDarstellung({ file, eRechnung, onClose }: Darstellung & { onClose: () => void }) {
  return (
    <PreviewDialog
      label={`Rechnung ${nummerOf(file.name)}`}
      caption="E-Rechnung"
      onClosing={() => {}}
      onDismissed={() => {}}
      onClose={onClose}
      designPanel={null}
      designOpen={false}
      onToggleDesign={() => {}}
    >
      {eRechnung?.art === "ansicht" ? (
        <UebernahmeAnsicht file={file} eRechnung={eRechnung} />
      ) : (
        <p className="muted">Für diese Datei gibt es keine Darstellung. Lade die XML-Datei herunter.</p>
      )}
    </PreviewDialog>
  );
}
