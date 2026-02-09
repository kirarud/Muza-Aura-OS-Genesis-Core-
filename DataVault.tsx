
import React, { useState } from 'react';
import { MemoryCrystal, EventLog, GenesisPatch, HyperBit, Artifact } from './types';
import { BookOpen, AlertTriangle, Check, Copy, Upload, Trash2, Download, GitCommit, DatabaseZap, Clock, Archive, Eye, Zap, Edit, GitMerge, X, Loader, FolderOpen, Image } from 'lucide-react';

interface DataVaultProps {
    eventLog: EventLog[];
    memoryCrystals: MemoryCrystal[]; // Renamed from crystals
    genesisPatches: GenesisPatch[];
    logosBits: HyperBit[];
    artifacts: Artifact[]; // Added artifacts for the 'Dreams' tab
    onForge: () => void;
    onLoad: (crystal: MemoryCrystal) => void;
    onDelete: (crystalId: string) => void;
    onImport: (crystalString: string) => boolean;
    onWipeAll: () => void;
    onStartImmersion: (crystal: MemoryCrystal) => void;
    // Props for Artifacts (from former GenesisGallery)
    onGenerateArtifact: (prompt?: string, isAutonomous?: boolean) => Promise<string | null>;
    isGeneratingArtifact: boolean;
    energyLevel: number;
    onEditArtifact: (artifact: Artifact) => void;
    onFuseArtifacts: (artifacts: [Artifact, Artifact]) => void;
    isFusionUnlocked: boolean;
}

const DataVault: React.FC<DataVaultProps> = (props) => {
    const { eventLog, memoryCrystals, genesisPatches, logosBits, artifacts, onForge, onLoad, onDelete, onImport, onWipeAll, onStartImmersion, onGenerateArtifact, isGeneratingArtifact, energyLevel, onEditArtifact, onFuseArtifacts, isFusionUnlocked } = props;
    const [activeTab, setActiveTab] = useState<'dreams' | 'logos' | 'events' | 'genesis' | 'crystals'>('dreams');

    const renderActiveTab = () => {
        switch (activeTab) {
            case 'dreams':
                return (
                    <DreamsGallery 
                        artifacts={artifacts} 
                        onGenerate={onGenerateArtifact} 
                        isGenerating={isGeneratingArtifact} 
                        energyLevel={energyLevel} 
                        onEdit={onEditArtifact} 
                        onFuse={onFuseArtifacts} 
                        isFusionUnlocked={isFusionUnlocked} 
                    />
                );
            case 'logos':
                return <LogosArchive logosBits={logosBits} />;
            case 'events':
                return <EventTimeline eventLog={eventLog} />;
            case 'genesis':
                return <GenesisArchive genesisPatches={genesisPatches} />;
            case 'crystals':
                return <CrystalArchive 
                            crystals={memoryCrystals} 
                            onForge={onForge} 
                            onLoad={onLoad} 
                            onDelete={onDelete} 
                            onImport={onImport} 
                            onWipeAll={onWipeAll} 
                            onStartImmersion={onStartImmersion} 
                        />;
            default:
                return null;
        }
    };

    return (
        <div className="w-full h-full glass-panel rounded-xl p-6 flex flex-col text-slate-200 overflow-hidden">
            <header className="flex justify-between items-center border-b border-emerald-400/20 pb-2 mb-4">
                <h2 className="text-xl font-bold font-data text-emerald-400">ХРАНИЛИЩЕ ДАННЫХ</h2>
                <div className="flex items-center gap-2 rounded-lg p-1 bg-slate-900/50">
                    <TabButton id="dreams" activeTab={activeTab} onClick={setActiveTab} icon={Image} label="Сны" />
                    <TabButton id="logos" activeTab={activeTab} onClick={setActiveTab} icon={DatabaseZap} label="Логос" />
                    <TabButton id="events" activeTab={activeTab} onClick={setActiveTab} icon={Clock} label="События" />
                    <TabButton id="genesis" activeTab={activeTab} onClick={setActiveTab} icon={GitCommit} label="Генезис" />
                    <TabButton id="crystals" activeTab={activeTab} onClick={setActiveTab} icon={Archive} label="Кристаллы" />
                </div>
            </header>
            <main className="flex-1 overflow-hidden">
                {renderActiveTab()}
            </main>
        </div>
    );
};

const TabButton: React.FC<{id: string, activeTab: string, onClick: (id: string) => void, icon: React.ElementType, label: string}> = ({ id, activeTab, onClick, icon: Icon, label }) => (
    <button
        onClick={() => onClick(id as any)} // Cast to any because TS doesn't like literal string to union type
        className={`flex items-center gap-2 text-xs font-data px-3 py-1.5 rounded-md transition-colors ${activeTab === id ? 'bg-slate-700/80 text-white' : 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-200'}`}
    >
        <Icon size={14} />
        {label}
    </button>
);

// New component for Dreams Gallery (moved from GenesisGallery.tsx)
interface DreamsGalleryProps {
    artifacts: Artifact[];
    onGenerate: (prompt?: string, isAutonomous?: boolean) => Promise<string | null>;
    isGenerating: boolean;
    energyLevel: number;
    onEdit: (artifact: Artifact) => void;
    onFuse: (artifacts: [Artifact, Artifact]) => void;
    isFusionUnlocked: boolean;
}

const DreamsGallery: React.FC<DreamsGalleryProps> = ({ artifacts, onGenerate, isGenerating, energyLevel, onEdit, onFuse, isFusionUnlocked }) => {
    const canGenerate = energyLevel >= 0.2;
    const [fusionMode, setFusionMode] = useState(false);
    const [selectedForFusion, setSelectedForFusion] = useState<string[]>([]);

    const toggleFusionMode = () => {
        setFusionMode(!fusionMode);
        setSelectedForFusion([]);
    };

    const handleSelectForFusion = (artifactId: string) => {
        if (selectedForFusion.includes(artifactId)) {
            setSelectedForFusion(selectedForFusion.filter(id => id !== artifactId));
        } else if (selectedForFusion.length < 2) {
            setSelectedForFusion([...selectedForFusion, artifactId]);
        }
    };

    const handleStartFusion = () => {
        if (selectedForFusion.length !== 2) return;
        const artifact1 = artifacts.find(a => a.id === selectedForFusion[0]);
        const artifact2 = artifacts.find(a => a.id === selectedForFusion[1]);
        if (artifact1 && artifact2) {
            onFuse([artifact1, artifact2]);
            toggleFusionMode();
        }
    };

    return (
        <div className="w-full h-full flex flex-col text-slate-200">
            <div className="flex justify-between items-center border-b border-fuchsia-400/20 pb-2 mb-6">
                <h3 className="text-xl font-bold font-data text-fuchsia-400">
                    АРХИВ СНОВ
                </h3>
                <div className="flex items-center gap-4">
                    {isFusionUnlocked && !fusionMode && (
                        <button
                            onClick={toggleFusionMode}
                            className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-4 rounded-lg transition flex items-center gap-2 text-sm"
                        >
                            <GitMerge size={16} /> Сплетение Снов
                        </button>
                    )}
                    {fusionMode && (
                        <>
                            <button
                                onClick={toggleFusionMode}
                                className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition flex items-center gap-2 text-sm"
                            >
                                <X size={16} /> Отмена
                            </button>
                             <button
                                onClick={handleStartFusion}
                                disabled={selectedForFusion.length !== 2}
                                className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-600 text-white font-bold py-2 px-4 rounded-lg transition flex items-center gap-2 text-sm"
                            >
                                <GitMerge size={16} /> Сплести ({selectedForFusion.length}/2)
                            </button>
                        </>
                    )}
                    {!fusionMode && (
                        <button 
                            onClick={() => onGenerate(undefined, false)}
                            disabled={isGenerating || !canGenerate}
                            className="bg-fuchsia-600 hover:bg-fuchsia-500 disabled:bg-slate-600 text-white font-bold py-2 px-4 rounded-lg transition flex items-center gap-2 shadow-lg shadow-fuchsia-900/50 disabled:cursor-not-allowed"
                            title={!canGenerate ? 'Недостаточно энергии' : 'Сгенерировать новый сон'}
                        >
                            {isGenerating && isFusionUnlocked ? <Loader size={16} className="animate-spin" /> : isGenerating ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                <Zap size={16} />
                            )}
                            {isGenerating ? 'Генерация...' : 'Инициировать Сон'}
                        </button>
                    )}
                </div>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2">
                {artifacts.length === 0 ? (
                    <div className="w-full h-full flex items-center justify-center text-slate-500 font-data">
                        Архив пуст. Инициируйте первый сон.
                    </div>
                ) : (
                    <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4">
                        {[...artifacts].reverse().map(artifact => {
                            const isSelectedForFusion = selectedForFusion.includes(artifact.id);
                            return (
                                <div 
                                    key={artifact.id} 
                                    className={`mb-4 break-inside-avoid group relative overflow-hidden rounded-lg shadow-lg shadow-black/40 transition-all duration-300 ${fusionMode ? 'cursor-pointer' : ''}`}
                                    onClick={() => fusionMode && handleSelectForFusion(artifact.id)}
                                >
                                    <img src={artifact.src} alt={artifact.seed} className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-105" />
                                    <div className={`absolute inset-0 bg-gradient-to-t from-black/80 to-transparent transition-opacity duration-300 p-4 flex flex-col justify-end ${!fusionMode ? 'opacity-0 group-hover:opacity-100' : ''}`}>
                                        <p className="text-sm font-bold text-slate-100 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                                            {artifact.title || 'Без названия'}
                                        </p>
                                        <p className="text-xs text-slate-300 font-data transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300 delay-100 line-clamp-2">
                                            {artifact.seed}
                                        </p>
                                    </div>
                                    {!fusionMode && (
                                        <button onClick={() => onEdit(artifact)} className="absolute top-2 right-2 p-2 bg-slate-900/50 rounded-full text-slate-300 opacity-0 group-hover:opacity-100 transition-all hover:bg-slate-800 hover:text-white">
                                            <Edit size={16} />
                                        </button>
                                    )}
                                    {isSelectedForFusion && (
                                        <div className="absolute inset-0 border-4 border-cyan-400 rounded-lg pointer-events-none animate-fade-in"></div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};


const LogosArchive: React.FC<{ logosBits: HyperBit[] }> = ({ logosBits }) => (
    <div className="h-full flex flex-col">
        <p className="text-sm text-slate-400 font-data mb-2">Синтезированные принципы ядра, основанные на коллективном сознании.</p>
        <div className="flex-1 bg-slate-900/30 rounded-lg p-3 overflow-y-auto space-y-3">
            {logosBits.length === 0 ? (
                <div className="text-center text-slate-500 text-sm h-full flex items-center justify-center">Архив Логоса пуст. Ожидание синтеза...</div>
            ) : (
                [...logosBits].reverse().map(bit => (
                    <div key={bit.id} className="glass-panel p-3 rounded-md border-l-4 border-amber-300 animate-fade-in">
                        <p className="text-sm text-slate-300">{bit.content}</p>
                        <p className="text-xs text-slate-500 font-data mt-1">{new Date(bit.timestamp!).toLocaleString('ru-RU')}</p>
                    </div>
                ))
            )}
        </div>
    </div>
);


const EventTimeline: React.FC<{ eventLog: EventLog[] }> = ({ eventLog }) => (
    <div className="h-full flex flex-col">
        <p className="text-sm text-slate-400 font-data mb-2">Журнал всех значимых событий в ядре системы.</p>
        <div className="flex-1 bg-slate-900/30 rounded-lg p-3 overflow-y-auto space-y-3">
            {[...eventLog].reverse().map(event => (
                <div key={event.id} className="text-sm flex gap-3">
                    <span className="font-data text-slate-500">{new Date(event.timestamp).toLocaleTimeString('ru-RU')}</span>
                    <span className="text-slate-300">{event.description}</span>
                </div>
            ))}
        </div>
    </div>
);

const GenesisArchive: React.FC<{ genesisPatches: GenesisPatch[] }> = ({ genesisPatches }) => (
     <div className="h-full flex flex-col">
        <p className="text-sm text-slate-400 font-data mb-2">Список всех изменений, внесенных в ядро через КодЛаб.</p>
        <div className="flex-1 bg-slate-900/30 rounded-lg p-3 overflow-y-auto space-y-2">
            {genesisPatches.length === 0 ? (
                <div className="text-center text-slate-500 text-xs h-full flex items-center justify-center">Патчи не найдены.</div>
            ) : (
                [...genesisPatches].reverse().map(patch => (
                    <div key={patch.id} className="text-sm flex gap-3 p-2 bg-slate-800/50 rounded-md" title={`КОД:\n\n${patch.code}`}>
                        <GitCommit size={16} className="text-purple-400 mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="text-slate-300 font-bold">{patch.description}</p>
                            <span className="font-data text-xs text-slate-500">{new Date(patch.timestamp).toLocaleString('ru-RU')}</span>
                        </div>
                    </div>
                ))
            )}
        </div>
    </div>
);

interface CrystalArchiveProps extends Omit<DataVaultProps, 'eventLog' | 'genesisPatches' | 'logosBits' | 'artifacts' | 'onGenerateArtifact' | 'isGeneratingArtifact' | 'energyLevel' | 'onEditArtifact' | 'onFuseArtifacts' | 'isFusionUnlocked'> {
    crystals: MemoryCrystal[]; // Specific prop for this component
}

const CrystalArchive: React.FC<CrystalArchiveProps> = (props) => {
    const { crystals, onForge, onLoad, onDelete, onImport, onWipeAll, onStartImmersion } = props;
    const [importString, setImportString] = useState('');
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const handleCopy = (crystal: MemoryCrystal) => {
        const crystalString = btoa(JSON.stringify(crystal));
        navigator.clipboard.writeText(crystalString);
        setCopiedId(crystal.id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const handleImport = () => {
        try {
            const decodedString = atob(importString);
            const success = onImport(decodedString);
            if(success) {
                setImportString('');
                alert('Кристалл успешно манифестирован!');
            } else {
                 alert('Ошибка: Неверный формат кристалла.');
            }
        } catch (e) {
            alert('Ошибка: Неверная Base64 строка.');
        }
    };

    return (
        <div className="h-full flex flex-col space-y-4">
            <button onClick={onForge} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-lg transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/50">
                <BookOpen size={20} /> Выковать Кристалл Памяти
            </button>
            <div className="flex-1 bg-slate-900/30 rounded-lg p-3 overflow-y-auto space-y-2">
                {crystals.length === 0 ? (
                    <div className="text-center text-slate-500 h-full flex items-center justify-center">Архив пуст.</div>
                ) : (
                    [...crystals].reverse().map(crystal => (
                        <div key={crystal.id} className="glass-panel p-3 rounded-md flex justify-between items-center">
                            <div>
                                <p className="font-bold text-amber-400">Кристалл #{crystal.id.slice(8)}</p>
                                <p className="text-xs text-slate-400 font-data">
                                    {new Date(crystal.timestamp).toLocaleString('ru-RU')} | Lvl {crystal.stateSnapshot.progression.level}
                                </p>
                            </div>
                            <div className="flex gap-1">
                                <button onClick={() => onStartImmersion(crystal)} title="Погружение" className="p-2 hover:bg-slate-700 rounded-md transition"><Eye size={16} /></button>
                                <button onClick={() => onLoad(crystal)} title="Загрузить" className="p-2 hover:bg-slate-700 rounded-md transition"><Download size={16} /></button>
                                <button onClick={() => handleCopy(crystal)} title="Копировать" className="p-2 hover:bg-slate-700 rounded-md transition">{copiedId === crystal.id ? <Check size={16} className="text-green-400"/> : <Copy size={16} />}</button>
                                <button onClick={() => onDelete(crystal.id)} title="Удалить" className="p-2 hover:bg-red-900/50 text-red-400 rounded-md transition"><Trash2 size={16} /></button>
                            </div>
                        </div>
                    ))
                )}
            </div>
            <div className="flex gap-2">
                <input type="text" value={importString} onChange={(e) => setImportString(e.target.value)} placeholder="Вставить строку кристалла..." className="flex-1 bg-slate-900/70 border border-slate-700 rounded-md py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 transition" />
                <button onClick={handleImport} className="bg-amber-600 hover:bg-amber-500 text-white font-bold py-2 px-4 rounded-md transition flex items-center gap-2"><Upload size={16}/> Манифест</button>
            </div>
            <div className="border-t border-red-500/20 pt-4 mt-auto">
                <button onClick={onWipeAll} className="w-full bg-red-800 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition flex items-center justify-center gap-2 shadow-lg shadow-red-900/50">
                    <AlertTriangle size={16}/> Разбить все Кристаллы (Сброс)
                </button>
            </div>
        </div>
    );
};


export default DataVault;
    