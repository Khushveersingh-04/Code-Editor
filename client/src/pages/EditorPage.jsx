import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Navigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import axios from 'axios';
import { Users, Copy, LogOut, Play, TerminalSquare, AlertCircle } from 'lucide-react';
import { initSocket } from '../socket';
import Editor from '../components/Editor';

const EditorPage = () => {
    const socketRef = useRef(null);
    const codeRef = useRef(null);
    const location = useLocation();
    const { roomId } = useParams();
    const reactNavigator = useNavigate();
    
    const [clients, setClients] = useState([]);
    const [isSocketConnected, setIsSocketConnected] = useState(false);
    
    // Execution State
    const [language, setLanguage] = useState('javascript');
    const [output, setOutput] = useState('');
    const [isExecuting, setIsExecuting] = useState(false);
    const [isError, setIsError] = useState(false);

    useEffect(() => {
        const init = async () => {
            socketRef.current = await initSocket();
            socketRef.current.on('connect_error', (err) => handleErrors(err));
            socketRef.current.on('connect_failed', (err) => handleErrors(err));

            function handleErrors(e) {
                console.log('socket err', e);
                toast.error('Socket connection failed, try again later.');
                reactNavigator('/');
            }

            socketRef.current.emit('join_room', {
                roomId,
                username: location.state?.username,
            });

            socketRef.current.on('joined', ({ clients, username, socketId }) => {
                if (username !== location.state?.username) {
                    toast.success(`${username} joined the room.`);
                    console.log(`${username} joined`);
                }
                setClients(clients);
                
                if (username !== location.state?.username) {
                    socketRef.current.emit('sync_code', {
                        code: codeRef.current,
                        socketId,
                    });
                }
            });

            socketRef.current.on('disconnected', ({ socketId, username }) => {
                toast(`${username} left the room.`, { icon: '👋' });
                setClients((prev) => {
                    return prev.filter((client) => client.socketId !== socketId);
                });
            });

            setIsSocketConnected(true);
        };
        
        if (location.state?.username) {
            init();
        }

        return () => {
            if(socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current.off('joined');
                socketRef.current.off('disconnected');
            }
        };
    }, []);

    const copyRoomId = async () => {
        try {
            await navigator.clipboard.writeText(roomId);
            toast.success('Room ID has been copied to your clipboard');
        } catch (err) {
            toast.error('Could not copy the Room ID');
            console.error(err);
        }
    };

    const leaveRoom = () => {
        reactNavigator('/');
    };

    const runCode = async () => {
        if (!codeRef.current) return;
        
        setIsExecuting(true);
        setOutput('');
        setIsError(false);
        
        try {
            // Map C++ to cpp for piston
            let mappedLang = language;
            if (language === 'cpp') mappedLang = 'c++';

            const response = await axios.post('http://localhost:5000/api/execute', {
                language: mappedLang,
                version: "*",
                code: codeRef.current
            });

            const { run } = response.data;
            if (run.stderr !== '') {
                setIsError(true);
                setOutput(run.stderr);
            } else {
                setOutput(run.stdout);
            }
        } catch (error) {
            setIsError(true);
            setOutput(error.response?.data?.error || "Failed to execute code. Is the backend running?");
        } finally {
            setIsExecuting(false);
        }
    };

    if (!location.state) {
        return <Navigate to="/" />;
    }

    return (
        <div className="flex h-screen bg-gray-900 text-white overflow-hidden font-sans">
            <aside className="w-64 bg-[#111111] border-r border-gray-800 flex flex-col z-10 shadow-2xl shrink-0">
                <div className="p-5 border-b border-gray-800 bg-gradient-to-b from-[#1a1a1a] to-[#111111]">
                    <h2 className="text-2xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
                        SyncCode
                    </h2>
                    <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold mt-1">Workspace ID: {roomId.slice(0,6)}...</p>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex justify-between items-center bg-gray-800/30 px-2 py-1.5 rounded">
                        <span>Participants</span>
                        <div className="flex items-center gap-1 bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded text-[10px]">
                            <Users size={12} /> {clients.length}
                        </div>
                    </h3>
                    
                    <div className="space-y-2">
                        {clients.map((client) => (
                            <div key={client.socketId} className="flex items-center gap-3 bg-[#1a1a1a] hover:bg-[#222222] transition-colors p-2 rounded-lg border border-gray-800">
                                <div className="w-8 h-8 rounded shrink-0 bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center font-bold text-sm shadow-inner text-white border border-white/10">
                                    {client.username[0].toUpperCase()}
                                </div>
                                <span className="font-semibold text-gray-300 text-sm truncate">{client.username}</span>
                            </div>
                        ))}
                    </div>
                </div>
                
                <div className="p-4 flex flex-col gap-2 border-t border-gray-800 bg-[#161616]">
                    <button 
                        className="flex items-center justify-center gap-2 w-full py-2 bg-[#222222] hover:bg-[#2a2a2a] border border-gray-700 text-gray-300 hover:text-white rounded transition-colors font-semibold text-sm"
                        onClick={copyRoomId}
                    >
                        <Copy size={15} /> Copy Room ID
                    </button>
                    <button 
                        className="flex items-center justify-center gap-2 w-full py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 rounded transition-colors font-semibold text-sm"
                        onClick={leaveRoom}
                    >
                        <LogOut size={15} /> Leave Room
                    </button>
                </div>
            </aside>

            <main className="flex-1 flex flex-col min-w-0 bg-[#1e1e1e]">
                <header className="h-14 bg-[#111111] border-b border-gray-800 flex items-center justify-between px-6 shrink-0 z-10">
                    <div className="flex items-center gap-4">
                       <div className="flex flex-col">
                           <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">{language} File</span>
                           <div className="flex items-center gap-2 text-[10px] text-green-400 font-bold tracking-wide">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                                REAL-TIME SYNC
                           </div>
                       </div>
                    </div>
                    
                    <button 
                        onClick={runCode}
                        disabled={isExecuting || !isSocketConnected}
                        className={`flex items-center gap-2 px-5 py-2 transition-all rounded font-bold text-xs uppercase tracking-wider ${isExecuting ? 'bg-gray-700 cursor-not-allowed opacity-50' : 'bg-emerald-600 hover:bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.2)] hover:shadow-[0_0_25px_rgba(16,185,129,0.4)]'}`}
                    >
                        {isExecuting ? (
                            <>
                                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg> Executing
                            </>
                        ) : (
                            <><Play size={14} fill="currentColor" /> Run Code</>
                        )}
                    </button>
                </header>
                
                {/* Horizontal Splitter Layout for Editor / Terminal */}
                <div className="flex-1 flex flex-col h-full overflow-hidden">
                    <div className="flex-1 min-h-[40%]">
                        {isSocketConnected ? (
                            <Editor 
                                socketRef={socketRef} 
                                roomId={roomId} 
                                onLanguageChange={(l) => setLanguage(l)}
                                onCodeChange={(code) => {
                                    codeRef.current = code;
                                    socketRef.current.emit('code_change', {
                                        roomId,
                                        code,
                                    });
                                }} 
                            />
                        ) : (
                            <div className="flex-1 h-full text-gray-400 flex items-center justify-center bg-[#1e1e1e]">
                                <svg className="animate-spin h-8 w-8 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                            </div>
                        )}
                    </div>

                    {/* Output Terminal Area */}
                    <div className="h-64 shrink-0 bg-[#0a0a0a] border-t-2 border-[#111111] flex flex-col">
                        <div className="bg-[#111111] px-4 py-2 border-b border-[#222] flex items-center gap-2">
                            <TerminalSquare size={14} className="text-gray-400" />
                            <span className="text-xs font-bold text-gray-300 uppercase tracking-widest">Execution Output</span>
                        </div>
                        <div className={`flex-1 p-4 overflow-y-auto font-mono text-sm leading-relaxed ${isError ? 'text-red-400' : 'text-green-400'}`}>
                            {output || <span className="text-gray-600 italic">Click "Run Code" to view output here...</span>}
                            {isError && (
                                <div className="mt-4 flex items-center gap-2 text-red-500 bg-red-500/10 p-2 rounded text-xs border border-red-500/20">
                                    <AlertCircle size={14} /> Execution resulted in an error
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default EditorPage;
