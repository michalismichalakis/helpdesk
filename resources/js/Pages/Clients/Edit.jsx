import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';

const label = (value) => value.charAt(0).toUpperCase() + value.slice(1).replace('_', ' ');
const selectClass = 'rounded-md dark:bg-gray-900 border-gray-300 dark:border-gray-700 py-1 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500';

export default function Edit({ client }) {
    
    const { data, setData, processing, errors, put } = useForm({
        name: client.name,
        email: client.email,        
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('clients.update', client.id));
    };
    
    return (
        <AuthenticatedLayout 
            header={
                <div className="flex items-center justify-between">
                    <h2 className="page-title">Update client #{client.name}</h2>
                </div>
            }
        >
            <Head title={`Update client #${client.name}`} />
            <div className="page page-container space-y-4">
                <Link href={route('clients.index')} className="text-sm text-indigo-600 hover:underline">
                        ← Back
                    </Link>
                <form onSubmit={submit} className="card space-y-6">
                        <div>
                            <InputLabel htmlFor="name" value="Name" />
                            <TextInput
                                id="name"
                                type="text"
                                placeholder="Name"
                                className="mt-1 block w-full dark:border-gray-700 dark:bg-gray-900"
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
                                className="mt-1 block w-full dark:border-gray-700 dark:bg-gray-900"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                            />
                            <InputError message={errors.email} className="mt-2" />
                        </div>
                        <PrimaryButton className="bg-indigo-600 hover:bg-indigo-500" disabled={processing}>Update</PrimaryButton>
                    </form>
            </div>
        </AuthenticatedLayout>
    );
}