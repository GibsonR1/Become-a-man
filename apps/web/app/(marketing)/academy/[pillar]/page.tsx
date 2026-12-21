import { PILLARS } from "@bam/core";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionStub } from "@/components/shells/SectionStub";

type Props = Readonly<{ params: Promise<{ pillar: string }> }>;

function pillarFor(key: string) {
  return PILLARS.find((pillar) => pillar.key === key);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const pillar = pillarFor((await params).pillar);
  return { title: pillar ? pillar.title : "Pillar" };
}

export default async function Page({ params }: Props) {
  const pillar = pillarFor((await params).pillar);
  if (!pillar) notFound();
  return (
    <div className="mx-auto max-w-[75rem] px-4 py-10 md:px-6 xl:px-8">
      <SectionStub
        title={pillar.title}
        description={pillar.description}
        flag="marketing"
        part={11}
      />
    </div>
  );
}
