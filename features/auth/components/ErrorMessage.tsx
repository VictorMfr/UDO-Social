import Text from "@/components/UI/Text";

export default function ErrorMessage({ error }: { error: string }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3" role="alert">
      <Text variant="sm" weight="semibold" className="text-red-700">
        {error}
      </Text>
    </div>
  );
}
