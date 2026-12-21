"use client";

import { SectionError } from "@/components/shells/SectionStates";

export default function Error({ retry }: Readonly<{ retry: () => void }>) {
  return <SectionError retry={retry} />;
}
