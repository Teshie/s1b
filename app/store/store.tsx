"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";

import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
  useRef,
} from "react";

type RoomDetails = {
  starts_in: number | null;
  win_amount: number;
  number_of_players: number;
  eligible: boolean;
  can_leave: boolean;
};
type GameDetails = {
  user_board_number: number | null;
  win_amount: number;
  number_of_players: number;
};

type RoomData = {
  [key: string]: RoomDetails;
};
interface GameRoomState {
  can_leave: boolean;
  number_of_players: number;
  selected_board_numbers: number[]; // Array of numbers
  stake_amount: number;
  time_left: number | null; // Number or null
  valid_board_numbers: { [key: number]: object }; // Object with numeric keys
  win_amount: number;
  error: string | null;
}
interface CounterContextType {
  count: number;
  timeLeft?: number;
  winner?: number;
  winnerBoard?: number;
  userBoard?: number;
  won: boolean;
  match?: number[];
  increment: () => void;
  decrement: () => void;
  receivedMessages: string[];
  errorMessege: string;
  selectedBoardNumbers: number[];
  calledNumbers: number[];
  startGame: () => void;
  claimBingo: () => void;
  reload: () => void;
  setBoardNumber: (number: number) => void;
  setPlayerBoard: (number: number) => void;
  reconnectWebSocket: () => void;
  telegramId: number;
  stakeAmount: number;
  roomData: RoomData | null;
  subscribeToGameRoom: (stakeAmount: number) => void;
  gameRoomState?: GameRoomState;
  finalGameDetails?: GameDetails;
  isGameStarted: boolean;
  resetGameState: () => void;
  currentView: "board" | "game";
  setCurrentView: (view: "board" | "game") => void;
}

const CounterContext = createContext<CounterContextType | undefined>(undefined);

export const CounterProvider = ({ children }: { children: ReactNode }) => {
  const router = useRouter();

  const [count, setCount] = useState<number>(0);
  const [receivedMessages, setReceivedMessages] = useState<string[]>([]);
  const [errorMessege, setErrorMessege] = useState<string>(""); // Error state
  const [selectedBoardNumbers, setSelectedBoardNumbers] = useState<number[]>(
    []
  );
  const [calledNumbers, setCalledNumbers] = useState<number[]>([]);
  const [match, setMatch] = useState<number[]>([]);
  const [boardNumber, setBoardNumber] = useState<number>(0);
  const [telegramID, setTelegramId] = useState<number>();
  const [timeLeft, setTimeLeft] = useState<number>();
  const [winner, setWinner] = useState<number>();
  const [winnerBoard, setWinnerBoard] = useState<number>();
  const [userBoard, setUserBoard] = useState<number>();
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const searchParams = useSearchParams();
  const telegramId = parseInt(searchParams.get("telegram_id") || "0", 0);
  const stakeAmount = parseInt(searchParams.get("stake_amount") || "0", 0);
  const [won, setWon] = useState<boolean>(false);
  const [roomData, setRoomData] = useState<RoomData | null>(null);
  const [gameRoomState, setGameRoomState] = useState<GameRoomState>({
    can_leave: true,
    number_of_players: 0,
    selected_board_numbers: [],
    stake_amount: 0,
    time_left: null,
    valid_board_numbers: {},
    win_amount: 0,
    error: null,
  });
  const [finalGameDetails, setFinalGameDetails] = useState<GameDetails>({
    number_of_players: 0,
    win_amount: 0,
    user_board_number: 0,
  });
  const [isGameStarted, setIsGameStarted] = useState<boolean>(false);
  const [currentView, setCurrentView] = useState<"board" | "game">("board");

  const increment = () => setCount((prev) => prev + 1);
  const decrement = () => setCount((prev) => prev - 1);
  const wsRef = useRef<WebSocket | null>(null);

  const handleApiResponse = (response: any) => {
    if (response.error !== null && response.status_code === 400) {
      setErrorMessege(response.error); // Set the error message immediately
      console.log(response.error, "custom response");
    }
  };
  // console.log(telegramID, "tttteeellleeggraam");

  // Ensure the error message is logged after it has been updated
  const boardNumberRef = useRef(boardNumber);
  const hasSentRef = useRef(false);

  useEffect(() => {
    boardNumberRef.current = boardNumber;
  }, [boardNumber]);

  useEffect(() => {
    if (errorMessege) {
      console.log("Updated error message:", errorMessege);
    }
  }, [errorMessege]); // Trigger when errorMessege changes
  console.log(finalGameDetails, "finalGameDetails");
  const pathname = usePathname(); // Full path, e.g., /login/4202578281d24d33be7a5b53d39d0685-397753549

  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // Ensure we're only running this code client-side
    setIsClient(true);
  }, []);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      // Now that we're on the client-side, we can safely access localStorage
      const localStorageToken = localStorage.getItem("token");
      setToken(localStorageToken); // Store token in state
    }
  }, []);
  useEffect(() => {
    if (isClient) {
      const token = pathname.split("/login/")[1]; // Extract the token
      if (token && typeof window !== "undefined") {
        localStorage.setItem("token", token); // Save token to localStorage
        console.log("Token saved to localStorage:", token);
      }
    }
  }, [pathname, isClient]);

  const connectWebSocket = () => {
    if (wsRef.current) return; // Skip if WebSocket is already connected
    //  const webSocket = new WebSocket("ws://192.168.60.102:8088/");

    const webSocket = new WebSocket("wss://binsock.cronusgrx.io");
    wsRef.current = webSocket;
    if (typeof window !== "undefined") {
      var localStorageToken = localStorage.getItem("token");
    }

    webSocket.onopen = () => {
      console.log("Connected to WebSocket");
      setIsConnected(true);

      const login = {
        method: "login",
        body: {
          token: localStorageToken,
        },
      };
      webSocket.send(JSON.stringify(login));

      // const subscribe = {
      //   id: `arada${Math.floor(100000 + Math.random() * 900000)}`,
      //   method: "subscribe",
      //   body: { telegram_id: telegramId, stake_amount: stakeAmount },
      // };
      // webSocket.send(JSON.stringify(subscribe));
    };

    let hasSent = false;
    webSocket.onmessage = (event: MessageEvent) => {
      const response = JSON.parse(event.data);

      // Step 2: Check if it's a login response and was successful

      if (response.request.method === "login" && response.body.success) {
        console.log("Login successful:", response.body.user);
        setTelegramId(response.body.user.telegram_id);

        // Step 3: Send Game Room Info Request
        const gameRoomInfoRequest = {
          method: "game_rooms_info",
          body: {},
        };
        webSocket.send(JSON.stringify(gameRoomInfoRequest));

        // Clear interval on disconnect or component unmount
      }

      // Handle game_rooms_info response (optional)
      if (response.request.method === "game_rooms_info") {
        setRoomData(response.body); // Store game room info in context
        console.log("Game Room Info:", response.body);
      }
      if (response.request.method === "calling_number") {
        setFinalGameDetails(response.body); // Store game room info in context
        console.log("Game Room Info:", response.body);
      }
      if (
        response.request.method === "board_number" &&
        response.error === null
      ) {
        setGameRoomState(response.body);
      }
      setReceivedMessages((prevMessages) => [
        ...prevMessages,
        JSON.stringify(response),
      ]);

      if (response.body?.game_status?.selected_board_numbers) {
        setSelectedBoardNumbers(
          response.body.game_status.selected_board_numbers
        );
        setTimeLeft(response?.body?.game_status?.time_left);
      }
      if (response.error !== null && response.status_code === 400) {
        setErrorMessege(response.error); // Update error message immediately
        console.log(response.error, "custom response");
      }
      if (response.body?.called_history) {
        setCalledNumbers(response.body.called_history);
        // If there are called numbers, game has started
        if (response.body.called_history.length > 0) {
          setIsGameStarted(true);
        }
      }
      if (response.request?.body?.board_number > 0) {
        setUserBoard(response.request?.body?.board_number);
      }
      if (response.body?.winner_board?.number > 0) {
        setWinnerBoard(response?.body?.winner_board?.number);
        setMatch(response?.body?.match);
      }
      if (response?.body?.win_amount > 20) {
        setWon(true);
        setWinner(response?.body?.bingo_winner?.first_name);
        setIsGameStarted(false); // Game ended
      }
      handleApiResponse(response);

      console.log("Received response:", response);

      // if (!hasSent) {
      //   setTimeout(() => {
      //     const secondRequest = {
      //       id: `arada${Math.floor(100000 + Math.random() * 900000)}`,
      //       method: "set_board_number",
      //       body: { board_number: boardNumberRef.current },
      //     };
      //     console.log(boardNumberRef.current, "inner");

      //     if (boardNumberRef.current !== 0) {
      //       hasSent = true;
      //       webSocket.send(JSON.stringify(secondRequest));
      //       console.log(
      //         "board sent yeahhhh gbusagdjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjh"
      //       );
      //     }
      //   }, 100);
      // }
    };

    webSocket.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    webSocket.onclose = (event) => {
      console.log("WebSocket connection closed", event);
      setIsConnected(false);
    };
    setWs(webSocket);
  };
  // useEffect(() => {
  //   if (ws && boardNumber > 0) {
  //     // Delay to ensure WebSocket connection stability
  //     const setBoardRequest = {
  //       id: `arada${Math.floor(100000 + Math.random() * 900000)}`,
  //       method: "set_board_number",
  //       body: { board_number: boardNumber },
  //     };
  //     ws.send(JSON.stringify(setBoardRequest));
  //     console.log("Board number request sent:", setBoardRequest);
  //   }
  // }, [boardNumber, ws]);

  const reload = () => {
    window.location.reload();
  };

  useEffect(() => {
    connectWebSocket();
    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, [telegramId, stakeAmount, boardNumber]);

  const reconnectWebSocket = () => {
    let retryCount = 0;
    const retryInterval = setInterval(() => {
      if (retryCount >= 5 || isConnected) {
        clearInterval(retryInterval);
      } else {
        connectWebSocket();
        retryCount++;
      }
    }, 1000 * Math.pow(2, retryCount)); // Exponential backoff
  };

  const setPlayerBoard = (board: number) => {
    // Set local userBoard state immediately
    setUserBoard(board);
    
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      const setBoardRequest = {
        method: "set_board_number", // Matches the server's expected method name
        body: { board_number: board }, // Includes the board number in the correct format
      };

      // Send the request to the WebSocket server
      wsRef.current.send(JSON.stringify(setBoardRequest));
      console.log("Board set request sent:", setBoardRequest);

      // Update local or global state (if needed)
      setGameRoomState((prev) => ({
        ...prev,
        selected_board_numbers: [...prev.selected_board_numbers, board],
      }));

      // Note: startGame is NOT called here - game validation happens on board click
    } else {
      console.error("WebSocket is not connected or is not open.");
    }
  };

  const subscribeToGameRoom = (stakeAmount: number) => {
    if (wsRef.current) {
      const subscribeRequest = {
        id: `arada${Math.floor(100000 + Math.random() * 900000)}`,
        method: "subscribe",
        body: { telegram_id: telegramID, stake_amount: stakeAmount },
      };
      wsRef.current.send(JSON.stringify(subscribeRequest));
      console.log("Subscribe request sent:", subscribeRequest);
      router.push(`/board`);
    } else {
      console.error(
        "WebSocket is not connected. Cannot send subscribe request."
      );
    }
  };

  const startGame = () => {
    if (ws) {
      const startGameRequest = {
        id: `arada${Math.floor(100000 + Math.random() * 900000)}`,
        method: "start_game",
        body: {},
      };
      ws.send(JSON.stringify(startGameRequest));
      console.log("Start Game request sent:", startGameRequest);
    }
  };

  const claimBingo = () => {
    if (ws) {
      const claimGameRequest = {
        id: `arada${Math.floor(100000 + Math.random() * 900000)}`,
        method: "bingo_claim",
        body: {},
      };
      ws.send(JSON.stringify(claimGameRequest));
      console.log("Claim request sent:", claimGameRequest);
    }
  };

  const resetGameState = () => {
    setIsGameStarted(false);
    setWon(false);
    setWinner(undefined);
    setWinnerBoard(undefined);
    setCalledNumbers([]);
    setMatch([]);
  };

  return (
    <CounterContext.Provider
      value={{
        finalGameDetails,
        setPlayerBoard,
        gameRoomState,
        subscribeToGameRoom,
        roomData,
        reload,
        errorMessege,
        match,
        winnerBoard,
        userBoard,
        winner,
        timeLeft,
        won,
        claimBingo,
        count,
        increment,
        decrement,
        receivedMessages,
        selectedBoardNumbers,
        calledNumbers,
        startGame,
        setBoardNumber,
        reconnectWebSocket,
        telegramId,
        stakeAmount,
        isGameStarted,
        resetGameState,
        currentView,
        setCurrentView,
      }}
    >
      {children}
    </CounterContext.Provider>
  );
};

export const useCounter = () => {
  const context = useContext(CounterContext);
  if (!context) {
    throw new Error("useCounter must be used within a CounterProvider");
  }
  return context;
};
