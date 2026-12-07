import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';

export default function Edit({ agent }) {
    const { data, setData, put, processing, errors } = useForm({
        name: agent.name,
        email: agent.email,
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('agents.update', agent.id));
    };

    return (
        <AuthenticatedLayout header={<h2 className="page-title">Edit agent #{agent.name}</h2>}>
            <Head title={`Edit ${agent.name}`} />
            <div className="page page-container space-y-4">
                <Link href={route('agents.index')} className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">
                    ← Back
                </Link>

                <form onSubmit={submit} className="card space-y-6">
                    <div>
                        <InputLabel htmlFor="name" value="Name" />
                        <TextInput
                            id="name"
                            className="mt-1 block w-full dark:bg-gray-900 dark:text-white"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            isFocused
                        />
                        <InputError message={errors.name} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel htmlFor="email" value="Email" />
                        <TextInput
                            id="email"
                            type="email"
                            className="mt-1 block w-full dark:bg-gray-900 dark:text-white"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                        />
                        <InputError message={errors.email} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel htmlFor="password" value="New password (leave empty to keep the current one)" />
                        <TextInput
                            id="password"
                            type="password"
                            className="mt-1 block w-full dark:bg-gray-900 dark:text-white"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            autoComplete="new-password"
                        />
                        <InputError message={errors.password} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel htmlFor="password_confirmation" value="Confirm new password" />
                        <TextInput
                            id="password_confirmation"
                            type="password"
                            className="mt-1 block w-full dark:bg-gray-900 dark:text-white"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            autoComplete="new-password"
                        />
                    </div>

                    <PrimaryButton
                        className="bg-indigo-600 hover:bg-indigo-500 focus:bg-indigo-600 active:bg-indigo-700"
                        disabled={processing}
                    >
                        Save changes
                    </PrimaryButton>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}