import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import { Head, Link, router, usePage, useForm } from '@inertiajs/react';

const statusColors = {
    open: 'bg-blue-100 text-blue-800',
    in_progress: 'bg-yellow-100 text-yellow-800',
    resolved: 'bg-green-100 text-green-800',
    closed: 'bg-gray-200 text-gray-700',
};

const priorityColors = {
    low: 'text-gray-600',
    medium: 'text-amber-600',
    high: 'text-red-600 font-semibold',
};

const label = (value) => value.charAt(0).toUpperCase() + value.slice(1).replace('_', ' ');

function Pagination({ links }) {
    // Only "previous", "1" and "next" means there is a single page
    if (!links || links.length <= 3) return null;

    return (
        <nav className="mt-4 flex flex-wrap gap-1">
            {links.map((link, i) =>
                link.url ? (
                    <Link
                        key={i}
                        href={link.url}
                        preserveScroll
                        preserveState
                        className={`rounded px-3 py-1 text-sm ${
                            link.active ? 'bg-indigo-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
                        }`}
                        dangerouslySetInnerHTML={{ __html: link.label }}
                    />
                ) : (
                    <span
                        key={i}
                        className="rounded px-3 py-1 text-sm text-gray-400"
                        dangerouslySetInnerHTML={{ __html: link.label }}
                    />
                ),
            )}
        </nav>
    );
}

export default function Index({ tickets, statuses, priorities, categories, filters }) {
    const user = usePage().props.auth.user;
    const isClient = user.role === 'client';

    const { data, setData, get } = useForm({
        search:   filters.search   ?? '',
        category: filters.category ?? '',
        priority: filters.priority ?? '',
        status:   filters.status   ?? '',
    });
    const applyFilters = (e) => {
        e.preventDefault();
        get(route('tickets.index'), { preserveState: true, replace: true });
    };

    const changeFilter = (field, value) => {
        setData(field, value);
         router.get(
            route('tickets.index'),
            { ...data, [field]: value },
            { preserveState: true, replace: true },
        );
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="page-title">{isClient ? 'My tickets' : 'Tickets'}</h2>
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
            <Head title={isClient ? 'My tickets' : 'Tickets'} />

            <div className="page">
                <div className="mx-auto max-w-6xl sm:px-6 lg:px-8 space-y-4">
                    <form  onSubmit={applyFilters} className="flex w-full flex-wrap items-center justify-between gap-2">                            
                        <div className="flex items-center gap-2">
                                <input
                                    type="search"
                                    placeholder="Search..."
                                    className="form-field mt-0 w-64"
                                    value={data.search}
                                    onChange={(e) =>setData('search', e.target.value)}
                                /> 
                                <PrimaryButton>Search</PrimaryButton>
                            </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <select 
                                        className="rounded-md border-gray-300 py-2 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        value={data.category}
                                        onChange={(e) => changeFilter('category', e.target.value)}
                                    >
                                        <option value="">Select category</option>
                                        {categories.map((c) => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </select>
                                    <select 
                                        className="rounded-md border-gray-300 py-2 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        value={data.priority}
                                        onChange={(e) => changeFilter('priority', e.target.value)}
                                    >
                                        <option value="">Select priority</option>
                                        {priorities.map((p) => (
                                            <option key={p} value={p}>{p}</option>
                                        ))}
                                    </select>
                                    <select 
                                        className="rounded-md border-gray-300 py-2 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        value={data.status}
                                        onChange={(e) => changeFilter('status', e.target.value)}
                                    >
                                        <option value="">Select status</option>
                                        {statuses.map((s) => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select> 
                                    <Link href={route('tickets.index')} className="text-sm text-gray-600 hover:underline">
                                        Clear
                                    </Link>
                                </div>                  
                    </form>                      
                    <div className="overflow-x-auto bg-white shadow sm:rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200 text-sm">
                            <thead className="bg-gray-50 text-left text-gray-600">
                                <tr>
                                    <th className="px-4 py-3">#</th>
                                    <th className="px-4 py-3">Title</th>
                                    {!isClient && <th className="px-4 py-3">Client</th>}
                                    <th className="px-4 py-3">Category</th>
                                    <th className="px-4 py-3">Priority</th>
                                    <th className="px-4 py-3">Status</th>
                                    {!isClient && <th className="px-4 py-3">Assigned to</th>}
                                    <th className="px-4 py-3">Created</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {tickets.data.length === 0 && (
                                    <tr>
                                        <td colSpan="8" className="px-4 py-6 text-center text-gray-500">
                                            No tickets yet.
                                        </td>
                                    </tr>
                                )}

                                {tickets.data.map((t) => (
                                    <tr key={t.id} onClick={() => router.visit(route('tickets.show', t.id))} className="cursor-pointer hover:bg-gray-50">
                                        <td className="px-4 py-3 text-gray-500">{t.id}</td>
                                        <td className="px-4 py-3 font-medium">{t.title}</td>
                                        {!isClient && <td className="px-4 py-3">{t.client?.name}</td>}
                                        <td className="px-4 py-3">{label(t.category)}</td>
                                        <td className={`px-4 py-3 ${priorityColors[t.priority]}`}>
                                            {label(t.priority)}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3">
                                            <span
                                                className={`rounded-full px-2 py-1 text-xs font-medium ${statusColors[t.status]}`}
                                            >
                                                {label(t.status)}
                                            </span>
                                        </td>
                                        {!isClient && (
                                            <td className="px-4 py-3">{t.assignee?.name ?? 'Unassigned'}</td>
                                        )}
                                        <td className="whitespace-nowrap px-4 py-3 text-gray-500">
                                            {new Date(t.created_at).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <Pagination links={tickets.links} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}