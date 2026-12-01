import { Head, Link, usePage } from '@inertiajs/react';
import ThemeToggle from '@/Components/ThemeToggle';

export default function Welcome() {
    const user = usePage().props.auth.user;

    return (
        <>
            <Head title="Welcome" />

            <div className="relative flex min-h-screen items-center justify-center bg-gray-100 px-4 dark:bg-gray-900">
                <div className="absolute right-4 top-4">
                    <ThemeToggle />
                </div>
                <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-gray-800 p-10 text-center shadow-md">
                    <h1 className="text-3xl font-semibold text-gray-900 dark:text-gray-100">Welcome</h1>
                    <p className="mt-2 text-gray-500 dark:text-gray-400">Ticket managing system</p>

                    <div className="mt-8 flex gap-3">
                        {user ? (
                            <Link
                                href={route('dashboard')}
                                className="flex-1 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
                            >
                                Go to dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={route('login')}
                                    className="flex-1 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
                                >
                                    Log in
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
                                >
                                    Register
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}