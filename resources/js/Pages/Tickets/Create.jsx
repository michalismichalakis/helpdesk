import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router, Link } from '@inertiajs/react';

const label = (value) => value.charAt(0).toUpperCase() + value.slice(1).replace('_', ' ');

export default function Create({ categories }) {
    const { data, setData, post, processing, errors } = useForm({
        title: '',
        description: '',
        category: categories[0],
        file: null,
    });


    const submit = (e) => {
        e.preventDefault();
        post(route('tickets.store'));
    };

    return (
        <AuthenticatedLayout header={<h2 className="page-title">New ticket</h2>}>
            <Head title="New ticket" />
            <div className="page">
                <div className="page-container space-y-4">
                    <Link href={route('tickets.index')} className="text-sm text-indigo-600 hover:underline">
                        ← Back
                    </Link>
                    <form onSubmit={submit} className="card space-y-6">
                        <div>
                            <InputLabel htmlFor="title" value="Title" />
                            <TextInput
                                id="title"
                                className="mt-1 block w-full dark:border-gray-600 dark:bg-gray-900 dark:text-gray-200"
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                isFocused
                            />
                            <InputError message={errors.title} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="description" value="Description" />
                            <textarea
                                id="description"
                                rows="5"
                                className="form-field"
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                            />
                            <InputError message={errors.description} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="category" value="Category" />
                            <select
                                id="category"
                                className="form-field"
                                value={data.category}
                                onChange={(e) => setData('category', e.target.value)}
                            >
                                {categories.map((c) => (
                                    <option key={c} value={c}>
                                        {label(c)}
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.category} className="mt-2" />
                        </div>

                        <div>
                            <InputLabel htmlFor="file" value="File (optional)" />
                            <input
                                id="file"
                                type="file"
                                className="mt-1 block w-full text-sm"
                                onChange={(e) => setData('file', e.target.files[0])}                            
                            />
                            <InputError message={errors.file} className="mt-2" />
                        </div>

                        <PrimaryButton className="bg-indigo-600 hover:bg-indigo-500" disabled={processing}>Create ticket</PrimaryButton>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}