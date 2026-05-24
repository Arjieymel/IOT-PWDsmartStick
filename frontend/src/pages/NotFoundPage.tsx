import { Link } from "react-router-dom";

const NotFoundPage = () => {
    return (
        <div className="p-4 sm:p-6">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-2xl font-semibold text-slate-900">Page not found</h1>
                <p className="mt-2 text-slate-600">The page you’re looking for doesn’t exist.</p>
                <div className="mt-6">
                    <Link
                        to="/"
                        className="inline-flex items-center justify-center rounded-2xl bg-slate-950 text-white px-4 py-2.5 text-sm font-semibold hover:opacity-95"
                    >
                        Go to home
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default NotFoundPage;

