import { useEffect, useRef, useState } from 'react';
import { useMapStore} from '../../store/useMapStore';
import type { Room, Edge } from '../../store/useMapStore';
import { CircleNotch } from '@phosphor-icons/react';

export default function CanvasMapEngine() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { x, y, scale, mapData, isLoading, error, fetchMapData, setTransform, zoomIn, zoomOut, selectRoom, selectedRoom } = useMapStore();

  const [isDragging, setIsDragging] = useState(false);
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 });
  const [draggedDistance, setDraggedDistance] = useState(0); // Used to differentiate a click from a drag

  const BASE_SCALE = 14; 

  useEffect(() => {
    fetchMapData();
  }, []);

  const isGlassEdge = (edge: Edge, glassEdges?: Edge[]) => {
    if (!glassEdges) return false;
    return glassEdges.some(ge => 
      (ge[0][0] === edge[0][0] && ge[0][1] === edge[0][1] && ge[1][0] === edge[1][0] && ge[1][1] === edge[1][1]) ||
      (ge[0][0] === edge[1][0] && ge[0][1] === edge[1][1] && ge[1][0] === edge[0][0] && ge[1][1] === edge[0][1])
    );
  };

  useEffect(() => {
    if (!mapData || mapData.length === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement?.getBoundingClientRect();
    canvas.width = (rect?.width || window.innerWidth) * dpr;
    canvas.height = (rect?.height || window.innerHeight) * dpr;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.scale(dpr, dpr);

    let mapMinX = Infinity, mapMaxX = -Infinity, mapMinY = Infinity, mapMaxY = -Infinity;
    mapData.forEach(room => {
      room.edges.forEach(edge => {
        mapMinX = Math.min(mapMinX, edge[0][0], edge[1][0]);
        mapMaxX = Math.max(mapMaxX, edge[0][0], edge[1][0]);
        mapMinY = Math.min(mapMinY, edge[0][1], edge[1][1]);
        mapMaxY = Math.max(mapMaxY, edge[0][1], edge[1][1]);
      });
    });

    const mapWidth = (mapMaxX - mapMinX) * BASE_SCALE;
    const mapHeight = (mapMaxY - mapMinY) * BASE_SCALE;
    const baseOffsetX = (canvas.width / dpr - mapWidth) / 2 - (mapMinX * BASE_SCALE);
    const baseOffsetY = (canvas.height / dpr - mapHeight) / 2 - (mapMinY * BASE_SCALE); 

    ctx.translate(baseOffsetX + x, baseOffsetY + y);
    ctx.translate(mapWidth / 2, mapHeight / 2);
    ctx.scale(scale, scale);
    ctx.translate(-mapWidth / 2, -mapHeight / 2);

    mapData.forEach(room => {
      if (!room.edges || room.edges.length === 0) return;

      let rMinX = Infinity, rMaxX = -Infinity, rMinY = Infinity, rMaxY = -Infinity;
      room.edges.forEach(edge => {
        rMinX = Math.min(rMinX, edge[0][0], edge[1][0]);
        rMaxX = Math.max(rMaxX, edge[0][0], edge[1][0]);
        rMinY = Math.min(rMinY, edge[0][1], edge[1][1]);
        rMaxY = Math.max(rMaxY, edge[0][1], edge[1][1]);
      });

      // Highlight logic!
      const isSelected = selectedRoom?.roomId === room.roomId;
      
      if (isSelected) {
        ctx.fillStyle = room.color; // Solid color for selected
      } else {
        ctx.fillStyle = room.color + '66'; // Translucent for unselected
      }
      
      ctx.fillRect(rMinX * BASE_SCALE, rMinY * BASE_SCALE, (rMaxX - rMinX) * BASE_SCALE, (rMaxY - rMinY) * BASE_SCALE);

      if (room.type === 'staircase') {
        ctx.save();
        ctx.beginPath();
        ctx.rect(rMinX * BASE_SCALE, rMinY * BASE_SCALE, (rMaxX - rMinX) * BASE_SCALE, (rMaxY - rMinY) * BASE_SCALE);
        ctx.clip(); 
        ctx.beginPath();
        for (let stepY = rMinY * BASE_SCALE; stepY < rMaxY * BASE_SCALE; stepY += (6 * scale)) {
          ctx.moveTo(rMinX * BASE_SCALE, stepY);
          ctx.lineTo(rMaxX * BASE_SCALE, stepY);
        }
        ctx.lineWidth = 1 / scale;
        ctx.strokeStyle = isSelected ? 'rgba(255,255,255,0.8)' : '#ffffff'; 
        ctx.stroke();
        ctx.restore();
      }

      room.edges.forEach(edge => {
        ctx.beginPath();
        ctx.moveTo(edge[0][0] * BASE_SCALE, edge[0][1] * BASE_SCALE);
        ctx.lineTo(edge[1][0] * BASE_SCALE, edge[1][1] * BASE_SCALE);
        
        ctx.lineCap = "round";
        
        if (isGlassEdge(edge, room.glassEdges)) {
          ctx.lineWidth = 2 / scale;
          ctx.strokeStyle = isSelected ? '#ffffff' : '#9ca3af'; 
        } else {
          ctx.lineWidth = 4 / scale;
          ctx.strokeStyle = isSelected ? '#1e3a8a' : '#1f2937'; // Dark blue walls when selected
        }
        ctx.stroke();
      });

      const midX = ((rMinX + rMaxX) / 2) * BASE_SCALE;
      const midY = ((rMinY + rMaxY) / 2) * BASE_SCALE;
      
      ctx.fillStyle = isSelected ? "#ffffff" : "#1f2937";
      ctx.font = `bold ${10 / scale}px Inter, sans-serif`; 
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      
      if (rMaxX - rMinX > 2 && rMaxY - rMinY > 2) {
        ctx.fillText(room.name, midX, midY);
      }
    });

    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }, [x, y, scale, mapData, selectedRoom]);

  // --- THE RAYCASTER MATH (FIXED) ---
  const handleCanvasClick = (clientX: number, clientY: number) => {
    if (!mapData) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    // 1. Get CSS pixels of the click
    const rect = canvas.getBoundingClientRect();
    const xOnCanvas = clientX - rect.left;
    const yOnCanvas = clientY - rect.top;

    // 2. Recalculate the exact boundaries used in the draw loop
    let mapMinX = Infinity, mapMaxX = -Infinity, mapMinY = Infinity, mapMaxY = -Infinity;
    mapData.forEach(room => {
      room.edges.forEach(edge => {
        mapMinX = Math.min(mapMinX, edge[0][0], edge[1][0]);
        mapMaxX = Math.max(mapMaxX, edge[0][0], edge[1][0]);
        mapMinY = Math.min(mapMinY, edge[0][1], edge[1][1]);
        mapMaxY = Math.max(mapMaxY, edge[0][1], edge[1][1]);
      });
    });

    const mapWidth = (mapMaxX - mapMinX) * BASE_SCALE;
    const mapHeight = (mapMaxY - mapMinY) * BASE_SCALE;
    const baseOffsetX = (rect.width - mapWidth) / 2 - (mapMinX * BASE_SCALE);
    const baseOffsetY = (rect.height - mapHeight) / 2 - (mapMinY * BASE_SCALE);

    // 3. Reverse the Algebra! (Undo pan, undo center-zoom, undo base scale)
    const rawX = ((xOnCanvas - baseOffsetX - x - mapWidth / 2) / scale) + mapWidth / 2;
    const rawY = ((yOnCanvas - baseOffsetY - y - mapHeight / 2) / scale) + mapHeight / 2;

    const mapGridX = rawX / BASE_SCALE;
    const mapGridY = rawY / BASE_SCALE;

    // 4. Raycasting: Even-Odd Rule
    let clickedRoom: Room | null = null;

    for (const room of mapData) {
      if (!room.edges || room.edges.length === 0) continue;

      let isInside = false;
      for (let i = 0; i < room.edges.length; i++) {
        const p1 = room.edges[i][0];
        const p2 = room.edges[i][1];
        
        const intersect = ((p1[1] > mapGridY) !== (p2[1] > mapGridY)) &&
            (mapGridX < (p2[0] - p1[0]) * (mapGridY - p1[1]) / (p2[1] - p1[1]) + p1[0]);
            
        if (intersect) isInside = !isInside;
      }

      if (isInside) {
        clickedRoom = room;
        break; 
      }
    }

    selectRoom(clickedRoom); 
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    setLastPos({ x: e.clientX, y: e.clientY });
    setDraggedDistance(0);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPos.x;
    const dy = e.clientY - lastPos.y;
    setDraggedDistance(prev => prev + Math.abs(dx) + Math.abs(dy));
    setTransform(x + dx, y + dy);
    setLastPos({ x: e.clientX, y: e.clientY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    // If the user barely moved the mouse, count it as a click instead of a drag
    if (draggedDistance < 5) {
      handleCanvasClick(e.clientX, e.clientY);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (e.deltaY < 0) zoomIn();
    else zoomOut();
  };

  if (isLoading) return <div className="w-full h-full flex flex-col items-center justify-center text-inmaps-glass gap-3"><CircleNotch size={32} weight="bold" className="animate-spin text-inmaps-active-route" /><span className="font-medium">Loading Blueprint...</span></div>;
  if (error) return <div className="w-full h-full flex items-center justify-center text-red-500 font-medium px-8 text-center">Error: {error}</div>;

  return (
    <canvas 
      ref={canvasRef} 
      className={`w-full h-full ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onWheel={handleWheel}
    />
  );
}