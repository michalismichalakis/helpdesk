import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Index({ agents }) {

    const deleteAgent = (agent) => {
        if (confirm(`Delete ${agent.name}? Their open tickets will become unassigned.`)) {
            router.delete(route('agents.destroy', agent.id), { preserveScroll: true });
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="page-title">Agents</h2>
                    <Link
                        href={route('agents.create')}
                        className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                    >
                        New agent
                    </Link>
                </div>
            }
        >
            <Head title="Agents" />

            <div className="page">
                <div className="mx-auto max-w-6xl space-y-4 sm:px-6 lg:px-8">
                    <div className="overflow-x-auto bg-white shadow sm:rounded-lg dark:bg-gray-800 dark:ring-1 dark:ring-white/10">
                        <table className="min-w-full divide-y divide-gray-200 text-sm dark:divide-gray-700">
                            <thead className="bg-gray-50 text-left text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                                <tr>
                                    <th className="px-4 py-3">#</th>
                                    <th className="px-4 py-3">Name</th>
                                    <th className="px-4 py-3">Email</th>
                                    <th className="px-4 py-3">Assigned tickets</th>
                                    <th className="px-4 py-3">Agent since</th>
                                    <th className="px-4 py-3"></th>
                                    <th className="px-4 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {agents.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="px-4 py-6 text-center text-gray-500 dark:text-gray-400">
                                            No agents yet.
                                        </td>
                                    </tr>
                                )}

                                {agents.map((a) => (
                                    <tr key={a.id}>
                                        <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{a.id}</td>
                                        <td className="px-4 py-3 font-medium text-gray-900 dark:text-gray-100">{a.name}</td>
                                        <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{a.email}</td>
                                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{a.assigned_tickets_count}</td>
                                        <td className="whitespace-nowrap px-4 py-3 text-gray-500 dark:text-gray-400">
                                            {new Date(a.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-right">
                                            <button
                                                type="button"
                                                onClick={() => deleteAgent(a)}
                                                className="ml-3 text-sm text-red-600 hover:underline dark:text-red-400"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-right">
                                            <Link
                                                href={route('agents.edit', a.id)}
                                                className="text-sm text-blue-700 hover:underline dark:text-blue-400"
                                            >
                                                Edit
                                            </Link>
                                        </td>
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