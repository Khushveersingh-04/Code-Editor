import React, { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const Home = () => {
    const navigate = useNavigate();
    const [roomId, setRoomId] = useState('');
    const [username, setUsername] = useState('');

    const createNewRoom = (e) => {
        e.preventDefault();
        const id = uuidv4();
        setRoomId(id);
        toast.success('Created a new room');
    };

    const joinRoom = () => {
        if (!roomId || !username) {
            toast.error('ROOM ID & username is required');
            return;
        }

        // Redirect to EditorRoom and pass the username
        navigate(`/editor/${roomId}`, {
            state: {
                username,
            },
        });
    };

    const handleInputEnter = (e) => {
        if (e.code === 'Enter') {
            joinRoom();
        }
    };

    return (
        <div className="flex h-screen items-center justify-center bg-gray-900 text-white selection:bg-blue-500/30">
            <div className="text-center p-8 bg-gray-800/80 rounded-2xl shadow-2xl backdrop-blur-md border border-gray-700/50 max-w-md w-full relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-emerald-500"></div>
                
                <h1 className="text-4xl font-extrabold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
                    SyncCode
                </h1>
                <p className="text-gray-400 mb-8 font-medium">Real-time collaborative workspace</p>
                
                <div className="flex flex-col gap-4 text-left">
                    <div>
                        <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">Paste invitation ROOM ID</label>
                        <input 
                            type="text" 
                            placeholder="ROOM ID" 
                            value={roomId}
                            onChange={(e) => setRoomId(e.target.value)}
                            onKeyUp={handleInputEnter}
                            className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition shadow-inner font-mono text-sm"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">Guest Username</label>
                        <input 
                            type="text" 
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            onKeyUp={handleInputEnter}
                            placeholder="Your Name" 
                            className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700/50 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition shadow-inner"
                        />
                    </div>
                    
                    <button 
                        onClick={joinRoom}
                        className="w-full py-3 mt-4 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg transition-all shadow-[0_0_15px_rgba(59,130,246,0.5)] hover:shadow-[0_0_25px_rgba(59,130,246,0.6)] transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                        Join Room
                    </button>
                    
                    <div className="text-sm text-gray-400 mt-4 text-center">
                        If you don't have an invite then create &nbsp;
                        <button 
                            onClick={createNewRoom} 
                            className="text-emerald-400 hover:text-emerald-300 font-semibold underline underline-offset-4 transition"
                        >
                            new room
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
