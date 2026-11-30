import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';

const statusColors = {
    open:        'bg-blue-50 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200',
    in_progress: 'bg-yellow-50 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-200',
    resolved:    'bg-green-50 text-green-800 dark:bg-green-900/40 dark:text-green-200',
    closed:      'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200',
};

const label = (value) => value.charAt(0).toUpperCase() + value.slice(1).replace('_', ' ');

export default function Dashboard({ total, byStatus, byPriority }) {
    const user = usePage().props.auth.user;
    const isClient = user.role === 'client';

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="page-title">Dashboard</h2>
                    {isClient && (
                        <Link
                            href={route('tickets.create')}
                            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                        >
                            New ticket
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Dashboard" />

            <div className="page">
                <div className="mx-auto max-w-6xl space-y-6 sm:px-6 lg:px-8">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        {user.role === 'admin' && 'Statistics for all tickets.'}
                        {user.role === 'agent' && 'Statistics for the tickets assigned to you.'}
                        {isClient && 'Statistics for your tickets.'}
                    </p>

                    {}
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
                        <Link href={route('tickets.index')} className="card shadow transition hover:shadow-md dark:hover:ring-white/30 dark:hover:brightness-125">
                            <p className="text-sm text-gray-500 dark:text-gray-400">Total</p>
                            <p className="mt-1 text-3xl font-bold text-gray-800 dark:text-gray-100">{total}</p>
                        </Link>

                        {Object.entries(byStatus).map(([status, count]) => (
                            <Link
                                key={status}
                                href={route('tickets.index', { status })}
                                className={`card shadow transition hover:shadow-md dark:hover:ring-white/30 dark:hover:brightness-125 ${statusColors[status]}`}
                            >
                                <p className="text-sm">{label(status)}</p>
                                <p className="mt-1 text-3xl font-bold">{count}</p>
                            </Link>
                        ))}
                    </div>

                    {}
                    <div className="overflow-x-auto bg-white dark:bg-gray-800 shadow sm:rounded-lg">
                        <h3 className="border-b dark:border-gray-700 px-4 py-3 font-semibold text-gray-800 dark:text-gray-100">Open / closed by priority</h3>
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-700 text-left text-gray-600 dark:text-gray-300">
                                <tr>
                                    <th className="px-4 py-3">Priority</th>
                                    <th className="px-4 py-3">Open</th>
                                    <th className="px-4 py-3">Closed</th>
                                    <th className="px-4 py-3">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {byPriority.map((row) => (
                                    <tr key={row.priority}>
                                        <td className="px-4 py-3 font-medium dark:text-gray-300">{label(row.priority)}</td>
                                        <td className="px-4 py-3 dark:text-gray-300">{row.open}</td>
                                        <td className="px-4 py-3 dark:text-gray-300">{row.closed}</td>
                                        <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{row.open + row.closed}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}