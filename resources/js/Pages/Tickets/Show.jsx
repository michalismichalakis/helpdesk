import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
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


export default function Show({ ticket, comments, userNames, canDelete}) {
    
    const user = usePage().props.auth.user;
    const isAdmin = user.role === 'admin';
    const isAgent = user.role === 'agent';
    const isClient = user.role === 'client';
    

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
    const deleteComment = (commentId) => {
        router.delete(route('tickets.comments.destroy', [ticket.id, commentId]), {
            preserveScroll: true,
        });
    };

    const fileForm = useForm({ file: null });

    const uploadFile = (e) => {
        e.preventDefault();
        const fromElement = e.target;
        fileForm.post(route('tickets.attachments.store', ticket.id), {
            preserveScroll: true,
            onSuccess: () => {
                fileForm.reset();
                fromElement.reset();
            },
        });
    };

    const formatSize = (bytes) =>
        bytes < 1024 * 1024 ? `${Math.round(bytes / 1024)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
    
    const deleteTicket = () => {
        if (confirm(`Delete ticket #${ticket.id}? This also deletes its comments and files.`)) {
            router.delete(route('tickets.destroy', ticket.id));
        }
    };

    return (
        <AuthenticatedLayout 
            header={
                <div className="flex items-center justify-between">
                    <h2 className="page-title">Ticket #{ticket.id}</h2>
                    <div className="flex items-center gap-2">
                    {(isAdmin || isAgent) && (
                        <Link
                            href={route('tickets.edit' , ticket.id)}
                            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                        >
                            Update ticket
                        </Link>
                    )}
                    {canDelete && (
                        <button
                            type="button"
                            onClick={deleteTicket}
                            className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
                        >
                            Delete ticket
                        </button>
                    )}
                    </div>
                </div>
            }
        >
            <Head title={`Ticket #${ticket.id}`} />
            <div className="page">
                <div className="page-container space-y-4">
                    <Link href={route('tickets.index')} className="text-sm text-indigo-600 hover:underline">
                        ← Back
                    </Link>
                    <div className="card space-y-2 text-sm">
                        <p><strong>Title:</strong> {ticket.title}</p>
                        <p><strong>Status:</strong> {ticket.status}</p>
                        <p><strong>Priority:</strong> {ticket.priority}</p>
                        <p><strong>Category:</strong> {ticket.category}</p>
                        <p><strong>Client:</strong> {ticket.client?.name}</p>
                        <p><strong>Assigned to:</strong> {ticket.assignee?.name ?? 'Unassigned'}</p>
                    </div>
                    <div className="card text-sm">
                        <h3 className="mb-3 font-semibold text-gray-800 dark:text-gray-100">Files ({ticket.attachments.length})</h3>
                        {ticket.attachments.length === 0 ? (
                            <p className="text-gray-500 dark:text-gray-400">No files yet.</p>
                        ) : (
                            <ul className="space-y-3">
                                {ticket.attachments.map((a) => (
                                    <li key={a.id} className="flex items-center gap-3">
                                        <div className="flex-1">
                                            <p className="font-medium">{a.original_name}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                {formatSize(a.size)} · {a.user?.name} · {new Date(a.created_at).toLocaleString()}
                                            </p>
                                        </div>
                                        <a
                                            href={route('attachments.show', a.id)}
                                            target="_blank"
                                            className="text-indigo-600 hover:underline "
                                        >
                                            View
                                        </a>
                                        <a href={route('attachments.download', a.id)} className="text-indigo-600 hover:underline">
                                            Download
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <form onSubmit={uploadFile} className="mt-4 flex items-center gap-2">
                            <input
                                type="file"
                                onChange={(e) => fileForm.setData('file', e.target.files[0])}
                                className="flex-1 text-sm"
                            />
                            <PrimaryButton
                                className="shrink-0 bg-indigo-600 hover:bg-indigo-500 focus:bg-indigo-600 active:bg-indigo-700"
                                disabled={fileForm.processing || !fileForm.data.file}
                            >
                                Upload
                            </PrimaryButton>
                        </form>
                        {fileForm.errors.file && <p className="mt-2 text-sm text-red-600">{fileForm.errors.file}</p>}
                    </div>

                    <div className="card text-sm">
                        <p className="whitespace-pre-line">{ticket.description}</p>
                    </div>
                    <div className="card text-sm">
                        <h3 className="mb-2 font-semibold text-gray-800 dark:text-gray-100">History</h3>
                        {ticket.histories.length === 0 ? (
                            <p className="text-gray-500 dark:text-gray-400">No changes yet.</p>
                        ) : (
                            <ul className="space-y-1">
                                {ticket.histories.map((h) => (
                                    <li key={h.id}>
                                        <span className="text-gray-500 dark:text-gray-400">{new Date(h.created_at).toLocaleString()}</span>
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
                                <PrimaryButton className="bg-indigo-600 hover:bg-indigo-500" disabled={processing}>Add comment</PrimaryButton>                               
                            </div>
                            <InputError message={errors.body} className="mt-2" />                 
                        </form>
                    </div>
                    <div className="card text-sm">
                        {comments.data.length === 0 ? (
                            <p className="text-gray-500 dark:text-gray-400">No comments yet.</p>
                        ) : (
                            <ul className="space-y-3">
                        {comments.data.map((c) => (
                            <li key={c.id} className="rounded-md bg-gray-50 p-3 dark:bg-gray-700">
                                <div className="mb-1 text-xs text-gray-50 dark:text-gray-400">
                                    <strong className="text-gray-800 dark:text-gray-100">{c.user?.name}</strong>
                                    {' · '}
                                    {new Date(c.created_at).toLocaleString()}
                                </div>
                                <p className="whitespace-pre-line">{c.body}</p>
                                {(user.role == 'admin' || c.user_id === user.id) && (
                                    <button  
                                    type="button"
                                    className="text-sm text-red-600 hover:underline"
                                    onClick={() =>deleteComment(c.id)}
                                    >Delete</button>
                                )}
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