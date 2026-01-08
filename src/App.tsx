import { Stage, Layer, Rect } from 'react-konva';
import { useMemo, useState } from 'react';
import Konva from 'konva';  // 타입 사용을 위해 import

// 1. 좌석 배치 설정(상수)
const SEAT_SIZE = 10;   // 좌석 크기 (픽셀)
const SEAT_GAP = 4;     // 좌석 간 간격
const ROWS = 50;        // 50줄
const COLS = 50;        // 50칸  (총 2500석)

function App() {
    // 1. 줌(Scale)과 위치(Position) 상태 관리
    const [scale, setScale] = useState(1);
    const [position, setPosition] = useState({ x: 50, y: 50 });

    // 좌석 데이터
    const seats = useMemo(() => {
        const tempSeats = [];
        for (let row = 0; row < ROWS; row++) {
            for (let col = 0; col < COLS; col++) {
                tempSeats.push({
                    id: `${row}-${col}`,                    // 고유 ID ex) "0-0", "0-1"
                    x: col * (SEAT_SIZE + SEAT_GAP),        // X좌표 계산
                    y: row * (SEAT_SIZE + SEAT_GAP),        // Y좌표 계산
                    // 20% 확률로 '예약됨(RESERVED)' 상태로 만듦(테스트용)
                    status: Math.random() < 0.2 ? 'RESERVED' : "AVAILABLE",
                });
            }
        }
        return tempSeats;
    }, []);

    // 휠 이벤트 핸들러(줌 인/아웃 로직)
    const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
        e.evt.preventDefault();                             // 브라우저 스크롤 방지

        const stage = e.target.getStage();
        if (!stage) return;

        const oldScale = stage.scaleX();
        const pointer = stage.getPointerPosition();     // 현재 마우스 위치

        if (!pointer) return;

        // 확대/축소 비율 설정(1.1배씩)
        const scaleBy = 1.1;
        const newScale = e.evt.deltaY < 0 ? oldScale * scaleBy : oldScale / scaleBy;

        // 3. 마우스 포인터를 기준으로 확대/축소하기 위한 좌표 계산(벡터 연산)
        const mousePointTo = {
            x: (pointer.x  - stage.x()) / oldScale,
            y: (pointer.y - stage.y()) / oldScale,
        };

        const newPos = {
            x: pointer.x - mousePointTo.x * newScale,
            y: pointer.y - mousePointTo.y * newScale,
        };

        // 상태 업데이트
        setScale(newScale);
        setPosition(newPos);
    };

    return (
        <div className="w-screen h-screen bg-gray-900 flex justify-center items-center flex-col overflow-hidden">
            <h1 className="text-white text-3xl font-bold mb-4 z-10">
                Concert Hall (2,500 Seats)
            </h1>
            <p className="text-gray-400 mb-2 z-10">
                마우스 휠: 확대/축소 | 드래그 : 이동
            </p>

            <Stage width={window.innerWidth * 0.8} height={window.innerHeight * 0.8} className="bg-white rounded-lg shadow-xl"
                draggable   // 드래그 활성화
                onWheel={handleWheel}   // 휠 이벤트 핸들러
                scaleX={scale}
                scaleY={scale}
                x={position.x}
                y={position.y}
                // 드래그가 끝났을 때 위치 저장
                onDragEnd={(e) => {
                setPosition({x: e.target.x(), y: e.target.y()});
                }}
            >
                <Layer>
                    {seats.map((seat) => (
                        <Rect
                            key={seat.id}
                            x={seat.x + 50}
                            y={seat.y + 50}
                            width={SEAT_SIZE}
                            height={SEAT_SIZE}
                            // 예약 가능 -> 보라색, 예약 불가 -> 회색
                            fill={
                                seat.status === 'AVAILABLE'
                                    ? '#8b5cf6'
                                    : '#9ca3af'
                            }
                            cornerRadius={2}
                            // 마우스 올렸을 때 커서 변경
                            onMouseEnter={(e) => {
                                const container = e.target.getStage()?.container();
                                if (container) container.style.cursor = 'pointer';
                            }}
                            onMouseLeave={(e) => {
                                const container = e.target.getStage()?.container();
                                if (container) container.style.cursor = 'default';
                            }}
                        />
                    ))}
                </Layer>
            </Stage>
        </div>
    );
}

export default App;