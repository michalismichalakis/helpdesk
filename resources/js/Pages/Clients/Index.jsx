import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import PrimaryButton from '@/Components/PrimaryButton';
import { Head, Link, router, usePage, useForm } from '@inertiajs/react';


const label = (value) => value.charAt(0).toUpperCase() + value.slice(1).replace('_', ' ');

function Pagination({ links }) {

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
                            link.active ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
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


export default function Index({ clients }) {
    const user = usePage().props.auth.user;
    const deleteClient = (client) => {
        if (confirm(`Delete ${client.name}? This also deletes their tickets.`)) {
            router.delete(route('clients.destroy', client.id), { preserveScroll: true });
        }
    };   

    return (
        <AuthenticatedLayout
            header={
            <div className="flex items-center justify-between">
                <h2 className="page-title">Clients</h2>
                <Link
                    href={route('clients.create')}
                    className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                    New client
                </Link>
            </div>
            }
        >
            <Head title={'Clients'} />

            <div className="page">
                <div className="mx-auto max-w-6xl sm:px-6 lg:px-8 space-y-4">                   
                    <div className="overflow-x-auto bg-white dark:bg-gray-800 shadow sm:rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200 	dark:divide-gray-700 text-sm">
                            <thead className="bg-gray-50 dark:bg-gray-700 text-left text-gray-600 	dark:text-gray-300">
                                <tr>
                                    <th className="px-4 py-3">#</th>
                                    <th className="px-4 py-3">Name</th>
                                    <th className="px-4 py-3">Email</th>
                                    <th className="px-4 py-3">Client Since</th>
                                    <th className="px-4 py-3"></th>
                                    <th className="px-4 py-3"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                {clients.data.length === 0 && (
                                    <tr>
                                        <td colSpan="8" className="px-4 py-6 text-center text-gray-500 dark:text-gray-400">
                                            No clients yet.
                                        </td>
                                    </tr>
                                )}

                                {clients.data.map((c) => (
                                    <tr key={c.id}>
                                        <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{c.id}</td>
                                        <td className="px-4 py-3 font-medium dark:text-gray-400">{c.name}</td>
                                        <td className="px-4 py-3 font-medium dark:text-gray-400">{c.email}</td>
                                        <td className="whitespace-nowrap px-4 py-3 text-gray-500 dark:text-gray-400">
                                            {new Date(c.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-right">
                                            <button  
                                                type="button"
                                                className="ml-3 text-sm text-red-600 hover:underline"
                                                onClick={() => deleteClient(c)}
                                            >Delete</button>                                            
                                        </td>
                                        <td className="whitespace-nowrap px-4 py-3 text-right">
                                            <Link  
                                                href={route('clients.edit', c.id)}
                                                className="text-sm text-blue-700 hover:underline dark:text-blue-400"
                                            >Edit</Link>                                            
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <Pagination links={clients.links} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}