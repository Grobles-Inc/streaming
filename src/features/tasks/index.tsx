import { DataTable, DataTableFacetedFilter } from '@/components/data-table'
import { Main } from '@/components/layout/main'
import { PageHeader } from '@/components/layout/page-header'
import { columns } from './components/columns'
import { TasksDialogs } from './components/tasks-dialogs'
import { TasksPrimaryButtons } from './components/tasks-primary-buttons'
import TasksProvider from './context/tasks-context'
import { TASKS_COLUMNS, priorities, statuses } from './data/data'
import { tasks } from './data/tasks'

export default function Tasks() {
  return (
    <TasksProvider>
      <Main>
        <PageHeader
          title='Tasks'
          description="Here's a list of your tasks for this month!"
          actions={<TasksPrimaryButtons />}
        />

        <DataTable
          columns={columns}
          data={tasks}
          search={{
            columnId: TASKS_COLUMNS.title,
            placeholder: 'Filter tasks...',
          }}
          filters={(table) => (
            <>
              <DataTableFacetedFilter
                table={table}
                columnId={TASKS_COLUMNS.status}
                title='Status'
                options={statuses}
              />
              <DataTableFacetedFilter
                table={table}
                columnId={TASKS_COLUMNS.priority}
                title='Priority'
                options={priorities}
              />
            </>
          )}
          initialColumnVisibility={{ select: false }}
          getRowId={(row) => row.id}
          loadingCopy={{
            title: 'Loading tasks...',
            description: 'We are fetching your task list.',
          }}
          emptyCopy={{
            title: 'No tasks found',
            description: 'No tasks match the current filters.',
          }}
        />
      </Main>

      <TasksDialogs />
    </TasksProvider>
  )
}
