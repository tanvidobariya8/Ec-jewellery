import { FileText } from "lucide-react";
import Image from "next/image";

import type { CadDesign } from "@/lib/api/account";

/** CAD images as thumbnails and PDFs as links; each opens full size in a new tab. */
export function CadFiles({ files, version }: { files: CadDesign["files"]; version: number }) {
  return (
    <ul className="flex flex-wrap gap-3">
      {files.map((file) => (
        <li key={file.url}>
          <a
            href={file.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group block focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
          >
            {file.kind === "IMAGE" ? (
              <span className="relative block size-28 overflow-hidden border border-border bg-surface sm:size-36">
                <Image
                  src={file.url}
                  alt={`Design version ${version}: ${file.name}`}
                  fill
                  sizes="144px"
                  className="object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </span>
            ) : (
              <span className="flex size-28 flex-col items-center justify-center gap-2 border border-border bg-surface p-2 text-center text-xs break-all sm:size-36">
                <FileText aria-hidden="true" className="size-6 text-primary" />
                <span className="line-clamp-3">{file.name}</span>
              </span>
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}
