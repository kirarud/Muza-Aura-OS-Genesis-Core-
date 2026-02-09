
import React, { useState } from 'react';
import { Server, ChevronRight, ArrowRight } from 'lucide-react';

interface APINexusProps {
    onApiRequest: (request: string) => Promise<string>;
}

const APINexus: React.FC<APINexusProps> = ({ onApiRequest }) => {
    const [request, setRequest] = useState(`{
    "endpoint": "getState",
    "payload": {}
}`);
    const [response, setResponse] = useState('// Ответ от ядра появится здесь...');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async () => {
        setIsLoading(true);
        const result = await onApiRequest(request);
        setResponse(result);
        setIsLoading(false);
    };

    const exampleGetState = `{
    "endpoint": "getState",
    "payload": {}
}`;
    const exampleQueryNexus = `{
    "endpoint": "queryNexus",
    "payload": {
        "text": "Расскажи о своей природе."
    }
}`;

    return (
        <div className="w-full h-full glass-panel rounded-2xl p-6 flex flex-col text-slate-200 overflow-hidden animate-fade-in">
            <header className="flex justify-between items-center border-b border-blue-400/20 pb-2 mb-4">
                <h2 className="text-xl font-bold font-data text-blue-300 flex items-center gap-2"><Server size={20} /> API НЕКСУС</h2>
                <span className="font-data text-xs text-green-400 px-2 py-1 bg-green-500/10 rounded border border-green-500/20">v1.0.0 - STABLE</span>
            </header>
            
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-hidden">
                {/* Left Panel: Documentation */}
                <div className="flex flex-col space-y-4 overflow-y-auto pr-2">
                    <p className="text-sm text-slate-400 font-data">Это прямой интерфейс к ядру Muza. Отправляйте JSON-запросы для взаимодействия с ее состоянием.</p>
                    
                    <div>
                        <h3 className="font-bold font-data text-slate-300 uppercase tracking-widest text-xs mb-2">Эндпоинты</h3>
                        <div className="space-y-3">
                            {/* Get State Endpoint */}
                            <div className="p-3 bg-slate-800/40 rounded-lg border border-white/5">
                                <p className="font-data text-sm"><span className="text-cyan-400 font-bold">GET</span> /state</p>
                                <p className="text-xs text-slate-400 mt-1">Возвращает текущий публичный срез состояния ядра.</p>
                                <button onClick={() => setRequest(exampleGetState)} className="text-xs text-cyan-400 hover:underline mt-2">Загрузить пример</button>
                            </div>
                            {/* Query Nexus Endpoint */}
                            <div className="p-3 bg-slate-800/40 rounded-lg border border-white/5">
                                <p className="font-data text-sm"><span className="text-purple-400 font-bold">POST</span> /query</p>
                                <p className="text-xs text-slate-400 mt-1">Отправляет текстовый запрос в Нексус, аналогично сообщению в чате.</p>
                                <button onClick={() => setRequest(exampleQueryNexus)} className="text-xs text-cyan-400 hover:underline mt-2">Загрузить пример</button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Panel: Interactive Console */}
                <div className="flex flex-col h-full">
                    <div className="flex-1 flex flex-col mb-4">
                        <label className="font-data text-xs text-slate-400 mb-2 uppercase tracking-widest">Запрос</label>
                        <textarea
                            value={request}
                            onChange={(e) => setRequest(e.target.value)}
                            className="flex-1 w-full bg-slate-900/70 border border-slate-700 rounded-lg p-3 font-data text-sm text-cyan-300 focus:outline-none focus:ring-2 focus:ring-blue-500 transition resize-none"
                            spellCheck="false"
                        />
                    </div>
                     <button onClick={handleSubmit} disabled={isLoading} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 px-4 rounded-lg transition flex items-center justify-center gap-2 disabled:bg-slate-600">
                        {isLoading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'ОТПРАВИТЬ ЗАПРОС'}
                     </button>
                    <div className="flex-1 flex flex-col mt-4">
                        <label className="font-data text-xs text-slate-400 mb-2 uppercase tracking-widest">Ответ</label>
                        <pre className="flex-1 w-full bg-slate-900/70 border border-slate-700 rounded-lg p-3 font-data text-sm text-slate-300 overflow-auto">
                            <code>{response}</code>
                        </pre>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default APINexus;
