import Link from 'next/link';
import { connectToDatabase } from '@/lib/db';
import Page from '@/models/Model';
import { ModelSchemaType } from "@/types/Models";

async function getAllPages() {
  await connectToDatabase();
  const pages = await Page.find({}).lean<ModelSchemaType[]>();
  return JSON.parse(JSON.stringify(pages));
}

export default async function HomePage() {
  const pages = await getAllPages();

  if (pages.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="text-center">
          <h1 className="text-2xl font-bold">No Pages Found</h1>
          <p className="mt-2 text-slate-400">Run your seed script or check your MongoDB connection.</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen p-10 bg-slate-900 text-white">
      <h1 className="text-3xl font-bold mb-8 border-b border-slate-700 pb-4">
        Database Connection Check
      </h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {pages.map((page: ModelSchemaType) => (
          <Link 
            key={page.slug} 
            href={`/${page.slug}`}
            className="block p-6 border border-slate-700 rounded-lg hover:bg-slate-800 transition"
          >
            <h2 className="text-xl font-semibold text-blue-400 mb-2">
              {page.meta?.title || 'Untitled Page'}
            </h2>
            <p className="text-sm text-slate-400">
              /{page.slug}
            </p>
            <div className="mt-4 text-xs text-slate-500 bg-slate-950 p-2 rounded">
              Layout: {page.layout} <br/>
              Sections: {page.sections?.length || 0}
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}