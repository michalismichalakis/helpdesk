import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage, useForm } from '@inertiajs/react';

const label = (value) => value.charAt(0).toUpperCase() + value.slice(1).replace('_', ' ');

function Pagination({ links }) {

    if (!links || links.length <= 2) return null;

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


export default function Show({ ticket, comments, userNames}) {
    
    const user = usePage().props.auth.user;
    const isAdmin = user.role === 'admin';
    const isAgent = user.role === 'agent';
    

    const { data, setData, post, processing, errors } = useForm({
        body: '',
    });
    const display = (h, value) => {
        if (value === null || value === '') return '—';
        return h.field === 'assigned_to' ? (userNames[value] ?? `#${value}`) : value;
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('tickets.comments.store', ticket.id), {
            preserveScroll: true,
            onSuccess: () => setData('body', ''),
        });
    };
    const submite = (e) => {
        e.preventDefault();
        post(route('tickets.comments.destroy', comment.id), {
            preserveScroll: true,
        });
    };
    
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
                    <div className="card text-sm">
                        <h3 className="mb-2 font-semibold text-gray-800">History</h3>
                        {ticket.histories.length === 0 ? (
                            <p className="text-gray-500">No changes yet.</p>
                        ) : (
                            <ul className="space-y-1">
                                {ticket.histories.map((h) => (
                                    <li key={h.id}>
                                        <span className="text-gray-500">{new Date(h.created_at).toLocaleString()}</span>
                                        {' · '}
                                        <strong>{h.user?.name ?? 'Unknown'}</strong> changed <strong>{h.field}</strong> from{' '}
                                        <em>{display(h, h.old)}</em> to <em>{display(h, h.new)}</em>
                                    </li>
                                ))}
                            </ul>
                        )}

                    </div>
                    <div className="card text-sm">
                        <form onSubmit={submit}>
                            <div className="flex items-center gap-2">
                                <InputLabel htmlFor="body"/>
                                <textarea
                                    id="body"
                                    rows="1"
                                    placeholder="Add a comment..."
                                    className="form-field mt-1 flex-1"
                                    value={data.body}
                                    onChange={(e) => setData('body', e.target.value)}
                                /> 
                                <PrimaryButton disabled={processing}>Add comment</PrimaryButton>                               
                            </div>
                            <InputError message={errors.body} className="mt-2" />                 
                        </form>
                    </div>
                    <div className="card text-sm">
                        {comments.data.length === 0 ? (
                            <p className="text-gray-500">No comments yet.</p>
                        ) : (
                            <ul className="space-y-3">
                        {comments.data.map((c) => (
                            <li key={c.id} className="rounded-md bg-gray-50 p-3">
                                <div className="mb-1 text-xs text-gray-500">
                                    <strong className="text-gray-800">{c.user?.name}</strong>
                                    {' · '}
                                    {new Date(c.created_at).toLocaleString()}
                                </div>
                                <p className="whitespace-pre-line">{c.body}</p>
                                <form onSubmit={submite} className="m-0 max-w-none">
                                    <button className="text-sm text-red-600">Delete</button>
                                </form>
                            </li>
                        ))}
                            </ul>
                       )}
                          <Pagination links={comments.links} />                                         
                    </div> 
                </div>
            </div>
        </AuthenticatedLayout>
    );
}