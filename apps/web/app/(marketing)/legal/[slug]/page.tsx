import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SectionStub } from "@/components/shells/SectionStub";
import { LEGAL_PAGES } from "@/features/navigation/nav";

type Props = Readonly<{ params: Promise<{ slug: string }> }>;

function pageFor(slug: string) {
  return LEGAL_PAGES.find((page) => page.slug === slug);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = pageFor((await params).slug);
  return { title: page ? page.title : "Legal" };
}

export default async function Page({ params }: Props) {
  const page = pageFor((await params).slug);
  if (!page) notFound();
  return (
    <div className="mx-auto max-w-[75rem] px-4 py-10 md:px-6 xl:px-8">
      <SectionStub title={page.title} flag="marketing" part={13} />
    </div>
  );
}
