import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage, useForm } from '@inertiajs/react';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';

const label = (value) => value.charAt(0).toUpperCase() + value.slice(1).replace('_', ' ');
const selectClass = 'rounded-md dark:bg-gray-900 border-gray-300 dark:border-gray-700 py-1 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500';

export default function Edit({ ticket ,categories, agents, statuses, priorities }) {
    
    const canAssign = agents.length > 0;
    
    const { data, setData, processing, errors, put } = useForm({
        status: ticket.status,
        priority: ticket.priority,
        assigned_to: ticket.assigned_to ?? '',
        category: ticket.category,
        
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('tickets.update', ticket.id));
    };

    
    return (
        <AuthenticatedLayout 
            header={
                <div className="flex items-center justify-between">
                    <h2 className="page-title">Update ticket #{ticket.id}</h2>
                </div>
            }
        >
            <Head title={`Update ticket #${ticket.id}`} />
            <div className="page page-container space-y-4">
                <Link href={route('tickets.show', ticket.id)} className="text-sm text-indigo-600 hover:underline">
                        ← Back
                    </Link>
                <form onSubmit={submit} className="space-y-4">
                    <div className="card space-y-2 text-sm">
                        <p><strong>Title:</strong> {ticket.title}</p>
                        <div className="flex items-center gap-2">
                            <strong>Status:</strong>
                            <select
                                className={selectClass}
                                value={data.status}
                                onChange={(e) => setData('status', e.target.value)}
                            >
                                {statuses.map((s) => (
                                    <option key={s} value={s}>{s}</option>
                                ))}
                            </select>
                            {errors.status && <p className="text-sm text-red-600">{errors.status}</p>}
                        </div>

                        <div className="flex items-center gap-2">
                            <strong>Priority:</strong>
                            <select
                                className={selectClass}
                                value={data.priority}
                                onChange={(e) => setData('priority', e.target.value)}
                            >
                                {priorities.map((p) => (
                                    <option key={p} value={p}>{p}</option>
                                ))}
                            </select>
                            {errors.priority && <p className="text-sm text-red-600">{errors.priority}</p>}
                        </div>

                        <div className="flex items-center gap-2">
                            <strong>Category:</strong>
                            <select
                                className={selectClass}
                                value={data.category}
                                onChange={(e) => setData('category', e.target.value)}
                            >
                                {categories.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                            {errors.category && <p className="text-sm text-red-600">{errors.category}</p>}
                        </div>

                        <p><strong>Client:</strong> {ticket.client?.name}</p>

                        <div className="flex items-center gap-2">
                            <strong>Assigned to</strong>
                            {canAssign ? (
                                <>
                                <select
                                    className={selectClass}
                                    value={data.assigned_to}
                                    onChange={(e) => setData('assigned_to', e.target.value)}
                                >
                                    <option value="">Select an agent</option>
                                    {agents.map((a) => (
                                        <option key={a.id} value={a.id}>{a.name}</option>

                                    ))}
                                </select>
                                {errors.assigned_to && <p className="text-sm text-red-600">{errors.assigned_to}</p>}
                                </>
                            ) :(
                                <span>{ticket.assignee?.name ?? 'Unassigned'}</span>
                            )}
                        </div>

                    </div>

                    <div className="card text-sm">
                        <p className="whitespace-pre-line">{ticket.description}</p>                        
                    </div>
                    <div>
                        <PrimaryButton className="bg-indigo-600 hover:bg-indigo-500" disabled={processing}>Update ticket</PrimaryButton>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}