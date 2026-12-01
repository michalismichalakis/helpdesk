import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('clients.store'));
    };

    return (
        <AuthenticatedLayout header={<h2 className="page-title">New client</h2>}>
            <Head title="New client" />
            <div className="page page-container space-y-4">
                <Link href={route('clients.index')} className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">
                    ← Back
                </Link>
                <form onSubmit={submit} className="card space-y-6">
                    <div>
                        <InputLabel htmlFor="name" value="Name" />
                        <TextInput
                            id="name"
                            type="text"
                            className="mt-1 block w-full dark:border-gray-600 dark:bg-gray-900 dark:text-gray-200"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            isFocused
                        />
                        <InputError message={errors.name} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel htmlFor="email" value="Email (optional)" />
                        <TextInput
                            id="email"
                            type="email"
                            className="mt-1 block w-full dark:border-gray-600 dark:bg-gray-900 dark:text-gray-200"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                        />
                        <InputError message={errors.email} className="mt-2" />
                    </div>

                    <PrimaryButton
                        className="bg-indigo-600 hover:bg-indigo-500 focus:bg-indigo-600 active:bg-indigo-700"
                        disabled={processing}
                    >
                        Create client
                    </PrimaryButton>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}