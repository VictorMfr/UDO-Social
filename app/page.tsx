import Image from "next/image";
import Header from "@/components/UI/Header";
import Link from "@/components/UI/Link";
import Card from "@/components/UI/Card";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header auth={false} />
      <main className="mx-auto grid max-w-7xl gap-8 px-4 py-8 md:px-6 md:py-12 lg:grid-cols-2 lg:items-center">
        <section className="space-y-6">
          <span className="inline-flex rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">Comunidad UDO Monagas</span>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 md:text-5xl">
            Conecta, comparte y colabora en UDO Social
          </h1>
          <p className="max-w-xl text-base text-slate-600 md:text-lg">
            Una red social académica para estudiantes. Publica ideas, encuentra compañeros, comparte documentos y mantente al día con tu comunidad.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/register" size="lg" variant="solid">Crear cuenta</Link>
            <Link href="/login" size="lg" variant="outline">Iniciar sesión</Link>
          </div>
          <div className="grid grid-cols-2 gap-3 max-w-lg pt-2">
            <Card padding="sm" className="bg-white"><p className="text-sm font-semibold text-slate-800">Feed estudiantil</p><p className="text-xs text-slate-500 mt-1">Publicaciones y comunidad</p></Card>
            <Card padding="sm" className="bg-white"><p className="text-sm font-semibold text-slate-800">Recursos académicos</p><p className="text-xs text-slate-500 mt-1">Comparte y busca documentos</p></Card>
          </div>
        </section>
        <section className="relative">
          <div className="absolute -inset-2 rounded-3xl bg-blue-200/40 blur-2xl" />
          <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <Image
              src="/udomonagas-patio-central.jpg"
              alt="Campus UDO Monagas"
              width={1200}
              height={900}
              className="h-[320px] w-full object-cover md:h-[520px]"
              priority
            />
            <div className="border-t border-slate-200 p-4 md:p-5">
              <p className="text-sm font-semibold text-slate-800">Hecho para la comunidad universitaria</p>
              <p className="text-sm text-slate-500">Comunicación, colaboración y recursos en un solo lugar.</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
