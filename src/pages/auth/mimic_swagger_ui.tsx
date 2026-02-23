import { useState, useEffect } from 'react';
import { useAuth, useUser, SignOutButton } from '@clerk/clerk-react';

export default function MimicSwaggerUI() {
    const { getToken, isLoaded, isSignedIn } = useAuth();
    const { user } = useUser();
    const [response, setResponse] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    // Identity State
    const [currentIdentity, setCurrentIdentity] = useState<string>('Unknown');
    const [selectedIdentity, setSelectedIdentity] = useState<string>('client');

    // States for inputs
    const [projectId, setProjectId] = useState('');
    const [quoteId, setQuoteId] = useState('');
    const [payloadStr, setPayloadStr] = useState('{\n  "title": "Test Project",\n  "description": "This is a test project created from Mock Swagger UI",\n  "project_category": "Web Development",\n  "project_type": "fixed",\n  "estimated_budget": 10000,\n  "estimated_duration": 30,\n  "required_skills": ["React", "Python"]\n}');

    // Make sure your backend runs on port 8000
    const API_BASE = "http://localhost:8000/api/v1";

    const makeRequest = async (method: string, endpoint: string, body?: any) => {
        setLoading(true);
        setResponse(null);
        try {
            const token = await getToken();
            const headers: HeadersInit = {
                'Content-Type': 'application/json',
            };
            // Send token in Authorization header
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const res = await fetch(`${API_BASE}${endpoint}`, {
                method,
                headers,
                body: body ? JSON.stringify(body) : undefined,
            });

            let data;
            try {
                data = await res.json();
            } catch (e) {
                data = await res.text();
            }

            setResponse({
                status: res.status,
                ok: res.ok,
                data,
            });
            return { ok: res.ok, data };
        } catch (error: any) {
            setResponse({ error: error.message });
            return { ok: false, error: error.message };
        } finally {
            setLoading(false);
        }
    };

    // Auto-sync user on load if signed in
    useEffect(() => {
        if (isSignedIn && user) {
            handleSyncUser();
        }
    }, [isSignedIn, user]);

    const handleSyncUser = async () => {
        if (!user) return;

        const payload = {
            email: user.primaryEmailAddress?.emailAddress || "",
            first_name: user.firstName,
            last_name: user.lastName,
            image_url: user.imageUrl,
        };

        const res = await makeRequest('POST', '/users/sync', payload);
        if (res.ok && res.data) {
            setCurrentIdentity(res.data.identity_type);
        }
    };

    const handleUpdateIdentity = async () => {
        const payload = { identity_type: selectedIdentity };
        const res = await makeRequest('PATCH', '/users/identity', payload);
        if (res.ok && res.data) {
            setCurrentIdentity(res.data.identity_type);
            alert(`Identity updated to ${res.data.identity_type}!`);
        }
    };

    const handleCreateDraft = () => {
        try {
            const body = JSON.parse(payloadStr);
            makeRequest('POST', '/projects', body);
        } catch (e) {
            alert("Invalid JSON payload");
        }
    };

    const handleListProjects = () => makeRequest('GET', '/projects');

    const handleGetProject = () => {
        if (!projectId) return alert("Project ID required");
        makeRequest('GET', `/projects/${projectId}`);
    };

    const handleUpdateProject = () => {
        if (!projectId) return alert("Project ID required");
        try {
            const body = JSON.parse(payloadStr);
            makeRequest('PATCH', `/projects/${projectId}`, body);
        } catch (e) {
            alert("Invalid JSON payload");
        }
    };

    const handlePublishProject = () => {
        if (!projectId) return alert("Project ID required");
        makeRequest('POST', `/projects/${projectId}/publish`);
    };

    const handleCloseProject = () => {
        if (!projectId) return alert("Project ID required");
        makeRequest('POST', `/projects/${projectId}/close`);
    };

    const handleShortlistQuote = () => {
        if (!projectId || !quoteId) return alert("Project ID and Quote ID required");
        makeRequest('POST', `/projects/${projectId}/quotes/${quoteId}/shortlist`);
    };

    const handleAcceptQuote = () => {
        if (!projectId || !quoteId) return alert("Project ID and Quote ID required");
        makeRequest('POST', `/projects/${projectId}/quotes/${quoteId}/accept`);
    };

    const handleAssignProject = () => {
        if (!projectId) return alert("Project ID required");
        try {
            const body = JSON.parse(payloadStr);
            makeRequest('POST', `/projects/${projectId}/assign`, body);
        } catch (e) {
            alert("Invalid JSON payload (needs freelancer_id or team_id)");
        }
    };

    const handleCompleteProject = () => {
        if (!projectId) return alert("Project ID required");
        try {
            const body = JSON.parse(payloadStr);
            makeRequest('POST', `/projects/${projectId}/complete`, body);
        } catch (e) {
            alert("Invalid JSON payload (needs completion_score)");
        }
    };

    if (!isLoaded) {
        return <div className="flex h-screen items-center justify-center">Loading Auth...</div>;
    }

    if (!isSignedIn) {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50">
                <div className="text-center p-8 bg-white shadow rounded">
                    <h1 className="text-2xl font-bold mb-4 text-gray-800">You are not signed in</h1>
                    <a href="/auth/login" className="inline-block px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium">
                        Go to Login
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 lg:p-8 font-sans">
            <div className="max-w-6xl mx-auto bg-white rounded-lg shadow-sm p-6 border border-gray-200">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 pb-4 border-b border-gray-200 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">Mimic Swagger UI</h1>
                        <p className="text-gray-500 mt-2">Test APIs with Clerk JWT ({user?.primaryEmailAddress?.emailAddress})</p>
                    </div>
                    <div className="text-right flex flex-col items-end gap-2">
                        <div className="text-sm text-green-600 font-semibold flex items-center gap-2 bg-green-50 px-3 py-1 rounded-full border border-green-200">
                            <span className="w-2 h-2 rounded-full bg-green-500 inline-block animate-pulse"></span>
                            Session Active
                        </div>
                        <SignOutButton>
                            <button className="px-4 py-2 bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors border border-red-200 text-sm font-medium">
                                Sign Out
                            </button>
                        </SignOutButton>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Controls Section */}
                    <div className="space-y-6">

                        {/* Identity Management Panel */}
                        <div className="bg-indigo-50 p-5 rounded-md border border-indigo-200 shadow-sm">
                            <h2 className="text-lg font-bold mb-4 text-indigo-900 flex items-center gap-2">
                                <span className="w-1 h-5 bg-indigo-500 rounded-sm"></span> Identity Management
                            </h2>
                            <div className="flex items-center justify-between mb-4 bg-white p-3 rounded border border-indigo-100">
                                <span className="text-sm font-semibold text-gray-600">Current DB Identity:</span>
                                <span className="px-3 py-1 bg-indigo-100 text-indigo-700 font-bold rounded text-sm uppercase">{currentIdentity}</span>
                            </div>
                            <div className="flex gap-2 items-center">
                                <select
                                    value={selectedIdentity}
                                    onChange={(e) => setSelectedIdentity(e.target.value)}
                                    className="flex-1 p-2 bg-white border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 outline-none"
                                >
                                    <option value="client">Client (業主)</option>
                                    <option value="freelancer">Freelancer (接案者)</option>
                                    <option value="hybrid">Hybrid (雙重身分)</option>
                                </select>
                                <button onClick={handleUpdateIdentity} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded font-medium transition-colors">
                                    Update Identity
                                </button>
                                <button onClick={handleSyncUser} className="px-4 py-2 bg-white text-indigo-600 border border-indigo-300 hover:bg-indigo-50 rounded font-medium transition-colors" title="Force Sync Clerk to DB">
                                    Sync
                                </button>
                            </div>
                        </div>

                        <div className="bg-white p-5 rounded-md border border-gray-200 shadow-sm">
                            <h2 className="text-lg font-bold mb-4 text-gray-800 flex items-center gap-2">
                                <span className="w-1 h-5 bg-blue-500 rounded-sm"></span> Parameters
                            </h2>

                            <div className="mb-4">
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Project ID (Path Variable)</label>
                                <input
                                    type="text"
                                    value={projectId}
                                    onChange={(e) => setProjectId(e.target.value)}
                                    placeholder="Enter Project ID (e.g. for GET / PATCH / Publish / Close)"
                                    className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                />
                            </div>

                            <div className="mb-4">
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Quote ID (Path Variable)</label>
                                <input
                                    type="text"
                                    value={quoteId}
                                    onChange={(e) => setQuoteId(e.target.value)}
                                    placeholder="Enter Quote ID (e.g. for Shortlist / Accept)"
                                    className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded text-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1">Request Body (JSON)</label>
                                <textarea
                                    value={payloadStr}
                                    onChange={(e) => setPayloadStr(e.target.value)}
                                    className="w-full p-2.5 bg-gray-50 border border-gray-300 rounded font-mono text-xs text-gray-800 h-56 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all resize-y leading-relaxed"
                                />
                            </div>
                        </div>

                        <div className="bg-white p-5 rounded-md border border-gray-200 shadow-sm">
                            <h2 className="text-lg font-bold mb-4 text-gray-800 flex items-center gap-2">
                                <span className="w-1 h-5 bg-green-500 rounded-sm"></span> Endpoints
                            </h2>
                            <div className="space-y-3">
                                <button onClick={handleCreateDraft} className="w-full text-left px-4 py-3 bg-blue-50 hover:bg-blue-100 focus:ring-2 focus:ring-blue-500 border border-blue-200 rounded text-blue-700 font-semibold transition-colors flex justify-between items-center group outline-none">
                                    <div className="flex items-center gap-3">
                                        <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded w-14 text-center">POST</span>
                                        <span>/projects</span>
                                    </div>
                                    <span className="opacity-0 group-hover:opacity-100 text-xs text-blue-500">Creates Draft</span>
                                </button>

                                <button onClick={handleListProjects} className="w-full text-left px-4 py-3 bg-green-50 hover:bg-green-100 focus:ring-2 focus:ring-green-500 border border-green-200 rounded text-green-700 font-semibold transition-colors flex justify-between items-center group outline-none">
                                    <div className="flex items-center gap-3">
                                        <span className="bg-green-600 text-white text-xs px-2 py-1 rounded w-14 text-center">GET</span>
                                        <span>/projects</span>
                                    </div>
                                    <span className="opacity-0 group-hover:opacity-100 text-xs text-green-500">List all</span>
                                </button>

                                <button onClick={handleGetProject} className="w-full text-left px-4 py-3 bg-green-50 hover:bg-green-100 focus:ring-2 focus:ring-green-500 border border-green-200 rounded text-green-700 font-semibold transition-colors flex justify-between items-center group outline-none">
                                    <div className="flex items-center gap-3">
                                        <span className="bg-green-600 text-white text-xs px-2 py-1 rounded w-14 text-center">GET</span>
                                        <span>/projects/{`{id}`}</span>
                                    </div>
                                    <span className="opacity-0 group-hover:opacity-100 text-xs text-green-500">Needs ID</span>
                                </button>

                                <button onClick={handleUpdateProject} className="w-full text-left px-4 py-3 bg-yellow-50 hover:bg-yellow-100 focus:ring-2 focus:ring-yellow-500 border border-yellow-200 rounded text-yellow-700 font-semibold transition-colors flex justify-between items-center group outline-none">
                                    <div className="flex items-center gap-3">
                                        <span className="bg-yellow-600 text-white text-xs px-2 py-1 rounded w-14 text-center">PATCH</span>
                                        <span>/projects/{`{id}`}</span>
                                    </div>
                                    <span className="opacity-0 group-hover:opacity-100 text-xs text-yellow-500">Needs ID & Body</span>
                                </button>

                                <button onClick={handlePublishProject} className="w-full text-left px-4 py-3 bg-purple-50 hover:bg-purple-100 focus:ring-2 focus:ring-purple-500 border border-purple-200 rounded text-purple-700 font-semibold transition-colors flex justify-between items-center group outline-none">
                                    <div className="flex items-center gap-3">
                                        <span className="bg-purple-600 text-white text-xs px-2 py-1 rounded w-14 text-center">POST</span>
                                        <span>/projects/{`{id}`}/publish</span>
                                    </div>
                                    <span className="opacity-0 group-hover:opacity-100 text-xs text-purple-500">Draft -{'>'} Published</span>
                                </button>

                                <button onClick={handleCloseProject} className="w-full text-left px-4 py-3 bg-red-50 hover:bg-red-100 focus:ring-2 focus:ring-red-500 border border-red-200 rounded text-red-700 font-semibold transition-colors flex justify-between items-center group outline-none">
                                    <div className="flex items-center gap-3">
                                        <span className="bg-red-600 text-white text-xs px-2 py-1 rounded w-14 text-center">POST</span>
                                        <span>/projects/{`{id}`}/close</span>
                                    </div>
                                    <span className="opacity-0 group-hover:opacity-100 text-xs text-red-500">Cancels Project</span>
                                </button>

                                {/* Project State Progression Endpoints */}
                                <hr className="border-gray-200 my-4" />
                                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">State Transitions</h3>

                                <button onClick={handleShortlistQuote} className="w-full text-left px-4 py-3 bg-purple-50 hover:bg-purple-100 focus:ring-2 focus:ring-purple-500 border border-purple-200 rounded text-purple-700 font-semibold transition-colors flex justify-between items-center group outline-none mb-3">
                                    <div className="flex items-center gap-3">
                                        <span className="bg-purple-600 text-white text-xs px-2 py-1 rounded w-14 text-center">POST</span>
                                        <span className="truncate max-w-[200px] xl:max-w-[280px]">/projects/{`{id}`}/quotes/{`{qid}`}/shortlist</span>
                                    </div>
                                    <span className="opacity-0 group-hover:opacity-100 text-xs text-purple-500 text-right">Shortlist Bid</span>
                                </button>

                                <button onClick={handleAcceptQuote} className="w-full text-left px-4 py-3 bg-indigo-50 hover:bg-indigo-100 focus:ring-2 focus:ring-indigo-500 border border-indigo-200 rounded text-indigo-700 font-semibold transition-colors flex justify-between items-center group outline-none mb-3">
                                    <div className="flex items-center gap-3">
                                        <span className="bg-indigo-600 text-white text-xs px-2 py-1 rounded w-14 text-center">POST</span>
                                        <span className="truncate max-w-[200px] xl:max-w-[280px]">/projects/{`{id}`}/quotes/{`{qid}`}/accept</span>
                                    </div>
                                    <span className="opacity-0 group-hover:opacity-100 text-xs text-indigo-500 text-right">-{'>'} Negotiating</span>
                                </button>

                                <button onClick={handleAssignProject} className="w-full text-left px-4 py-3 bg-indigo-50 hover:bg-indigo-100 focus:ring-2 focus:ring-indigo-500 border border-indigo-200 rounded text-indigo-700 font-semibold transition-colors flex justify-between items-center group outline-none mb-3">
                                    <div className="flex items-center gap-3">
                                        <span className="bg-indigo-600 text-white text-xs px-2 py-1 rounded w-14 text-center">POST</span>
                                        <span>/projects/{`{id}`}/assign</span>
                                    </div>
                                    <span className="opacity-0 group-hover:opacity-100 text-xs text-indigo-500 text-right">-{'>'} Active</span>
                                </button>

                                <button onClick={handleCompleteProject} className="w-full text-left px-4 py-3 bg-emerald-50 hover:bg-emerald-100 focus:ring-2 focus:ring-emerald-500 border border-emerald-200 rounded text-emerald-700 font-semibold transition-colors flex justify-between items-center group outline-none">
                                    <div className="flex items-center gap-3">
                                        <span className="bg-emerald-600 text-white text-xs px-2 py-1 rounded w-14 text-center">POST</span>
                                        <span>/projects/{`{id}`}/complete</span>
                                    </div>
                                    <span className="opacity-0 group-hover:opacity-100 text-xs text-emerald-500 text-right">-{'>'} Complete</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Response Section */}
                    <div className="bg-[#1e1e1e] rounded-md shadow-xl flex flex-col h-full overflow-hidden border border-gray-800">
                        <div className="bg-[#2d2d2d] px-4 py-3 border-b border-[#3d3d3d] flex justify-between items-center">
                            <h2 className="text-sm font-bold text-gray-200">Server Response</h2>
                            {loading && <span className="text-xs text-blue-400 font-semibold flex items-center gap-2"><span className="w-4 h-4 rounded-full border-2 border-r-transparent border-blue-400 animate-spin"></span> Fetching...</span>}
                        </div>
                        <div className="p-4 flex-1 overflow-auto bg-[#1e1e1e]">
                            {response ? (
                                <div className="animate-in fade-in duration-200">
                                    <div className={`mb-4 inline-block px-3 py-1.5 rounded text-xs font-bold border ${response.ok || (response.status >= 200 && response.status < 300) ? 'bg-green-900/30 text-green-400 border-green-800' : 'bg-red-900/30 text-red-400 border-red-800'}`}>
                                        Status Code: {response.status || 'Client Error'}
                                    </div>
                                    <pre className="text-blue-300 font-mono text-[13px] leading-relaxed whitespace-pre-wrap break-all">
                                        {JSON.stringify(response.data || response.error, null, 2)}
                                    </pre>
                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-gray-500 font-mono text-sm opacity-60">
                                    {loading ? (
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-8 h-8 border-2 border-gray-600 border-t-gray-300 rounded-full animate-spin"></div>
                                            <p>Awaiting response...</p>
                                        </div>
                                    ) : (
                                        <div className="text-center">
                                            <svg className="w-12 h-12 mx-auto mb-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                            <p>No response yet.</p>
                                            <p className="text-xs mt-1">Click any endpoint to fire a request.</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
