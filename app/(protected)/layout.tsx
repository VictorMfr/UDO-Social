import Header from "@/components/UI/Header";
import SocketProvider from "@/context/SocketProvider";
import UserProvider from "@/context/UserProvider";

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <UserProvider>
      <SocketProvider>
        <div className="min-h-screen bg-slate-50 text-slate-900">
          <Header auth={true} />
          <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 md:py-8">
            {children}
          </div>
        </div>
      </SocketProvider>
    </UserProvider>
  );
}
