import { Stage, Layer, Rect } from 'react-konva';
import { useMemo, useState } from 'react';
import Konva from 'konva';  // 타입 사용을 위해 import
import api from './api';    // api 가져오기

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
    const [seats, setSeats] = useState(() => {
        const tempSeats = [];
        for (let row = 0; row < ROWS; row++) {
            for (let col = 0; col < COLS; col++) {
                tempSeats.push({
                    id: `${row}-${col}`,                    // 고유 ID ex) "0-0", "0-1"
                    realId: row * COLS + col + 1,
                    x: col * (SEAT_SIZE + SEAT_GAP),        // X좌표 계산
                    y: row * (SEAT_SIZE + SEAT_GAP),        // Y좌표 계산
                    // 20% 확률로 '예약됨(RESERVED)' 상태로 만듦(테스트용)
                    status: 'AVAILABLE',
                });
            }
        }
        return tempSeats;
    });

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

    const handelSeatClick = async (seatId: string, realId: number, currentStatus: string) => {
        // 이미 예약된 좌석은 클릭 금지
        if (currentStatus === 'RESERVED') {
            alert('이미 예약된 좌석입니다.');
            return;
        }

        // 예약확인
        if (!window.confirm(`${realId}번 좌석을 예매하시겠습니까?`)) {
            return;
        }

        try {
            // 서버로 예약 요청 전송
            // userId 테스트용 1로 고정
            await api.post('/reserve', {
                userId: 1,
                seatId: realId
            });

            // 성공 시 프론트엔드 상태 업데이트(색상변경)
            alert('예약 성공!');
            setSeats((prev) =>
                prev.map((s) =>
                    s.id === seatId ? {...s, status: 'RESERVED'} : s
                )
            );
        } catch (error: any) {
            // 실패 처리
            if (error.response && error.response.status === 409) {
                alert('이미 예약된 좌석입니다.');
                setSeats((prev) =>
                    prev.map((s) =>
                        s.id === seatId ? {...s, status: 'RESERVED'} : s
                    )
                );
            } else {
                alert('서버 통신 오류가 발생했습니다.');
                console.error(error);
            }
        }
    };

    return (
        <div className="w-screen h-screen bg-gray-900 flex justify-center items-center flex-col overflow-hidden">
            <h1 className="text-white text-3xl font-bold mb-4 z-10">
                Real-time Ticketing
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
                            // 클릭 이벤트
                            onClick={() => handelSeatClick(seat.id, seat.realId, seat.status)}
                            // 모바일 터치 대응(Tab)
                            onTap={() => handelSeatClick(seat.id, seat.realId, seat.status)}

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