import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';

export default function Show({ ticket }) {
    
    const user = usePage().props.auth.user;
    const isAdmin = user.role === 'admin';
    const isAgent = user.role === 'agent';
    
    return (
        <AuthenticatedLayout 
            header={
                <div className="flex items-center justify-between">
                    <h2 className="page-title">Ticket #{ticket.id}</h2>
                    {(isAdmin || isAgent) && (
                        <Link
                            href={route('tickets.edit' , ticket.id)}
                            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                        >
                            Update ticket
                        </Link>
                    )}
                </div>
            }
        >
            <Head title={`Ticket #${ticket.id}`} />
            <div className="page">
                <div className="page-container space-y-4">
                    <div className="card space-y-2 text-sm">
                        <p><strong>Title:</strong> {ticket.title}</p>
                        <p><strong>Status:</strong> {ticket.status}</p>
                        <p><strong>Priority:</strong> {ticket.priority}</p>
                        <p><strong>Category:</strong> {ticket.category}</p>
                        <p><strong>Client:</strong> {ticket.client?.name}</p>
                        <p><strong>Assigned to:</strong> {ticket.assignee?.name ?? 'Unassigned'}</p>
                    </div>

                    <div className="card text-sm">
                        <p className="whitespace-pre-line">{ticket.description}</p>
                    </div>

                    <Link href={route('tickets.index')} className="text-sm text-indigo-600 hover:underline">
                        ← Back
                    </Link>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}