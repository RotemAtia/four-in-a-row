
import "./FourInARow.css";
import { useState, useEffect } from "react";



function BoardCell({cell, rowIndex, colIndex, lastMove, onSelectCol}) {
    const isJustDropped =
        lastMove &&
        lastMove.row === rowIndex &&
        lastMove.col === colIndex &&
        cell.color !== "white";

    const dropPx = -(rowIndex + 1) * 64;
    return (
        <div
            onClick={() => onSelectCol(colIndex)}
            style={{
                width: "56px",
                height: "56px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
            }}
        >
            <div
                key={isJustDropped ? lastMove.id : `${rowIndex}-${colIndex}`}
                className={isJustDropped ? "disc-falling" : ""}
                style={{
                    "--drop-distance": `${dropPx}px`,
                    width: "46px",
                    height: "46px",
                    borderRadius: "50%",
                    backgroundColor: cell.color === "white" ? "#e2e8f0" : cell.color,
                    boxShadow: cell.isWinning
                        ? "0 0 0 3px #ffffff, 0 0 12px #ffffff"
                        : "inset 0 3px 6px rgba(0, 0, 0, 0.3)",
                    border: cell.isWinning ? "2px solid #0f172a" : "none",
                }}
            />
        </div>
    );
}



function FourInARow() {
    const [timeLeft, setTimeLeft]  = useState(10);
    const [rows, setRows] = useState(6);
    const [cols, setCols] = useState(7);//ערכים התחלתיים של המשחק ברירת מחדל 6 על 7 וגם הצבעים
    const [player1Color, setPlayer1Color] = useState("#ef4444");
    const [player2Color, setPlayer2Color] = useState("#facc15");
    const COLOR_OPTIONS = [
        { label: "אדום", value: "#ef4444" },
        { label: "צהוב", value: "#facc15" },
        { label: "תכלת", value: "#38bdf8" },
        { label: "ירוק", value: "#22c55e" },
        { label: "כתום", value: "#f97316" },
        { label: "סגול", value: "#a855f7" },
        { label: "שחור", value: "#0f172a" },
        { label: "טורקיז", value: "#14b8a6" },
        { label: "חום", value: "#92400e" },
        { label: "ורוד", value: "#ec4899" },
    ];


    const [player, setPlayer] = useState(1);
    const [winner, setWinner] = useState(null);
    const currentPlayerColor = player === 1 ? player1Color : player2Color;
    const [lastMove, setLastMove] = useState(null);
    const [step, setStep] = useState("instructions");
    const currentColorOption = COLOR_OPTIONS.find((c) => c.value === currentPlayerColor);
    const currentPlayerColorName = currentColorOption ? currentColorOption.label : currentPlayerColor;


    const createBoard = (numRows=rows, numCols=cols) => {
        const tempBoard = [];
        for (let row = 0; row < numRows; row++) {
            const currentRow = []
            for (let col = 0; col < numCols; col++) {
                currentRow.push({value: "", color: "white", isWinning: false})
            }
            tempBoard.push(currentRow);
        }
        return tempBoard
    }
    const [board, setBoard] = useState(() => createBoard(6, 7));


    const newGame = () => {//אתחול משחק
        setBoard(createBoard(rows,cols))
        setWinner(null)
        setPlayer(1)
        setTimeLeft(10)
        setLastMove(null);

    }

    const isBoardFull = (currentBoard) => {// בדיקה אם הלוח מלא
        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                if (currentBoard[row][col].value === "") {
                    return false;
                }
            }
        }
        return true;
    }


    const handelClick = (colIndex) => {
        if (winner !== null) {
            return
        }
        let targetRow = -1
        for (let row =rows - 1; row >= 0; row--) {
            if (board[row][colIndex].value === "") {
                targetRow = row;
                break;
            }
        }
        if (targetRow === -1) {
            return
        }
        const newBoard = board.map((row) => [...row]);
        newBoard[targetRow][colIndex] = {
            ...newBoard[targetRow][colIndex],
            value: player,
            color: player === 1 ? player1Color : player2Color,
        };

        setBoard(newBoard);

        if (checkWinner(newBoard)) {
            setWinner(player);
            return;
        }
        if (isBoardFull(newBoard)) {
            setWinner("draw");
            return;
        }

        setPlayer(player === 1 ? 2 : 1);
        setTimeLeft(10)
        setLastMove({
            row: targetRow,
            col: colIndex,
            id: Date.now(),
        });
    }
    const checkWinner = (currentBoard) => {
        if (checkRowWin(currentBoard)) return true;
        if (checkColWin(currentBoard)) return true;
        if (checkDiagonalWin(currentBoard)) return true;
        return false;
    }
    const checkRowWin = (currentBoard) => {//שורה
        for (let row = 0; row < rows; row++) {
            let count = 1;

            for (let col = 0; col < cols - 1; col++) {
                const curr = currentBoard[row][col].value;
                const next = currentBoard[row][col + 1].value;

                if (curr !== "" && curr === next) {
                    count++;
                    if (count === 4) {
                        const lastCol = col + 1;
                        for (let k = 0; k < 4; k++) {
                            currentBoard[row][lastCol - k].isWinning = true;
                        }
                        return true;
                    }
                } else {
                    count = 1;
                }
            }
        }
        return false;
    }
    const checkColWin = (currentBoard) => {//עמודה
        for (let col = 0; col < cols; col++) {
            let count = 1;

            for (let row = 0; row < rows - 1; row++) {
                const curr = currentBoard[row][col].value;
                const next = currentBoard[row + 1][col].value;

                if (curr !== "" && curr === next) {
                    count++;
                    if (count === 4) {
                        const lastRow = row + 1;
                        for (let k = 0; k < 4; k++) {
                            currentBoard[lastRow - k][col].isWinning = true;
                        }
                        return true;
                    }
                } else {
                    count = 1;
                }
            }
        }
        return false;
    }
    const checkDiagonalWin = (currentBoard) => {//אלכסון

        for (let row = 0; row <= rows- 4; row++) {
            for (let col = 0; col <= cols - 4; col++) {
                const first = currentBoard[row][col].value;
                if (
                    first !== "" &&
                    first === currentBoard[row + 1][col + 1].value &&
                    first === currentBoard[row + 2][col + 2].value &&
                    first === currentBoard[row + 3][col + 3].value
                ) {
                    for (let k = 0; k < 4; k++) {
                        currentBoard[row + k][col + k].isWinning = true;
                    }
                    return true;
                }
            }
        }

        for (let row = 3; row < rows; row++) {
            for (let col = 0; col <= cols - 4; col++) {
                const first = currentBoard[row][col].value;
                if (
                    first !== "" &&
                    first === currentBoard[row - 1][col + 1].value &&
                    first === currentBoard[row - 2][col + 2].value &&
                    first === currentBoard[row - 3][col + 3].value
                ) {
                    for (let k = 0; k < 4; k++) {
                        currentBoard[row - k][col + k].isWinning = true;
                    }
                    return true;
                }
            }
        }

        return false;

    }
    const winningColor =
        winner === 1 ? player1Color : winner === 2 ? player2Color : null;
    const winningColorOption = winningColor
        ? COLOR_OPTIONS.find((c) => c.value === winningColor)
        : null;
    const winningColorName = winningColorOption ? winningColorOption.label : winningColor;

    useEffect(() => {//ספירה לאחור כל עוד המשחק ממשיך
        if (step !=="game" || winner !== null) return;

        const timer = setInterval(() => {
            setTimeLeft((prevTime) => prevTime - 1);
        }, 1000);

        return () => clearInterval(timer);
    }, [step,winner, player]);

    useEffect(() => {//בודק מתי נגמר הזמן של ה10 שניות
        if (step !=="game" || winner !== null) return;

        if (timeLeft === 0) {//מאפס את העשר שניות לשחקן הבא ברגע שנגמר
            setPlayer((prevPlayer) => (prevPlayer === 1 ? 2 : 1));
            setTimeLeft(10);
        }
    }, [step,timeLeft, winner]);

    const screenBg = {
        minHeight: "100vh",
        background: "linear-gradient(180deg, #eff6ff 0%, #dbeafe 100%)",
        textAlign: "center",
        padding: "32px 16px",
        boxSizing: "border-box",
    };



    //דף הוראות כניסה למשחק מחזיר return שונה
    if (step === "instructions") {
        return (
            <div style={screenBg}>
                <div
                    style={{
                        maxWidth: "380px",
                        margin: "0 auto",
                        backgroundColor: "#3b82f6",
                        color: "#ffffff",
                        padding: "28px 22px",
                        borderRadius: "18px",
                        border: "6px solid #60a5fa",
                        boxShadow: "0 12px 24px rgba(0, 0, 0, 0.25)",
                    }}
                >
                    <h2 style={{ color: "#facc15", marginTop: 0, marginBottom: "20px" }}>
                        כללי המשחק- 4 בשורה
                    </h2>

                    <div
                        style={{
                            padding: 0,
                            margin: 0,
                            textAlign: "center",
                            lineHeight: "1.7",
                            display: "flex",
                            flexDirection: "column",
                            gap: "16px",
                        }}
                    >
                        <div>
                            <div style={{ color: "#facc15", fontWeight: "bold", marginBottom: "2px" }}>
                                מטרת המשחק
                            </div>
                            <div style={{ maxWidth: "310px", margin: "0 auto" }}>
                                לחבר 4 מטבעות ברצף — בשורה, בטור או באלכסון
                            </div>
                        </div>
                        <div>
                            <div style={{ color: "#facc15", fontWeight: "bold", marginBottom: "2px" }}>
                                מהלך התור
                            </div>
                            <div style={{ maxWidth: "310px", margin: "0 auto" }}>
                                בוחרים טור והמטבע יורד למקום הפנוי הנמוך ביותר בו
                            </div>
                        </div>
                        <div>
                            <div style={{ color: "#facc15", fontWeight: "bold", marginBottom: "2px" }}>
                                10 שניות לתור
                            </div>
                            <div style={{ maxWidth: "310px", margin: "0 auto" }}>
                                אם לא בוצע מהלך בזמן, התור עובר לשחקן הבא
                            </div>
                        </div>
                        <div>
                            <div style={{ color: "#facc15", fontWeight: "bold", marginBottom: "2px" }}>
                                תצוגת המשחק
                            </div>
                            <div style={{ maxWidth: "310px", margin: "0 auto" }}>
                                מעל הלוח מוצגים התור והטיימר, והלוח מודגש בצבע השחקן הפעיל
                            </div>
                        </div>
                        <div>
                            <div style={{ color: "#facc15", fontWeight: "bold", marginBottom: "2px" }}>
                                התאמה אישית
                            </div>
                            <div style={{ maxWidth: "310px", margin: "0 auto" }}>
                                לפני תחילת המשחק בלבד ניתן לשנות אורך ורוחב לוח ולבחור צבעים שונים לכל שחקן
                            </div>
                        </div>
                    </div>

                    <div style={{ marginTop: "24px" }}>
                        <button
                            onClick={() => setStep("settings")}
                            style={{
                                padding: "10px 24px",
                                fontSize: "16px",
                                fontWeight: "bold",
                                borderRadius: "10px",
                                border: "none",
                                backgroundColor: "#ffffff",
                                color: "#1d4ed8",
                                cursor: "pointer",
                            }}
                        >
                            התחל
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (step === "settings") {
        const sameColor = player1Color === player2Color;

            return (
                <div style={screenBg}>
                    <div
                        style={{
                            maxWidth: "380px",
                            margin: "0 auto",
                            backgroundColor: "#3b82f6",
                            color: "#ffffff",
                            padding: "28px 22px",
                            borderRadius: "18px",
                            border: "6px solid #60a5fa",
                            boxShadow: "0 12px 24px rgba(0, 0, 0, 0.25)",
                        }}
                    >
                        <h2 style={{ color: "#facc15", marginTop: 0, marginBottom: "20px" }}>
                            הגדרות משחק
                        </h2>

                <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginTop: "20px" }}>
                    <div>
                        <label>
                            מספר שורות (אורך):{" "}
                            <input
                                type="number"
                                min={4}
                                max={10}
                                value={rows}
                                onChange={(e) => setRows(Number(e.target.value))}
                            />
                        </label>
                    </div>

                    <div>
                        <label>
                            מספר עמודות (רוחב):{" "}
                            <input
                                type="number"
                                min={4}
                                max={10}
                                value={cols}
                                onChange={(e) => setCols(Number(e.target.value))}
                            />
                        </label>
                    </div>
                    <div>
                        <label>
                            צבע שחקן 1:{" "}
                            <select
                                value={player1Color}
                                onChange={(e) => setPlayer1Color(e.target.value)}
                            >
                                {COLOR_OPTIONS.map((c) => (
                                    <option key={c.label} value={c.value}>
                                        {c.label}
                                    </option>
                                ))}
                            </select>
                        </label>
                    </div>
                    <div>
                        <label>
                            צבע שחקן 2:{" "}
                    <select
                        value={player2Color}
                        onChange={(e) => setPlayer2Color(e.target.value)}
                    >
                        {COLOR_OPTIONS.map((c) => (
                            <option key={c.label} value={c.value}>
                                {c.label}
                            </option>
                        ))}
                    </select>
                </label>
            </div>

                    {sameColor && (
                        <p style={{ color: "#dc2626", fontWeight: "bold", margin: 0 }}>
                            שני השחקנים לא יכולים לבחור את אותו צבע
                        </p>
                    )}

                    <div style={{ display: "flex", gap: "12px", justifyContent: "center", marginTop: "12px" }}>
                        <button onClick={() => setStep("instructions")}>חזרה להוראות</button>
                        <button
                            onClick={() => {
                                newGame();
                                setStep("game");
                            }}
                            disabled={sameColor}
                        >
                            התחל משחק
                        </button>
                    </div>
                </div>
            </div>
        </div>

        );
    }



        return (
            <div style={screenBg}>
            <div style={{textAlign: "center"}}>
                <h2>ארבע בשורה - תור צבע {currentPlayerColorName}</h2>
                <p style={{ fontWeight: "bold", color: timeLeft <= 3 ? "#dc2626" : "#0f172a" }}>
                    זמן נותר לתור: {timeLeft} שניות
                </p>
                <button onClick={newGame}>התחל משחק חדש</button>
                <button
                    onClick={() => {
                        newGame();
                        setStep("instructions");
                    }}
                >
                    חזרה לדף הוראות
                </button>
            </div>
                {winner !== null && (
                    <div
                        style={{
                            maxWidth: "360px",
                            margin: "16px auto",
                            padding: "20px",
                            borderRadius: "16px",
                            backgroundColor: "#f8fafc",
                            border: `3px solid ${winningColor || "#64748b"}`,
                            boxShadow: "0 10px 24px rgba(0, 0, 0, 0.18)",
                            textAlign: "center",
                        }}
                    >
                        <h3
                            style={{
                                marginTop: 0,
                                marginBottom: "12px",
                                color: winningColor || "#0f172a",
                                fontSize: "22px",
                            }}
                        >
                            {winner === "draw" ? "תיקו!" : `שחקן ${winningColorName} ניצח!`}
                        </h3>
                    </div>
                )}

                <div style={{marginTop: "20px"}}>
                    <div
                        style={{
                            display: "inline-block",
                            backgroundColor: "#1d4ed8", // גוף הלוח הכחול
                            padding: "16px",
                            borderRadius: "18px",
                            border: `6px solid ${currentPlayerColor}`, // המסגרת שמשתנה לפי התור
                            boxShadow: `0 0 24px ${currentPlayerColor}80, 0 12px 24px rgba(0, 0, 0, 0.25)`,
                            transition: "border-color 0.25s ease, box-shadow 0.25s ease",
                        }}
                    >
                        {board.map((row, rowIndex) => (
                            <div
                                key={rowIndex}
                                style={{
                                    display: "flex",
                                    gap: "8px",
                                    marginBottom: rowIndex < board.length - 1 ? "8px" : "0",
                                }}
                            >
                                {row.map((cell, colIndex) => (
                                    <BoardCell
                                        key={colIndex}
                                        cell={cell}
                                        rowIndex={rowIndex}
                                        colIndex={colIndex}
                                        lastMove={lastMove}
                                        onSelectCol={handelClick}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );


}export default FourInARow;
