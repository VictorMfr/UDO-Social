import Link from "@/components/UI/Link";
import Text from "@/components/UI/Text";

export default function LoginFooter() {
  return (
    <div className="text-center pt-2">
      <Text variant="sm" className="text-slate-500">
        ¿No tienes una cuenta?{" "}
        <Link href="/register" size="none" variant="ghost" className="text-blue-700 font-semibold hover:underline hover:bg-transparent px-0">
          Regístrate aquí
        </Link>
      </Text>
    </div>
  );
}
