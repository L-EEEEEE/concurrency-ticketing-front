import { Stage, Layer, Rect } from 'react-konva';
import { useMemo } from 'react';

// 1. 좌석 배치 설정(상수)
const SEAT_SIZE = 10;   // 좌석 크기 (픽셀)
const SEAT_GAP = 4;     // 좌석 간 간격
const ROWS = 50;        // 50줄
const COLS = 50;        // 50칸  (총 2500석)

function App() {
    // 2. 좌석 데이터 생성(2500개)
    // useMemo: 화면이 깜빡여도 데이터는 다시 계산하지 않도록 메모리에 저장(성능 최적화)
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

    return (
        <div className="w-screen h-screen bg-gray-900 flex justify-center items-center flex-col">
            <h1 className="text-white text-3xl font-bold mb-4">
                Concert Hall (2,500 Seats)
            </h1>

            {/* 3. 캔버스 영역 */}
            <Stage width={800} height={800} className="bg-white rounded-lg shadow-xl overflow-hidden">
                <Layer>
                    {/* 4. 데이터를 기반으로 2,500개 네모 그리기 */}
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
                        />
                    ))}
                </Layer>
            </Stage>
        </div>
    );
}

export default App;