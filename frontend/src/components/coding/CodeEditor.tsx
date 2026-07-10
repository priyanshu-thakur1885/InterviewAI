import { useCallback, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import { Button } from '@/components/ui/button';
import {
  Copy,
  Maximize2,
  Minimize2,
  Moon,
  RotateCcw,
  Sun,
} from 'lucide-react';
import type { CodingLanguage } from '@/types/coding-assessment';
import { MONACO_LANGUAGE_MAP } from '@/types/coding-assessment';

interface CodeEditorProps {
  language: CodingLanguage;
  value: string;
  onChange: (value: string) => void;
  onReset: () => void;
  readOnly?: boolean;
}

export function CodeEditor({
  language,
  value,
  onChange,
  onReset,
  readOnly = false,
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDark, setIsDark] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = useCallback(async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
  };

  return (
    <div
      ref={containerRef}
      className={`overflow-hidden rounded-lg border border-gray-700 ${isFullscreen ? 'bg-gray-900' : ''}`}
    >
      <div className="flex items-center justify-between border-b border-gray-700 bg-gray-800 px-3 py-2">
        <span className="text-xs font-medium text-gray-300">
          {language.toUpperCase()} Editor
        </span>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-gray-300 hover:bg-gray-700 hover:text-white"
            onClick={handleCopy}
            title="Copy code"
          >
            <Copy className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-gray-300 hover:bg-gray-700 hover:text-white"
            onClick={onReset}
            title="Reset code"
            disabled={readOnly}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-gray-300 hover:bg-gray-700 hover:text-white"
            onClick={() => setIsDark((d) => !d)}
            title="Toggle theme"
          >
            {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-gray-300 hover:bg-gray-700 hover:text-white"
            onClick={toggleFullscreen}
            title="Fullscreen"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </Button>
        </div>
      </div>
      <Editor
        height={isFullscreen ? 'calc(100vh - 48px)' : '420px'}
        language={MONACO_LANGUAGE_MAP[language]}
        theme={isDark ? 'vs-dark' : 'light'}
        value={value}
        onChange={(v) => onChange(v ?? '')}
        options={{
          readOnly,
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: 'on',
          automaticLayout: true,
          tabSize: 2,
          insertSpaces: true,
          wordWrap: 'on',
          scrollBeyondLastLine: false,
          padding: { top: 12 },
        }}
      />
    </div>
  );
}
