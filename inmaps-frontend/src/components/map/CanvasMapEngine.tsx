import { useEffect, useRef, useState } from 'react';
import { useMapStore } from '../../store/useMapStore';
import type { Room, Edge } from '../../store/useMapStore';
import { CircleNotch } from '@phosphor-icons/react';

export default function CanvasMapEngine() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const { 
    x, y, scale, mapData, mapBounds, isLoading, error, 
    fetchMapData, setTransform, zoomIn, zoomOut, 
    selectRoom, selectedRoom, activeRoute, userLocationNode,
    directions, currentStepIndex // <--- ADD THESE TWO!
  } = useMapStore();

  const [isDragging, setIsDragging] = useState(false);
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 });
  const [draggedDistance, setDraggedDistance] = useState(0);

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

  // --- RENDERING LOOP ---
  useEffect(() => {
    if (!mapData || !mapBounds || mapData.length === 0) return;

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

    const { mapMinX, mapMaxX, mapMinY, mapMaxY } = mapBounds;

    // --- MATH FIX: Helper to flip Y to First Quadrant ---
    const flipY = (mathY: number) => mapMaxY - mathY;

    const mapWidth = (mapMaxX - mapMinX) * BASE_SCALE;
    const mapHeight = (mapMaxY - mapMinY) * BASE_SCALE;
    
    // Because we flipped Y, the visual mapMinY is always 0.
    const baseOffsetX = (canvas.width / dpr - mapWidth) / 2 - (mapMinX * BASE_SCALE);
    const baseOffsetY = (canvas.height / dpr - mapHeight) / 2; 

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

      const isSelected = selectedRoom?.roomId === room.roomId;
      
      // Calculate drawing coordinates (Top-Left Origin format)
      const drawX = rMinX * BASE_SCALE;
      const drawY = flipY(rMaxY) * BASE_SCALE; // rMaxY is highest in math, so it's lowest visually (top)
      const drawW = (rMaxX - rMinX) * BASE_SCALE;
      const drawH = (rMaxY - rMinY) * BASE_SCALE;

      ctx.fillStyle = isSelected ? room.color : room.color + '66'; 
      ctx.fillRect(drawX, drawY, drawW, drawH);

      if (room.type === 'staircase') {
        ctx.save();
        ctx.beginPath();
        ctx.rect(drawX, drawY, drawW, drawH);
        ctx.clip(); 
        ctx.beginPath();
        
        const stepSize = 6 * scale / BASE_SCALE;
        for (let step = rMinY; step < rMaxY; step += stepSize) {
          const screenStepY = flipY(step) * BASE_SCALE;
          ctx.moveTo(rMinX * BASE_SCALE, screenStepY);
          ctx.lineTo(rMaxX * BASE_SCALE, screenStepY);
        }
        ctx.lineWidth = 1 / scale;
        ctx.strokeStyle = isSelected ? 'rgba(255,255,255,0.8)' : '#ffffff'; 
        ctx.stroke();
        ctx.restore();
      }

      room.edges.forEach(edge => {
        ctx.beginPath();
        ctx.moveTo(edge[0][0] * BASE_SCALE, flipY(edge[0][1]) * BASE_SCALE);
        ctx.lineTo(edge[1][0] * BASE_SCALE, flipY(edge[1][1]) * BASE_SCALE);
        ctx.lineCap = "round";
        
        if (isGlassEdge(edge, room.glassEdges)) {
          ctx.lineWidth = 2 / scale;
          ctx.strokeStyle = isSelected ? '#ffffff' : '#9ca3af'; 
        } else {
          ctx.lineWidth = 4 / scale;
          ctx.strokeStyle = isSelected ? '#1e3a8a' : '#1f2937'; 
        }
        ctx.stroke();
      });

      const midX = ((rMinX + rMaxX) / 2) * BASE_SCALE;
      const midY = flipY((rMinY + rMaxY) / 2) * BASE_SCALE;
      
      ctx.fillStyle = isSelected ? "#ffffff" : "#1f2937";
      ctx.font = `bold ${10 / scale}px Inter, sans-serif`; 
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      
      if (rMaxX - rMinX > 2 && rMaxY - rMinY > 2) {
        ctx.fillText(room.name, midX, midY);
      }
    });

    // --- DRAW ACTIVE ROUTE (SPLIT BY TIME) ---
    // Ensure we have a route, directions, and a valid step index
    if (activeRoute && activeRoute.length > 0 && directions && directions.length > 0) {
      
      // Protect against out-of-bounds index
      const safeStepIndex = Math.min(currentStepIndex || 0, directions.length - 1);
      const splitIndex = directions[safeStepIndex].nodeIndex;

      // 1. DRAW VISITED PATH (The Past: Solid Gray)
      if (splitIndex > 0) {
        ctx.beginPath();
        ctx.moveTo(activeRoute[0].x * BASE_SCALE, flipY(activeRoute[0].y) * BASE_SCALE);
        for (let i = 1; i <= splitIndex; i++) {
          ctx.lineTo(activeRoute[i].x * BASE_SCALE, flipY(activeRoute[i].y) * BASE_SCALE);
        }
        ctx.lineWidth = 4 / scale;
        ctx.strokeStyle = '#9ca3af'; // Gray
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
      }

      // 2. DRAW UPCOMING PATH (The Future: Dashed Blue)
      if (splitIndex < activeRoute.length - 1) {
        ctx.beginPath();
        ctx.moveTo(activeRoute[splitIndex].x * BASE_SCALE, flipY(activeRoute[splitIndex].y) * BASE_SCALE);
        for (let i = splitIndex + 1; i < activeRoute.length; i++) {
          ctx.lineTo(activeRoute[i].x * BASE_SCALE, flipY(activeRoute[i].y) * BASE_SCALE);
        }
        ctx.lineWidth = 4 / scale;
        ctx.strokeStyle = '#2563eb'; // Blue
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.setLineDash([8 / scale, 6 / scale]);
        ctx.stroke();
        ctx.setLineDash([]); // Reset dashes for other drawings
      }

      // 3. DRAW DESTINATION DOT (Red Pin)
      const destination = activeRoute[activeRoute.length - 1];
      ctx.beginPath();
      ctx.arc(destination.x * BASE_SCALE, flipY(destination.y) * BASE_SCALE, 6 / scale, 0, Math.PI * 2);
      ctx.fillStyle = '#dc2626'; // Red
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2 / scale;
      ctx.stroke();

      // 4. DRAW THE DYNAMIC "YOU ARE HERE / STEP" MARKER
      const stepNode = directions[safeStepIndex];
      const stepX = stepNode.x * BASE_SCALE;
      const stepY = flipY(stepNode.y) * BASE_SCALE;

      // Glowing aura
      ctx.beginPath();
      ctx.arc(stepX, stepY, 14 / scale, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(37, 99, 235, 0.25)';
      ctx.fill();

      // Solid dot
      ctx.beginPath();
      ctx.arc(stepX, stepY, 6 / scale, 0, Math.PI * 2);
      ctx.fillStyle = '#2563eb';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5 / scale;
      ctx.stroke();
    } 
    // --- DRAW STATIC "YOU ARE HERE" MARKER (ONLY WHEN NOT ROUTING) ---
    else if (userLocationNode) {
      // Extract coordinates from the string (e.g., "node_12_0" -> x: 12, y: 0)
      const parts = userLocationNode.split('_');
      if (parts.length === 3) {
        const userX = parseFloat(parts[1]);
        const userY = parseFloat(parts[2]);

        const drawX = userX * BASE_SCALE;
        const drawY = flipY(userY) * BASE_SCALE;

        // Draw a glowing aura
        ctx.beginPath();
        ctx.arc(drawX, drawY, 12 / scale, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(37, 99, 235, 0.2)'; // Light blue pulse
        ctx.fill();

        // Draw the solid inner dot
        ctx.beginPath();
        ctx.arc(drawX, drawY, 5 / scale, 0, Math.PI * 2);
        ctx.fillStyle = '#2563eb'; // Deep blue
        ctx.fill();
        
        // Add a white border to make it pop
        ctx.lineWidth = 2 / scale;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      }
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    
  // VITAL FIX: Added directions, currentStepIndex, and userLocationNode to dependencies!
  }, [x, y, scale, mapData, mapBounds, selectedRoom, activeRoute, directions, currentStepIndex, userLocationNode]);
  // --- RAYCASTER HELPER ---
  const getRoomAtPointer = (clientX: number, clientY: number): Room | null => {
    if (!mapData || !mapBounds || !canvasRef.current) return null;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const xOnCanvas = clientX - rect.left;
    const yOnCanvas = clientY - rect.top;

    const { mapMinX, mapMaxX, mapMinY, mapMaxY } = mapBounds;
    const mapWidth = (mapMaxX - mapMinX) * BASE_SCALE;
    const mapHeight = (mapMaxY - mapMinY) * BASE_SCALE;
    const baseOffsetX = (rect.width - mapWidth) / 2 - (mapMinX * BASE_SCALE);
    const baseOffsetY = (rect.height - mapHeight) / 2; // Fixed

    const rawX = ((xOnCanvas - baseOffsetX - x - mapWidth / 2) / scale) + mapWidth / 2;
    const rawY = ((yOnCanvas - baseOffsetY - y - mapHeight / 2) / scale) + mapHeight / 2;

    const mapGridX = rawX / BASE_SCALE;
    const visualGridY = rawY / BASE_SCALE;
    
    // --- MATH FIX: Convert Visual Y back to First Quadrant Y ---
    const mapGridY = mapMaxY - visualGridY;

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
      if (isInside) return room;
    }
    return null;
  };

 // --- EVENT HANDLERS ---
  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    setLastPos({ x: e.clientX, y: e.clientY });
    setDraggedDistance(0); // Reset distance tracking on a new click
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return; // Removed the hover logic entirely
    
    // Track how far the mouse has dragged
    const dx = e.clientX - lastPos.x;
    const dy = e.clientY - lastPos.y;
    setDraggedDistance(prev => prev + Math.abs(dx) + Math.abs(dy));
    
    // Pan the map
    setTransform(x + dx, y + dy);
    setLastPos({ x: e.clientX, y: e.clientY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    
    // If the mouse barely moved, treat it as a deliberate click
    if (draggedDistance < 5) {
      const clickedRoom = getRoomAtPointer(e.clientX, e.clientY);
      
      // If they clicked a room, it selects it. 
      // If they clicked empty space, it passes 'null' and dismisses the card!
      selectRoom(clickedRoom); 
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
      className={`w-full h-full outline-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onWheel={handleWheel}
    />
  );
}