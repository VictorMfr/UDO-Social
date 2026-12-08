"use client";

import Link from "next/link";
import { LuCalculator, LuBus, LuFileText, LuCalendar, LuMap, LuGraduationCap, LuChevronRight } from "react-icons/lu";
import Card from "@/components/UI/Card";
import Text from "@/components/UI/Text";
import Title from "@/components/UI/Title";

const TOOLS_CATEGORIES = [
  {
    title: "Académico",
    items: [
      { name: "Calculadora de Promedio", desc: "Calcula tu índice académico y proyecta tus notas.", icon: LuCalculator, href: "/tools/promedio" },
      { name: "Pensum de Estudios", desc: "Consulta materias y requisitos por semestre.", icon: LuGraduationCap, href: "/tools/pensum" },
      { name: "Repositorio de Guías", desc: "Documentos, guías y material compartido.", icon: LuFileText, href: "/tools/recursos" },
    ],
  },
  {
    title: "Servicios universitarios",
    items: [
      { name: "Rutas de Transporte", desc: "Horarios y paradas de las unidades.", icon: LuBus, href: "/tools/rutas" },
      { name: "Mapa del Campus", desc: "Ubica módulos y áreas comunes.", icon: LuMap, href: "/tools/mapa" },
      { name: "Calendario Académico", desc: "Inscripciones, retiros y fechas importantes.", icon: LuCalendar, href: "/tools/calendario" },
    ],
  },
];

export default function ToolsPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="space-y-2">
        <p className="text-sm font-semibold text-blue-700">Herramientas</p>
        <Title variant="h2" className="text-slate-900">Recursos para la vida universitaria</Title>
        <Text className="text-slate-600 max-w-2xl">Accesos útiles para estudiar, organizarte y moverte dentro de la UDO.</Text>
      </header>

      <div className="space-y-8">
        {TOOLS_CATEGORIES.map((category) => (
          <section key={category.title} className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="h-5 w-1 rounded-full bg-blue-600" />
              <Text weight="semibold" className="text-slate-900">{category.title}</Text>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {category.items.map((tool) => (
                <Link key={tool.name} href={tool.href} className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-2xl">
                  <Card padding="md" className="h-full transition-all group-hover:-translate-y-0.5 group-hover:border-blue-200 group-hover:shadow-md">
                    <div className="flex h-full flex-col">
                      <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                        <tool.icon size={22} />
                      </div>
                      <Text weight="semibold" className="text-slate-900 group-hover:text-blue-700">{tool.name}</Text>
                      <Text variant="sm" className="mt-2 flex-1 text-slate-500">{tool.desc}</Text>
                      <div className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-blue-700">
                        Abrir <LuChevronRight size={14} />
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
