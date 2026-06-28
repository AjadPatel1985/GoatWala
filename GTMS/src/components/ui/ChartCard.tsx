import { Card, CardHeader, CardTitle, CardContent } from './Card'

interface ChartCardProps {
  title: string
  children: React.ReactNode
  className?: string
}

export function ChartCard({ title, children, className }: ChartCardProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="min-h-[280px]">
        {children}
      </CardContent>
    </Card>
  )
}
