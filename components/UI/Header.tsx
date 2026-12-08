'use client';

import Link from "./Link";
import api from "@/lib/axios";
import { usePathname, useRouter } from "next/navigation";
import Cookies from "js-cookie";
import Button from "./Button";
import { useEffect, useState } from "react";

export default function Header({ auth }: { auth: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!auth) return;
    const loadUnread = async () => {
      try {
        const res = await api.get<{ unread_count: number }>("/notifications?unreadOnly=true&limit=1");
        setUnreadCount(res.data?.unread_count ?? 0);
      } catch {
        // non-blocking
      }
    };
    void loadUnread();
    const interval = setInterval(loadUnread, 30000);
    const onRefresh = () => { void loadUnread(); };
    window.addEventListener("notifications:refresh", onRefresh);
    return () => {
      clearInterval(interval);
      window.removeEventListener("notifications:refresh", onRefresh);
    };
  }, [auth]);

  const logout = async () => {
    try {
      await api.post("/auth/logout", {}, { withCredentials: true });
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    } finally {
      Cookies.remove('app_session_status');
      router.replace("/login");
    }
  };

  const navItem = (href: string, label: string) => {
    const active = pathname === href || pathname.startsWith(`${href}/`);
    return (
      <Link
        href={href}
        size="sm"
        variant={active ? "solid" : "ghost"}
        className={active ? "" : "text-slate-600"}
      >
        {label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6">
        <Link href={auth ? "/feed" : "/"} variant="ghost" size="none" className="text-xl font-extrabold tracking-tight text-blue-700 hover:bg-transparent hover:text-blue-800">
          UDO Social
        </Link>
        <nav aria-label="Principal">
          <ul className="flex items-center gap-2 md:gap-3">
            {!auth ? (
              <>
                <li><Link href="/login" size="sm" variant="ghost">Iniciar sesión</Link></li>
                <li><Link href="/register" size="sm" variant="solid">Registrarse</Link></li>
              </>
            ) : (
              <>
                <li className="hidden sm:block">{navItem("/feed", "Inicio")}</li>
                <li className="hidden md:block">{navItem("/tools/recursos", "Documentos")}</li>
                <li>
                  <Link href="/notifications" size="sm" variant={pathname.startsWith('/notifications') ? 'solid' : 'ghost'} className="relative">
                    Notificaciones
                    {unreadCount > 0 && (
                      <span className="ml-2 inline-flex min-w-5 h-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </Link>
                </li>
                <li>
                  <Button onClick={logout} intent="ghost" size="sm" className="text-slate-500 hover:text-red-600">
                    Salir
                  </Button>
                </li>
              </>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
