import Link from "@/components/UI/Link";
import Text from "@/components/UI/Text";

export default function RegisterFooter() {
  return (
    <div className="text-center pt-2">
      <Text variant="sm" className="text-slate-500">
        ¿Ya tienes cuenta?{" "}
        <Link href="/login" size="none" variant="ghost" className="text-blue-700 font-semibold hover:underline hover:bg-transparent px-0">
          Inicia sesión aquí
        </Link>
      </Text>
    </div>
  );
}
