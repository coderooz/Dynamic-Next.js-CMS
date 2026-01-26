

import type {Metadata} from "next"; 
import { notFound } from 'next/navigation';
import {connectToDatabase} from '@/lib/db';
import { ModelSchemaType, SectionProps } from "@/types/Models";
import Page from '@/models/Model';
import SectionRenderer from '@/components/SectionRenderer';


export const revalidate = 10;
export const dynamicParams = true;

interface PageProps {
  params: Promise<{ slug: string }>;
}


export async function generateStaticParams() {
  await connectToDatabase();
  const pages = await Page.find({}, 'slug').lean();
  return pages.map((p: ModelSchemaType) => ({ slug: p.slug }));
}


export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  await connectToDatabase();
  const page = await Page.findOne({ slug }).lean();
  if (!page) return {};
  
  return {
    title: page.meta?.title,
    description: page.meta?.description,
  };
}


export default async function DynamicPage({ params }: PageProps) {
  const { slug } = await params;
  await connectToDatabase();

  const page  = await Page.findOne({ slug }).lean();

  if (!page) notFound();

  return (
    <main className="min-h-screen bg-slate-50">
      {page.sections.map((section: SectionProps, index: number) => (
        <SectionRenderer key={index} section={section} />
      ))}
    </main>
  );
}