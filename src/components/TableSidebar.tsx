import {
  Box,
  SegmentedControl,
  Group,
  Text,
  Badge,
  Drawer,
  ActionIcon,
} from '@mantine/core'
import { IconBrain, IconSparkles, IconHistory, IconX } from '@tabler/icons-react'
import { AgentEditor } from './AgentEditor'
import { InsightsPanel, type Insight } from './InsightsPanel'
import { QueryTimeline } from './QueryTimeline'

interface TableSidebarProps {
  activePanel: 'agent' | 'insights' | 'history'
  onPanelChange: (panel: 'agent' | 'insights' | 'history') => void
  tableName: string
  onRollbackComplete?: () => void
  insights: Insight[]
  // Agent props
  agentInput: string
  onAgentInputChange: (input: string) => void
  onAgentExecute: () => Promise<void>
  agentError: string | null
  onAgentErrorClose: () => void
  isAgentExecuting: boolean
  agentDescription: string | undefined
  threads?: Array<{
    agentThreadId: string
    title?: string | null
    lastMessageSummary?: string | null
    lastMessageAt: number
    lastMode?: 'query' | 'analysis'
    agentName?: string | null
  }>
  selectedThreadId?: string
  onThreadSelect?: (threadId?: string) => void
  onCreateThread?: () => void
  messages: Array<{
    role: 'user' | 'assistant'
    content: string
    description?: string
    commands?: string[]
    toolSteps?: Array<{ tool: string; args: any; result?: any }>
    mode?: 'query' | 'analysis'
    agentName?: string
    createdAt?: number
  }>
  commandQueue: string[]
  currentCommandIndex: number
  agentMode?: 'query' | 'analysis'
  onAgentModeChange?: (mode: 'query' | 'analysis') => void
  // Insights props
  isGeneratingInsights: boolean
  onGenerateInsights: () => void
  onRefreshInsights: () => void
  onDismissInsights: () => void
  insightsError: string | null
  hasData: boolean
  // Responsive props
  sidebarOpened: boolean
  onSidebarToggle: (opened: boolean) => void
  isMobile: boolean
  isTablet: boolean
}

export function TableSidebar({
  activePanel,
  onPanelChange,
  tableName,
  onRollbackComplete,
  insights,
  agentInput,
  onAgentInputChange,
  onAgentExecute,
  agentError,
  onAgentErrorClose,
  isAgentExecuting,
  agentDescription,
  threads = [],
  selectedThreadId,
  onThreadSelect,
  onCreateThread,
  messages,
  commandQueue,
  currentCommandIndex,
  agentMode,
  onAgentModeChange,
  isGeneratingInsights,
  onGenerateInsights,
  onRefreshInsights,
  onDismissInsights,
  insightsError,
  hasData,
  sidebarOpened,
  onSidebarToggle,
  isMobile,
  isTablet,
}: TableSidebarProps) {
  const sidebarWidth = isMobile ? '100%' : isTablet ? '380px' : '400px'

  const sidebarContent = (
    <Box
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: isMobile ? '100%' : 'calc(100vh - 60px)',
        gap: '12px',
        padding: isMobile ? '16px' : '0',
      }}
    >
      {/* Toggle Header */}
      <Box
        p="xs"
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          backdropFilter: 'blur(10px)',
          WebkitBackdropFilter: 'blur(10px)',
          borderRadius: 'var(--mantine-radius-md)',
          border: '1px solid rgba(0, 0, 0, 0.1)',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
        }}
      >
        <Group justify="space-between" align="center" mb={isMobile ? 'xs' : 0}>
          {isMobile && (
            <Text size="sm" fw={600}>
              Tools
            </Text>
          )}
          {isMobile && (
            <ActionIcon
              variant="subtle"
              onClick={() => onSidebarToggle(false)}
              size="sm"
            >
              <IconX size={18} />
            </ActionIcon>
          )}
        </Group>
        <SegmentedControl
          value={activePanel}
          onChange={(value) =>
            onPanelChange(value as 'agent' | 'insights' | 'history')
          }
          data={[
            {
              value: 'agent',
              label: (
                <Group gap={isMobile ? 4 : 6} style={{ justifyContent: 'center' }}>
                  <IconSparkles size={isMobile ? 14 : 16} />
                  {!isMobile && (
                    <Text size="xs" fw={500}>
                      Agent
                    </Text>
                  )}
                </Group>
              ),
            },
            {
              value: 'insights',
              label: (
                <Group gap={isMobile ? 4 : 6} style={{ justifyContent: 'center' }}>
                  <IconBrain size={isMobile ? 14 : 16} />
                  {!isMobile && (
                    <Text size="xs" fw={500}>
                      Insights
                    </Text>
                  )}
                  {insights.length > 0 && (
                    <Badge
                      size="xs"
                      variant="filled"
                      color="violet"
                      style={{ minWidth: 18, height: 18, padding: '0 4px' }}
                    >
                      {insights.length}
                    </Badge>
                  )}
                </Group>
              ),
            },
            {
              value: 'history',
              label: (
                <Group gap={isMobile ? 4 : 6} style={{ justifyContent: 'center' }}>
                  <IconHistory size={isMobile ? 14 : 16} />
                  {!isMobile && (
                    <Text size="xs" fw={500}>
                      History
                    </Text>
                  )}
                </Group>
              ),
            },
          ]}
          fullWidth
          size={isMobile ? 'xs' : 'sm'}
        />
      </Box>

      {/* Active Panel Content */}
      <Box style={{ flex: 1, minHeight: 0 }}>
        {activePanel === 'agent' ? (
          <AgentEditor
            input={agentInput}
            onInputChange={onAgentInputChange}
            onExecute={onAgentExecute}
            error={agentError}
            onErrorClose={onAgentErrorClose}
            isExecuting={isAgentExecuting}
            description={agentDescription}
            threads={threads}
            selectedThreadId={selectedThreadId}
            onThreadSelect={onThreadSelect}
            onCreateThread={onCreateThread}
            messages={messages}
            commandQueue={commandQueue}
            currentCommandIndex={currentCommandIndex}
            mode={agentMode}
            onModeChange={onAgentModeChange}
          />
        ) : activePanel === 'insights' ? (
          <InsightsPanel
            insights={insights}
            isLoading={isGeneratingInsights}
            onGenerate={onGenerateInsights}
            onRefresh={onRefreshInsights}
            onDismiss={onDismissInsights}
            error={insightsError}
            hasData={hasData}
          />
        ) : (
          <Box
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              backdropFilter: 'blur(10px)',
              WebkitBackdropFilter: 'blur(10px)',
              borderRadius: 'var(--mantine-radius-md)',
              border: '1px solid rgba(0, 0, 0, 0.1)',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)',
              height: '100%',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <QueryTimeline
              tableName={tableName}
              onRollbackComplete={onRollbackComplete}
            />
          </Box>
        )}
      </Box>
    </Box>
  )

  if (isMobile) {
    return (
      <Drawer
        opened={sidebarOpened}
        onClose={() => onSidebarToggle(false)}
        position="right"
        size="100%"
        padding={0}
        zIndex={300}
        styles={{
          body: {
            padding: 0,
            height: '100%',
          },
          content: {
            height: '100%',
          },
        }}
      >
        {sidebarContent}
      </Drawer>
    )
  }

  // Desktop: always visible, Tablet: toggleable, Mobile: drawer
  return (
    <Box
      style={{
        position: 'fixed',
        right: isTablet ? (sidebarOpened ? 0 : '-400px') : 15,
        top: 10,
        bottom: 0,
        width: sidebarWidth,
        zIndex: 200,
        padding: '16px',
        backgroundColor: 'transparent',
        display: 'flex',
        flexDirection: 'column',
        transition: isTablet ? 'right 0.3s ease' : 'none',
        opacity: isTablet && !sidebarOpened ? 0 : 1,
        pointerEvents: isTablet && !sidebarOpened ? 'none' : 'auto',
      }}
    >
      {sidebarContent}
    </Box>
  )
}
