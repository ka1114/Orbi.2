import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Download,
  FileText,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  Video,
  VideoOff,
} from 'lucide-react';
import { WhiteboardCanvas } from '../../components/classroom/WhiteboardCanvas.tsx';
import { OrbiButton, OrbiPageHeader, OrbiPanel } from '../../components/ui/OrbiPrimitives.tsx';
import { useRouter } from '../../context/RouterContext.tsx';
import { downloadAsWordDoc, printLegalDocumentAsPdf } from '../../lib/format.ts';
import type { WhiteboardStroke } from '../../types/orbi.ts';

interface LocalNoteMessage {
  id: string;
  text: string;
  time: string;
}

const BOARD_STORAGE_KEY = 'orbi_classroom_board_v1';
const NOTES_STORAGE_KEY = 'orbi_classroom_notes_v1';
const CHAT_STORAGE_KEY = 'orbi_classroom_chat_v1';

function readStoredStrokes(): WhiteboardStroke[] {
  try {
    const raw = window.sessionStorage.getItem(BOARD_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WhiteboardStroke[]) : [];
  } catch {
    return [];
  }
}

function readStoredNotes(): string {
  try {
    return window.sessionStorage.getItem(NOTES_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

function readStoredMessages(): LocalNoteMessage[] {
  try {
    const raw = window.sessionStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalNoteMessage[]) : [];
  } catch {
    return [];
  }
}

export function StudentClassroomPage() {
  const { navigate } = useRouter();
  const [strokes, setStrokes] = useState<WhiteboardStroke[]>(readStoredStrokes);
  const [micOn, setMicOn] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [sideTab, setSideTab] = useState<'notes' | 'chat'>('notes');
  const [notes, setNotes] = useState<string>(readStoredNotes);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<LocalNoteMessage[]>(readStoredMessages);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(NOTES_STORAGE_KEY, notes);
    } catch {
      // Ignore storage errors
    }
  }, [notes]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage errors
    }
  }, [messages]);

  const handleAddStroke = (stroke: WhiteboardStroke) => {
    setStrokes((prev) => {
      const next = [...prev, stroke];
      try {
        window.sessionStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleClearBoard = () => {
    setStrokes([]);
    try {
      window.sessionStorage.removeItem(BOARD_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const handleSaveBoard = async () => {
    try {
      window.sessionStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(strokes));
      window.sessionStorage.setItem(NOTES_STORAGE_KEY, notes);
      window.sessionStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage errors
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const now = new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [...prev, { id: `m-${Date.now()}`, text: chatInput.trim(), time: now }]);
    setChatInput('');
  };

  return (
    <div className="space-y-5">
      <OrbiPageHeader
        breadcrumb={[
          { label: 'Resumen', to: '/estudiante' },
          { label: 'Aula virtual' },
        ]}
        onNavigate={navigate}
        kicker="Aula Virtual ORBI"
        title="Entorno interactivo de clase jurídica"
        subtitle="Espacio equipado con pizarra jurídica, notas exportables y controles de sala preparados para sesiones en vivo. Todo lo que escribas aquí se conserva durante tu sesión."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={micOn}
              onClick={() => setMicOn((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[5px] border transition-colors cursor-pointer ${
                micOn
                  ? 'bg-[#43076E] text-white border-[#43076E]'
                  : 'bg-white text-[#5B526B] border-[#E6DDF5] hover:border-[#8B6CE8]'
              }`}
            >
              {micOn ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
              {micOn ? 'Micrófono activo' : 'Micrófono silenciado'}
            </button>

            <button
              type="button"
              aria-pressed={camOn}
              onClick={() => setCamOn((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[5px] border transition-colors cursor-pointer ${
                camOn
                  ? 'bg-[#43076E] text-white border-[#43076E]'
                  : 'bg-white text-[#5B526B] border-[#E6DDF5] hover:border-[#8B6CE8]'
              }`}
            >
              {camOn ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
              {camOn ? 'Cámara activa' : 'Cámara apagada'}
            </button>

            <OrbiButton
              variant="secondary"
              size="sm"
              onClick={() => navigate('/estudiante/mis-clases')}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Mis clases
            </OrbiButton>
          </div>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Interactive Konva Whiteboard */}
        <div className="xl:col-span-8 min-h-[480px] flex flex-col">
          <WhiteboardCanvas
            strokes={strokes}
            onAddStroke={handleAddStroke}
            onClear={handleClearBoard}
            onSaveToServer={handleSaveBoard}
          />
        </div>

        {/* Side Column: Notes + Room Chat */}
        <OrbiPanel noPadding className="xl:col-span-4 flex flex-col justify-between overflow-hidden">
          <div
            role="tablist"
            aria-label="Herramientas de la sala"
            className="flex border-b border-[#EFE9F8] bg-[#FCF9FE]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={sideTab === 'notes'}
              onClick={() => setSideTab('notes')}
              className={`flex-1 py-3 px-4 text-xs font-medium flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                sideTab === 'notes'
                  ? 'border-[#43076E] text-[#43076E] bg-white'
                  : 'border-transparent text-[#5B526B] hover:text-[#1A0B2E]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Notas de sesión
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sideTab === 'chat'}
              onClick={() => setSideTab('chat')}
              className={`flex-1 py-3 px-4 text-xs font-medium flex items-center justify-center gap-1.5 border-b-2 transition-colors cursor-pointer ${
                sideTab === 'chat'
                  ? 'border-[#43076E] text-[#43076E] bg-white'
                  : 'border-transparent text-[#5B526B] hover:text-[#1A0B2E]'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              Chat de sala
              {messages.length > 0 && (
                <span className="ml-0.5 text-[11px] font-mono text-[#8B6CE8]">({messages.length})</span>
              )}
            </button>
          </div>

          {sideTab === 'notes' ? (
            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2 flex-1 flex flex-col">
                <label htmlFor="classroom-notes" className="text-xs font-medium text-[#1A0B2E]">
                  Apuntes jurídicos de la sesión
                </label>
                <textarea
                  id="classroom-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Escribe fundamentos normativos, artículos, esquemas o conclusiones de estudio..."
                  className="orbi-input w-full flex-1 min-h-[260px] p-3 text-sm text-[#1A0B2E]"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-[#EFE9F8]">
                <div className="flex flex-wrap gap-2">
                  <OrbiButton
                    size="sm"
                    variant="secondary"
                    disabled={!notes.trim()}
                    onClick={() =>
                      downloadAsWordDoc(
                        'Notas de clase ORBI',
                        notes,
                        'Apuntes personales elaborados en el Aula Virtual ORBI.',
                      )
                    }
                  >
                    <Download className="w-3.5 h-3.5" />
                    Exportar Word
                  </OrbiButton>
                  <OrbiButton
                    size="sm"
                    variant="secondary"
                    disabled={!notes.trim()}
                    onClick={() =>
                      printLegalDocumentAsPdf(
                        'Notas de clase ORBI',
                        notes,
                        'Apuntes personales elaborados en el Aula Virtual ORBI.',
                      )
                    }
                  >
                    Imprimir PDF
                  </OrbiButton>
                </div>
                {!notes.trim() && (
                  <p className="text-xs text-[#6E6480]">
                    Escribe apuntes para habilitar la exportación en Word o PDF.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="p-5 flex-1 flex flex-col justify-between gap-4 min-h-[380px]">
              {messages.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center py-8 px-4 space-y-2">
                  <MessageSquare className="w-5 h-5 text-[#8B6CE8]" />
                  <p className="text-sm font-medium text-[#1A0B2E]">Sala lista para conversar</p>
                  <p className="text-xs text-[#5B526B] leading-relaxed">
                    Cuando inicies una clase en vivo con tu profesor, aquí aparecerá el intercambio
                    de mensajes y enlaces de apoyo.
                  </p>
                </div>
              ) : (
                <div className="flex-1 space-y-2.5 overflow-y-auto max-h-[300px]">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className="p-3 rounded-[5px] bg-[#FCF9FE] border border-[#E6DDF5] space-y-1"
                    >
                      <div className="flex items-center justify-between text-[11px] text-[#8B6CE8]">
                        <span className="font-semibold">Nota de sala</span>
                        <span>{msg.time}</span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#1A0B2E] leading-relaxed">{msg.text}</p>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleSendChat} className="flex gap-2 pt-3 border-t border-[#EFE9F8]">
                <input
                  type="text"
                  value={chatInput}
                  aria-label="Escribir nota en el chat de sala"
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Probar envío de nota en sala..."
                  className="orbi-input flex-1 px-3 py-2 text-xs sm:text-sm text-[#1A0B2E]"
                />
                <OrbiButton type="submit" size="sm" aria-label="Enviar mensaje" disabled={!chatInput.trim()}>
                  <Send className="w-3.5 h-3.5" />
                </OrbiButton>
              </form>
            </div>
          )}
        </OrbiPanel>
      </div>
    </div>
  );
}

