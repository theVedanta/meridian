import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from 'convex/react'
import { api } from '@/convex/_generated/api'

import {
  Box,
  Container,
  Title,
  Text,
  Badge,
  Stack,
  Paper,
  Group,
  Divider,
  Loader,
  Center,
} from '@mantine/core'
import {
  IconFileExport,
  IconChartBar,
  IconBulb,
  IconActivity,
} from '@tabler/icons-react'
import {
  BarChart,
  LineChart,
  AreaChart,
  PieChart,
  DonutChart,
} from '@mantine/charts'
import '@mantine/charts/styles.css'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const reportsApi = (api as any).reports

export const Route = createFileRoute('/report/$token' as any)({
  component: ReportView,
})

function ReportView() {
  const { token } = Route.useParams() as { token: string }
  const report = useQuery(reportsApi.getReportByToken, { shareToken: token })

  if (report === undefined) {
    return (
      <Center h="100vh">
        <Loader size="lg" />
      </Center>
    )
  }

  if (report === null) {
    return (
      <Center h="100vh">
        <Stack align="center" gap="sm">
          <IconFileExport size={48} color="gray" />
          <Title order={3} c="dimmed">
            Report not found
          </Title>
          <Text c="dimmed" size="sm">
            This report may have been deleted or made private.
          </Text>
        </Stack>
      </Center>
    )
  }

  return (
    <Box
      style={{
        minHeight: '100vh',
        backgroundColor: '#f8f9fa',
        padding: '40px 0',
      }}
    >
      <Container size="lg">
        <Stack gap="lg">
          {/* Header */}
          <Paper p="xl" withBorder radius="md">
            <Group justify="space-between" align="flex-start">
              <Box>
                <Group gap="xs" mb="xs">
                  <Badge color="violet" variant="light" size="sm">
                    Meridian Report
                  </Badge>
                  <Badge color="gray" variant="light" size="sm">
                    {report.tableName}
                  </Badge>
                </Group>
                <Title order={2}>{report.title}</Title>
                {report.description && (
                  <Text c="dimmed" mt="xs">
                    {report.description}
                  </Text>
                )}
              </Box>
              <Text size="xs" c="dimmed">
                {new Date(report.createdAt).toLocaleDateString(undefined, {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
                {report.userName && ` by ${report.userName}`}
              </Text>
            </Group>
          </Paper>

          {/* Charts */}
          {report.charts && report.charts.length > 0 && (
            <Paper p="xl" withBorder radius="md">
              <Group gap="xs" mb="md">
                <IconChartBar size={20} />
                <Title order={4}>Charts</Title>
                <Badge size="xs" color="blue" variant="light">
                  {report.charts.length}
                </Badge>
              </Group>
              <Stack gap="md">
                {report.charts.map((chart: any, idx: number) => (
                  <Paper key={idx} p="md" withBorder radius="sm">
                    <Text fw={500} mb="sm">
                      {chart.title}
                    </Text>
                    <ReportChart chart={chart} />
                  </Paper>
                ))}
              </Stack>
            </Paper>
          )}

          {/* Insights */}
          {report.insights && report.insights.length > 0 && (
            <Paper p="xl" withBorder radius="md">
              <Group gap="xs" mb="md">
                <IconBulb size={20} />
                <Title order={4}>Insights</Title>
                <Badge size="xs" color="violet" variant="light">
                  {report.insights.length}
                </Badge>
              </Group>
              <Stack gap="sm">
                {report.insights.map((insight: any, idx: number) => (
                  <Paper key={idx} p="sm" withBorder radius="sm">
                    <Group gap="xs" mb={4}>
                      <Text size="sm" fw={500}>
                        {insight.title}
                      </Text>
                      <Badge
                        size="xs"
                        color={
                          insight.severity === 'high'
                            ? 'red'
                            : insight.severity === 'medium'
                              ? 'orange'
                              : 'blue'
                        }
                        variant="light"
                      >
                        {insight.severity}
                      </Badge>
                      <Badge size="xs" color="gray" variant="outline">
                        {insight.type}
                      </Badge>
                    </Group>
                    <Text size="sm" c="dimmed">
                      {insight.description}
                    </Text>
                  </Paper>
                ))}
              </Stack>
            </Paper>
          )}

          {/* Statistical Findings */}
          {report.statisticalFindings &&
            Array.isArray(report.statisticalFindings) &&
            report.statisticalFindings.length > 0 && (
              <Paper p="xl" withBorder radius="md">
                <Group gap="xs" mb="md">
                  <IconActivity size={20} />
                  <Title order={4}>Statistical Findings</Title>
                </Group>
                <Stack gap="sm">
                  {report.statisticalFindings.map(
                    (finding: any, idx: number) => (
                      <Paper key={idx} p="sm" withBorder radius="sm">
                        <Text size="sm" fw={500}>
                          {finding.columnName}
                        </Text>
                        {finding.stats && (
                          <Group gap="md" mt="xs">
                            <Text size="xs" c="dimmed">
                              Mean: {finding.stats.mean?.toFixed(2)}
                            </Text>
                            <Text size="xs" c="dimmed">
                              Median: {finding.stats.median?.toFixed(2)}
                            </Text>
                            <Text size="xs" c="dimmed">
                              Std Dev: {finding.stats.stdDev?.toFixed(2)}
                            </Text>
                            <Text size="xs" c="dimmed">
                              Min: {finding.stats.min} / Max:{' '}
                              {finding.stats.max}
                            </Text>
                          </Group>
                        )}
                      </Paper>
                    ),
                  )}
                </Stack>
              </Paper>
            )}

          {/* Footer */}
          <Divider />
          <Text ta="center" size="xs" c="dimmed">
            Generated with Meridian - Collaborative Data Analysis
          </Text>
        </Stack>
      </Container>
    </Box>
  )
}

function ReportChart({ chart }: { chart: any }) {
  const config = chart.config
  if (!config || !config.data || config.data.length === 0) {
    return (
      <Text size="sm" c="dimmed">
        No chart data available
      </Text>
    )
  }

  const series = config.series ?? [
    { name: config.yAxisKey, color: 'blue.6' },
  ]

  switch (chart.type) {
    case 'bar':
      return (
        <BarChart
          h={300}
          data={config.data}
          dataKey={config.xAxisKey}
          series={series}
        />
      )
    case 'line':
      return (
        <LineChart
          h={300}
          data={config.data}
          dataKey={config.xAxisKey}
          series={series}
        />
      )
    case 'area':
      return (
        <AreaChart
          h={300}
          data={config.data}
          dataKey={config.xAxisKey}
          series={series}
        />
      )
    case 'pie':
      return (
        <PieChart
          h={300}
          data={config.data.map((d: any, i: number) => ({
            name: d[config.xAxisKey],
            value: d[config.yAxisKey],
            color: ['blue', 'green', 'red', 'orange', 'purple', 'cyan'][
              i % 6
            ],
          }))}
        />
      )
    case 'donut':
      return (
        <DonutChart
          h={300}
          data={config.data.map((d: any, i: number) => ({
            name: d[config.xAxisKey],
            value: d[config.yAxisKey],
            color: ['blue', 'green', 'red', 'orange', 'purple', 'cyan'][
              i % 6
            ],
          }))}
        />
      )
    default:
      return (
        <BarChart
          h={300}
          data={config.data}
          dataKey={config.xAxisKey}
          series={series}
        />
      )
  }
}
