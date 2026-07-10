import { createBullBoard } from "@bull-board/api";
import { ExpressAdapter } from "@bull-board/express";
import Env from "../env.js";
import bullBoardUi from "../jobs/index.js";


const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath(`/admin/queues/${Env.BULL_BOARD_ID}`);

createBullBoard({
    queues: bullBoardUi,
    serverAdapter: serverAdapter,
    options: {
        uiConfig: {
            boardTitle: "Ledger Queue System",
        },
    },
});

export default serverAdapter;
