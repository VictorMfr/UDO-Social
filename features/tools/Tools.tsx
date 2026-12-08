"use client";

import Link from "next/link";
import { LuBookOpen, LuHeartPulse, LuChevronRight } from "react-icons/lu";
import Card from "@/components/UI/Card";
import Text from "@/components/UI/Text";

const TOOL_OPTIONS = [
  {
    name: "Recursos académicos",
    icon: LuBookOpen,
    description: "Guías y documentos de la UDO",
    href: "/tools/recursos",
  },
  {
    name: "Donaciones",
    icon: LuHeartPulse,
    description: "Apoya el proyecto",
    href: "/donate",
  },
];

export default function Tools() {
  return (
    <Card padding="none" className="overflow-hidden">
      <div className="border-b border-slate-100 px-4 py-3">
        <Text variant="sm" weight="semibold" className="text-slate-800">Herramientas</Text>
      </div>
      <nav className="flex flex-col">
        {TOOL_OPTIONS.map((tool) => (
          <Link
            key={tool.name}
            href={tool.href}
            className="group flex items-start gap-3 px-4 py-3 hover:bg-slate-50 transition-colors"
          >
            <div className="mt-0.5 rounded-lg bg-blue-50 p-2 text-blue-700">
              <tool.icon size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-slate-800 group-hover:text-blue-700">{tool.name}</span>
                <LuChevronRight size={14} className="text-slate-400 group-hover:text-blue-500" />
              </div>
              <p className="text-xs text-slate-500 leading-5">{tool.description}</p>
            </div>
          </Link>
        ))}
      </nav>
    </Card>
  );
}
