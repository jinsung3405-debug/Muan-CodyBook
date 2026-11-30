import { useEffect, useRef, useState } from "react";
import { GarmentPattern, StudioGarmentItem, VisualMode } from "../types";
import {
  FACE_SHAPES,
  GARMENT_TEMPLATES,
  STUDIO_COLOR_PALETTE,
  GarmentTemplate,
} from "../data/curriculumData";
import {
  buildPatternDefsMarkup,
  exportStudioSvgToPng,
  getMannequinHeadMarkup,
  getMannequinSvgMarkup,
  STUDIO_CANVAS_HEIGHT,
  STUDIO_CANVAS_WIDTH,
} from "../utils/demoLookbookGenerator";
import {
  AlignCenter,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Eraser,
  ImagePlus,
  Layers,
  PenTool,
  Plus,
  RotateCcw,
  Trash2,
  Undo2,
  Upload,
} from "lucide-react";

interface Step2VisualizerProps {
  visualMode: VisualMode;
  studioItems: StudioGarmentItem[];
  visualImageDataUrl: string;
  faceShape?: string;
  onChangeFaceShape?: (faceShape: string) => void;
  onChangeMode: (mode: VisualMode) => void;
  onChangeStudioItems: (items: StudioGarmentItem[]) => void;
  onSaveVisualImage: (dataUrl: string) => void;
  onPrev: () => void;
  onNext: () => void;
}

const DRAWING_COLORS = [
  "#0F172A", "#475569", "#FFFFFF", "#DC2626",
  "#EA580C", "#CA8A04", "#15803D", "#0284C7",
  "#1D4ED8", "#7C3AED", "#DB2777", "#B45309",
];

const PATTERN_OPTIONS: Array<{ id: GarmentPattern; label: string }> = [
  { id: "solid", label: "무지" },
  { id: "vstripe", label: "세로줄" },
  { id: "hstripe", label: "가로줄" },
  { id: "check", label: "체크" },
];

export default function Step2Visualizer({
  visualMode,
  studioItems,
  visualImageDataUrl,
  faceShape,
  onChangeFaceShape,
  onChangeMode,
  onChangeStudioItems,
  onSaveVisualImage,
  onPrev,
  onNext,
}: Step2VisualizerProps) {
  const [activeCategory, setActiveCategory] = useState<GarmentTemplate["category"]>("상의");
  const [selectedItemId, setSelectedItemId] = useState<string | null>(
    studioItems[0]?.id ?? null
  );
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const dragOffsetRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState("");

  // Drawing pad state
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [penColor, setPenColor] = useState("#0F172A");
  const [penSize, setPenSize] = useState(5);
  const [isEraser, setIsEraser] = useState(false);
  const [showMannequinGuide, setShowMannequinGuide] = useState(true);
  const [drawHistory, setDrawHistory] = useState<string[]>([]);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (visualMode !== "drawing") return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (drawHistory.length === 0) {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (visualImageDataUrl && visualImageDataUrl.startsWith("data:image/")) {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          setDrawHistory([canvas.toDataURL("image/png")]);
        };
        img.onerror = () => {
          setDrawHistory([canvas.toDataURL("image/png")]);
        };
        img.src = visualImageDataUrl;
      } else {
        setDrawHistory([canvas.toDataURL("image/png")]);
      }
    }
  }, [visualMode, drawHistory.length, visualImageDataUrl]);

  const selectedItem = studioItems.find((i) => i.id === selectedItemId) ?? null;

  const getSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: STUDIO_CANVAS_WIDTH / 2, y: STUDIO_CANVAS_HEIGHT / 2 };
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * STUDIO_CANVAS_WIDTH;
    const y = ((clientY - rect.top) / rect.height) * STUDIO_CANVAS_HEIGHT;
    return { x, y };
  };

  const handleItemPointerDown = (e: React.PointerEvent, item: StudioGarmentItem) => {
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    setSelectedItemId(item.id);
    setDraggingId(item.id);
    const coords = getSvgCoords(e.clientX, e.clientY);
    dragOffsetRef.current = { dx: coords.x - item.x, dy: coords.y - item.y };
  };

  const handleSvgPointerMove = (e: React.PointerEvent) => {
    if (!draggingId) return;
    const coords = getSvgCoords(e.clientX, e.clientY);
    const nx = Math.max(36, Math.min(STUDIO_CANVAS_WIDTH - 36, Math.round(coords.x - dragOffsetRef.current.dx)));
    const ny = Math.max(32, Math.min(STUDIO_CANVAS_HEIGHT - 32, Math.round(coords.y - dragOffsetRef.current.dy)));
    onChangeStudioItems(
      studioItems.map((it) => (it.id === draggingId ? { ...it, x: nx, y: ny } : it))
    );
  };

  const handleSvgPointerUp = () => {
    setDraggingId(null);
  };

  const addGarmentFromTemplate = (tpl: GarmentTemplate) => {
    // Replace existing garment in the same wearing slot (상의/아우터/하의/신발) so outfits fit cleanly without piling up.
    // Accessories(소품) can be worn together unless the exact same item is toggled.
    if (tpl.category === "소품") {
      const existingSame = studioItems.find((i) => i.templateId === tpl.id);
      if (existingSame) {
        setSelectedItemId(existingSame.id);
        return;
      }
      const newAcc: StudioGarmentItem = {
        id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        templateId: tpl.id,
        name: tpl.name,
        category: tpl.category,
        x: tpl.defaultX,
        y: tpl.defaultY,
        scale: 1,
        color: tpl.defaultColor,
        pattern: "solid",
        zIndex: tpl.defaultZ * 10,
      };
      onChangeStudioItems([...studioItems, newAcc]);
      setSelectedItemId(newAcc.id);
      return;
    }

    const existingInCat = studioItems.find((i) => i.category === tpl.category);
    const newItem: StudioGarmentItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      templateId: tpl.id,
      name: tpl.name,
      category: tpl.category,
      x: tpl.defaultX,
      y: tpl.defaultY,
      scale: 1,
      color: tpl.defaultColor,
      pattern: existingInCat?.pattern || "solid",
      zIndex: tpl.defaultZ * 10,
    };

    const nextItems = existingInCat
      ? studioItems.map((it) => (it.id === existingInCat.id ? newItem : it))
      : [...studioItems, newItem];
    onChangeStudioItems(nextItems);
    setSelectedItemId(newItem.id);
  };

  const snapSelectedToBody = () => {
    if (!selectedItem) return;
    const tpl = GARMENT_TEMPLATES.find((t) => t.id === selectedItem.templateId);
    if (!tpl) return;
    updateSelectedItem({
      x: tpl.defaultX,
      y: tpl.defaultY,
      scale: 1,
    });
  };

  const updateSelectedItem = (patch: Partial<StudioGarmentItem>) => {
    if (!selectedItemId) return;
    onChangeStudioItems(
      studioItems.map((it) => (it.id === selectedItemId ? { ...it, ...patch } : it))
    );
  };

  const moveLayer = (dir: "up" | "down") => {
    if (!selectedItem) return;
    updateSelectedItem({
      zIndex: dir === "up" ? selectedItem.zIndex + 5 : Math.max(0, selectedItem.zIndex - 5),
    });
  };

  const removeSelectedItem = () => {
    if (!selectedItemId) return;
    const next = studioItems.filter((it) => it.id !== selectedItemId);
    onChangeStudioItems(next);
    setSelectedItemId(next[0]?.id ?? null);
  };

  const captureStudioPng = async (): Promise<string> => {
    setIsExporting(true);
    try {
      const png = await exportStudioSvgToPng(studioItems, faceShape);
      onSaveVisualImage(png);
      setSaveFeedback("스튜디오 코디 이미지가 저장되었습니다.");
      setTimeout(() => setSaveFeedback(""), 2500);
      return png;
    } finally {
      setIsExporting(false);
    }
  };

  // Drawing Pad Handlers
  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleDrawStart = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getCanvasPoint(e);
    lastPointRef.current = pt;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.beginPath();
    ctx.fillStyle = isEraser ? "#FFFFFF" : penColor;
    ctx.arc(pt.x, pt.y, (isEraser ? penSize * 1.8 : penSize) / 2, 0, Math.PI * 2);
    ctx.fill();
  };

  const handleDrawMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pt = getCanvasPoint(e);
    ctx.beginPath();
    ctx.strokeStyle = isEraser ? "#FFFFFF" : penColor;
    ctx.lineWidth = isEraser ? penSize * 1.8 : penSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPointRef.current = pt;
  };

  const handleDrawEnd = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    setDrawHistory((prev) => [...prev.slice(-24), url]);
    onSaveVisualImage(url);
  };

  const handleDrawUndo = () => {
    if (drawHistory.length <= 1) return;
    const nextHistory = drawHistory.slice(0, -1);
    const prevSnapshot = nextHistory[nextHistory.length - 1];
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      setDrawHistory(nextHistory);
      onSaveVisualImage(prevSnapshot);
    };
    img.src = prevSnapshot;
  };

  const handleDrawClear = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const blank = canvas.toDataURL("image/png");
    setDrawHistory([blank]);
    onSaveVisualImage(blank);
  };

  const captureDrawingPng = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    onSaveVisualImage(url);
    setSaveFeedback("드로잉 코디 이미지가 저장되었습니다.");
    setTimeout(() => setSaveFeedback(""), 2500);
  };

  const handleFileUpload = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 800;
        const ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.round(img.width * ratio);
        const h = Math.round(img.height * ratio);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL("image/png");
        onSaveVisualImage(compressed);
        setSaveFeedback("업로드한 코디 이미지가 등록되었습니다.");
        setTimeout(() => setSaveFeedback(""), 2500);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleProceedToStep3 = async () => {
    if (visualMode === "studio") {
      await captureStudioPng();
    } else if (visualMode === "drawing" && drawCanvasRef.current) {
      onSaveVisualImage(drawCanvasRef.current.toDataURL("image/png"));
    }
    onNext();
  };

  const sortedStudioItems = [...studioItems].sort((a, b) => a.zIndex - b.zIndex);
  const patternDefsHtml = buildPatternDefsMarkup(sortedStudioItems);

  return (
    <main className="max-w-[1360px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-medium text-blue-700">Step 2 · 시각화 및 완성도 영역 (30점)</div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            디지털 코디북 시각화
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            모델에 옷을 입혀 색상·무늬를 맞추거나, 직접 그림·업로드로 코디를 완성하세요.
          </p>
        </div>

        <div className="inline-flex p-1 bg-slate-200/70 rounded-xl self-start sm:self-auto">
          {[
            { id: "studio" as VisualMode, label: "스튜디오 캔버스", icon: Layers },
            { id: "drawing" as VisualMode, label: "태블릿 드로잉", icon: PenTool },
            { id: "upload" as VisualMode, label: "이미지 업로드", icon: ImagePlus },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = visualMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeMode(tab.id)}
                className={`min-h-[42px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? "bg-white text-blue-700 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* MODE 1: STUDIO CANVAS */}
      {visualMode === "studio" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Interactive SVG Canvas */}
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-900">
                인체 피팅 보드
              </span>
              <button
                type="button"
                disabled={isExporting}
                onClick={captureStudioPng}
                className="min-h-[36px] px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                {isExporting ? "저장 중..." : "현재 화면 PNG 캡처"}
              </button>
            </div>

            {onChangeFaceShape && (
              <div className="flex items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                <label htmlFor="step2-faceshape" className="text-xs font-semibold text-slate-700 shrink-0">
                  모델 얼굴형
                </label>
                <select
                  id="step2-faceshape"
                  value={faceShape || ""}
                  onChange={(e) => onChangeFaceShape(e.target.value)}
                  className="min-h-[34px] px-2.5 rounded-md border border-slate-300 bg-white text-xs font-medium text-slate-800"
                >
                  <option value="">기본(달걀형)</option>
                  {FACE_SHAPES.map((f) => (
                    <option key={f.id} value={f.label}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="w-full max-w-[400px] mx-auto bg-slate-50 border border-slate-200 rounded-xl overflow-hidden">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${STUDIO_CANVAS_WIDTH} ${STUDIO_CANVAS_HEIGHT}`}
                className="w-full h-auto block touch-canvas cursor-grab active:cursor-grabbing"
                onPointerMove={handleSvgPointerMove}
                onPointerUp={handleSvgPointerUp}
                onPointerLeave={handleSvgPointerUp}
                onPointerDown={() => setSelectedItemId(null)}
              >
                <defs>
                  <linearGradient id="interactive-studio-bg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F8FAFC" />
                    <stop offset="82%" stopColor="#F8FAFC" />
                    <stop offset="100%" stopColor="#EFF3F8" />
                  </linearGradient>
                  <g dangerouslySetInnerHTML={{ __html: patternDefsHtml }} />
                </defs>
                <rect
                  width={STUDIO_CANVAS_WIDTH}
                  height={STUDIO_CANVAS_HEIGHT}
                  fill="url(#interactive-studio-bg)"
                />

                {/* Tailored Mannequin Silhouette */}
                <g dangerouslySetInnerHTML={{ __html: getMannequinSvgMarkup(faceShape) }} />

                {sortedStudioItems.map((item) => {
                  const tpl = GARMENT_TEMPLATES.find((t) => t.id === item.templateId);
                  if (!tpl) return null;
                  const isSelected = item.id === selectedItemId;
                  const fillRef =
                    item.pattern && item.pattern !== "solid" ? `url(#pat-${item.id})` : undefined;
                  const [vx, vy, vw, vh] = tpl.viewBox.split(" ").map(Number);

                  return (
                    <g
                      key={item.id}
                      transform={`translate(${item.x}, ${item.y}) scale(${item.scale})`}
                      onPointerDown={(e) => handleItemPointerDown(e, item)}
                      className="cursor-move"
                    >
                      {isSelected && (
                        <rect
                          x={vx - 4}
                          y={vy - 4}
                          width={vw + 8}
                          height={vh + 8}
                          rx="8"
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="1.8"
                          strokeDasharray="5 4"
                        />
                      )}
                      <g
                        dangerouslySetInnerHTML={{
                          __html: tpl.renderPaths(item.color, fillRef),
                        }}
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Right Deck: Garment Picker + Selected Item Controls */}
          <div className="lg:col-span-7 space-y-5">
            {/* Garment Library */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">
                  의복 아이템 선택 (클릭 시 인체에 자동 맞춤 착용)
                </h2>
                <span className="text-xs text-slate-500 tabular-nums">
                  현재 {studioItems.length}개 착용
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(["상의", "아우터", "하의", "신발", "소품"] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                      activeCategory === cat
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {cat} ({GARMENT_TEMPLATES.filter((t) => t.category === cat).length})
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {GARMENT_TEMPLATES.filter((t) => t.category === activeCategory).map((tpl) => {
                  const isWorn = studioItems.some((it) => it.templateId === tpl.id);
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => addGarmentFromTemplate(tpl)}
                      className={`min-h-[58px] p-2.5 rounded-xl border transition-colors flex items-center gap-2.5 text-left cursor-pointer ${
                        isWorn
                          ? "border-blue-500 bg-blue-50/70"
                          : "border-slate-200 bg-slate-50/70 hover:bg-blue-50 hover:border-blue-300"
                      }`}
                    >
                      <div className="w-11 h-11 rounded-lg bg-white border border-slate-200 flex items-center justify-center p-1 shrink-0">
                        <svg viewBox={tpl.viewBox} className="w-full h-full">
                          <g dangerouslySetInnerHTML={{ __html: tpl.renderPaths(tpl.defaultColor) }} />
                        </svg>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-slate-900 truncate">{tpl.name}</div>
                        <div className="text-[11px] font-medium text-blue-600 flex items-center gap-0.5 mt-0.5">
                          {isWorn ? (
                            <>
                              <Check className="w-3 h-3" aria-hidden="true" />
                              <span>착용 중</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3 h-3" aria-hidden="true" />
                              <span>입히기</span>
                            </>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Selected Item Inspector */}
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-slate-900">
                  {selectedItem ? `착용 중: ${selectedItem.name}` : "의복 색상·무늬·위치 조절"}
                </h2>
                {selectedItem && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={snapSelectedToBody}
                      className="text-xs text-blue-700 hover:text-blue-800 font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <AlignCenter className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>정위치 맞춤</span>
                    </button>
                    <button
                      type="button"
                      onClick={removeSelectedItem}
                      className="text-xs text-red-600 hover:text-red-700 font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>벗기</span>
                    </button>
                  </div>
                )}
              </div>

              {selectedItem ? (
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-semibold text-slate-700 mb-2">색상 변경</div>
                    <div className="grid grid-cols-7 gap-2">
                      {STUDIO_COLOR_PALETTE.map((c) => {
                        const active = selectedItem.color.toUpperCase() === c.hex.toUpperCase();
                        return (
                          <button
                            key={c.hex}
                            type="button"
                            title={c.name}
                            onClick={() => updateSelectedItem({ color: c.hex })}
                            className={`w-9 h-9 rounded-lg border transition-transform cursor-pointer flex items-center justify-center ${
                              active ? "ring-2 ring-blue-600 ring-offset-1 scale-105" : "border-slate-300"
                            }`}
                            style={{ backgroundColor: c.hex }}
                          >
                            {active && (
                              <Check
                                className={`w-4 h-4 ${
                                  c.hex === "#F8FAFC" || c.hex === "#FDE047" || c.hex === "#E7DFD3"
                                    ? "text-slate-900"
                                    : "text-white"
                                }`}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Pattern selector (상의/아우터/하의) */}
                  {(selectedItem.category === "상의" ||
                    selectedItem.category === "아우터" ||
                    selectedItem.category === "하의") && (
                    <div>
                      <div className="text-xs font-semibold text-slate-700 mb-2">무늬·선 패턴 적용</div>
                      <div className="grid grid-cols-4 gap-2">
                        {PATTERN_OPTIONS.map((p) => {
                          const active = (selectedItem.pattern || "solid") === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => updateSelectedItem({ pattern: p.id })}
                              className={`min-h-[38px] px-2 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                                active
                                  ? "bg-blue-600 text-white"
                                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                              }`}
                            >
                              {p.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
                      <span>크기 조절</span>
                      <span className="font-mono-tabular text-blue-700">
                        {Math.round(selectedItem.scale * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={65}
                      max={140}
                      step={5}
                      value={Math.round(selectedItem.scale * 100)}
                      onChange={(e) =>
                        updateSelectedItem({ scale: Number(e.target.value) / 100 })
                      }
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => moveLayer("up")}
                      className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>겉으로 레이어링</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => moveLayer("down")}
                      className="min-h-[40px] px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>안쪽으로 보내기</span>
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 py-2">
                  모델에서 입힌 옷을 눌러 색상·무늬·크기·레이어를 조절하세요.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODE 2: TABLET DRAWING PAD */}
      {visualMode === "drawing" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <span className="text-sm font-semibold text-slate-900">
                태블릿 드로잉 패드 (터치·스타일러스 펜 지원)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowMannequinGuide((v) => !v)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    showMannequinGuide
                      ? "bg-blue-50 text-blue-700 border-blue-200"
                      : "bg-slate-50 text-slate-600 border-slate-200"
                  }`}
                >
                  인체 가이드 선 {showMannequinGuide ? "켜짐" : "꺼짐"}
                </button>
                <button
                  type="button"
                  onClick={captureDrawingPng}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                >
                  그림 저장하기
                </button>
              </div>
            </div>

            <div className="relative w-full max-w-[420px] mx-auto border border-slate-200 rounded-xl overflow-hidden bg-white">
              {showMannequinGuide && (
                <svg
                  viewBox={`0 0 ${STUDIO_CANVAS_WIDTH} ${STUDIO_CANVAS_HEIGHT}`}
                  className="absolute inset-0 w-full h-full pointer-events-none opacity-25"
                >
                  <g fill="none" stroke="#64748B" strokeWidth="1.8" strokeDasharray="5 5">
                    <g dangerouslySetInnerHTML={{ __html: getMannequinHeadMarkup(faceShape) }} />
                    <path d="M200,88 L200,114 L158,128 L139,192 L127,256 L137,258 L149,196 L166,156 L175,244 L167,278 L172,384 L178,492 L195,492 L198,392 L206,294 L214,294 L222,392 L225,492 L242,492 L248,384 L253,278 L245,244 L254,156 L271,196 L283,258 L293,256 L281,192 L262,128 L220,114 L220,88 Z" />
                  </g>
                </svg>
              )}
              <canvas
                ref={drawCanvasRef}
                width={STUDIO_CANVAS_WIDTH}
                height={STUDIO_CANVAS_HEIGHT}
                onPointerDown={handleDrawStart}
                onPointerMove={handleDrawMove}
                onPointerUp={handleDrawEnd}
                onPointerCancel={handleDrawEnd}
                className="w-full h-auto block touch-canvas cursor-crosshair"
              />
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
            <h2 className="text-sm font-bold text-slate-900">펜 도구 및 색상</h2>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsEraser(false)}
                className={`min-h-[44px] rounded-lg text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                  !isEraser ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                <PenTool className="w-4 h-4" aria-hidden="true" />
                <span>그리기 펜</span>
              </button>
              <button
                type="button"
                onClick={() => setIsEraser(true)}
                className={`min-h-[44px] rounded-lg text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                  isEraser ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                <Eraser className="w-4 h-4" aria-hidden="true" />
                <span>지우개</span>
              </button>
            </div>

            <div>
              <div className="text-xs font-semibold text-slate-700 mb-2">펜 색상</div>
              <div className="grid grid-cols-6 gap-2">
                {DRAWING_COLORS.map((c) => {
                  const active = !isEraser && penColor === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setPenColor(c);
                        setIsEraser(false);
                      }}
                      className={`w-10 h-10 rounded-lg border cursor-pointer ${
                        active ? "ring-2 ring-blue-600 ring-offset-1" : "border-slate-300"
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-1.5">
                <span>펜 굵기</span>
                <span className="font-mono-tabular text-blue-700">{penSize}px</span>
              </div>
              <input
                type="range"
                min={2}
                max={24}
                step={1}
                value={penSize}
                onChange={(e) => setPenSize(Number(e.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={drawHistory.length <= 1}
                onClick={handleDrawUndo}
                className="min-h-[44px] px-3 py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-40 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Undo2 className="w-4 h-4" aria-hidden="true" />
                <span>실행 취소</span>
              </button>
              <button
                type="button"
                onClick={handleDrawClear}
                className="min-h-[44px] px-3 py-2 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-xs font-semibold text-red-700 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>전체 지우기</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: IMAGE UPLOAD */}
      {visualMode === "upload" && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-center">
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) handleFileUpload(file);
              }}
              className="border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl p-8 text-center flex flex-col items-center justify-center gap-3 min-h-[300px] bg-slate-50/70 cursor-pointer transition-colors"
            >
              <Upload className="w-10 h-10 text-blue-600" aria-hidden="true" />
              <div className="text-base font-semibold text-slate-900">
                Canva 또는 직접 제작한 코디 이미지 올리기
              </div>
              <p className="text-xs text-slate-500 max-w-xs">
                태블릿 사진첩의 PNG, JPG 이미지를 선택하거나 여기에 끌어다 놓으세요.
              </p>
              <span className="mt-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold">
                파일 선택하기
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }}
              />
            </label>

            <div className="border border-slate-200 rounded-xl p-4 bg-slate-50 min-h-[300px] flex flex-col items-center justify-center">
              {visualImageDataUrl ? (
                <img
                  src={visualImageDataUrl}
                  alt="업로드된 코디 이미지 미리보기"
                  referrerPolicy="no-referrer"
                  className="max-h-[360px] w-auto rounded-lg object-contain bg-white border border-slate-200"
                />
              ) : (
                <div className="text-sm text-slate-400">업로드된 이미지가 여기에 미리보기로 표시됩니다.</div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Action & Preview Strip */}
      <div className="mt-6 bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {visualImageDataUrl ? (
            <img
              src={visualImageDataUrl}
              alt="저장된 코디 썸네일"
              referrerPolicy="no-referrer"
              className="w-14 h-16 rounded-lg object-contain bg-slate-50 border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-14 h-16 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-[11px] text-slate-400 shrink-0">
              미저장
            </div>
          )}
          <div>
            <div className="text-sm font-semibold text-slate-900">
              {saveFeedback ||
                (visualImageDataUrl
                  ? "코디 이미지가 준비되었습니다."
                  : "다음 단계 이동 시 현재 코디가 자동으로 저장됩니다.")}
            </div>
            <div className="text-xs text-slate-500">
              완성 이미지는 3단계와 동료평가에 함께 저장됩니다.
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={onPrev}
            className="flex-1 sm:flex-none min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>이전 단계</span>
          </button>
          <button
            type="button"
            onClick={handleProceedToStep3}
            disabled={isExporting}
            className="flex-1 sm:flex-none min-h-[46px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Step 3. 서술·형성평가</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </main>
  );
}
