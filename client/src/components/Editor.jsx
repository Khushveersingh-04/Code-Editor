import React, { useRef, useState } from 'react';
import MonacoEditor from '@monaco-editor/react';

const Editor = ({ socketRef, roomId, onCodeChange, onLanguageChange }) => {
    const editorRef = useRef(null);
    const [language, setLanguage] = useState('javascript');
    const [theme, setTheme] = useState('vs-dark');

    // Setup Monaco Editor defaults when mounted
    const handleEditorDidMount = (editor, monaco) => {
        editorRef.current = editor;

        let isInternalChange = false;

        editor.onDidChangeModelContent(() => {
            if (isInternalChange) return;
            const code = editor.getValue();
            onCodeChange(code);
        });
        
        // Expose a way to set external content
        if (socketRef.current) {
            socketRef.current.on('code_change', ({ code }) => {
                if (code !== null && editor.getValue() !== code) {
                    const position = editor.getPosition();
                    
                    isInternalChange = true;
                    editor.setValue(code);
                    editor.setPosition(position);
                    isInternalChange = false;
                }
            });
        }
    };

    return (
        <div className="flex-1 flex flex-col w-full h-full">
            {/* Tool bar for editor settings */}
            <div className="bg-[#242424] flex items-center justify-between px-4 py-2 border-b border-black/40">
                <div className="flex gap-2 items-center">
                    <span className="text-xs font-semibold text-gray-500 uppercase">Lang:</span>
                    <select 
                        className="bg-gray-800 text-sm text-gray-200 border border-gray-600 rounded px-2 py-1 focus:outline-none focus:border-blue-500"
                        value={language}
                        onChange={(e) => {
                            setLanguage(e.target.value);
                            if(onLanguageChange) onLanguageChange(e.target.value);
                        }}
                    >
                        <option value="javascript">JavaScript</option>
                        <option value="python">Python</option>
                        <option value="cpp">C++</option>
                        <option value="java">Java</option>
                    </select>
                </div>
            </div>
            {/* Monaco Container */}
            <div className="flex-1 w-full bg-[#1e1e1e]">
                <MonacoEditor
                    height="100%"
                    width="100%"
                    theme={theme}
                    language={language}
                    defaultValue="// Write your code here"
                    onMount={handleEditorDidMount}
                    options={{
                        minimap: { enabled: false },
                        fontSize: 16,
                        fontFamily: "'Fira Code', 'Inter', monospace",
                        wordWrap: 'on',
                        automaticLayout: true,
                        cursorStyle: 'line',
                        lineHeight: 24,
                    }}
                />
            </div>
        </div>
    );
};

export default Editor;
