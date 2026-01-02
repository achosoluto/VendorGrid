import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Search, Activity, Network, Layers, Info, HardDrive, Plus, CheckCircle, Loader } from 'lucide-react';
import * as ReactWindow from 'react-window';
const { FixedSizeList } = ReactWindow;
import { ListChildComponentProps } from 'react-window';
import { AutoSizer } from 'react-virtualized-auto-sizer';
import { FileEntry } from '../types';
import MockBadge from './MockBadge';
import { omniDriveService } from '../services/omniDriveService';
import { db } from '../services/db';
import { ErrorBoundary } from './ErrorBoundary';

const Row = ({ index, style, data }: ListChildComponentProps<FileEntry[]>) => {
  const file = data[index];
  return (
    <div style={style} className="px-2 py-2">
      <div className="flex items-center justify-between p-3 bg-cerebro-surface/50 border border-cerebro-border rounded-lg hover:bg-cerebro-surface/70 transition-colors h-full">
        <div className="flex items-center gap-3 overflow-hidden">
          {file.indexed ? (
            <CheckCircle size={16} className="text-green-400 flex-shrink-0" />
          ) : (
            <Loader size={16} className="text-yellow-400 animate-spin flex-shrink-0" />
          )}
          <div className="min-w-0">
            <div className="text-sm font-mono text-cerebro-text truncate">{file.name}</div>
            <div className="text-[10px] text-cerebro-dim truncate">{file.type} • {(file.size / 1024).toFixed(1)} KB</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const KnowledgeBase: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [isScanning, setIsScanning] = useState(false);

  // Fetch files from DB on mount and on changes
  useEffect(() => {
    const loadFiles = async () => {
      const allFiles = await db.files.toArray();
      setFiles(allFiles);
    };
    loadFiles();

  }, []);

  // Search logic using OmniDriveService
  const [filteredFiles, setFilteredFiles] = useState<FileEntry[]>([]);

  useEffect(() => {
    const performSearch = async () => {
      if (!searchQuery.trim()) {
        setFilteredFiles(files);
        return;
      }

      const results = await omniDriveService.search(searchQuery);
      // Results from MiniSearch have 'id' which corresponds to FileEntry.id
      const foundFileIds = new Set(results.map((r: any) => r.id));
      const foundFiles = files.filter(f => foundFileIds.has(f.id));
      setFilteredFiles(foundFiles);
    };

    performSearch();
  }, [searchQuery, files]);

  const handleMountDrive = async () => {
    setIsScanning(true);
    await omniDriveService.mountSubstrate();
    const allFiles = await db.files.toArray();
    setFiles(allFiles);
    setIsScanning(false);
  };

  return (
    <ErrorBoundary>
      <div className="flex h-full w-full bg-cerebro-bg relative overflow-hidden text-cerebro-text font-sans">

        {/* Top Bar */}
        <div className="absolute top-0 left-0 right-0 h-10 bg-cerebro-surface/80 border-b cerebro-border backdrop-blur-md z-20 flex items-center justify-end px-6">
          <button
            onClick={handleMountDrive}
            disabled={isScanning}
            className="flex items-center gap-2 px-3 py-1 bg-purple-600/20 hover:bg-purple-600/40 border border-purple-500/30 rounded text-[10px] font-mono uppercase tracking-widest transition-all disabled:opacity-50"
          >
            {isScanning ? <Activity size={12} className="animate-spin" /> : <Plus size={12} />}
            {isScanning ? 'Scanning...' : 'Mount Substrate'}
          </button>
        </div>

        {/* File List */}
        <div className="flex-1 overflow-hidden p-6 pt-16 flex flex-col">
          {filteredFiles.length === 0 && !isScanning ? (
            <div className="text-center animate-in fade-in duration-1000 mt-20">
              <HardDrive size={48} className="mx-auto text-cerebro-dim mb-4 opacity-20" />
              <h3 className="text-cerebro-dim font-mono text-sm uppercase tracking-[0.2em]">No Substrates Mounted</h3>
              <p className="text-[10px] text-gray-600 mt-2">Click 'Mount Substrate' to begin indexing local knowledge.</p>
            </div>
          ) : (
            <AutoSizer>
              {({ height, width }) => (
                <FixedSizeList
                  height={height}
                  width={width}
                  itemCount={filteredFiles.length}
                  itemSize={72}
                  itemData={filteredFiles}
                  className="custom-scrollbar"
                >
                  {Row}
                </FixedSizeList>
              )}
            </AutoSizer>
          )}
        </div>

        {/* 3. SEMANTIC DRIFT SIDEBAR */}
        <div className="w-80 border-l border-cerebro-border bg-cerebro-surface/30 backdrop-blur-xl p-6 flex flex-col gap-8 z-30 shadow-[-10px_0_30px_rgba(0,0,0,0.5)]">
          <div>
            <h3 className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-cerebro-dim mb-6 flex items-center gap-2">
              <Layers size={14} className="text-purple-400" /> Omni-Drive Health
            </h3>

            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-mono uppercase tracking-widest">
                  <span className="text-gray-400">Indexed Files</span>
                  <span className="text-purple-400">{files.length}</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500 w-[100%] transition-all duration-1000" style={{ width: `${Math.min(100, (files.length / 100) * 100)}%` }} />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-[10px] font-mono uppercase tracking-widest">
                  <span className="text-gray-400">Search Ready</span>
                  <span className="text-blue-400">{files.filter(f => f.indexed).length} / {files.length}</span>
                </div>
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${files.length > 0 ? (files.filter(f => f.indexed).length / files.length) * 100 : 0}%` }} />
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-cerebro-dim mb-4 flex items-center gap-2">
              <Network size={14} className="text-blue-400" /> Recent Files
            </h3>
            <div className="space-y-3 overflow-y-auto max-h-[300px] custom-scrollbar pr-2">
              {files.slice(0, 8).map(file => (
                <div key={file.id} className="group cursor-default">
                  <div className="flex justify-between items-end mb-1">
                    <span className={`text-[10px] transition-colors uppercase tracking-tighter truncate max-w-[150px] ${searchQuery && file.name.toLowerCase().includes(searchQuery.toLowerCase()) ? 'text-purple-400 font-bold' : 'text-gray-400'
                      }`}>{file.name}</span>
                    <span className="text-[8px] font-mono text-cerebro-dim">{(file.size / 1024).toFixed(1)} KB</span>
                  </div>
                  <div className="h-0.5 w-full bg-white/5 group-hover:bg-white/10 transition-colors" />
                </div>
              ))}
              {files.length === 0 && <span className="text-[10px] text-gray-600 font-mono">No files indexed.</span>}
            </div>
          </div>

          <div className="mt-auto">
            <div className="p-4 bg-purple-900/10 border border-purple-500/20 rounded-lg">
              <div className="flex items-center gap-2 text-purple-400 mb-2">
                <Info size={14} />
                <span className="text-[10px] font-bold uppercase tracking-wider">Local Substrate</span>
              </div>
              <p className="text-[10px] text-gray-300 leading-relaxed font-mono">
                Omni-Drive is indexing your local files for semantic retrieval. No data leaves your machine.
              </p>
            </div>
          </div>
        </div>

        {/* 4. SEMANTIC QUERY (FILTER) */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full max-w-lg px-6 z-40">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-purple-600/20 to-blue-600/20 rounded-xl blur opacity-25 group-focus-within:opacity-100 transition duration-1000"></div>
            <div className="relative bg-cerebro-surface/90 border border-cerebro-border rounded-xl p-1 flex items-center gap-2 shadow-2xl backdrop-blur-md">
              <div className="p-2 text-cerebro-dim">
                <Search size={18} />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search local knowledge via Omni-Drive..."
                className="flex-1 bg-transparent border-none outline-none text-sm py-2 placeholder-gray-600 font-mono text-white"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="px-3 py-1 bg-white/5 hover:bg-white/10 text-cerebro-dim hover:text-white transition-all rounded-lg border border-white/10 text-[10px] font-bold uppercase tracking-widest mr-1"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

      </div>
    </ErrorBoundary>
  );
};

export default KnowledgeBase;
