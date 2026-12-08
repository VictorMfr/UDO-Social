import Link from "next/link";
import { useUserContext } from "@/context/UserProvider";
import Card from "../UI/Card";
import Avatar from "../Avatar";
import Text from "../UI/Text";

export default function Profile() {
  const userCtx = useUserContext();

  if (userCtx.loading) {
    return (
      <Card padding="md" className="animate-pulse space-y-4">
        <div className="mx-auto h-20 w-20 rounded-full bg-slate-200" />
        <div className="h-4 bg-slate-200 rounded w-2/3 mx-auto" />
        <div className="h-3 bg-slate-100 rounded w-1/2 mx-auto" />
      </Card>
    );
  }

  return (
    <Card variant="elevated" padding="md">
      <div className="flex flex-col items-center text-center gap-2">
        <Avatar initialSrc={userCtx.user?.avatar} size="md" />
        <div>
          <Text variant="lg" weight="bold" className="text-slate-900">Mi perfil</Text>
          <Text variant="sm" className="text-slate-500">@{userCtx.user?.username}</Text>
        </div>
        <Link href={"/profile"} className="mt-2 inline-flex text-sm font-semibold text-blue-700 hover:text-blue-800 hover:underline">
          Editar perfil
        </Link>
      </div>
    </Card>
  );
}
