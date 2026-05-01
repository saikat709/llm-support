export default function StrictModePage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <h1 className="text-3xl font-bold mb-4">Strict Mode</h1>
            <p className="text-gray-300 max-w-xl text-center mb-6">
                Strict Mode enforces additional safety, compliance, and behavioral rules for all chat interactions. When enabled, the assistant will:
            </p>
            <ul className="list-disc text-left text-gray-200 mb-6">
                <li>Block unsafe or non-compliant responses</li>
                <li>Enforce all configured "DO" and "DONT" rules strictly</li>
                <li>Log all interactions for audit</li>
                <li>Restrict access to certain features as configured by admin</li>
            </ul>
            <div className="bg-yellow-900/60 border border-yellow-700 rounded-lg p-4 text-yellow-200">
                <strong>Coming soon:</strong> Admins will be able to toggle strict mode, configure enforcement levels, and view compliance logs here.
            </div>
        </div>
    );
}