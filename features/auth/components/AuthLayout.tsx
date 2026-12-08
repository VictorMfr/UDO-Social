import Card from "@/components/UI/Card"
import Text from "@/components/UI/Text"
import Title from "@/components/UI/Title"

export default function AuthLayout({
  children,
  title,
  subtitle
}: {
  children: React.ReactNode,
  title: string,
  subtitle: string
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-slate-50 to-blue-50/40 px-4 py-10">
      <Card variant="elevated" padding="lg" className="w-full max-w-md space-y-6 border-slate-200">
        <div className="space-y-2 text-center">
          <p className="text-sm font-semibold text-blue-700">UDO Social</p>
          <Title variant="h3" weight="black" className="text-slate-900">{title}</Title>
          <Text variant="sm" className="text-slate-500">{subtitle}</Text>
        </div>
        {children}
      </Card>
    </div>
  )
}
